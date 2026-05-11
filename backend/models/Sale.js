const mongoose = require('mongoose');

const saleSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User', 
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product', 
    },
    quantitySold: {
        type: Number,
        required: [true, "Please add quantity sold"],
        min: [1, "Quantity must be at least 1"]
    },
    unitPrice: {
        type: Number,
        required: true
    },
    totalPrice: {
        type: Number,
        required: true
    },
    customerName: {
        type: String,
        default: "Walk-in Customer"
    }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);