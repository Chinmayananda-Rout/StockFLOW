const mongoose = require('mongoose');

const productSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User', // Links the product to the Admin who created it
    },
    supplier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Supplier',
        required: false 
    },
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true }, 
    category: { 
        type: String, 
        required: true, 
        enum: ['Electronics', 'Furniture', 'Apparel', 'Other'] 
    },
    quantity: { type: Number, required: true, default: 0 },
    buyingPrice: { type: Number, required: true, default: 0 }, 
    sellingPrice: { type: Number, required: true, default: 0 },
    minStockLevel: { type: Number, required: true, default: 5 },
    description: { type: String },
    specifications: {
        brand: String,        // For Electronics
        material: String,     // For Furniture
        dimensions: String,   // For Furniture
        serialNumber: String  // For Electronics
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);