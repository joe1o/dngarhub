import Animal from '../models/Animal.js';
import { cloudinary } from '../config/cloudinary.js';
import fileUpload from 'express-fileupload';

// @desc    Create new animal listing
// @route   POST /api/animals
// @access  Private (Seller only)
export const createAnimal = async (req, res) => {
  try {
    const {
      category,
      breed,
      age,
      gender,
      weight,
      price,
      location,
      description,
      medicalCondition,
      additionalInfo,
      mandi,
      AI_Tags,
    } = req.body;

    // Validation
    if (!category || !breed || !age || !gender || !weight || !price || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Handle image uploads
    let imageUrls = [];
    let videoUrls = [];

    if (req.files) {
      // Upload images to Cloudinary
      if (req.files.images) {
        const images = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
        
        if (images.length > 5) {
          return res.status(400).json({
            success: false,
            message: 'Maximum 5 images allowed',
          });
        }

        for (const image of images) {
          const result = await cloudinary.uploader.upload(image.tempFilePath, {
            folder: 'dngarhub/animals',
            resource_type: 'image',
          });
          imageUrls.push(result.secure_url);
        }
      }

      // Upload video to Cloudinary
      if (req.files.video) {
        const video = req.files.video;
        const result = await cloudinary.uploader.upload(video.tempFilePath, {
          folder: 'dngarhub/animals',
          resource_type: 'video',
        });
        videoUrls.push(result.secure_url);
      }
    }

    // Create animal listing
    const animal = await Animal.create({
      seller: req.user._id,
      category,
      breed,
      age,
      gender,
      weight,
      price,
      location: typeof location === 'string' && location.startsWith('{') 
        ? JSON.parse(location) 
        : { city: location },
      images: imageUrls,
      videos: videoUrls,
      description,
      medicalCondition,
      additionalInfo,
      mandi: mandi || undefined,
      AI_Tags: AI_Tags ? (typeof AI_Tags === 'string' ? JSON.parse(AI_Tags) : AI_Tags) : undefined,
      status: 'pending', // Requires admin approval
    });

    res.status(201).json({
      success: true,
      message: 'Animal listing created successfully. Awaiting admin approval.',
      animal,
    });
  } catch (error) {
    console.error('Create animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating animal listing',
      error: error.message,
    });
  }
};

// @desc    Get all approved animals with filters
// @route   GET /api/animals
// @access  Public
export const getAnimals = async (req, res) => {
  try {
    const {
      category,
      breed,
      minPrice,
      maxPrice,
      minAge,
      maxAge,
      gender,
      city,
      search,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    // Build query
    const query = { status: 'active' }; // Only show approved animals

    if (category) query.category = category;
    if (breed) query.breed = new RegExp(breed, 'i');
    if (gender) query.gender = gender;
    if (city) query['location.city'] = new RegExp(city, 'i');
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = Number(minAge);
      if (maxAge) query.age.$lte = Number(maxAge);
    }

    if (search) {
      query.$or = [
        { breed: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'location.city': new RegExp(search, 'i') },
      ];
    }

    // Sort options
    let sortOption = {};
    if (sort === 'price_asc') sortOption.price = 1;
    else if (sort === 'price_desc') sortOption.price = -1;
    else if (sort === 'newest') sortOption.createdAt = -1;
    else if (sort === 'oldest') sortOption.createdAt = 1;
    else sortOption.createdAt = -1; // Default: newest first

    // Pagination
    const skip = (page - 1) * limit;

    const animals = await Animal.find(query)
      .populate('seller', 'name email phone location profilePicture isVerifiedSeller description')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const total = await Animal.countDocuments(query);

    res.status(200).json({
      success: true,
      count: animals.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      animals,
    });
  } catch (error) {
    console.error('Get animals error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching animals',
      error: error.message,
    });
  }
};

// @desc    Get single animal by ID
// @route   GET /api/animals/:id
// @access  Public
export const getAnimalById = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id)
      .populate('seller', 'name email phone location profilePicture isVerifiedSeller description');

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal not found',
      });
    }

    // Increment view count for everyone (guests and all user types)
    // Only skip if it's the seller viewing their own listing
    const isOwner = req.user && animal.seller._id.toString() === req.user._id.toString();
    
    if (!isOwner) {
      animal.views += 1;
      await animal.save();
    }

    res.status(200).json({
      success: true,
      animal,
    });
  } catch (error) {
    console.error('Get animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching animal',
      error: error.message,
    });
  }
};

// @desc    Update animal listing
// @route   PUT /api/animals/:id
// @access  Private (Owner only)
export const updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal not found',
      });
    }

    // Check ownership
    if (animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this listing',
      });
    }

    // Prepare update data
    const updateData = { ...req.body };
    
    // Parse location if it's a string
    if (updateData.location && typeof updateData.location === 'string') {
      try {
        updateData.location = JSON.parse(updateData.location);
      } catch (e) {
        updateData.location = { city: updateData.location };
      }
    }

    // Parse AI_Tags if it's a string
    if (updateData.AI_Tags && typeof updateData.AI_Tags === 'string') {
      try {
        updateData.AI_Tags = JSON.parse(updateData.AI_Tags);
      } catch (e) {
        delete updateData.AI_Tags;
      }
    }

    // Only reset status to pending if core details are changed (not just mandi)
    // Check if only mandi is being updated
    const changedFields = Object.keys(updateData).filter(key => key !== 'mandi');
    const onlyMandiChanged = changedFields.length === 0 || (changedFields.length === 1 && changedFields[0] === 'mandi');
    
    if (!onlyMandiChanged) {
      // Reset status to pending after significant edit
      updateData.status = 'pending';
    }

    // Update fields
    const updatedAnimal = await Animal.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Animal updated successfully. Awaiting admin approval.',
      animal: updatedAnimal,
    });
  } catch (error) {
    console.error('Update animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating animal',
      error: error.message,
    });
  }
};

// @desc    Delete animal listing
// @route   DELETE /api/animals/:id
// @access  Private (Owner only)
export const deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal not found',
      });
    }

    // Check ownership
    if (animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing',
      });
    }

    await animal.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Animal listing deleted successfully',
    });
  } catch (error) {
    console.error('Delete animal error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting animal',
      error: error.message,
    });
  }
};

// @desc    Mark animal as sold
// @route   PUT /api/animals/:id/sold
// @access  Private (Owner only)
export const markAsSold = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: 'Animal not found',
      });
    }

    // Check ownership
    if (animal.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this listing',
      });
    }

    animal.status = 'sold';
    await animal.save();

    res.status(200).json({
      success: true,
      message: 'Animal marked as sold',
      animal,
    });
  } catch (error) {
    console.error('Mark as sold error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking animal as sold',
      error: error.message,
    });
  }
};

// @desc    Get seller's own animals
// @route   GET /api/animals/seller/my-listings
// @access  Private (Seller only)
export const getSellerAnimals = async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;
    
    const query = { seller: req.user._id };
    if (status) query.status = status;

    const animals = await Animal.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Animal.countDocuments(query);

    // Count by status
    const counts = {
      active: await Animal.countDocuments({ seller: req.user._id, status: 'active' }),
      pending: await Animal.countDocuments({ seller: req.user._id, status: 'pending' }),
      sold: await Animal.countDocuments({ seller: req.user._id, status: 'sold' }),
      rejected: await Animal.countDocuments({ seller: req.user._id, status: 'rejected' }),
    };

    res.status(200).json({
      success: true,
      count: animals.length,
      counts,
      animals,
    });
  } catch (error) {
    console.error('Get seller animals error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your listings',
      error: error.message,
    });
  }
};
