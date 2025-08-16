import { defaultEmptyResponse } from "../config/defaultResponses.js";
import Product from "../models/Product.js";

// @desc    Submit a new marketplace product
// @route   POST /api/marketplace/products
// @access  Public
export const submitMarketplaceProduct = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { 
      name, 
      company, 
      category, 
      quality, 
      price, 
      address, 
      website = '', 
      description, 
      tags 
    } = req.body;

    // Validation
    const requiredFields = { name, company, category, quality, price, address, description };
    const missingFields = Object.entries(requiredFields)
      .filter(([_, value]) => !value)
      .map(([key]) => key);

    if (missingFields.length > 0) {
      response.message = `Missing required fields: ${missingFields.join(', ')}`;
      return res.status(400).json(response);
    }

    if (isNaN(price) || Number(price) <= 0) {
      response.message = "Price must be a positive number";
      return res.status(400).json(response);
    }

    // Process tags
    let processedTags = [];
    try {
      processedTags = Array.isArray(tags) ? tags : JSON.parse(tags || '[]');
      if (!Array.isArray(processedTags)) throw new Error('Invalid tags format');
    } catch (error) {
      response.message = "Tags must be an array or valid JSON array string";
      return res.status(400).json(response);
    }

    const newProduct = new Product({
      name: name.trim(),
      company: company.trim(),
      category: category.trim(),
      quality: quality.trim(),
      price: Number(price),
      address: address.trim(),
      website: website.trim(),
      description: description.trim(),
      tags: processedTags,
      status: 'approved', // or 'pending' if you need admin approval
      image: req.file ? `/uploads/products/${req.file.filename}` : null,
    });

    const savedProduct = await newProduct.save();

    response.success = true;
    response.message = 'Product submitted successfully';
    response.data = savedProduct;

    return res.status(201).json(response);
  } catch (error) {
    console.error("Product submission error:", error);
    
    if (error.name === 'ValidationError') {
      response.message = Object.values(error.errors)
        .map(err => err.message)
        .join(', ');
      return res.status(400).json(response);
    }

    response.message = error.message || "Failed to submit product";
    return res.status(500).json(response);
  }
};

// @desc    Get all approved marketplace products
// @route   GET /api/marketplace/products
// @access  Public
export const getAllMarketplaceProducts = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    // Get query parameters for filtering
    const { category, minPrice, maxPrice, search, sort } = req.query;
    
    // Build filter object
    const filter = { status: 'approved' };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const products = await Product.find(filter)
      .sort(sortOption)
      .select('-__v'); // Exclude version key

    response.success = true;
    response.message = 'Products retrieved successfully';
    response.data = products;
    response.count = products.length;

    return res.status(200).json(response);
  } catch (error) {
    console.error("Get products error:", error);
    response.message = error.message || "Failed to retrieve products";
    return res.status(500).json(response);
  }
};

// @desc    Get single marketplace product
// @route   GET /api/marketplace/products/:id
// @access  Public
export const getMarketplaceProductById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      status: 'approved'
    }).select('-__v');

    if (!product) {
      response.message = 'Product not found';
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Product retrieved successfully';
    response.data = product;

    return res.status(200).json(response);
  } catch (error) {
    console.error("Get product error:", error);
    response.message = error.message || "Failed to retrieve product";
    return res.status(500).json(response);
  }
};

export default {
  submitMarketplaceProduct,
  getAllMarketplaceProducts,
  getMarketplaceProductById
};