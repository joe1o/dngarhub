import mongoose from 'mongoose';

const mandiSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Mandi name is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['eid', 'horse', 'bird', 'fish', 'adoption', 'general'],
    required: [true, 'Mandi type is required'],
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
  },
  allowedCategories: {
    type: [String],
    default: [],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  description: {
    type: String,
    maxlength: 500,
  },
  location: {
    type: String,
    default: '',
    trim: true,
  },
  bannerImage: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Validate end date is after start date
mandiSchema.pre('save', function(next) {
  if (this.endDate <= this.startDate) {
    next(new Error('End date must be after start date'));
  }
  next();
});

const Mandi = mongoose.model('Mandi', mandiSchema);

export default Mandi;
