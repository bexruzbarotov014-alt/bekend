const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Agar user ro'yxatdan o'tmagan bo'lsa
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: false
  },
  type: {
    type: String,
    enum: ['order_confirmed', 'order_shipped', 'order_delivered', 'order_cancelled', 'promotion', 'system'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed, // Qo'shimcha ma'lumotlar
    default: {}
  },
  read: {
    type: Boolean,
    default: false
  },
  phone: {
    type: String, // Agar user ro'yxatdan o'tmagan bo'lsa
    required: false
  },
  email: {
    type: String, // Agar user ro'yxatdan o'tmagan bo'lsa
    required: false
  }
}, {
  timestamps: true
});

// Index qo'shish
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ phone: 1, createdAt: -1 });
notificationSchema.index({ read: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
