const express = require('express');
const router = express.Router();
const { createSale, getSales } = require('../controllers/saleController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getSales) // Everyone can see sales history
    .post(protect, createSale); // Everyone can make a sale

module.exports = router;