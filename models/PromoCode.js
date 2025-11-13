const mongoose = require('mongoose');

const promoCodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Promo kod kiritilishi shart'],
    unique: true,
    trim: true,
    uppercase: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0
  },
  minOrderTotal: {
    type: Number,
    default: 0,
    min: 0
  },
  maxDiscountAmount: {
    type: Number,
    default: null,
    min: 0
  },
  usageLimit: {
    type: Number,
    default: null,
    min: 1
  },
  usageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  expiresAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

promoCodeSchema.methods.isValid = function (orderTotal = 0) {
  if (!this.isActive) {
    return { valid: false, reason: 'Promo kod faol emas' };
  }

  if (this.expiresAt && this.expiresAt < new Date()) {
    return { valid: false, reason: 'Promo kod muddati tugagan' };
  }

  if (this.usageLimit && this.usageCount >= this.usageLimit) {
    return { valid: false, reason: 'Promo kod ishlatilish limiti tugagan' };
  }

  if (orderTotal < this.minOrderTotal) {
    return {
      valid: false,
      reason: `Promo kodni qo'llash uchun minimal buyurtma summasi ${this.minOrderTotal} so'm`
    };
  }

  return { valid: true };
};

promoCodeSchema.methods.calculateDiscount = function (orderTotal = 0) {
  let discount = 0;

  if (this.discountType === 'percentage') {
    discount = (orderTotal * this.discountValue) / 100;
    if (this.maxDiscountAmount) {
      discount = Math.min(discount, this.maxDiscountAmount);
    }
  } else {
    discount = this.discountValue;
  }

  discount = Math.min(discount, orderTotal);

  return discount;
};

module.exports = mongoose.model('PromoCode', promoCodeSchema);

