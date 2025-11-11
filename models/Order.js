// models/Order.js
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true
    },
    image: String
  }],
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  customer: {
    name: {
      type: String,
      required: [true, 'Ism kiritilishi shart'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Telefon raqam kiritilishi shart'],
      trim: true
    },
    address: {
      type: String,
      required: [true, 'Manzil kiritilishi shart'],
      trim: true
    },
    comment: {
      type: String,
      trim: true
    }
  },
  status: {
    type: String,
    enum: ['new', 'processing', 'delivered', 'canceled'],
    default: 'new'
  }
}, {
  timestamps: true
});

// Buyurtma raqamini avtomatik generatsiya qilish
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${Date.now()}-${count + 1}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);