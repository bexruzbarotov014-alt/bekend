// routes/products.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadMultipleToUploadcare } = require('../utils/uploadcare');

// Barcha mahsulotlarni olish (pagination, filter, search)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 12, category, minPrice, maxPrice, search, sort = '-createdAt' } = req.query;
    
    // Filter qurish
    const filter = {};
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    
    if (search) {
      // Text index yo'q bo'lsa ham ishlashi uchun regex ishlatamiz
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Pagination
    const skip = (page - 1) * limit;
    
    // Ma'lumotlarni olish
    const products = await Product.find(filter)
      .sort(sort)
      .limit(Number(limit))
      .skip(skip);
    
    const total = await Product.countDocuments(filter);
    
    res.json({
      products,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Bitta mahsulotni ID bo'yicha olish
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Mahsulot topilmadi' });
    }
    
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Yangi mahsulot qo'shish (Admin)
router.post('/', authMiddleware, upload.array('images', 5), async (req, res) => {
  try {
    const { name, brand, category, description, volume, alcoholPercent, price, discountPercent, inStock } = req.body;
    
    // Rasmlarni Uploadcare ga yuklash
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      console.log(`📤 ${req.files.length} ta rasm yuklanmoqda...`);
      try {
        const uploadResults = await uploadMultipleToUploadcare(req.files);
        imageUrls = uploadResults.map(result => result.url);
        console.log(`✅ ${imageUrls.length} ta rasm muvaffaqiyatli yuklandi`);
        console.log('📸 Rasm URL\'lari:', imageUrls);
      } catch (uploadError) {
        console.error('❌ Rasm yuklashda xatolik:', uploadError);
        // Yuklangan fayllarni tozalash
        if (req.files && req.files.length > 0) {
          req.files.forEach(file => {
            const fs = require('fs');
            if (fs.existsSync(file.path)) {
              fs.unlinkSync(file.path);
            }
          });
        }
        return res.status(500).json({ 
          message: 'Rasm yuklashda xatolik', 
          error: uploadError.message 
        });
      }
    } else {
      console.log('⚠️  Hech qanday rasm yuklanmadi');
    }
    
    const product = new Product({
      name,
      brand,
      category,
      description,
      volume: Number(volume),
      alcoholPercent: Number(alcoholPercent),
      price: Number(price),
      discountPercent: Number(discountPercent) || 0,
      inStock: Number(inStock),
      images: imageUrls
    });
    
    console.log('💾 Mahsulot saqlanmoqda, rasmlar:', product.images);
    
    await product.save();
    
    res.status(201).json({ 
      message: 'Mahsulot muvaffaqiyatli qo\'shildi', 
      product 
    });
  } catch (err) {
    res.status(400).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Mahsulotni yangilash (Admin)
router.put('/:id', authMiddleware, upload.array('images', 5), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Mahsulot topilmadi' });
    }
    
    // Yangi rasmlar yuklangan bo'lsa
    if (req.files && req.files.length > 0) {
      try {
        const uploadResults = await uploadMultipleToUploadcare(req.files);
        const newImageUrls = uploadResults.map(result => result.url);
        
        // Eski rasmlarni saqlash yoki yangi rasmlarni qo'shish
        if (req.body.replaceImages === 'true') {
          // Eski rasmlarni almashtirish
          product.images = newImageUrls;
        } else {
          // Yangi rasmlarni qo'shish
          product.images = [...product.images, ...newImageUrls];
        }
      } catch (uploadError) {
        return res.status(500).json({ 
          message: 'Rasm yuklashda xatolik', 
          error: uploadError.message 
        });
      }
    }
    
    // Boshqa maydonlarni yangilash
    const { name, brand, category, description, volume, alcoholPercent, price, discountPercent, inStock, images } = req.body;
    
    if (name) product.name = name;
    if (brand) product.brand = brand;
    if (category) product.category = category;
    if (description) product.description = description;
    if (volume) product.volume = Number(volume);
    if (alcoholPercent !== undefined) product.alcoholPercent = Number(alcoholPercent);
    if (price) product.price = Number(price);
    if (discountPercent !== undefined) product.discountPercent = Number(discountPercent);
    if (inStock !== undefined) product.inStock = Number(inStock);
    
    // Agar images JSON string bo'lsa (frontend'dan kelgan)
    if (images && typeof images === 'string') {
      try {
        product.images = JSON.parse(images);
      } catch (e) {
        // JSON parse qila olmasa, e'tibor bermaymiz
      }
    } else if (images && Array.isArray(images)) {
      product.images = images;
    }
    
    await product.save();
    
    res.json({ 
      message: 'Mahsulot muvaffaqiyatli yangilandi', 
      product 
    });
  } catch (err) {
    res.status(400).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Mahsulotni o'chirish (Admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Mahsulot topilmadi' });
    }
    
    res.json({ message: 'Mahsulot muvaffaqiyatli o\'chirildi' });
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Kategoriya bo'yicha mahsulotlar soni
router.get('/stats/categories', async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' }
        }
      }
    ]);
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

module.exports = router;