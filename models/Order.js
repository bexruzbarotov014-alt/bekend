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
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  promoCode: {
    type: String,
    default: null
  },
  promoCodeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PromoCode',
    default: null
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
orderSchema.pre('validate', function(next) {
  if (this.isNew && !this.orderNumber) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    this.orderNumber = `ORD-${timestamp}-${random}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);