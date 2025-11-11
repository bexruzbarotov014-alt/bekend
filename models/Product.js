// models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Mahsulot nomi kiritilishi shart'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Brend kiritilishi shart'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Kategoriya kiritilishi shart'],
    enum: ['vino', 'pivo', 'aroq', 'viski', 'konyak', 'likyor', 'boshqa']
  },
  description: {
    type: String,
    required: [true, 'Tavsif kiritilishi shart']
  },
  volume: {
    type: Number,
    required: [true, 'Hajm kiritilishi shart']
  },
  alcoholPercent: {
    type: Number,
    required: [true, 'Spirt foizi kiritilishi shart'],
    min: 0,
    max: 100
  },
  price: {
    type: Number,
    required: [true, 'Narx kiritilishi shart'],
    min: 0
  },
  discountPercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  images: [{
    type: String
  }],
  inStock: {
    type: Number,
    required: [true, 'Ombordagi miqdor kiritilishi shart'],
    min: 0,
    default: 0
  }
}, {
  timestamps: true
});

// Virtual field - chegirma bilan narx
productSchema.virtual('finalPrice').get(function() {
  if (this.discountPercent > 0) {
    return this.price - (this.price * this.discountPercent / 100);
  }
  return this.price;
});

// Qidiruv uchun text index
productSchema.index({ name: 'text', brand: 'text', description: 'text' });

// JSON serialize qilganda virtual fieldlarni ham qaytarish
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);