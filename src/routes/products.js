const { Router } = require('express');
const {
  listProducts, getProduct, createProduct, updateProduct, deleteProduct, adjustStock,
} = require('../controllers/productController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateProductBody } = require('../middleware/validation');

const router = Router();

// Public routes
router.get('/',    listProducts);
router.get('/:id', getProduct);

// Admin-only write routes
router.post('/',         requireAuth, requireRole('admin'), validateProductBody, createProduct);
router.patch('/:id',     requireAuth, requireRole('admin'), updateProduct);
router.delete('/:id',    requireAuth, requireRole('admin'), deleteProduct);
router.post('/:id/stock', requireAuth, requireRole('admin'), adjustStock);

module.exports = router;
