// routes/notifications.js
const express = require('express');
const router = express.Router();
const NotificationService = require('../utils/notificationService');

// Telefon raqami bo'yicha bildirishnomalarni olish
router.get('/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const result = await NotificationService.getNotificationsByPhone(phone, page, limit);
    
    res.json(result);
  } catch (error) {
    console.error('❌ Bildirishnomalarni olishda xatolik:', error);
    res.status(500).json({ message: 'Xatolik yuz berdi', error: error.message });
  }
});

// O'qilmagan bildirishnomalar soni
router.get('/unread-count/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    
    const count = await NotificationService.getUnreadCount(null, phone);
    
    res.json({ count });
  } catch (error) {
    console.error('❌ O\'qilmagan bildirishnomalar sonini olishda xatolik:', error);
    res.status(500).json({ message: 'Xatolik yuz berdi', error: error.message });
  }
});

// Bildirishnomani o'qilgan deb belgilash
router.patch('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ message: 'Telefon raqami kerak' });
    }
    
    const notification = await NotificationService.markAsRead(id, null, phone);
    
    if (!notification) {
      return res.status(404).json({ message: 'Bildirishnoma topilmadi' });
    }
    
    res.json({ message: 'Bildirishnoma o\'qilgan deb belgilandi', notification });
  } catch (error) {
    console.error('❌ Bildirishnomani o\'qilgan deb belgilashda xatolik:', error);
    res.status(500).json({ message: 'Xatolik yuz berdi', error: error.message });
  }
});

// Barcha bildirishnomalarni o'qilgan deb belgilash
router.patch('/mark-all-read', async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ message: 'Telefon raqami kerak' });
    }
    
    const result = await NotificationService.markAllAsRead(null, phone);
    
    res.json({ 
      message: 'Barcha bildirishnomalar o\'qilgan deb belgilandi',
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('❌ Barcha bildirishnomalarni o\'qilgan deb belgilashda xatolik:', error);
    res.status(500).json({ message: 'Xatolik yuz berdi', error: error.message });
  }
});

// Test bildirishnoma yuborish (faqat development uchun)
router.post('/test', async (req, res) => {
  try {
    const { phone, title, message } = req.body;
    
    if (!phone || !title || !message) {
      return res.status(400).json({ message: 'Telefon, sarlavha va xabar kerak' });
    }
    
    const notification = await NotificationService.createNotification({
      phone,
      type: 'system',
      title,
      message,
      data: { test: true }
    });
    
    res.json({ 
      message: 'Test bildirishnoma yuborildi',
      notification
    });
  } catch (error) {
    console.error('❌ Test bildirishnoma yuborishda xatolik:', error);
    res.status(500).json({ message: 'Xatolik yuz berdi', error: error.message });
  }
});

module.exports = router;
