const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../database/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const { Sale, SaleItem, Product, User, Customer, InventoryMovement } = database;

const router = express.Router();

// Generate unique sale number
const generateSaleNumber = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  
  // Get count of sales today
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const count = await Sale.countDocuments({ created_at: { $gte: startOfDay } });
  
  const sequence = String(count + 1).padStart(4, '0');
  return `SALE-${dateStr}-${sequence}`;
};

// Get all sales
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 50, start_date, end_date, user_id } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (start_date) {
      query.created_at = { $gte: new Date(start_date) };
    }

    if (end_date) {
      if (!query.created_at) query.created_at = {};
      query.created_at.$lte = new Date(end_date);
    }

    if (user_id) {
      query.user_id = user_id;
    }

    const sales = await Sale.find(query)
      .populate('user_id', 'full_name')
      .populate('customer_id', 'name')
      .sort('-created_at')
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Transform to match old format
    const transformedSales = sales.map(s => ({
      ...s,
      id: s._id,
      cashier_name: s.user_id?.full_name,
      customer_name: s.customer_id?.name
    }));

    const total = await Sale.countDocuments(query);

    res.json({
      sales: transformedSales,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single sale with items
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('user_id', 'full_name')
      .populate('customer_id', 'name')
      .lean();

    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    // Get sale items
    const items = await SaleItem.find({ sale_id: req.params.id })
      .populate('product_id', 'name sku barcode')
      .sort('_id')
      .lean();

    res.json({ sale: { ...sale, id: sale._id }, items });
  } catch (error) {
    console.error('Get sale error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new sale
router.post('/', [
  authenticateToken,
  requireRole(['admin', 'cashier']),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product_id').isInt().withMessage('Product ID must be an integer'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('payment_method').isIn(['cash', 'card', 'upi', 'other']).withMessage('Invalid payment method')
], async (req, res) => {
  try {
    console.log('Creating sale with data:', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      items,
      customer_id,
      subtotal,
      tax_amount = 0,
      discount_amount = 0,
      total_amount,
      payment_method,
      notes
    } = req.body;

    // Validate all products exist and have sufficient stock
    for (const item of items) {
      const product = await Product.findById(item.product_id);

      if (!product) {
        return res.status(400).json({ error: `Product with ID ${item.product_id} not found` });
      }

      if (product.stock_quantity < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}, Required: ${item.quantity}` 
        });
      }
    }

    // Generate sale number
    const sale_number = await generateSaleNumber();

    // Start transaction
    console.log('Inserting sale with:', {
      sale_number, customer_id, user_id: req.user.id, subtotal, tax_amount,
      discount_amount, total_amount, payment_method, notes
    });
    
    const sale = await Sale.create({
      sale_number,
      customer_id: customer_id || null,
      user_id: req.user.id,
      subtotal,
      tax_amount,
      discount_amount,
      total_amount,
      payment_method,
      notes
    });

    const saleId = sale._id;

    // Insert sale items and update stock
    for (const item of items) {
      const product = await Product.findById(item.product_id);
      
      if (!product) {
        console.error(`Product with ID ${item.product_id} not found in database`);
        throw new Error(`Product with ID ${item.product_id} not found`);
      }
      
      const unit_price = product.price;
      const total_price = unit_price * item.quantity;

      // Insert sale item
      await SaleItem.create({
        sale_id: saleId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price,
        total_price
      });

      // Update product stock
      await Product.findByIdAndUpdate(item.product_id, {
        $inc: { stock_quantity: -item.quantity },
        updated_at: Date.now()
      });

      // Record inventory movement
      await InventoryMovement.create({
        product_id: item.product_id,
        movement_type: 'out',
        quantity: item.quantity,
        reference_type: 'sale',
        reference_id: saleId
      });
    }

    // Get complete sale data
    const saleData = await Sale.findById(saleId)
      .populate('user_id', 'full_name')
      .populate('customer_id', 'name')
      .lean();

    const saleItems = await SaleItem.find({ sale_id: saleId })
      .populate('product_id', 'name sku barcode')
      .sort('_id')
      .lean();

    res.status(201).json({
      message: 'Sale created successfully',
      sale: { ...saleData, id: saleData._id },
      items: saleItems
    });
  } catch (error) {
    console.error('Create sale error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Get sales summary/dashboard data
router.get('/dashboard/summary', authenticateToken, async (req, res) => {
  try {
    const { period = 'today' } = req.query;
    
    let dateFilter = {};
    const now = new Date();

    switch (period) {
      case 'today':
        dateFilter.created_at = { $gte: new Date(now.setHours(0, 0, 0, 0)) };
        break;
      case 'week':
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        dateFilter.created_at = { $gte: weekAgo };
        break;
      case 'month':
        dateFilter.created_at = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
        break;
      case 'year':
        dateFilter.created_at = { $gte: new Date(now.getFullYear(), 0, 1) };
        break;
    }

    // Get sales summary
    const summaryData = await Sale.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          total_sales: { $sum: 1 },
          total_revenue: { $sum: '$total_amount' },
          average_sale: { $avg: '$total_amount' },
          total_tax: { $sum: '$tax_amount' },
          total_discount: { $sum: '$discount_amount' }
        }
      }
    ]);

    const summary = summaryData[0] || {
      total_sales: 0,
      total_revenue: 0,
      average_sale: 0,
      total_tax: 0,
      total_discount: 0
    };

    // Get top selling products
    const topProductsData = await SaleItem.aggregate([
      { $match: { sale_id: { $in: (await Sale.find(dateFilter).select('_id').lean()).map(s => s._id) } } },
      {
        $group: {
          _id: '$product_id',
          total_quantity: { $sum: '$quantity' },
          total_revenue: { $sum: '$total_price' }
        }
      },
      { $sort: { total_quantity: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          name: '$product.name',
          sku: '$product.sku',
          total_quantity: 1,
          total_revenue: 1
        }
      }
    ]);

    // Get sales by hour (for today only)
    let salesByHour = [];
    if (period === 'today') {
      const todayFilter = { created_at: { $gte: new Date(now.setHours(0, 0, 0, 0)) } };
      salesByHour = await Sale.aggregate([
        { $match: todayFilter },
        {
          $group: {
            _id: { $hour: '$created_at' },
            sales_count: { $sum: 1 },
            revenue: { $sum: '$total_amount' }
          }
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            hour: { $toString: '$_id' },
            sales_count: 1,
            revenue: 1,
            _id: 0
          }
        }
      ]);
    }

    res.json({
      summary,
      top_products: topProductsData,
      sales_by_hour: salesByHour
    });
  } catch (error) {
    console.error('Get sales summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refund sale
router.post('/:id/refund', [
  authenticateToken,
  requireRole(['admin', 'cashier']),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required for refund'),
  body('items.*.item_id').isInt().withMessage('Item ID must be an integer'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const saleId = req.params.id;
    const { items, reason } = req.body;

    // Check if sale exists
    const sale = await Sale.findById(saleId);
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    // Validate refund items
    for (const item of items) {
      const saleItem = await SaleItem.findOne({ _id: item.item_id, sale_id: saleId });

      if (!saleItem) {
        return res.status(400).json({ error: `Sale item with ID ${item.item_id} not found` });
      }

      if (item.quantity > saleItem.quantity) {
        return res.status(400).json({ 
          error: `Refund quantity (${item.quantity}) cannot exceed original quantity (${saleItem.quantity})` 
        });
      }
    }

    // Process refund
    let totalRefundAmount = 0;

    for (const item of items) {
      const saleItem = await SaleItem.findOne({ _id: item.item_id, sale_id: saleId });

      const refundAmount = (saleItem.unit_price * item.quantity);
      totalRefundAmount += refundAmount;

      // Update sale item quantity
      await SaleItem.findByIdAndUpdate(item.item_id, {
        $inc: { quantity: -item.quantity }
      });

      // Restore stock
      await Product.findByIdAndUpdate(saleItem.product_id, {
        $inc: { stock_quantity: item.quantity },
        updated_at: Date.now()
      });

      // Record inventory movement
      await InventoryMovement.create({
        product_id: saleItem.product_id,
        movement_type: 'in',
        quantity: item.quantity,
        reference_type: 'refund',
        reference_id: saleId,
        notes: reason || 'Refund'
      });
    }

    // Update sale total
    await Sale.findByIdAndUpdate(saleId, {
      $inc: { total_amount: -totalRefundAmount }
    });

    res.json({
      message: 'Refund processed successfully',
      refund_amount: totalRefundAmount
    });
  } catch (error) {
    console.error('Refund sale error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
