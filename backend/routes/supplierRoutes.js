const express = require('express');
const router = express.Router();
const { 
    addSupplier, 
    getSuppliers, 
    getSupplierById, 
    updateSupplier, 
    deleteSupplier 
} = require('../controllers/supplierController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route: /api/suppliers
router.route('/')
    .get(protect, authorize('admin', 'manager', 'staff'), getSuppliers)
    
    .post(protect, authorize('admin'), addSupplier);

// Route: /api/suppliers/:id
router.route('/:id')
  
    .get(protect, authorize('admin', 'manager', 'staff'), getSupplierById)

    .patch(protect, authorize('admin'), updateSupplier)

    .delete(protect, authorize('admin'), deleteSupplier);

module.exports = router;