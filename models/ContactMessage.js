const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Ism kiritilishi shart']
  },
  phone: {
    type: String,
    required: [true, 'Telefon raqam kiritilishi shart']
  },
  email: {
    type: String,
    required: [true, 'Email kiritilishi shart']
  },
  subject: {
    type: String,
    required: [true, 'Mavzu kiritilishi shart']
  },
  message: {
    type: String,
    required: [true, 'Xabar matni kiritilishi shart']
  },
  status: {
    type: String,
    enum: ['pending', 'answered'],
    default: 'pending'
  },
  response: {
    type: String,
    default: ''
  },
  respondedAt: {
    type: Date
  },
  respondedBy: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ContactMessage', contactMessageSchema);

