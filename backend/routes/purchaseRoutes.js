const express = require('express');
const router = express.Router();
const { createPurchase, updatePurchaseStatus, getPurchases } = require('../controllers/purchaseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, authorize('admin', 'manager', 'staff'), getPurchases)
    .post(protect, authorize('admin', 'manager', 'staff'), createPurchase);

router.route('/:id')
    .patch(protect, authorize('admin', 'manager', 'staff'), updatePurchaseStatus);

module.exports = router;