const mongoose = require('mongoose');
const config = require('../config');

class Database {
  constructor() {
    this.db = null;
  }

  async connect() {
    try {
      await mongoose.connect(config.MONGODB_URI);
      console.log('✅ Connected to MongoDB:', config.MONGODB_URI);
      this.db = mongoose.connection;
      await this.initializeModels();
      return this.db;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error.message);
      console.error('Please make sure MongoDB is installed and running.');
      console.error('You can install MongoDB from: https://www.mongodb.com/try/download/community');
      throw error;
    }
  }

  async initializeModels() {
    // User Schema
    const userSchema = new mongoose.Schema({
      username: { type: String, unique: true, required: true },
      email: { type: String, unique: true, required: true },
      password: { type: String, required: true },
      role: { type: String, default: 'cashier', enum: ['admin', 'cashier'] },
      branch_id: { type: String },
      full_name: { type: String, required: true },
      phone: String,
      is_active: { type: Boolean, default: true },
      created_at: { type: Date, default: Date.now },
      updated_at: { type: Date, default: Date.now }
    });

    // Category Schema
    const categorySchema = new mongoose.Schema({
      name: { type: String, required: true },
      description: String,
      is_active: { type: Boolean, default: true },
      created_at: { type: Date, default: Date.now }
    });

    // Product Schema
    const productSchema = new mongoose.Schema({
      name: { type: String, required: true },
      description: String,
      shortDescription: String,
      sku: { type: String, unique: true, sparse: true },
      barcode: { type: String, unique: true, sparse: true },
      branch_id: { type: String },
      category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
      category: String, // Category name for compatibility
      productType: String,
      price: { type: Number, required: true },
      cost_price: Number,
      stock_quantity: { type: Number, default: 0 },
      min_stock_level: { type: Number, default: 0 },
      unit: { type: String, default: 'pcs' },
      image_url: String,
      image: String, // Alias for image_url for API compatibility
      ingIngredients: String, // Ingredients field
      is_active: { type: Boolean, default: true },
      created_at: { type: Date, default: Date.now },
      updated_at: { type: Date, default: Date.now }
    });
    
    // Virtual to map image to image_url for compatibility
    productSchema.virtual('toJSON').get(function() {
      const obj = this.toObject();
      obj.image = obj.image_url || obj.image;
      return obj;
    });

    // Customer Schema
    const customerSchema = new mongoose.Schema({
      name: { type: String, required: true },
      email: String,
      phone: String,
      address: String,
      loyalty_points: { type: Number, default: 0 },
      created_at: { type: Date, default: Date.now },
      updated_at: { type: Date, default: Date.now }
    });

    // Sale Schema
    const saleSchema = new mongoose.Schema({
      sale_number: { type: String, unique: true, required: true },
      customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
      user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      subtotal: { type: Number, required: true },
      tax_amount: { type: Number, default: 0 },
      discount_amount: { type: Number, default: 0 },
      total_amount: { type: Number, required: true },
      payment_method: { type: String, required: true, enum: ['cash', 'card', 'upi', 'other'] },
      payment_status: { type: String, default: 'completed' },
      notes: String,
      created_at: { type: Date, default: Date.now }
    });

    // Sale Item Schema
    const saleItemSchema = new mongoose.Schema({
      sale_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale', required: true },
      product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true },
      unit_price: { type: Number, required: true },
      total_price: { type: Number, required: true },
      created_at: { type: Date, default: Date.now }
    });

    // Inventory Movement Schema
    const inventoryMovementSchema = new mongoose.Schema({
      product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      movement_type: { type: String, required: true, enum: ['in', 'out', 'adjustment'] },
      quantity: { type: Number, required: true },
      reference_type: String,
      reference_id: mongoose.Schema.Types.ObjectId,
      notes: String,
      created_at: { type: Date, default: Date.now }
    });

    // Setting Schema
    const settingSchema = new mongoose.Schema({
      key: { type: String, unique: true, required: true },
      value: String,
      description: String,
      updated_at: { type: Date, default: Date.now }
    });

    // Create models with explicit collection names to match MongoDB naming
    this.User = mongoose.models.User || mongoose.model('User', userSchema, 'users');
    this.Category = mongoose.models.Category || mongoose.model('Category', categorySchema, 'categories');
    this.Product = mongoose.models.Product || mongoose.model('Product', productSchema, 'products');
    this.Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema, 'customers');
    this.Sale = mongoose.models.Sale || mongoose.model('Sale', saleSchema, 'sales');
    this.SaleItem = mongoose.models.SaleItem || mongoose.model('SaleItem', saleItemSchema, 'sale_items');
    this.InventoryMovement = mongoose.models.InventoryMovement || mongoose.model('InventoryMovement', inventoryMovementSchema, 'inventory_movements');
    this.Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema, 'settings');

    // Insert default data
    await this.insertDefaultData();
  }

  async insertDefaultData() {
    const bcrypt = require('bcryptjs');

    // Check if admin user exists
    const adminExists = await this.User.findOne({ role: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await this.User.create({
        username: 'admin',
        email: 'admin@pos.com',
        password: hashedPassword,
        role: 'admin',
        branch_id: 'BR-001',
        full_name: 'System Administrator'
      });
    }

    // Ensure a default cashier account exists
    const cashierExists = await this.User.findOne({ username: 'cashier' });
    if (!cashierExists) {
      const hashedPassword = await bcrypt.hash('cashier123', 10);
      await this.User.create({
        username: 'cashier',
        email: 'cashier@pos.com',
        password: hashedPassword,
        role: 'cashier',
        branch_id: 'BR-001',
        full_name: 'Default Cashier'
      });
    }

    // Insert default categories
    const categories = [
      ['Electronics', 'Electronic devices and accessories'],
      ['Clothing', 'Apparel and fashion items'],
      ['Food & Beverages', 'Food and drink items'],
      ['Books', 'Books and educational materials'],
      ['Home & Garden', 'Home improvement and garden supplies']
    ];

    for (const [name, description] of categories) {
      await this.Category.findOneAndUpdate(
        { name },
        { name, description },
        { upsert: true }
      );
    }

    // Insert default settings
    const settings = [
      ['store_name', 'POS System Store', 'Store name'],
      ['store_address', '123 Main Street, City', 'Store address'],
      ['store_phone', '+1-234-567-8900', 'Store phone number'],
      ['tax_rate', '0.08', 'Default tax rate (8%)'],
      ['currency', 'USD', 'Default currency'],
      ['receipt_footer', 'Thank you for your business!', 'Receipt footer text']
    ];

    for (const [key, value, description] of settings) {
      await this.Setting.findOneAndUpdate(
        { key },
        { key, value, description },
        { upsert: true }
      );
    }
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        mongoose.disconnect().then(() => {
          console.log('Database connection closed');
          resolve();
        }).catch(reject);
      } else {
        resolve();
      }
    });
  }
}

// Create database instance
const dbInstance = new Database();

// Export both instance and models
module.exports = dbInstance;
module.exports.User = dbInstance.User;
module.exports.Category = dbInstance.Category;
module.exports.Product = dbInstance.Product;
module.exports.Customer = dbInstance.Customer;
module.exports.Sale = dbInstance.Sale;
module.exports.SaleItem = dbInstance.SaleItem;
module.exports.InventoryMovement = dbInstance.InventoryMovement;
module.exports.Setting = dbInstance.Setting;
