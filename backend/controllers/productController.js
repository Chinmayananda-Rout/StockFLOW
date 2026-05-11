const Product = require('../models/Product');

/**
 * @desc  
 * @route   
 * @access  
 */
const createProduct = async (req, res) => {
    const { 
        name, sku, category, quantity, 
        buyingPrice, sellingPrice, minStockLevel, 
        description, specifications, supplier 
    } = req.body;

    // 1. Validation (Ensuring the new pricing fields are present)
    if (!name || !sku || !category || buyingPrice === undefined || sellingPrice === undefined) {
        res.status(400);
        throw new Error("Please provide Name, SKU, Category, Buying Price, and Selling Price");
    }

    // 2. Prevent duplicate SKUs
    const skuExists = await Product.findOne({ sku });
    if (skuExists) {
        res.status(400);
        throw new Error("A product with this SKU already exists");
    }

    // 3. Create product with the new fields
    const product = await Product.create({
        user: req.user._id,
        supplier, 
        name,
        sku,
        category,
        quantity: quantity || 0,
        buyingPrice,
        sellingPrice,
        minStockLevel: minStockLevel || 5, // Default to 5 if not provided
        description,
        specifications
    });

    res.status(201).json(product);
};

/**
 * @desc    
 * @route   
 */
const getProducts = async (req, res) => {
    const { search, category, supplier } = req.query;
    let query = {};

    // Search Logic
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { sku: { $regex: search, $options: 'i' } }
        ];
    }

    // Filter Logic
    if (category) query.category = category;
    if (supplier) query.supplier = supplier;

    const products = await Product.find(query)
        .populate('user', 'name email') 
        .populate('supplier', 'name email phone') 
        .sort('-createdAt');

    res.status(200).json(products);
};

/**
 * @desc    
 * @route   
 */
const updateProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    // Update 
    const updatedProduct = await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    ).populate('supplier', 'name');

    res.status(200).json(updatedProduct);
};

/**
 * @desc   
 * @route   
 */
const deleteProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    await product.deleteOne();
    res.status(200).json({ message: "Product removed from inventory" });
};

module.exports = { 
    createProduct, 
    getProducts, 
    updateProduct, 
    deleteProduct 
};