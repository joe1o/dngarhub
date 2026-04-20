import mongoose from 'mongoose';

const favoriteItemSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'itemType'
  },
  itemType: {
    type: String,
    required: true,
    enum: ['Animal', 'Product']
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  image: {
    type: String
  },
  category: {
    type: String
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const favoriteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [favoriteItemSchema]
}, {
  timestamps: true
});

const Favorite = mongoose.model('Favorite', favoriteSchema);

export default Favorite;
