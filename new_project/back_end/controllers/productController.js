import { defaultEmptyResponse } from "../config/defaultResponses.js";
import { productFormat } from "../config/formats.js";
import Product from "../models/Product.js";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const getProducts = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {};
    let skip = 0;
    let limit = 10;
    let sort = 'newest';

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = req.query.perPage;
    }

    if (req.query?.sort) {
      switch(req.query.sort) {
        case 'newest':
          sort = { createdAt: -1 };
          break;
        case 'oldest':
          sort = { createdAt: 1 };
          break;
        case 'lowToHigh':
          sort = { price: 1 };
          break;
        case 'highToLow':
          sort = { price: -1 };
          break;
        case 'rating':
          sort = { 'ratings.average': -1 };
          break;
        default:
          sort = { createdAt: -1 };
      }
    }

    if (req.query.status) {
      if (!["pending", "approved", "rejected"].includes(req.query.status)) {
        response.message = "Invalid status";
        return res.status(400).json(response);
      }
      query.status = req.query.status;
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { website: { $regex: search, $options: 'i' } },
        { adress: { $regex: search, $options: 'i' } },
      ];
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sort)
        .limit(limit)
        .skip(skip),
      Product.countDocuments(query)
    ]);

    response.success = true;
    response.message = 'Products fetched successfully';
    response.total = total;
    response.products = products.map(product => productFormat(product));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching products: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const deleteProduct = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      response.message = "Product not found";
      return res.status(404).json(response);
    }

    await Product.findByIdAndDelete(id);

    response.success = true;
    response.message = "Product deleted successfully";
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting product: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const getProductById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const productId = req.params.id;

    const product = await Product.findById(productId);

    if (!product) {
      response.message = 'Product not found';
      response.errors.general = 'No product found with the provided ID';
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Product fetched successfully';
    response.product = productFormat(product);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching Product:', error);
    response.message = "Internal Server Error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const updateProduct = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;
    
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const product = await Product.findById(id);
    if (!product) {
      response.success = false;
      response.message = "Product not found";
      return res.status(404).json(response);
    }

    if (req.file) {
      if (product.image) {
        const oldImagePath = path.join(__dirname, '../../public', product.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlink(oldImagePath, (err) => {
            if (err) console.error('Error deleting old image:', err);
          });
        }
      }
      product.image = `/uploads/products/${req.file.filename}`;
    }

    const fieldsToUpdate = [
      'name', 
      'company', 
      'category', 
      'quality', 
      'status',
      'price',
      'address', 
      'website', 
      'description', 
      'tags', 
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        if ((field === 'startDate' || field === 'estimatedCompletionDate') && req.body[field]) {
          product[field] = new Date(req.body[field]);
        } else {
          product[field] = req.body[field];
        }
      }
    });

    const updatedProduct = await product.save();

    response.success = true;
    response.message = "Product updated successfully";
    response.product = productFormat(updatedProduct);
    return res.status(200).json(response);
    
  } catch (error) {
    console.error("Error updating product:", error);
    
    if (req.file) {
      const filePath = path.join(__dirname, '../../public/uploads/products', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) console.error('Error cleaning up file:', err);
        });
      }
    }

    response.message = error.message || "Internal server error";
    return res.status(500).json(response);
  }
};

export const createProduct = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const {
      name,
      company,
      category,
      quality,
      status,
      price,
      address,
      website,
      description,
      tags
    } = req.body;

    if (!name || !company || !category || !quality || !price) {
      response.message = "Missing required fields";
      return res.status(400).json(response);
    }

    let imagePath;
    if (req.file) {
      imagePath = `/uploads/products/${req.file.filename}`;
    }

    const newProduct = new Product({
      name,
      company,
      category,
      quality,
      status: req?.user?.role == 'admin' ? status : 'pending', 
      price,
      address,
      website,
      description,
      tags: tags || [],
      image: imagePath || null
    });

    const savedProduct = await newProduct.save();

    response.success = true;
    response.message = 'Product created successfully';
    response.product = productFormat(savedProduct);

    res.status(201).json(response);
  } catch (error) {
    console.error("Error creating product:", error);
    
    if (req.file) {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const filePath = path.join(__dirname, '../../public/uploads/products', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) console.error('Error cleaning up file:', err);
        });
      }
    }

    if (error.name === 'ValidationError') {
      response.message = "Validation error";
      response.errors = {};
      Object.keys(error.errors).forEach((key) => {
        response.errors[key] = error.errors[key].message;
      });
      return res.status(400).json(response);
    }

    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export default {
    getProducts,
    deleteProduct, 
    getProductById,
    updateProduct,
    createProduct,
};
