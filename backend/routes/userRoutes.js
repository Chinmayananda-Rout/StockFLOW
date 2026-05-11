const express = require('express');
const router = express.Router();

const { 
    registerUser, 
    loginUser, 
    requestPasswordReset,
    resetAdminPassword, 
    updateMyPassword, 
    approvePasswordReset,
    getPendingUsers, 
    getActiveUsers, 
    approveUser, 
    updateUser,    
    rejectUser 
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', requestPasswordReset);

router.post('/reset-admin-password', resetAdminPassword); 

router.put('/profile/password', protect, updateMyPassword); 

router.put('/:id/approve-reset', protect, authorize('admin'), approvePasswordReset); 

router.get('/pending', protect, authorize('admin'), getPendingUsers);

router.get('/active', protect, authorize('admin'), getActiveUsers); 

router.put('/:id/approve', protect, authorize('admin'), approveUser);

router.patch('/:id', protect, authorize('admin'), updateUser);

router.delete('/:id', protect, authorize('admin'), rejectUser); 

module.exports = router;