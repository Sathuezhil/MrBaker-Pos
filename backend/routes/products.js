const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../database/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const { Product, Category, InventoryMovement } = database;

const router = express.Router();

// Get all products
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '', category = '', in_stock = false, branch_id = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { is_active: true };

    if (branch_id) {
      query.branch_id = branch_id;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (in_stock === 'true') {
      query.stock_quantity = { $gt: 0 };
    }

    let productsQuery = Product.find(query).populate('category_id', 'name').sort('name');

    if (category) {
      const categoryDoc = await Category.findOne({ name: category, is_active: true });
      if (categoryDoc) {
        productsQuery = Product.find({ ...query, category_id: categoryDoc._id }).populate('category_id', 'name').sort('name');
      }
    }

    const products = await productsQuery.limit(parseInt(limit)).skip(skip).lean();
    
    // Get total count
    const total = await Product.countDocuments(query);

    // Transform products to match API format (map category_id to category string, ensure image field exists)
    const transformedProducts = products.map(p => ({
      ...p,
      category: p.category_id?.name || p.category || p.category_id,
      image: p.image || p.image_url,
      ingIngredients: p.ingIngredients || ''
    }));

    // Return data in the API format: { data: [...], meta: {...} }
    res.json({
      data: transformedProducts,
      meta: {
        total,
        pagination: false // Set to true if pagination is enabled
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single product
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ product: { ...product, id: product._id, image_path: product.image_url } });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create product
router.post('/', [
  authenticateToken,
  requireRole(['admin']),
  body('name').notEmpty().withMessage('Product name is required'),
  body('price').isDecimal().withMessage('Price must be a valid decimal'),
  body('category_id').optional().isInt().withMessage('Category ID must be an integer'),
  body('sku').optional().isLength({ min: 1 }).withMessage('SKU cannot be empty'),
  body('barcode').optional().isLength({ min: 1 }).withMessage('Barcode cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      description,
      shortDescription,
      sku,
      barcode,
      category_id,
      category, // Handle category name as well
      productType,
      price,
      cost_price,
      stock_quantity,
      min_stock_level,
      unit,
      image_url,
      image,
      ingIngredients
    } = req.body;

    // If category is provided as name, find or create the category_id
    let finalCategoryId = category_id;
    if (category && !category_id) {
      let categoryRecord = await Category.findOne({ name: category, is_active: true });
      if (categoryRecord) {
        finalCategoryId = categoryRecord._id;
      } else {
        // Auto-create category when not found
        categoryRecord = await Category.create({ name: category, description: null });
        finalCategoryId = categoryRecord._id;
      }
    }

    // Check if SKU or barcode already exists
    if (sku) {
      const existingSku = await Product.findOne({ sku });
      if (existingSku) {
        return res.status(400).json({ error: 'SKU already exists' });
      }
    }

    if (barcode) {
      const existingBarcode = await Product.findOne({ barcode });
      if (existingBarcode) {
        return res.status(400).json({ error: 'Barcode already exists' });
      }
    }

    const productData = {
      name,
      description,
      shortDescription,
      sku,
      barcode,
      category_id: finalCategoryId || null,
      category: category || null,
      productType,
      price, 
      cost_price,
      stock_quantity: stock_quantity || 0,
      min_stock_level,
      unit,
      image_url: image_url || image || null,
      image: image || image_url || null,
      ingIngredients
    };

    const product = await Product.create(productData);

    const productObj = product.toObject();
    res.status(201).json({ 
      message: 'Product created successfully', 
      product: {
        ...productObj,
        id: product._id,
        image_path: product.image_url || product.image
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    console.error('Error details:', error.message);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Update product
router.put('/:id', [
  authenticateToken,
  requireRole(['admin']),
  body('name').notEmpty().withMessage('Product name is required'),
  body('price').isDecimal().withMessage('Price must be a valid decimal')
], async (req, res) => {
  try {
    console.log('Update product request:', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const productId = req.params.id;
    const {
      name,
      description,
      sku,
      barcode,
      category_id,
      category, // Handle category name as well
      price,
      cost_price,
      stock_quantity,
      min_stock_level,
      unit,
      image_url
    } = req.body;

    // If category is provided as name, find or create the category_id
    let finalCategoryId = category_id;
    if (category && !category_id) {
      let categoryRecord = await Category.findOne({ name: category, is_active: true });
      if (categoryRecord) {
        finalCategoryId = categoryRecord._id;
      } else {
        categoryRecord = await Category.create({ name: category, description: null });
        finalCategoryId = categoryRecord._id;
      }
    }

    // Check if product exists
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // No SKU or barcode validation needed since those columns don't exist

    await Product.findByIdAndUpdate(productId, {
      name,
      price,
      category_id: finalCategoryId || null,
      stock_quantity: stock_quantity || 0,
      image_url: image_url || null,
      updated_at: Date.now()
    });

    // Get updated product
    const product = await Product.findById(productId).lean();

    res.json({ message: 'Product updated successfully', product: { ...product, id: product._id, image_path: product.image_url } });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete product (soft delete)
router.delete('/:id', [
  authenticateToken,
  requireRole(['admin'])
], async (req, res) => {
  try {
    const productId = req.params.id;

    // Check if product exists
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Hard delete
    await Product.findByIdAndDelete(productId);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update stock quantity
router.patch('/:id/stock', [
  authenticateToken,
  requireRole(['admin']),
  body('quantity').isInt().withMessage('Quantity must be an integer'),
  body('movement_type').isIn(['in', 'out', 'adjustment']).withMessage('Invalid movement type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const productId = req.params.id;
    const { quantity, movement_type, notes } = req.body;

    // Get current stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let newQuantity = product.stock_quantity;
    if (movement_type === 'in') {
      newQuantity += quantity;
    } else if (movement_type === 'out') {
      newQuantity -= quantity;
    } else if (movement_type === 'adjustment') {
      newQuantity = quantity;
    }

    if (newQuantity < 0) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    // Update stock
    await Product.findByIdAndUpdate(productId, {
      stock_quantity: newQuantity,
      updated_at: Date.now()
    });

    // Record inventory movement
    await InventoryMovement.create({
      product_id: productId,
      movement_type,
      quantity,
      reference_type: 'adjustment',
      notes
    });

    res.json({ 
      message: 'Stock updated successfully',
      new_quantity: newQuantity
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
