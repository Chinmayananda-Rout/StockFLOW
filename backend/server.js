const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db'); 
const userRoutes = require('./routes/userRoutes'); 
const productRoutes = require('./routes/productRoutes'); 

dotenv.config();
connectDB();

const app = express();

app.use(cors());

// Middleware
app.use(express.json());

// 2. Route Middlewares
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes); 

//SUPPLIER ROUTE 
app.use('/api/suppliers', require('./routes/supplierRoutes'));

//SALES ROUTE
app.use('/api/sales', require('./routes/saleRoutes'));

//REPORTS ROUTE
app.use('/api/reports', require('./routes/reportRoutes'));

//PURCHASE ROUTE
app.use('/api/purchases', require('./routes/purchaseRoutes'));

// Test Route
app.get('/', (req, res) => {
    res.send("Inventory Server is Running and Connected!");
});

app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server started on port ${PORT}`);
});