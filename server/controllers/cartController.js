import Cart from '../models/Cart.js';
import Animal from '../models/Animal.js';
import Product from '../models/Product.js';

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    res.json({
      success: true,
      cart,
      total: cart.calculateTotal(),
      itemCount: cart.getItemCount()
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cart'
    });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res) => {
  try {
    const { itemId, itemType, quantity = 1 } = req.body;

    if (!itemId || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and type are required'
      });
    }

    // Verify item exists
    let item;
    if (itemType === 'Animal') {
      item = await Animal.findById(itemId);
    } else if (itemType === 'Product') {
      item = await Product.findById(itemId);
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    // Check if item already in cart
    const existingItemIndex = cart.items.findIndex(
      cartItem => cartItem.itemId.toString() === itemId && cartItem.itemType === itemType
    );

    if (existingItemIndex >= 0) {
      // For animals, don't allow adding more than 1 (animals are unique)
      if (itemType === 'Animal') {
        return res.status(400).json({
          success: false,
          message: 'This animal is already in your cart. Each animal can only be added once.'
        });
      }
      // For products, update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item - animals always have quantity 1
      cart.items.push({
        itemId,
        itemType,
        quantity: itemType === 'Animal' ? 1 : quantity,
        price: item.price,
        name: item.name || item.breed,
        image: item.images?.[0] || '',
        category: item.category
      });
    }

    await cart.save();

    res.json({
      success: true,
      message: 'Item added to cart',
      cart,
      total: cart.calculateTotal(),
      itemCount: cart.getItemCount()
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart'
    });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
export const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { itemType, quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const itemIndex = cart.items.findIndex(
      item => item.itemId.toString() === itemId && item.itemType === itemType
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Animals cannot have quantity changed (always 1)
    if (itemType === 'Animal' && quantity !== 1) {
      return res.status(400).json({
        success: false,
        message: 'Animal quantity cannot be changed. Each animal is unique.'
      });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    res.json({
      success: true,
      message: 'Cart updated',
      cart,
      total: cart.calculateTotal(),
      itemCount: cart.getItemCount()
    });
  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update cart'
    });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
export const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { itemType } = req.query;

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    cart.items = cart.items.filter(
      item => !(item.itemId.toString() === itemId && item.itemType === itemType)
    );

    await cart.save();

    res.json({
      success: true,
      message: 'Item removed from cart',
      cart,
      total: cart.calculateTotal(),
      itemCount: cart.getItemCount()
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart'
    });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    cart.items = [];
    await cart.save();

    res.json({
      success: true,
      message: 'Cart cleared',
      cart
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cart'
    });
  }
};
