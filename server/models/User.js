import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false, // Don't return password by default
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
  },
  phoneVerified: {
    type: Boolean,
    default: false,
  },
  address: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
    maxlength: 500,
  },
  role: {
    type: String,
    enum: ['buyer', 'seller', 'vendor', 'admin'],
    default: 'buyer',
  },
  isVerifiedSeller: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['active', 'banned'],
    default: 'active',
  },
  location: {
    city: String,
    coordinates: {
      lat: Number,
      lng: Number,
    },
  },
  profilePicture: {
    type: String,
    default: '',
  },
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
