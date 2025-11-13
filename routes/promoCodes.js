const express = require('express');
const router = express.Router();
const PromoCode = require('../models/PromoCode');
const authMiddleware = require('../middleware/auth');

const normalizeCode = (code = '') => code.trim().toUpperCase();

// Admin: barcha promo kodlar
router.get('/', authMiddleware, async (req, res) => {
  try {
    const promos = await PromoCode.find()
      .sort({ createdAt: -1 });

    res.json({ promos });
  } catch (error) {
    res.status(500).json({
      message: 'Promo kodlar ro\'yxatini olishda xatolik',
      error: error.message
    });
  }
});

// Admin: promo kod yaratish
router.post('/', authMiddleware, async (req, res) => {
  try {
    const data = req.body;
    data.code = normalizeCode(data.code);

    const exists = await PromoCode.findOne({ code: data.code });
    if (exists) {
      return res.status(400).json({ message: 'Bu promo kod allaqachon mavjud' });
    }

    const promo = new PromoCode(data);
    await promo.save();

    res.status(201).json({
      message: 'Promo kod yaratildi',
      promo
    });
  } catch (error) {
    res.status(400).json({
      message: 'Promo kod yaratishda xatolik',
      error: error.message
    });
  }
});

// Admin: promo kodni yangilash
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const data = req.body;

    if (data.code) {
      data.code = normalizeCode(data.code);

      const exists = await PromoCode.findOne({
        code: data.code,
        _id: { $ne: req.params.id }
      });
      if (exists) {
        return res.status(400).json({ message: 'Bu promo kod allaqachon mavjud' });
      }
    }

    const promo = await PromoCode.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!promo) {
      return res.status(404).json({ message: 'Promo kod topilmadi' });
    }

    res.json({
      message: 'Promo kod yangilandi',
      promo
    });
  } catch (error) {
    res.status(400).json({
      message: 'Promo kodni yangilashda xatolik',
      error: error.message
    });
  }
});

// Admin: promo kodni o'chirish
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const promo = await PromoCode.findByIdAndDelete(req.params.id);

    if (!promo) {
      return res.status(404).json({ message: 'Promo kod topilmadi' });
    }

    res.json({ message: 'Promo kod o\'chirildi' });
  } catch (error) {
    res.status(500).json({
      message: 'Promo kodni o\'chirishda xatolik',
      error: error.message
    });
  }
});

// Public: promo kodni tekshirish
router.post('/validate', async (req, res) => {
  try {
    const { code, orderTotal = 0 } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Promo kod kiritilmadi' });
    }

    const promo = await PromoCode.findOne({ code: normalizeCode(code) });

    if (!promo) {
      return res.status(404).json({ message: 'Promo kod topilmadi' });
    }

    const { valid, reason } = promo.isValid(orderTotal);

    if (!valid) {
      return res.status(400).json({ message: reason });
    }

    const discount = promo.calculateDiscount(orderTotal);

    res.json({
      promo: {
        id: promo._id,
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        maxDiscountAmount: promo.maxDiscountAmount,
        minOrderTotal: promo.minOrderTotal
      },
      discount
    });
  } catch (error) {
    res.status(500).json({
      message: 'Promo kodni tekshirishda xatolik',
      error: error.message
    });
  }
});

module.exports = router;

