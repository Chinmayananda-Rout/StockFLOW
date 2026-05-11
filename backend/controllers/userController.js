const User = require('../models/User');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer'); // ⭐ New Import

/**
 * @desc    Generate a JWT Token
 */
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

const sendAdminResetEmail = async (email, token) => {
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, 
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    await transporter.sendMail({
        from: '"StockFLOW Security" <security@stockflow.com>',
        to: email,
        subject: "CRITICAL: Admin Password Reset Request",
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 20px; border-radius: 10px;">
                <h2 style="color: #7c3aed;">StockFLOW Admin Recovery</h2>
                <p>You requested a password reset for your <strong>Admin</strong> account.</p>
                <p>Click the button below to set a new password. This link is valid for <strong>10 minutes</strong>.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="background: #7c3aed; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold;">Reset Password</a>
                </div>
                <p style="font-size: 12px; color: #94a3b8;">If you didn't request this, please secure your account immediately.</p>
            </div>
        `,
    });
};

/**
 * @desc    Register a new user
 */
const registerUser = async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        res.status(400);
        throw new Error('Please fill in name, email, and password');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        email,
        password,
        role: role || 'staff' 
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            message: "Registration successful! Please wait for Admin approval."
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
};

/**
 * @desc    Authenticate user & get token (Login)
 */
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        if (user.status === 'pending') {
            res.status(401);
            throw new Error('Your account is pending Admin approval.');
        }

        res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            token: generateToken(user._id),
            forcePasswordChange: user.isResetApproved || false 
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
};

// PASSWORD RESET WORKFLOW 

/**
 * @desc    Request password reset (Hybrid Logic)
 */
const requestPasswordReset = async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        res.status(404);
        throw new Error('User with this email does not exist');
    }

    //ADMIN VIP LANE: Send Email
    if (user.role === 'admin') {
        const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '10m' });
        await sendAdminResetEmail(user.email, resetToken);
        return res.status(200).json({ 
            message: 'An emergency reset link has been sent to your Admin email address.',
            isAdmin: true 
        });
    }

    //STANDARD LANE: Staff/Manager (Manual Admin Approval)
    user.resetRequestPending = true;
    user.isResetApproved = false; 
    await user.save();

    res.status(200).json({ 
        message: 'Reset request sent to Admin for approval.',
        isAdmin: false 
    });
};

/**
 * @desc    
 * @route   
 */
const resetAdminPassword = async (req, res) => {
    const { token, password } = req.body;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user || user.role !== 'admin') {
            res.status(401);
            throw new Error('Unauthorized reset attempt.');
        }

        user.password = password; 
        user.isResetApproved = false; 
        await user.save();

        res.status(200).json({ message: 'Admin password updated successfully. You can now login.' });
    } catch (error) {
        res.status(401);
        throw new Error('The reset link is invalid or has expired.');
    }
};

/**
 * @desc    Admin approves reset & generates temp password
 */
const approvePasswordReset = async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    if (!user.resetRequestPending) {
        res.status(400);
        throw new Error('No pending reset request for this user');
    }

    const tempPassword = "Temp@" + Math.floor(1000 + Math.random() * 9000);
    
    user.password = tempPassword; 
    user.resetRequestPending = false;
    user.isResetApproved = true; 
    await user.save();

    res.status(200).json({ 
        message: 'Password reset approved.', 
        tempPassword 
    });
};

/**
 * @desc    Update password (Self-Service)
 */
const updateMyPassword = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    user.password = req.body.password; 
    user.isResetApproved = false; 
    await user.save();

    res.status(200).json({ message: 'Security updated! Your private password is now active.' });
};

//ADMIN MANAGEMENT FUNCTIONS


const getPendingUsers = async (req, res) => {
    const pendingUsers = await User.find({ status: 'pending' }).select('-password');
    res.status(200).json(pendingUsers);
};

const getActiveUsers = async (req, res) => {
    const activeUsers = await User.find({ status: 'approved' }).select('-password');
    res.status(200).json(activeUsers);
};

const approveUser = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }
    user.status = 'approved';
    await user.save();
    res.status(200).json({ message: 'User approved successfully' });
};

const updateUser = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }
    user.name = req.body.name || user.name;
    user.role = req.body.role || user.role;
    const updatedUser = await user.save();
    res.status(200).json({
        _id: updatedUser._id,
        name: updatedUser.name,
        role: updatedUser.role
    });
};

const rejectUser = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }
    await user.deleteOne();
    res.status(200).json({ message: 'User removed from system' });
};

module.exports = { 
    registerUser, 
    loginUser, 
    requestPasswordReset,
    resetAdminPassword, 
    approvePasswordReset,
    updateMyPassword,
    getPendingUsers, 
    getActiveUsers,
    approveUser, 
    updateUser,
    rejectUser 
};