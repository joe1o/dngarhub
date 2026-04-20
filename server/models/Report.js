import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reportedItem: {
    type: String,
    // User-provided ID, name, or identifier (not necessarily a valid ObjectId)
  },
  itemType: {
    type: String,
    required: true,
    enum: ['animal', 'user', 'product', 'support'],
  },
  reason: {
    type: String,
    required: [true, 'Reason is required'],
    maxlength: 1000,
  },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'dismissed'],
    default: 'pending',
  },
  adminNotes: {
    type: String,
    maxlength: 500,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Report = mongoose.model('Report', reportSchema);

export default Report;
