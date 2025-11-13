const express = require('express');
const router = express.Router();
const ContactMessage = require('../models/ContactMessage');
const authMiddleware = require('../middleware/auth');

// Public: create new contact message
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, subject, message } = req.body;

    if (!name || !phone || !email || !subject || !message) {
      return res.status(400).json({ message: 'Barcha maydonlarni to\'ldiring' });
    }

    const contactMessage = new ContactMessage({
      name,
      phone,
      email,
      subject,
      message
    });

    await contactMessage.save();

    res.status(201).json({
      message: 'Xabaringiz qabul qilindi',
      contactMessage
    });
  } catch (error) {
    res.status(500).json({ message: 'Xabarni saqlashda xatolik', error: error.message });
  }
});

// Admin: list contact messages with filters
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && ['pending', 'answered'].includes(status)) {
      filter.status = status;
    }

    const messages = await ContactMessage.find(filter).sort('-createdAt');

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Xabarlarni olishda xatolik', error: error.message });
  }
});

// Admin: respond to a contact message
router.put('/:id/respond', authMiddleware, async (req, res) => {
  try {
    const { response } = req.body;

    if (!response) {
      return res.status(400).json({ message: 'Javob matnini kiriting' });
    }

    const contactMessage = await ContactMessage.findById(req.params.id);

    if (!contactMessage) {
      return res.status(404).json({ message: 'Xabar topilmadi' });
    }

    contactMessage.response = response;
    contactMessage.status = 'answered';
    contactMessage.respondedAt = new Date();
    contactMessage.respondedBy = req.admin?.email || 'Admin';

    await contactMessage.save();

    res.json({
      message: 'Javob muvaffaqiyatli saqlandi',
      contactMessage
    });
  } catch (error) {
    res.status(500).json({ message: 'Javobni saqlashda xatolik', error: error.message });
  }
});

module.exports = router;

