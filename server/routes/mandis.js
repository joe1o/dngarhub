import express from 'express';
import Mandi from '../models/Mandi.js';
import Animal from '../models/Animal.js';
import Product from '../models/Product.js';

const router = express.Router();

// @desc    Get all active mandis (public route for buyers)
// @route   GET /api/mandis
// @access  Public
router.get('/', async (req, res) => {
  try {
    const mandis = await Mandi.find({ isActive: true })
      .sort({ startDate: -1 });

    res.status(200).json({
      success: true,
      mandis,
    });
  } catch (error) {
    console.error('Get mandis error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mandis',
    });
  }
});

// @desc    Get single mandi by ID
// @route   GET /api/mandis/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const mandi = await Mandi.findById(req.params.id);

    if (!mandi) {
      return res.status(404).json({
        success: false,
        message: 'Mandi not found',
      });
    }

    res.status(200).json({
      success: true,
      mandi,
    });
  } catch (error) {
    console.error('Get mandi error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mandi',
    });
  }
});

// @desc    Get mandi items (animals and products)
// @route   GET /api/mandis/:id/items
// @access  Public
router.get('/:id/items', async (req, res) => {
  try {
    const mandi = await Mandi.findById(req.params.id);

    if (!mandi) {
      return res.status(404).json({
        success: false,
        message: 'Mandi not found',
      });
    }

    // Fetch both animals and products for this mandi
    const [animals, products] = await Promise.all([
      Animal.find({ mandi: req.params.id, status: 'active' })
        .populate('seller', 'name email phone profilePicture isVerifiedSeller'),
      Product.find({ mandi: req.params.id, status: 'active' })
        .populate('vendor', 'name email phone profilePicture isVerifiedSeller')
    ]);

    res.status(200).json({
      success: true,
      animals,
      products,
    });
  } catch (error) {
    console.error('Get mandi items error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mandi items',
    });
  }
});

export default router;
