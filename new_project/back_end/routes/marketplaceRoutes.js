import express from 'express';
import {
  submitMarketplaceProduct,
  getAllMarketplaceProducts,
  getMarketplaceProductById
} from '../controllers/marketplaceControllers.js';
import createUploader from '../middleware/uploadMiddleware.js';

const router = express.Router();

const productUploader = createUploader('product');
router.use('/product', express.Router()
  .post('/', productUploader.single('image'), submitMarketplaceProduct) 
  .get('/', getAllMarketplaceProducts)
  .get('/:id', getMarketplaceProductById)
)

export default router;