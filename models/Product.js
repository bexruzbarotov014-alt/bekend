// models/Product.js
const mongoose = require('mongoose');

const normalizeUploadcareUrl = (value) => {
  if (!value || typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();

  // Agar javob JSON bo'lsa yoki URL ichida JSON bo'lsa
  const fileMatch = trimmed.match(/"file"\s*:\s*"([^"]+)"/);
  if (fileMatch) {
    return `https://ucarecdn.com/${fileMatch[1]}/`;
  }

  // Agar faqat UUID bo'lsa
  const uuidMatch = trimmed.match(/^[0-9a-fA-F-]{36}$/);
  if (uuidMatch) {
    return `https://ucarecdn.com/${trimmed}/`;
  }

  // Agar URL bo'lsa va oxirida bir nechta / bo'lsa, bitta / qoldiramiz
  if (trimmed.startsWith('http')) {
    return trimmed.replace(/\/+$/, '/') || trimmed;
  }

  return trimmed;
};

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

// Saqlashdan oldin rasmlar URL larini normalizatsiya qilish
productSchema.pre('validate', function(next) {
  if (Array.isArray(this.images)) {
    this.images = this.images
      .map(normalizeUploadcareUrl)
      .filter(Boolean);
  }
  next();
});

// JSON serialize qilganda virtual fieldlarni ham qaytarish
productSchema.set('toJSON', { 
  virtuals: true,
  transform: (_, ret) => {
    if (Array.isArray(ret.images)) {
      ret.images = ret.images
        .map(normalizeUploadcareUrl)
        .filter(Boolean);
    }
    return ret;
  }
});
productSchema.set('toObject', { 
  virtuals: true,
  transform: (_, ret) => {
    if (Array.isArray(ret.images)) {
      ret.images = ret.images
        .map(normalizeUploadcareUrl)
        .filter(Boolean);
    }
    return ret;
  }
});

module.exports = mongoose.model('Product', productSchema);