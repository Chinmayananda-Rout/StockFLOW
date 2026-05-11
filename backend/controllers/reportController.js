const PDFDocument = require('pdfkit-table'); 
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const Supplier = require('../models/Supplier');

/**
 * @desc    
 * @route   
 */
const getDashboardStats = async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30; 
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const inflowData = await Purchase.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            { $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                total: { $sum: "$totalAmount" }
            }}
        ]);

        const outflowData = await Sale.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            { $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                total: { $sum: "$totalPrice" }
            }}
        ]);

        const dateMap = {};
        inflowData.forEach(d => dateMap[d._id] = { date: d._id, inflow: d.total, outflow: 0 });
        outflowData.forEach(d => {
            if (dateMap[d._id]) dateMap[d._id].outflow = d.total;
            else dateMap[d._id] = { date: d._id, inflow: 0, outflow: d.total };
        });

        const chartData = Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));

        const sales = await Sale.find({});
        const totalRevenue = sales.reduce((acc, item) => acc + item.totalPrice, 0);

        const products = await Product.find({});
        const inventoryValue = products.reduce((acc, item) => acc + ((item.buyingPrice || 0) * item.quantity), 0);
        
        const purchases = await Purchase.find({});
        const totalPurchaseValue = purchases.reduce((acc, item) => acc + (item.totalAmount || 0), 0);

        const topCustomerAggregation = await Sale.aggregate([
            { $match: { customerName: { $exists: true, $ne: "" } } },
            { $group: { 
                _id: "$customerName", 
                totalSpent: { $sum: "$totalPrice" } 
            }},
            { $sort: { totalSpent: -1 } },
            { $limit: 1 }
        ]);

        const topSupplierAggregation = await Purchase.aggregate([
            { $match: { supplier: { $ne: null } } }, 
            { $group: { 
                _id: "$supplier", 
                totalProvided: { $sum: "$totalAmount" } 
            }},
            { $sort: { totalProvided: -1 } },
            { $limit: 1 }
        ]);

        let topCustomer = { name: "No data", totalSpent: 0 };
        if (topCustomerAggregation.length > 0) {
            topCustomer = {
                name: topCustomerAggregation[0]._id,
                totalSpent: topCustomerAggregation[0].totalSpent
            };
        }

        let topSupplier = { name: "No data", totalProvided: 0 };
        if (topSupplierAggregation.length > 0) {
            try {
                const supplierInfo = await Supplier.findById(topSupplierAggregation[0]._id);
                topSupplier = {
                    name: supplierInfo ? supplierInfo.name : "Deleted Supplier",
                    totalProvided: topSupplierAggregation[0].totalProvided
                };
            } catch (err) {
                topSupplier.name = "Data Reference Error";
            }
        }

        const topSellerData = await Sale.aggregate([
            { $group: { _id: "$product", totalQty: { $sum: "$quantitySold" } } },
            { $sort: { totalQty: -1 } },
            { $limit: 1 }
        ]);

        let topProduct = "No sales yet";
        if (topSellerData.length > 0) {
            const productInfo = await Product.findById(topSellerData[0]._id);
            topProduct = productInfo ? productInfo.name : "Unknown Product";
        }

        const lowStockCount = await Product.countDocuments({ quantity: { $gt: 0, $lte: 5 } });
        const outOfStockCount = await Product.countDocuments({ quantity: 0 });
        
        const recentSales = await Sale.find().sort({ createdAt: -1 }).limit(3).populate('product', 'name sku');
        const recentPurchases = await Purchase.find().sort({ createdAt: -1 }).limit(3).populate('supplier', 'name');

        const recentLogs = [
            ...recentSales.map(s => ({ ...s._doc, logType: 'SALE' })),
            ...recentPurchases.map(p => ({ ...p._doc, logType: 'PURCHASE' }))
        ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

        res.status(200).json({
            totalRevenue,
            inventoryValue,
            totalPurchaseValue,
            topSellingProduct: topProduct,
            topCustomer,
            topSupplier,
            totalProducts: products.length,
            totalSalesCount: sales.length,
            lowStockCount,
            outOfStockCount,
            recentLogs,
            chartData 
        });
    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        res.status(500).json({ message: "Internal error" });
    }
};

/**
 * @desc    Get Inventory Alerts
 */
const getInventoryAlerts = async (req, res) => {
    try {
        const outOfStock = await Product.find({ quantity: 0 }).select('name sku quantity category');
        const lowStock = await Product.find({ quantity: { $gt: 0, $lte: 5 } }).select('name sku quantity category');

        res.status(200).json({
            outOfStockCount: outOfStock.length,
            lowStockCount: lowStock.length,
            outOfStockItems: outOfStock,
            lowStockItems: lowStock
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Generate Full StockFLOW Audit Report
 */
const downloadReport = async (req, res) => {
    try {
        const doc = new PDFDocument({ margin: 30, size: 'A4' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=StockFLOW_Full_Audit.pdf');
        doc.pipe(res);

        const products = await Product.find({});
        const sales = await Sale.find({}).populate('product user').sort('-createdAt');
        const purchases = await Purchase.find({}).populate('supplier user items.product').sort('-createdAt');
        const lowStock = await Product.find({ quantity: { $lte: 5 } });

        const totalRev = sales.reduce((acc, s) => acc + s.totalPrice, 0);
        const invValue = products.reduce((acc, p) => acc + ((p.buyingPrice || 0) * p.quantity), 0);

        const generateHeader = () => {
            doc.rect(0, 0, 612, 85).fill('#1e293b'); 
            doc.fillColor('#fbbf24').fontSize(26).font('Helvetica-Bold').text('StockFLOW', 45, 25);
            doc.fillColor('#ffffff').fontSize(10).font('Helvetica').text('ENTERPRISE INVENTORY AUDIT & FINANCIAL SUMMARY', 45, 55);
            doc.fillColor('#94a3b8').fontSize(8).text(`ADMIN AUDIT`, 350, 30, { align: 'right', width: 210 });
            doc.text(`DATE: ${new Date().toLocaleString('en-IN')}`, 350, 42, { align: 'right', width: 210 });
            doc.moveDown(6);
        };

        generateHeader();

        // SECTION 1: Business Summary
        doc.fillColor('#1e293b').fontSize(16).font('Helvetica-Bold').text('Business Summary', 45);
        doc.moveDown(1);
        const summaryTable = {
            headers: ["Business Metric", "Value"],
            rows: [
                ["Total Net Revenue", `INR ${totalRev.toLocaleString('en-IN')}`],
                ["Inventory Asset Value", `INR ${invValue.toLocaleString('en-IN')}`],
                ["Total Unique SKUs", `${products.length}`],
                ["Total Sales Records", `${sales.length}`]
            ]
        };
        await doc.table(summaryTable, { x: 45, width: 520 });

        // SECTION 2: Asset Distribution Bars 
        doc.moveDown(2);
        doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold').text('Asset Distribution by Category', 45);
        doc.moveDown(1);
        const catMap = products.reduce((acc, p) => {
            acc[p.category] = (acc[p.category] || 0) + (p.quantity * (p.buyingPrice || 0));
            return acc;
        }, {});

        let startY = doc.y;
        Object.keys(catMap).forEach((cat, index) => {
            if (startY > 720) { doc.addPage(); generateHeader(); startY = 120; }
            const percentage = invValue > 0 ? (catMap[cat] / invValue) * 100 : 0;
            doc.fillColor('#475569').fontSize(9).font('Helvetica-Bold').text(`${cat}`, 45, startY);
            doc.font('Helvetica').text(`${percentage.toFixed(1)}%`, 355, startY, { width: 40, align: 'right' });
            doc.rect(160, startY - 2, 300, 12).fill('#f1f5f9'); 
            doc.rect(160, startY - 2, (percentage / 100) * 300, 12).fill(index % 2 === 0 ? '#7c3aed' : '#10b981'); 
            startY += 25;
        });
        doc.y = startY + 20;

        //SECTION 3: Critical Stock Alerts
        if (lowStock.length > 0) {
            if (doc.y > 680) { doc.addPage(); generateHeader(); }
            doc.moveDown(1);
            doc.fillColor('#e11d48').fontSize(14).font('Helvetica-Bold').text('Critical Stock Alerts', 45);
            doc.moveDown(0.5);
            const alertTable = {
                headers: ["Product", "SKU", "Qty"],
                rows: lowStock.map(p => [p.name, p.sku, p.quantity.toString()])
            };
            await doc.table(alertTable, { x: 45, width: 520 });
        }

        //4: COMPLETE TRANSACTION LOG 
        doc.addPage();
        generateHeader();
        
        doc.fillColor('#1e293b').fontSize(16).font('Helvetica-Bold').text('Complete Transaction Log', 45);
        doc.moveDown(1);

        const combinedLog = [
            ...sales.map(s => [
                new Date(s.createdAt).toLocaleDateString('en-IN'),
                "SALE",
                s.product?.name || 'N/A',
                s.quantitySold.toString(),
                `INR ${s.totalPrice.toLocaleString('en-IN')}`,
                s.user?.name || 'System'
            ]),
            ...purchases.flatMap(p => p.items.map(item => [
                new Date(p.createdAt).toLocaleDateString('en-IN'),
                "PURCHASE",
                item.product?.name || 'N/A',
                item.quantity.toString(),
                `INR ${(item.quantity * item.unitPrice).toLocaleString('en-IN')}`,
                p.user?.name || 'System'
            ]))
        ].sort((a, b) => new Date(b[0]) - new Date(a[0]));

        const transactionTable = {
            headers: ["Date", "Type", "Product", "Qty", "Total", "User"],
            rows: combinedLog
        };

        await doc.table(transactionTable, {
            x: 45,
            width: 520,
            prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8).fillColor('#1e293b'),
            prepareRow: (row, indexCol) => {
                doc.font("Helvetica").fontSize(8).fillColor('#334155');
                if (indexCol === 1) { 
                    doc.fillColor(row[1] === 'SALE' ? '#d97706' : '#2563eb').font("Helvetica-Bold");
                }
            }
        });

        doc.end();
    } catch (error) {
        console.error("PDF Error:", error);
        res.status(500).json({ message: "PDF Generation Error" });
    }
};

module.exports = { getDashboardStats, getInventoryAlerts, downloadReport };