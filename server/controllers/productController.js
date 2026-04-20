import Product from '../models/Product.js';
import { v2 as cloudinary } from 'cloudinary';

// @desc    Create new product listing
// @route   POST /api/products
// @access  Private (Vendor only)
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      price,
      stockQuantity,
      mandi,
    } = req.body;

    // Validate required fields
    if (!name || !category || !price || !stockQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Handle image uploads
    let imageUrls = [];
    if (req.files && req.files.images) {
      const images = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      
      if (images.length > 5) {
        return res.status(400).json({
          success: false,
          message: 'Maximum 5 images allowed',
        });
      }

      for (const image of images) {
        const result = await cloudinary.uploader.upload(image.tempFilePath, {
          folder: 'dngarhub/products',
        });
        imageUrls.push(result.secure_url);
      }
    }

    const product = await Product.create({
      vendor: req.user._id,
      name,
      category,
      description,
      price: parseFloat(price),
      stock: parseInt(stockQuantity),
      images: imageUrls,
      mandi: mandi || undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Product listing created successfully',
      product,
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating product listing',
    });
  }
};

// @desc    Get all active products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, city, search } = req.query;

    const filter = { status: 'active' };

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    if (city) filter['location.city'] = { $regex: city, $options: 'i' };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter)
      .populate('vendor', 'name email phone description isVerifiedSeller')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
    });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('vendor', 'name email phone description isVerifiedSeller');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Increment view count for everyone except the vendor viewing their own product
    const isOwner = req.user && product.vendor._id.toString() === req.user._id.toString();
    
    if (!isOwner) {
      product.views += 1;
      await product.save();
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
    });
  }
};

// @desc    Get vendor's own products
// @route   GET /api/products/vendor/my-products
// @access  Private (Vendor only)
export const getMyProducts = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const products = await Product.find({ vendor: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments({ vendor: req.user._id });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get my products error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your products',
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Vendor only - own products)
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check ownership
    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product',
      });
    }

    const {
      name,
      category,
      description,
      price,
      stockQuantity,
      existingImages,
    } = req.body;

    // Start with existing images from request
    let imageUrls = [];
    if (existingImages) {
      try {
        imageUrls = JSON.parse(existingImages);
      } catch (e) {
        imageUrls = [];
      }
    }

    // Handle new image uploads
    if (req.files && req.files.images) {
      const images = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      
      if (imageUrls.length + images.length > 5) {
        return res.status(400).json({
          success: false,
          message: 'Maximum 5 images allowed',
        });
      }

      for (const image of images) {
        const result = await cloudinary.uploader.upload(image.tempFilePath, {
          folder: 'dngarhub/products',
        });
        imageUrls.push(result.secure_url);
      }
    }

    // Update product
    product.name = name || product.name;
    product.category = category || product.category;
    product.description = description || product.description;
    product.price = price ? parseFloat(price) : product.price;
    product.stock = stockQuantity ? parseInt(stockQuantity) : product.stock;
    product.images = imageUrls;

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product',
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Vendor only - own products)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check ownership
    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this product',
      });
    }

    await Product.findByIdAndDelete(req.params.id);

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

// @desc    Update product stock
// @route   PUT /api/products/:id/stock
// @access  Private (Vendor only - own products)
export const updateStock = async (req, res) => {
  try {
    const { stockQuantity } = req.body;

    if (stockQuantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Stock quantity is required',
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check ownership
    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product',
      });
    }

    product.stockQuantity = parseInt(stockQuantity);
    product.inStock = product.stockQuantity > 0;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Stock updated successfully',
      product,
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating stock',
    });
  }
};
