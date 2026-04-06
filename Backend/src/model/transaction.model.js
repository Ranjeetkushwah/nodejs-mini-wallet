const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['CREDIT', 'DEBIT']
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    required: true,
    enum: ['SUCCESS', 'FAILED'],
    default: 'SUCCESS'
  },
  referenceId: {
    type: String,
    required: true,
    index: true
  },
  failureReason: {
    type: String,
    required: false
  },
  balanceBefore: {
    type: Number,
    required: true
  },
  balanceAfter: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ referenceId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Transaction', transactionSchema);