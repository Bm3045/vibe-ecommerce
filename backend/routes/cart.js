const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper function to get or create cart
const getOrCreateCart = async (sessionId) => {
  try {
    let cart = await Cart.findOne({ sessionId }).populate('items.productId');
    
    if (!cart) {
      cart = new Cart({ 
        sessionId, 
        items: [] 
      });
      await cart.save();
      console.log(`🆕 Created new cart for session: ${sessionId}`);
    }
    
    return cart;
  } catch (error) {
    console.error('❌ Error in getOrCreateCart:', error);
    throw error;
  }
};

// Helper function to validate session ID
const validateSessionId = (req, res) => {
  const sessionId = req.headers['session-id'] || 'default-session';
  
  if (!sessionId || sessionId.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'Session ID is required'
    });
  }
  
  return sessionId;
};

// GET /api/cart - Get cart with total
router.get('/', async (req, res) => {
  try {
    const sessionId = validateSessionId(req, res);
    
    console.log(`🛒 Fetching cart for session: ${sessionId}`);
    const cart = await getOrCreateCart(sessionId);
    
    const response = {
      success: true,
      data: {
        items: cart.items,
        total: cart.totalPrice,
        itemCount: cart.totalItems,
        sessionId: cart.sessionId
      }
    };
    
    console.log(`📊 Cart contains ${cart.totalItems} items, total: $${cart.totalPrice}`);
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error fetching cart:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch cart',
      message: error.message
    });
  }
});

// POST /api/cart - Add item to cart
router.post('/', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const sessionId = validateSessionId(req, res);
    
    console.log(`➕ Adding item to cart - Product: ${productId}, Qty: ${quantity}, Session: ${sessionId}`);
    
    // Validate input
    if (!productId) {
      return res.status(400).json({
        success: false,
        error: 'Product ID is required'
      });
    }
    
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be at least 1'
      });
    }
    
    // Validate product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    if (!product.inStock) {
      return res.status(400).json({
        success: false,
        error: 'Product is out of stock'
      });
    }
    
    let cart = await getOrCreateCart(sessionId);
    
    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId
    );
    
    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
      console.log(`📈 Updated quantity for product ${productId} to ${cart.items[existingItemIndex].quantity}`);
    } else {
      // Add new item
      cart.items.push({
        productId,
        quantity,
        name: product.name,
        price: product.price
      });
      console.log(`🆕 Added new product to cart: ${product.name}`);
    }
    
    await cart.save();
    
    const response = {
      success: true,
      message: existingItemIndex > -1 ? 'Item quantity updated' : 'Item added to cart',
      data: {
        items: cart.items,
        total: cart.totalPrice,
        itemCount: cart.totalItems,
        sessionId: cart.sessionId
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error adding item to cart:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to add item to cart',
      message: error.message
    });
  }
});

// DELETE /api/cart/:id - Remove item from cart
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sessionId = validateSessionId(req, res);
    
    console.log(`🗑️ Removing item from cart - Product: ${id}, Session: ${sessionId}`);
    
    const cart = await getOrCreateCart(sessionId);
    
    // Find item to get its name for logging
    const itemToRemove = cart.items.find(item => item.productId.toString() === id);
    
    if (!itemToRemove) {
      return res.status(404).json({
        success: false,
        error: 'Item not found in cart'
      });
    }
    
    // Remove item
    cart.items = cart.items.filter(item => item.productId.toString() !== id);
    
    await cart.save();
    
    console.log(`✅ Removed ${itemToRemove.name} from cart`);
    
    const response = {
      success: true,
      message: 'Item removed from cart',
      data: {
        items: cart.items,
        total: cart.totalPrice,
        itemCount: cart.totalItems,
        sessionId: cart.sessionId,
        removedItem: itemToRemove.name
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error removing item from cart:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to remove item from cart',
      message: error.message
    });
  }
});

// PUT /api/cart/:id - Update item quantity
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const sessionId = validateSessionId(req, res);
    
    console.log(`✏️ Updating item quantity - Product: ${id}, New Qty: ${quantity}, Session: ${sessionId}`);
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity (min 1) is required'
      });
    }
    
    const cart = await getOrCreateCart(sessionId);
    
    const itemIndex = cart.items.findIndex(item => item.productId.toString() === id);
    
    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Item not found in cart'
      });
    }
    
    // Update quantity
    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    
    console.log(`✅ Updated ${cart.items[itemIndex].name} quantity to ${quantity}`);
    
    const response = {
      success: true,
      message: 'Item quantity updated',
      data: {
        items: cart.items,
        total: cart.totalPrice,
        itemCount: cart.totalItems,
        sessionId: cart.sessionId
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error updating item quantity:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to update item quantity',
      message: error.message
    });
  }
});

// POST /api/cart/checkout - Mock checkout
router.post('/checkout', async (req, res) => {
  try {
    const { name, email } = req.body;
    const sessionId = validateSessionId(req, res);
    
    console.log(`💰 Processing checkout - Customer: ${name}, Session: ${sessionId}`);
    
    // Validate customer info
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: 'Name and email are required for checkout'
      });
    }
    
    if (!email.includes('@')) {
      return res.status(400).json({
        success: false,
        error: 'Valid email is required'
      });
    }
    
    const cart = await getOrCreateCart(sessionId);
    
    if (cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot checkout with empty cart'
      });
    }
    
    // Create mock receipt
    const receipt = {
      orderId: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      customer: { 
        name: name.trim(),
        email: email.toLowerCase().trim()
      },
      items: cart.items.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity
      })),
      total: cart.totalPrice,
      timestamp: new Date().toISOString(),
      status: 'completed',
      shippingAddress: '123 Mock Street, Demo City, DC 12345',
      paymentMethod: 'Mock Payment'
    };
    
    console.log(`✅ Checkout successful - Order: ${receipt.orderId}, Total: $${receipt.total}`);
    
    // Clear cart after successful checkout
    cart.items = [];
    await cart.save();
    console.log(`🛒 Cleared cart after successful checkout`);
    
    const response = {
      success: true,
      message: 'Checkout completed successfully',
      data: receipt
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error during checkout:', error);
    res.status(500).json({
      success: false,
      error: 'Checkout failed',
      message: error.message
    });
  }
});

// DELETE /api/cart - Clear entire cart
router.delete('/', async (req, res) => {
  try {
    const sessionId = validateSessionId(req, res);
    
    console.log(`🧹 Clearing entire cart for session: ${sessionId}`);
    
    const cart = await getOrCreateCart(sessionId);
    const itemCount = cart.totalItems;
    
    cart.items = [];
    await cart.save();
    
    console.log(`✅ Cleared ${itemCount} items from cart`);
    
    const response = {
      success: true,
      message: 'Cart cleared successfully',
      data: {
        items: [],
        total: 0,
        itemCount: 0,
        sessionId: cart.sessionId,
        clearedItems: itemCount
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error clearing cart:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear cart',
      message: error.message
    });
  }
});

module.exports = router;