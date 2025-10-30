const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Mock products data
const mockProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    price: 99.99,
    description: 'High-quality wireless headphones with noise cancellation',
    category: 'Electronics',
    image: '/images/headphones.jpg'

  },
  {
    name: 'Smartphone Pro',
    price: 699.99,
    description: 'Latest smartphone with advanced camera and processing',
    category: 'Electronics',
    image: 'https://via.placeholder.com/300x300?text=Smartphone'
  },
  {
    name: 'Gaming Laptop',
    price: 1299.99,
    description: 'Powerful laptop for gaming and professional work',
    category: 'Electronics',
    image: 'https://via.placeholder.com/300x300?text=Laptop'
  },
  {
    name: 'Designer Coffee Mug',
    price: 14.99,
    description: 'Ceramic coffee mug with elegant design',
    category: 'Home',
    image: 'https://via.placeholder.com/300x300?text=Coffee+Mug'
  },
  {
    name: 'LED Desk Lamp',
    price: 39.99,
    description: 'Modern LED desk lamp with adjustable brightness',
    category: 'Home',
    image: 'https://via.placeholder.com/300x300?text=Desk+Lamp'
  },
  {
    name: 'Cotton T-Shirt',
    price: 24.99,
    description: 'Comfortable cotton t-shirt in various colors',
    category: 'Clothing',
    image: 'https://via.placeholder.com/300x300?text=T-Shirt'
  },
  {
    name: 'Stainless Steel Water Bottle',
    price: 19.99,
    description: 'Durable stainless steel water bottle, keeps drinks cold for 24 hours',
    category: 'Sports',
    image: 'https://via.placeholder.com/300x300?text=Water+Bottle'
  },
  {
    name: 'Professional Backpack',
    price: 59.99,
    description: 'Durable backpack with laptop compartment and multiple pockets',
    category: 'Accessories',
    image: 'https://via.placeholder.com/300x300?text=Backpack'
  },
  {
    name: 'Wireless Mouse',
    price: 29.99,
    description: 'Ergonomic wireless mouse with precision tracking',
    category: 'Electronics',
    image: 'https://via.placeholder.com/300x300?text=Mouse'
  },
  {
    name: 'Desk Organizer',
    price: 34.99,
    description: 'Wooden desk organizer with multiple compartments',
    category: 'Office',
    image: 'https://via.placeholder.com/300x300?text=Desk+Organizer'
  }
];

// GET /api/products - Get all products
router.get('/', async (req, res) => {
  try {
    console.log('📦 Fetching products...');
    
    let products = await Product.find();
    
    // If no products exist, create mock data
    if (products.length === 0) {
      console.log('🆕 No products found, creating mock data...');
      products = await Product.insertMany(mockProducts);
      console.log(`✅ Created ${products.length} mock products`);
    }
    
    console.log(`📊 Returning ${products.length} products`);
    res.json({
      success: true,
      count: products.length,
      data: products
    });
    
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products',
      message: error.message
    });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      data: product
    });
    
  } catch (error) {
    console.error('❌ Error fetching product:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product',
      message: error.message
    });
  }
});

module.exports = router;