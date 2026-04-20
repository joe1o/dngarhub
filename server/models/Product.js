import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['feed', 'medicine', 'equipment', 'accessory', 'other', 'livestock_feed'],
    required: [true, 'Category is required'],
  },
  subcategory: {
    type: String,
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: 0,
    default: 0,
  },
  images: {
    type: [String],
    validate: [arrayLimit, 'Cannot upload more than 5 images'],
  },
  description: {
    type: String,
    maxlength: 1000,
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'sold', 'rejected', 'inactive'],
    default: 'active',
  },
  rejectionReason: {
    type: String,
  },
  mandi: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mandi',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

function arrayLimit(val) {
  return val.length <= 5;
}

const Product = mongoose.model('Product', productSchema);

export default Product;
