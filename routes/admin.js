// routes/admin.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const authMiddleware = require('../middleware/auth');

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validatsiya
    if (!username || !password) {
      return res.status(400).json({ message: 'Username va parol kiritilishi shart' });
    }
    
    // Adminni topish
    const admin = await Admin.findOne({ username });
    
    if (!admin) {
      return res.status(401).json({ message: 'Username yoki parol noto\'g\'ri' });
    }
    
    // Parolni tekshirish
    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({ message: 'Username yoki parol noto\'g\'ri' });
    }
    
    // JWT token yaratish
    const jwtSecret = process.env.JWT_SECRET;
    
    // JWT_SECRET tekshiruvi
    if (!jwtSecret) {
      console.error('❌ JWT_SECRET topilmadi! .env faylida JWT_SECRET ni belgilang.');
      return res.status(500).json({ 
        message: 'Server sozlamasi noto\'g\'ri', 
        error: 'JWT_SECRET topilmadi' 
      });
    }
    
    // Default qiymatlarni tekshirish
    const defaultSecrets = [
      'your_secret_key_here',
      'your_super_secret_jwt_key_change_this_in_production',
      'change_this_secret_key'
    ];
    
    if (defaultSecrets.includes(jwtSecret)) {
      console.warn('⚠️  JWT_SECRET default qiymatda! Production\'da xavfsiz secret key ishlating!');
      if (process.env.NODE_ENV === 'production') {
        console.error('❌ Production\'da default JWT_SECRET ishlatilmoqda! Bu xavfsizlik muammosi!');
        return res.status(500).json({ 
          message: 'Server sozlamasi noto\'g\'ri', 
          error: 'Production\'da default JWT_SECRET ishlatilmaydi' 
        });
      }
    }
    
    // Token yaratish
    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role },
      jwtSecret,
      { expiresIn: '7d' }
    );
    
    res.json({
      message: 'Muvaffaqiyatli kirdingiz',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        role: admin.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Admin ro'yxatdan o'tkazish (faqat development uchun)
router.post('/register', async (req, res) => {
  try {
    // Production'da bu endpoint o'chirilishi kerak
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ message: 'Bu endpoint production da ishlamaydi' });
    }
    
    const { username, password } = req.body;
    
    // Validatsiya
    if (!username || !password) {
      return res.status(400).json({ message: 'Username va parol kiritilishi shart' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak' });
    }
    
    // Mavjud adminni tekshirish
    const existingAdmin = await Admin.findOne({ username });
    
    if (existingAdmin) {
      return res.status(400).json({ message: 'Bu username band qilingan' });
    }
    
    // Yangi admin yaratish
    const admin = new Admin({
      username,
      password
    });
    
    await admin.save();
    
    res.status(201).json({
      message: 'Admin muvaffaqiyatli yaratildi',
      admin: {
        id: admin._id,
        username: admin.username,
        role: admin.role
      }
    });
  } catch (err) {
    res.status(400).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Adminning o'z profilini ko'rish
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    
    if (!admin) {
      return res.status(404).json({ message: 'Admin topilmadi' });
    }
    
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Tokenni tekshirish
router.get('/verify', authMiddleware, (req, res) => {
  res.json({ 
    valid: true, 
    admin: req.admin 
  });
});

module.exports = router;