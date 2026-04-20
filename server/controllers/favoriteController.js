import Favorite from '../models/Favorite.js';
import Animal from '../models/Animal.js';
import Product from '../models/Product.js';

// @desc    Get user's favorites
// @route   GET /api/favorites
// @access  Private
export const getFavorites = async (req, res) => {
  try {
    let favorites = await Favorite.findOne({ user: req.user.id });
    
    if (!favorites) {
      favorites = await Favorite.create({ user: req.user.id, items: [] });
    }

    res.json({
      success: true,
      favorites: favorites.items,
      count: favorites.items.length
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorites'
    });
  }
};

// @desc    Add item to favorites
// @route   POST /api/favorites
// @access  Private
export const addToFavorites = async (req, res) => {
  try {
    const { itemId, itemType } = req.body;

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

    let favorites = await Favorite.findOne({ user: req.user.id });

    if (!favorites) {
      favorites = await Favorite.create({ user: req.user.id, items: [] });
    }

    // Check if already favorited
    const alreadyFavorited = favorites.items.some(
      favItem => favItem.itemId.toString() === itemId && favItem.itemType === itemType
    );

    if (alreadyFavorited) {
      return res.status(400).json({
        success: false,
        message: 'Item already in favorites'
      });
    }

    // Add to favorites
    favorites.items.push({
      itemId,
      itemType,
      name: item.name || item.breed,
      price: item.price,
      image: item.images?.[0] || '',
      category: item.category
    });

    await favorites.save();

    res.json({
      success: true,
      message: 'Item added to favorites',
      favorites: favorites.items,
      count: favorites.items.length
    });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add to favorites'
    });
  }
};

// @desc    Remove item from favorites
// @route   DELETE /api/favorites/:itemId
// @access  Private
export const removeFromFavorites = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { itemType } = req.query;

    const favorites = await Favorite.findOne({ user: req.user.id });

    if (!favorites) {
      return res.status(404).json({
        success: false,
        message: 'Favorites not found'
      });
    }

    favorites.items = favorites.items.filter(
      item => !(item.itemId.toString() === itemId && item.itemType === itemType)
    );

    await favorites.save();

    res.json({
      success: true,
      message: 'Item removed from favorites',
      favorites: favorites.items,
      count: favorites.items.length
    });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from favorites'
    });
  }
};

// @desc    Toggle favorite (add/remove)
// @route   POST /api/favorites/toggle
// @access  Private
export const toggleFavorite = async (req, res) => {
  try {
    const { itemId, itemType } = req.body;

    if (!itemId || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and type are required'
      });
    }

    let favorites = await Favorite.findOne({ user: req.user.id });

    if (!favorites) {
      favorites = await Favorite.create({ user: req.user.id, items: [] });
    }

    // Check if already favorited
    const existingIndex = favorites.items.findIndex(
      favItem => favItem.itemId.toString() === itemId && favItem.itemType === itemType
    );

    if (existingIndex >= 0) {
      // Remove from favorites
      favorites.items.splice(existingIndex, 1);
      await favorites.save();

      return res.json({
        success: true,
        message: 'Item removed from favorites',
        action: 'removed',
        favorites: favorites.items,
        count: favorites.items.length
      });
    } else {
      // Add to favorites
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

      favorites.items.push({
        itemId,
        itemType,
        name: item.name || item.breed,
        price: item.price,
        image: item.images?.[0] || '',
        category: item.category
      });

      await favorites.save();

      return res.json({
        success: true,
        message: 'Item added to favorites',
        action: 'added',
        favorites: favorites.items,
        count: favorites.items.length
      });
    }
  } catch (error) {
    console.error('Error toggling favorite:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle favorite'
    });
  }
};

// @desc    Clear all favorites
// @route   DELETE /api/favorites
// @access  Private
export const clearFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.findOne({ user: req.user.id });

    if (!favorites) {
      return res.status(404).json({
        success: false,
        message: 'Favorites not found'
      });
    }

    favorites.items = [];
    await favorites.save();

    res.json({
      success: true,
      message: 'Favorites cleared',
      favorites: favorites.items
    });
  } catch (error) {
    console.error('Error clearing favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear favorites'
    });
  }
};
