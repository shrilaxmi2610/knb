const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  accountNumber: {
    type: String,
    unique: true,
    required: true
  },
  accountType: {
    type: String,
    enum: ['Savings', 'Current'],
    default: 'Savings'
  },
  balance: {
    type: Number,
    default: 10000,
    min: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate a unique 10-digit account number
userSchema.statics.generateAccountNumber = async function () {
  let accountNumber;
  let exists = true;
  while (exists) {
    accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    exists = await this.findOne({ accountNumber });
  }
  return accountNumber;
};

module.exports = mongoose.model('User', userSchema);
