const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../database/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const { Customer, Sale, User } = database;
const mongoose = require('mongoose');

const router = express.Router();

// Get all customers
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const customers = await Customer.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'sales',
          localField: '_id',
          foreignField: 'customer_id',
          as: 'sales'
        }
      },
      {
        $addFields: {
          total_purchases: { $size: '$sales' },
          total_spent: { $sum: '$sales.total_amount' }
        }
      },
      { $sort: { name: 1 } },
      { $skip: skip },
      { $limit: parseInt(limit) }
    ]);

    const total = await Customer.countDocuments(query);

    res.json({
      customers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single customer
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const customerData = await Customer.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
      {
        $lookup: {
          from: 'sales',
          localField: '_id',
          foreignField: 'customer_id',
          as: 'sales'
        }
      },
      {
        $addFields: {
          total_purchases: { $size: '$sales' },
          total_spent: { $sum: '$sales.total_amount' }
        }
      }
    ]);

    const customer = customerData[0];
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Get recent purchases
    const recentPurchases = await Sale.find({ customer_id: req.params.id })
      .populate('user_id', 'full_name')
      .sort('-created_at')
      .limit(10)
      .lean()
      .then(sales => sales.map(s => ({
        id: s._id,
        sale_number: s.sale_number,
        total_amount: s.total_amount,
        created_at: s.created_at,
        cashier_name: s.user_id?.full_name
      })));

    res.json({ 
      customer,
      recent_purchases: recentPurchases
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create customer
router.post('/', [
  authenticateToken,
  requireRole(['admin', 'cashier']),
  body('name').notEmpty().withMessage('Customer name is required'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
  body('phone').optional().isLength({ min: 10, max: 20 }).withMessage('Phone number must be between 10 and 20 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, address } = req.body;

    // Check if email already exists
    if (email) {
      const existingCustomer = await Customer.findOne({ email });

      if (existingCustomer) {
        return res.status(400).json({ error: 'Email already exists' });
      }
    }

    const customer = await Customer.create({ name, email, phone, address });

    res.status(201).json({ message: 'Customer created successfully', customer: customer.toObject() });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update customer
router.put('/:id', [
  authenticateToken,
  requireRole(['admin', 'cashier']),
  body('name').notEmpty().withMessage('Customer name is required'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
  body('phone').optional().isLength({ min: 10, max: 20 }).withMessage('Phone number must be between 10 and 20 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const customerId = req.params.id;
    const { name, email, phone, address, loyalty_points } = req.body;

    // Check if customer exists
    const existingCustomer = await Customer.findById(customerId);
    if (!existingCustomer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Check if email already exists (excluding current customer)
    if (email) {
      const duplicateCustomer = await Customer.findOne({ email, _id: { $ne: customerId } });

      if (duplicateCustomer) {
        return res.status(400).json({ error: 'Email already exists' });
      }
    }

    await Customer.findByIdAndUpdate(customerId, {
      name,
      email,
      phone,
      address,
      loyalty_points,
      updated_at: Date.now()
    });

    const customer = await Customer.findById(customerId);

    res.json({ message: 'Customer updated successfully', customer: customer.toObject() });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete customer
router.delete('/:id', [
  authenticateToken,
  requireRole(['admin'])
], async (req, res) => {
  try {
    const customerId = req.params.id;

    // Check if customer exists
    const existingCustomer = await Customer.findById(customerId);
    if (!existingCustomer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Check if customer has sales
    const salesCount = await Sale.countDocuments({ customer_id: customerId });

    if (salesCount > 0) {
      return res.status(400).json({ 
        error: `Cannot delete customer. They have ${salesCount} sales records.` 
      });
    }

    await Customer.findByIdAndDelete(customerId);

    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search customers (for POS)
router.get('/search/quick', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({ customers: [] });
    }

    const customers = await Customer.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } }
      ]
    })
    .select('_id name email phone loyalty_points')
    .sort('name')
    .limit(10)
    .lean()
    .then(customers => customers.map(c => ({
      id: c._id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      loyalty_points: c.loyalty_points
    })));

    res.json({ customers });
  } catch (error) {
    console.error('Search customers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
