const Supplier = require('../models/Supplier');

// @desc    Add new supplier
// @route   POST /api/suppliers
// @access  Private (Admin only)
const addSupplier = async (req, res) => {
    const { name, contactPerson, email, phone, address, category, reliabilityRating } = req.body;

    const supplierExists = await Supplier.findOne({ email });
    if (supplierExists) {
        return res.status(400).json({ message: "Supplier with this email already exists" });
    }

    const supplier = await Supplier.create({
        name,
        contactPerson,
        email,
        phone,
        address,
        category,
        reliabilityRating
    });

    res.status(201).json(supplier);
};

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Private
const getSuppliers = async (req, res) => {
    const suppliers = await Supplier.find({}).sort('-createdAt');
    res.status(200).json(suppliers);
};

// @desc    Get single supplier
// @route   GET /api/suppliers/:id
// @access  Private
const getSupplierById = async (req, res) => {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
        res.status(404);
        throw new Error("Supplier not found");
    }

    res.status(200).json(supplier);
};

// @desc    Update a supplier
// @route   PATCH /api/suppliers/:id
// @access  Private (Admin only)
const updateSupplier = async (req, res) => {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
        res.status(404);
        throw new Error("Supplier not found");
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    );

    res.status(200).json(updatedSupplier);
};

// @desc    Delete a supplier
// @route   DELETE /api/suppliers/:id
// @access  Private (Admin only)
const deleteSupplier = async (req, res) => {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
        res.status(404);
        throw new Error("Supplier not found");
    }

    await supplier.deleteOne();
    res.status(200).json({ message: "Supplier removed successfully" });
};

module.exports = { 
    addSupplier, 
    getSuppliers, 
    getSupplierById, 
    updateSupplier, 
    deleteSupplier 
};