const mongoose = require('mongoose');

const supplierSchema = mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Please add a supplier name"] 
  },
  contactPerson: { 
    type: String, 
    required: [true, "Please add a contact person name"] 
  },
  email: { 
    type: String, 
    unique: true, 
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please add a valid email",
    ],
  },
  phone: { 
    type: String, 
    default: "000-000-0000" 
  },
  address: { 
    type: String 
  },
  category: { 
    type: String, 
    required: true,
    enum: ["Electronics", "Furniture", "Apparel", "Other"] 
  },
  reliabilityRating: { 
    type: Number, 
    default: 5,
    min: 1,
    max: 5
  },
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Supplier', supplierSchema);