const express = require('express');
const router = express.Router();
const { 
    createProduct, 
    getProducts, 
    updateProduct, 
    deleteProduct 
} = require('../controllers/productController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, authorize('admin', 'manager', 'staff'), getProducts)

    .post(protect, authorize('admin', 'manager'), createProduct);

router.route('/:id')

    .patch(protect, authorize('admin', 'manager'), updateProduct)
    
    .delete(protect, authorize('admin'), deleteProduct);

module.exports = router;