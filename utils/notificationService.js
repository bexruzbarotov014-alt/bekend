const Notification = require('../models/Notification');

class NotificationService {
  // Bildirishnoma yaratish
  static async createNotification(data) {
    try {
      const notification = new Notification(data);
      await notification.save();
      
      // Real-time bildirishnoma yuborish (WebSocket orqali)
      // Bu yerda Socket.IO yoki boshqa real-time texnologiya ishlatilishi mumkin
      
      console.log(`✅ Bildirishnoma yaratildi: ${notification.title}`);
      return notification;
    } catch (error) {
      console.error('❌ Bildirishnoma yaratishda xatolik:', error);
      throw error;
    }
  }

  // Buyurtma tasdiqlanganda bildirishnoma
  static async sendOrderConfirmation(order, customerInfo) {
    const notificationData = {
      orderId: order._id,
      type: 'order_confirmed',
      title: 'Buyurtma qabul qilindi!',
      message: `Sizning #${order.orderNumber} raqamli buyurtmangiz muvaffaqiyatli qabul qilindi. Jami summa: ${this.formatPrice(order.totalAmount)}`,
      data: {
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        itemsCount: order.items.length
      }
    };

    // Agar mijoz ro'yxatdan o'tgan bo'lsa
    if (customerInfo.userId) {
      notificationData.userId = customerInfo.userId;
    } else {
      // Agar ro'yxatdan o'tmagan bo'lsa, telefon/email orqali
      notificationData.phone = customerInfo.phone;
      notificationData.email = customerInfo.email;
    }

    return await this.createNotification(notificationData);
  }

  // Buyurtma jo'natilganda bildirishnoma
  static async sendOrderShipped(order, customerInfo) {
    const notificationData = {
      orderId: order._id,
      type: 'order_shipped',
      title: 'Buyurtma jo\'natildi!',
      message: `Sizning #${order.orderNumber} raqamli buyurtmangiz jo'natildi. Tez orada yetkazib beriladi.`,
      data: {
        orderNumber: order.orderNumber,
        estimatedDelivery: order.estimatedDelivery
      }
    };

    if (customerInfo.userId) {
      notificationData.userId = customerInfo.userId;
    } else {
      notificationData.phone = customerInfo.phone;
      notificationData.email = customerInfo.email;
    }

    return await this.createNotification(notificationData);
  }

  // Buyurtma yetkazib berilganda bildirishnoma
  static async sendOrderDelivered(order, customerInfo) {
    const notificationData = {
      orderId: order._id,
      type: 'order_delivered',
      title: 'Buyurtma yetkazib berildi!',
      message: `Sizning #${order.orderNumber} raqamli buyurtmangiz muvaffaqiyatli yetkazib berildi. Rahmat!`,
      data: {
        orderNumber: order.orderNumber,
        deliveredAt: new Date()
      }
    };

    if (customerInfo.userId) {
      notificationData.userId = customerInfo.userId;
    } else {
      notificationData.phone = customerInfo.phone;
      notificationData.email = customerInfo.email;
    }

    return await this.createNotification(notificationData);
  }

  // Buyurtma bekor qilinganda bildirishnoma
  static async sendOrderCancelled(order, customerInfo, reason) {
    const notificationData = {
      orderId: order._id,
      type: 'order_cancelled',
      title: 'Buyurtma bekor qilindi',
      message: `Sizning #${order.orderNumber} raqamli buyurtmangiz bekor qilindi. Sabab: ${reason}`,
      data: {
        orderNumber: order.orderNumber,
        reason: reason,
        cancelledAt: new Date()
      }
    };

    if (customerInfo.userId) {
      notificationData.userId = customerInfo.userId;
    } else {
      notificationData.phone = customerInfo.phone;
      notificationData.email = customerInfo.email;
    }

    return await this.createNotification(notificationData);
  }

  // Promo bildirishnoma
  static async sendPromotion(title, message, targetUsers = null) {
    const notificationData = {
      type: 'promotion',
      title: title,
      message: message,
      data: {
        promotionType: 'general'
      }
    };

    if (targetUsers && targetUsers.length > 0) {
      // Aniq foydalanuvchilarga yuborish
      const notifications = [];
      for (const userId of targetUsers) {
        const notification = { ...notificationData, userId };
        notifications.push(await this.createNotification(notification));
      }
      return notifications;
    } else {
      // Barcha foydalanuvchilarga yuborish
      return await this.createNotification(notificationData);
    }
  }

  // Foydalanuvchi bildirishnomalarini olish
  static async getUserNotifications(userId, page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;
      
      const notifications = await Notification.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('orderId', 'orderNumber totalAmount status');

      const total = await Notification.countDocuments({ userId });

      return {
        notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('❌ Bildirishnomalarni olishda xatolik:', error);
      throw error;
    }
  }

  // Telefon raqami bo'yicha bildirishnomalar
  static async getNotificationsByPhone(phone, page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;
      
      const notifications = await Notification.find({ phone })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('orderId', 'orderNumber totalAmount status');

      const total = await Notification.countDocuments({ phone });

      return {
        notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('❌ Bildirishnomalarni olishda xatolik:', error);
      throw error;
    }
  }

  // Bildirishnomani o'qilgan deb belgilash
  static async markAsRead(notificationId, userId = null, phone = null) {
    try {
      const filter = { _id: notificationId };
      
      if (userId) {
        filter.userId = userId;
      } else if (phone) {
        filter.phone = phone;
      }

      const notification = await Notification.findOneAndUpdate(
        filter,
        { read: true },
        { new: true }
      );

      return notification;
    } catch (error) {
      console.error('❌ Bildirishnomani o\'qilgan deb belgilashda xatolik:', error);
      throw error;
    }
  }

  // Barcha bildirishnomalarni o'qilgan deb belgilash
  static async markAllAsRead(userId = null, phone = null) {
    try {
      const filter = {};
      
      if (userId) {
        filter.userId = userId;
      } else if (phone) {
        filter.phone = phone;
      }

      const result = await Notification.updateMany(
        filter,
        { read: true }
      );

      return result;
    } catch (error) {
      console.error('❌ Barcha bildirishnomalarni o\'qilgan deb belgilashda xatolik:', error);
      throw error;
    }
  }

  // O'qilmagan bildirishnomalar soni
  static async getUnreadCount(userId = null, phone = null) {
    try {
      const filter = { read: false };
      
      if (userId) {
        filter.userId = userId;
      } else if (phone) {
        filter.phone = phone;
      }

      const count = await Notification.countDocuments(filter);
      return count;
    } catch (error) {
      console.error('❌ O\'qilmagan bildirishnomalar sonini olishda xatolik:', error);
      throw error;
    }
  }

  // Narxni formatlash
  static formatPrice(price) {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0
    }).format(price);
  }
}

module.exports = NotificationService;
