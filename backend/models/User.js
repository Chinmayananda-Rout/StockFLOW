const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please add a name"]
    },
    email: {
        type: String,
        required: [true, "Please add an email"],
        unique: true,
        lowercase: true 
    },
    password: {
        type: String,
        required: [true, "Please add a password"]
    },
    role: {
        type: String,
        required: true,
        enum: ['admin', 'manager', 'staff'], 
        default: 'staff' 
    },
    // --- ADDED: Admin Approval Workflow ---
    status: {
        type: String,
        enum: ['pending', 'approved'],
        default: 'pending' // Forces all new registrations into a waiting state
    },
    resetRequestPending: {
        type: Boolean,
        default: false
    },
    isResetApproved: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true 
});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return; 
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
        throw new Error(error);
    }
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);