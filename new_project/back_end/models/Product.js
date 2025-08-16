import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mainImage: { type: String, default: null },
    image: { type: String, default: null },
    company: { type: String, required: true },
    website: { type: String },
    address: { type: String, required: true },
    quality: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    subCategory: { type: String },
    tags: { type: [String], required: true },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    unit: { type: String, default: "pcs" },
    specifications: {
      color: { type: String },
      material: { type: String },
      weight: { type: String },
      dimensions: {
        length: { type: String },
        width: { type: String },
        height: { type: String }
      }
    },
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    featured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    vendorEmail: { type: String }
  },
  {
    timestamps: true
  }
);

const Product = mongoose.model("Product", productSchema);
export default Product;