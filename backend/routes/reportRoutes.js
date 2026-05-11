const express = require('express');
const router = express.Router();
const { 
    getDashboardStats, 
    getInventoryAlerts,
    downloadReport 
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/reports/stats
// @desc    Get Total Revenue, Inventory Value, and Top Seller
router.get('/stats', protect, authorize('admin', 'manager'), getDashboardStats);

// @route   GET /api/reports/alerts
// @desc    Get list of Low Stock (1-5) and Out of Stock (0) items
router.get('/alerts', protect, authorize('admin', 'manager'), getInventoryAlerts);

// @route   GET /api/reports/download
// @desc    Generate and Download the Inventory PDF Report
router.get('/download', protect, authorize('admin', 'manager'), downloadReport);

module.exports = router;