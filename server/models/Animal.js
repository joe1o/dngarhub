import mongoose from 'mongoose';

const animalSchema = new mongoose.Schema({
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    enum: ['cow', 'goat', 'buffalo', 'sheep', 'camel', 'donkey', 'dog', 'cat', 'bird', 'fish', 'horse', 'exotic', 'rare_breed', 'other'],
    required: [true, 'Category is required'],
  },
  breed: {
    type: String,
    required: [true, 'Breed is required'],
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: 0,
  },
  gender: {
    type: String,
    enum: ['male', 'female'],
    required: [true, 'Gender is required'],
  },
  weight: {
    type: Number,
    required: [true, 'Weight is required'],
    min: 0,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  location: {
    city: {
      type: String,
      required: true,
    },
    address: String,
    coordinates: {
      lat: Number,
      lng: Number,
    },
  },
  images: {
    type: [String],
    validate: [arrayLimit, 'Cannot upload more than 5 images'],
  },
  videos: {
    type: [String],
    validate: [videoLimit, 'Cannot upload more than 1 video'],
  },
  description: {
    type: String,
    maxlength: 1000,
  },
  medicalCondition: {
    type: String,
    maxlength: 500,
  },
  additionalInfo: {
    type: String,
    maxlength: 500,
  },
  healthReports: {
    type: [String],
    default: [],
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'sold', 'rejected'],
    default: 'pending',
  },
  rejectionReason: {
    type: String,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  featuredUntil: {
    type: Date,
  },
  mandi: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mandi',
  },
  AI_Tags: {
    detectedBreed: String,
    estimatedWeight: Number,
    estimatedAge: Number,
    healthIssues: [String],
    colorDescription: String,
    confidenceScore: Number,
  },
  views: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Custom validators
function arrayLimit(val) {
  return val.length <= 5;
}

function videoLimit(val) {
  return val.length <= 1;
}

// Update the updatedAt field on save
animalSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Animal = mongoose.model('Animal', animalSchema);

export default Animal;
