// routes/orders.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const PromoCode = require('../models/PromoCode');
const NotificationService = require('../utils/notificationService');
const authMiddleware = require('../middleware/auth');

// Yangi buyurtma yaratish
router.post('/', async (req, res) => {
  try {
    const { items, customer, promoCode } = req.body;
    
    // Validatsiya
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Buyurtma bo\'sh bo\'lishi mumkin emas' });
    }
    
    if (!customer || !customer.name || !customer.phone || !customer.address) {
      return res.status(400).json({ message: 'Mijoz ma\'lumotlari to\'liq emas' });
    }
    
    // Mahsulotlarni tekshirish va narxlarni hisoblash
    let subtotal = 0;
    let discount = 0;
    let appliedPromo = null;
    const orderItems = [];
    
    console.log('📦 Buyurtma qabul qilinmoqda...');
    console.log('📋 Items:', items.length);
    console.log('👤 Customer:', customer.name);
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product) {
        console.error(`❌ Mahsulot topilmadi: ${item.productId}`);
        return res.status(404).json({ 
          message: `Mahsulot topilmadi: ${item.name}` 
        });
      }
      
      if (product.inStock < item.quantity) {
        console.error(`❌ Omborda yetarli emas: ${product.name} - Mavjud: ${product.inStock}, Talab: ${item.quantity}`);
        return res.status(400).json({ 
          message: `${product.name} omborda yetarli emas. Mavjud: ${product.inStock}` 
        });
      }
      
      // Final narxni hisoblash (chegirma bilan)
      const finalPrice = product.discountPercent > 0
        ? product.price - (product.price * product.discountPercent / 100)
        : product.price;
      const itemTotal = finalPrice * item.quantity;
      subtotal += itemTotal;
      
      console.log(`✅ ${product.name} - ${item.quantity} x ${finalPrice} = ${itemTotal}`);
      
      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        price: finalPrice,
        image: product.images[0] || ''
      });
      
      // Ombordagi miqdorni kamaytirish
      product.inStock -= item.quantity;
      await product.save();
    }
    
    console.log(`💰 Jami narx (promo kodsiz): ${subtotal}`);

    // Promo kodni tekshirish
    if (promoCode) {
      const normalizedCode = promoCode.trim().toUpperCase();
      const promo = await PromoCode.findOne({ code: normalizedCode });

      if (!promo) {
        return res.status(400).json({ message: 'Promo kod topilmadi' });
      }

      const { valid, reason } = promo.isValid(subtotal);
      if (!valid) {
        return res.status(400).json({ message: reason });
      }

      discount = promo.calculateDiscount(subtotal);
      discount = Math.min(discount, subtotal);

      promo.usageCount += 1;
      await promo.save();

      appliedPromo = promo;
      console.log(`🎟 Promo kod qo'llandi: ${promo.code} - chegirma ${discount}`);
    }

    const totalPrice = Math.max(subtotal - discount, 0);

    console.log(`💰 Yakuniy narx: ${totalPrice}`);
    
    // Buyurtma yaratish
    const order = new Order({
      items: orderItems,
      subtotal,
      discount,
      totalPrice,
      promoCode: appliedPromo ? appliedPromo.code : null,
      promoCodeId: appliedPromo ? appliedPromo._id : null,
      customer
    });
    
    await order.save();
    
    console.log(`✅ Buyurtma yaratildi: ${order.orderNumber}`);
    
    // Bildirishnoma yuborish
    try {
      await NotificationService.sendOrderConfirmation(order, {
        phone: customer.phone,
        email: customer.email,
        userId: customer.userId || null
      });
      console.log(`📱 Bildirishnoma yuborildi: ${customer.phone}`);
    } catch (notificationError) {
      console.error('❌ Bildirishnoma yuborishda xatolik:', notificationError);
      // Bildirishnoma xatoligi buyurtma yaratishni to'xtatmasin
    }
    
    res.status(201).json({ 
      message: 'Buyurtma muvaffaqiyatli qabul qilindi',
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        totalPrice: order.totalPrice,
        promoCode: order.promoCode,
        customer: order.customer,
        status: order.status,
        createdAt: order.createdAt
      }
    });
  } catch (err) {
    res.status(400).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Barcha buyurtmalarni olish (Admin)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    const skip = (page - 1) * limit;
    
    const orders = await Order.find(filter)
      .sort('-createdAt')
      .limit(Number(limit))
      .skip(skip)
      .populate('items.productId', 'name brand');
    
    const total = await Order.countDocuments(filter);
    
    res.json({
      orders,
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

// Bitta buyurtmani olish (Admin)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.productId', 'name brand category');
    
    if (!order) {
      return res.status(404).json({ message: 'Buyurtma topilmadi' });
    }
    
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Buyurtma holatini o'zgartirish (Admin)
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['new', 'processing', 'delivered', 'canceled'].includes(status)) {
      return res.status(400).json({ message: 'Noto\'g\'ri holat' });
    }
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Buyurtma topilmadi' });
    }
    
    // Agar buyurtma bekor qilinsa, mahsulotlarni qaytarish
    if (status === 'canceled' && order.status !== 'canceled') {
      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (product) {
          product.inStock += item.quantity;
          await product.save();
        }
      }

      if (order.promoCodeId) {
        const promo = await PromoCode.findById(order.promoCodeId);
        if (promo && promo.usageCount > 0) {
          promo.usageCount -= 1;
          await promo.save();
        }
      }
    }
    
    order.status = status;
    await order.save();
    
    res.json({ 
      message: 'Buyurtma holati yangilandi',
      order 
    });
  } catch (err) {
    res.status(400).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

// Statistika (Admin)
router.get('/stats/dashboard', authMiddleware, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const newOrders = await Order.countDocuments({ status: 'new' });
    const processingOrders = await Order.countDocuments({ status: 'processing' });
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
    
    const totalRevenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    
    // Oxirgi 7 kunlik buyurtmalar
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentOrders = await Order.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    res.json({
      totalOrders,
      newOrders,
      processingOrders,
      deliveredOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      recentOrders
    });
  } catch (err) {
    res.status(500).json({ message: 'Xatolik yuz berdi', error: err.message });
  }
});

module.exports = router;