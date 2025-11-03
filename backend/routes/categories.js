const express = require('express');
const { body, validationResult } = require('express-validator');
const database = require('../database/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const { Category, Product } = database;

const router = express.Router();

// Get all categories
router.get('/', authenticateToken, async (req, res) => {
  try {
    const categories = await Category.aggregate([
      { $match: { is_active: true } },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: 'category_id',
          as: 'products'
        }
      },
      {
        $addFields: {
          product_count: {
            $size: {
              $filter: {
                input: '$products',
                as: 'product',
                cond: { $eq: ['$$product.is_active', true] }
              }
            }
          }
        }
      },
      { $sort: { name: 1 } }
    ]);

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single category
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category || !category.is_active) {
      return res.status(404).json({ error: 'Category not found' });
    }

    const productCount = await Product.countDocuments({
      category_id: req.params.id,
      is_active: true
    });

    res.json({ category: { ...category.toObject(), product_count: productCount } });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create category
router.post('/', [
  authenticateToken,
  requireRole(['admin']),
  body('name').notEmpty().withMessage('Category name is required'),
  body('name').isLength({ min: 2, max: 100 }).withMessage('Category name must be between 2 and 100 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description } = req.body;

    // Check if category name already exists
    const existingCategory = await Category.findOne({ name, is_active: true });

    if (existingCategory) {
      return res.status(400).json({ error: 'Category name already exists' });
    }

    const category = await Category.create({ name, description });

    res.status(201).json({ message: 'Category created successfully', category: category.toObject() });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update category
router.put('/:id', [
  authenticateToken,
  requireRole(['admin']),
  body('name').notEmpty().withMessage('Category name is required'),
  body('name').isLength({ min: 2, max: 100 }).withMessage('Category name must be between 2 and 100 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const categoryId = req.params.id;
    const { name, description } = req.body;

    // Check if category exists
    const existingCategory = await Category.findById(categoryId);
    if (!existingCategory || !existingCategory.is_active) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Check if new name already exists (excluding current category)
    const duplicateCategory = await Category.findOne({ name, is_active: true, _id: { $ne: categoryId } });

    if (duplicateCategory) {
      return res.status(400).json({ error: 'Category name already exists' });
    }

    await Category.findByIdAndUpdate(categoryId, { name, description });

    const category = await Category.findById(categoryId);

    res.json({ message: 'Category updated successfully', category: category.toObject() });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete category (soft delete)
router.delete('/:id', [
  authenticateToken,
  requireRole(['admin'])
], async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Check if category exists
    const existingCategory = await Category.findById(categoryId);
    if (!existingCategory || !existingCategory.is_active) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Check if category has products
    const productCount = await Product.countDocuments({ category_id: categoryId, is_active: true });

    if (productCount > 0) {
      return res.status(400).json({ 
        error: `Cannot delete category. It has ${productCount} active products. Please move or delete the products first.` 
      });
    }

    // Soft delete
    await Category.findByIdAndUpdate(categoryId, { is_active: false });

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
