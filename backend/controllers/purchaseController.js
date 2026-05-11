const Purchase = require('../models/Purchase');
const Product = require('../models/Product');

/**
 * @desc    
 * @route   
 * @access  
 */
const createPurchase = async (req, res) => {
    const { supplierId, items, totalAmount } = req.body;

    if (!items || items.length === 0) {
        res.status(400);
        throw new Error("Please add at least one item to the order");
    }

    try {
        const processedItems = await Promise.all(items.map(async (item) => {
            const isExistingProduct = item.product && item.product.match(/^[0-9a-fA-F]{24}$/);

            if (isExistingProduct) {
                return {
                    product: item.product,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice
                };
            } else {
                const newProduct = await Product.create({
                    user: req.user._id,
                    supplier: supplierId,
                    name: item.name,
                    sku: item.sku || `AUTO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    category: 'Other', 
                    quantity: 0,   
                    buyingPrice: item.unitPrice,
                    sellingPrice: item.unitPrice * 1.2, 
                    minStockLevel: 5
                });

                return {
                    product: newProduct._id,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice
                };
            }
        }));

        const purchase = await Purchase.create({
            user: req.user._id,
            supplier: supplierId,
            items: processedItems,
            totalAmount,
            status: 'Pending'
        });

        res.status(201).json(purchase);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
};

const updatePurchaseStatus = async (req, res) => {
    const { status } = req.body;
    const purchase = await Purchase.findById(req.params.id);

    if (!purchase) {
        res.status(404);
        throw new Error("Purchase order not found");
    }

    if (purchase.status === 'Delivered') {
        res.status(400);
        throw new Error("This order has already been processed and stock added.");
    }

    if (status === 'Delivered') {
        const updateStockPromises = purchase.items.map(async (item) => {
            const product = await Product.findById(item.product);
            if (product) {
                // 1. Update the quantity 
                product.quantity += item.quantity;

                product.buyingPrice = item.unitPrice; 


                return product.save();
            }
        });

        await Promise.all(updateStockPromises);

        purchase.status = 'Delivered';
        purchase.deliveredAt = Date.now();
        await purchase.save();
        
        res.status(200).json({
            message: "Order marked as Delivered. Stock levels updated for all items.",
            purchase
        });
    } else {
        purchase.status = status;
        await purchase.save();
        res.status(200).json(purchase);
    }
};

const getPurchases = async (req, res) => {
    const purchases = await Purchase.find({})
        .populate('supplier', 'name email')
        .populate('items.product', 'name sku')
        .sort('-createdAt');
    res.status(200).json(purchases);
};

module.exports = { createPurchase, updatePurchaseStatus, getPurchases };