const Sale = require('../models/Sale');
const Product = require('../models/Product');

// @desc    Create a new sale & Update Stock
// @route   POST /api/sales
// @access  Private
const createSale = async (req, res) => {
    const { productId, quantitySold, customerName } = req.body;

    // 1. Find the product
    const product = await Product.findById(productId);

    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    // 2. Check if enough stock is available
    if (product.quantity < quantitySold) {
        res.status(400);
        throw new Error(`Insufficient stock. Only ${product.quantity} units available.`);
    }

    // 3. Calculate Total Price
    const totalPrice = product.sellingPrice * quantitySold;

    // 4. Create the Sale Record
    const sale = await Sale.create({
        user: req.user._id,
        product: productId,
        quantitySold,
        unitPrice: product.sellingPrice,
        totalPrice,
        customerName
    });

    // 5. UPDATE INVENTORY (The most important part)
    product.quantity -= quantitySold;
    await product.save();

    res.status(201).json({
        message: "Sale completed successfully",
        sale,
        remainingStock: product.quantity
    });
};

// @desc Get all sales (for Admin/Manager reports)
const getSales = async (req, res) => {
    const sales = await Sale.find({})
        .populate('user', 'name email')
        .populate('product', 'name sku')
        .sort('-createdAt');
    res.status(200).json(sales);
};

module.exports = { createSale, getSales };