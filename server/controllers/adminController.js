import Animal from '../models/Animal.js';
import User from '../models/User.js';
import Report from '../models/Report.js';
import Mandi from '../models/Mandi.js';
import Product from '../models/Product.js';

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res) => {
  try {
    // Use Promise.all to run all queries in parallel for speed
    const [
      totalPending,
      totalActive,
      totalSold,
      totalRejected,
      totalSellers,
      totalBuyers,
      totalVendors,
      revenueResult
    ] = await Promise.all([
      Animal.countDocuments({ status: 'pending' }),
      Animal.countDocuments({ status: 'active' }),
      Animal.countDocuments({ status: 'sold' }),
      Animal.countDocuments({ status: 'rejected' }),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'vendor' }),
      // Use aggregation to calculate total revenue efficiently
      Animal.aggregate([
        { $match: { status: 'sold' } },
        { $group: { _id: null, total: { $sum: '$price' } } }
      ])
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.status(200).json({
      success: true,
      stats: {
        listings: {
          pending: totalPending,
          active: totalActive,
          sold: totalSold,
          rejected: totalRejected,
        },
        users: {
          sellers: totalSellers,
          buyers: totalBuyers,
          vendors: totalVendors,
          total: totalSellers + totalBuyers + totalVendors,
        },
        revenue: totalRevenue,
      },
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching admin stats',
    });
  }
};

// @desc    Get all pending animal listings
// @route   GET /api/admin/pending-listings
// @access  Private/Admin
export const getPendingListings = async (req, res) => {
  try {
    const pendingAnimals = await Animal.find({ status: 'pending' })
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pendingAnimals.length,
      animals: pendingAnimals,
    });
  } catch (error) {
    console.error('Get pending listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching pending listings',
    });
  }
};

// @desc    Approve animal listing
// @route   PUT /api/admin/approve/:id
// @access  Private/Admin
export const approveAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal listing not found',
      });
    }

    if (animal.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve listing with status: ${animal.status}`,
      });
    }

    animal.status = 'active';
    await animal.save();

    res.status(200).json({
      success: true,
      message: 'Listing approved successfully',
      animal,
    });
  } catch (error) {
    console.error('Approve animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving listing',
    });
  }
};

// @desc    Reject animal listing
// @route   PUT /api/admin/reject/:id
// @access  Private/Admin
export const rejectAnimal = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a rejection reason',
      });
    }

    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal listing not found',
      });
    }

    if (animal.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject listing with status: ${animal.status}`,
      });
    }

    animal.status = 'rejected';
    animal.rejectionReason = reason;
    await animal.save();

    res.status(200).json({
      success: true,
      message: 'Listing rejected',
      animal,
    });
  } catch (error) {
    console.error('Reject animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting listing',
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments();

    res.status(200).json({
      success: true,
      count: users.length,
      users,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
    });
  }
};

// @desc    Ban/Unban user
// @route   PUT /api/admin/users/:id/ban
// @access  Private/Admin
export const toggleBanUser = async (req, res) => {
  try {
    const { action } = req.body; // 'ban' or 'unban'
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot ban admin users',
      });
    }

    user.status = action === 'ban' ? 'banned' : 'active';
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${action}ned successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Toggle ban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
    });
  }
};

// @desc    Verify/Unverify seller
// @route   PUT /api/admin/users/:id/verify
// @access  Private/Admin
export const toggleVerifyUser = async (req, res) => {
  try {
    const { verified } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.role !== 'seller' && user.role !== 'vendor') {
      return res.status(400).json({
        success: false,
        message: 'Only sellers and vendors can be verified',
      });
    }

    user.isVerifiedSeller = verified;
    await user.save();

    res.status(200).json({
      success: true,
      message: verified ? 'User verified successfully' : 'User unverified successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isVerifiedSeller: user.isVerifiedSeller,
      },
    });
  } catch (error) {
    console.error('Toggle verify user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating verification status',
    });
  }
};

// @desc    Get all reports
// @route   GET /api/admin/reports
// @access  Private/Admin
export const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
    });
  }
};

// @desc    Resolve report
// @route   PUT /api/admin/reports/:id/resolve
// @access  Private/Admin
export const resolveReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    report.status = 'resolved';
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report resolved successfully',
      report,
    });
  } catch (error) {
    console.error('Resolve report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resolving report',
    });
  }
};

// @desc    Dismiss report
// @route   PUT /api/admin/reports/:id/dismiss
// @access  Private/Admin
export const dismissReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      });
    }

    report.status = 'dismissed';
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report dismissed successfully',
      report,
    });
  } catch (error) {
    console.error('Dismiss report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error dismissing report',
    });
  }
};

// @desc    Get all mandis
// @route   GET /api/admin/mandis
// @access  Private/Admin
export const getAllMandis = async (req, res) => {
  try {
    const mandis = await Mandi.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: mandis.length,
      mandis,
    });
  } catch (error) {
    console.error('Get all mandis error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mandis',
    });
  }
};

// @desc    Create mandi
// @route   POST /api/admin/mandis
// @access  Private/Admin
export const createMandi = async (req, res) => {
  try {
    const { name, type, location, startDate, endDate, allowedCategories, isActive } = req.body;

    if (!name || !type || !startDate || !endDate || !allowedCategories || allowedCategories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const mandi = await Mandi.create({
      name,
      type,
      location: location || '',
      startDate,
      endDate,
      allowedCategories,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: 'Mandi created successfully',
      mandi,
    });
  } catch (error) {
    console.error('Create mandi error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating mandi',
    });
  }
};

// @desc    Update mandi
// @route   PUT /api/admin/mandis/:id
// @access  Private/Admin
export const updateMandi = async (req, res) => {
  try {
    const { name, type, location, startDate, endDate, allowedCategories, isActive } = req.body;

    const mandi = await Mandi.findById(req.params.id);

    if (!mandi) {
      return res.status(404).json({
        success: false,
        message: 'Mandi not found',
      });
    }

    if (name) mandi.name = name;
    if (type) mandi.type = type;
    if (location !== undefined) mandi.location = location;
    if (startDate) mandi.startDate = startDate;
    if (endDate) mandi.endDate = endDate;
    if (allowedCategories) mandi.allowedCategories = allowedCategories;
    if (isActive !== undefined) mandi.isActive = isActive;

    await mandi.save();

    res.status(200).json({
      success: true,
      message: 'Mandi updated successfully',
      mandi,
    });
  } catch (error) {
    console.error('Update mandi error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating mandi',
    });
  }
};

// @desc    Delete mandi
// @route   DELETE /api/admin/mandis/:id
// @access  Private/Admin
export const deleteMandi = async (req, res) => {
  try {
    const mandi = await Mandi.findById(req.params.id);

    if (!mandi) {
      return res.status(404).json({
        success: false,
        message: 'Mandi not found',
      });
    }

    await mandi.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Mandi deleted successfully',
    });
  } catch (error) {
    console.error('Delete mandi error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting mandi',
    });
  }
};

// @desc    Create a new report (for buyers/users)
// @route   POST /api/reports
// @access  Private
export const createReport = async (req, res) => {
  try {
    const { itemType, reportedItem, reason } = req.body;

    if (!itemType || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Item type and reason are required',
      });
    }

    // Support type doesn't need a reportedItem
    if (itemType !== 'support' && !reportedItem) {
      return res.status(400).json({
        success: false,
        message: 'Reported item ID is required for this type of report',
      });
    }

    const reportData = {
      reporter: req.user._id,
      itemType,
      reason,
    };

    // Only add reportedItem if it's not a support ticket
    if (itemType !== 'support' && reportedItem) {
      reportData.reportedItem = reportedItem;
    }

    const report = await Report.create(reportData);

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      data: report,
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting report',
    });
  }
};

// @desc    Get all animals
// @route   GET /api/admin/animals
// @access  Private/Admin
export const getAllAnimals = async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const skip = (page - 1) * limit;

    const animals = await Animal.find()
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Animal.countDocuments();

    res.status(200).json({
      success: true,
      animals,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get all animals error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching animals',
    });
  }
};

// @desc    Get all products
// @route   GET /api/admin/products
// @access  Private/Admin
export const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const skip = (page - 1) * limit;

    const products = await Product.find()
      .populate('vendor', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments();

    res.status(200).json({
      success: true,
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
    });
  }
};

// @desc    Delete animal
// @route   DELETE /api/admin/animals/:id
// @access  Private/Admin
export const deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal not found',
      });
    }

    await animal.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Animal deleted successfully',
    });
  } catch (error) {
    console.error('Delete animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting animal',
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
    });
  }
};

// @desc    Approve product
// @route   PUT /api/admin/products/:id/approve
// @access  Private/Admin
export const approveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (product.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve product with status: ${product.status}`,
      });
    }

    product.status = 'active';
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product approved successfully',
      product,
    });
  } catch (error) {
    console.error('Approve product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving product',
    });
  }
};

// @desc    Reject product
// @route   PUT /api/admin/products/:id/reject
// @access  Private/Admin
export const rejectProduct = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a rejection reason',
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (product.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject product with status: ${product.status}`,
      });
    }

    product.status = 'rejected';
    product.rejectionReason = reason;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product rejected successfully',
      product,
    });
  } catch (error) {
    console.error('Reject product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting product',
    });
  }
};
