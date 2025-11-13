const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const authMiddleware = require('../middleware/auth');

const getPeriodDays = (period = '30days') => {
  switch (period) {
    case '7days':
      return 7;
    case '30days':
      return 30;
    case '90days':
      return 90;
    case 'year':
      return 365;
    default:
      return 30;
  }
};

const getStartDate = (period) => {
  const days = getPeriodDays(period);
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - (days - 1));
  return startDate;
};

// Savdo statistikasi
router.get('/sales', authMiddleware, async (req, res) => {
  try {
    const period = req.query.period || '30days';
    const startDate = getStartDate(period);

    const sales = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: 'delivered' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          total: { $sum: '$totalPrice' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ period, sales });
  } catch (error) {
    res.status(500).json({
      message: 'Savdo statistikasi olinmadi',
      error: error.message
    });
  }
});

// Kategoriya statistikasi
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const period = req.query.period || '30days';
    const startDate = getStartDate(period);

    const stats = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: 'canceled' } } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$product.category',
          soldCount: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json({ period, categories: stats });
  } catch (error) {
    res.status(500).json({
      message: 'Kategoriya statistikasi olinmadi',
      error: error.message
    });
  }
});

// Buyurtma holatlari statistikasi
router.get('/order-status', authMiddleware, async (req, res) => {
  try {
    const period = req.query.period || '30days';
    const startDate = getStartDate(period);

    const statusStats = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ period, statuses: statusStats });
  } catch (error) {
    res.status(500).json({
      message: 'Buyurtma holatlari statistikasi olinmadi',
      error: error.message
    });
  }
});

// Top mahsulotlar
router.get('/top-products', authMiddleware, async (req, res) => {
  try {
    const period = req.query.period || '30days';
    const startDate = getStartDate(period);

    const topProducts = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: 'canceled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          soldCount: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          category: '$product.category'
        }
      },
      { $sort: { soldCount: -1 } },
      { $limit: 10 }
    ]);

    res.json({ period, products: topProducts });
  } catch (error) {
    res.status(500).json({
      message: 'Top mahsulotlar olinmadi',
      error: error.message
    });
  }
});

// Umumiy statistikalar
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const period = req.query.period || '30days';
    const startDate = getStartDate(period);

    const summary = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: 'canceled' } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' }
        }
      }
    ]);

    const newCustomers = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$customer.phone'
        }
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 }
        }
      }
    ]);

    const totals = summary[0] || {
      totalOrders: 0,
      totalRevenue: 0
    };

    const customerCount = newCustomers[0]?.count || 0;
    const avgOrderValue =
      totals.totalOrders > 0 ? totals.totalRevenue / totals.totalOrders : 0;

    res.json({
      period,
      avgOrderValue,
      totalRevenue: totals.totalRevenue,
      totalOrders: totals.totalOrders,
      newCustomers: customerCount
    });
  } catch (error) {
    res.status(500).json({
      message: 'Umumiy statistikalar olinmadi',
      error: error.message
    });
  }
});

module.exports = router;