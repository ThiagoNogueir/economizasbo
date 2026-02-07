import { Router } from 'express';
import { getProducts, getBestMarket } from '../controllers/productController.js';

const router = Router();

router.get('/search', getProducts);
router.get('/best-market', getBestMarket);

export default router;
