const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ACCUser',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  note: {
    type: String,
    trim: true,
    default: ''
  },
  source: {
    type: String,
    enum: ['daily', 'old', null],
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Model name and collection name both prefixed with ACC as requested
module.exports = mongoose.model('ACCTransaction', transactionSchema, 'ACC_transactions');
