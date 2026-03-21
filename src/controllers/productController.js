const Product = require('../models/product');
const { validatePaginationParams } = require('../utils/validators');
const { paginate } = require('../utils/helpers');

async function listProducts(req, res, next) {
  try {
    const { valid, page, limit, error } = validatePaginationParams(req.query);
    if (!valid) return res.status(400).json({ error });

    const { category, minPrice, maxPrice, inStock } = req.query;
    const filters = {
      category,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
      inStock:  inStock === 'true',
    };

    const products = Product.findAll(filters);
    const result = paginate(products, page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getProduct(req, res, next) {
  try {
    const product = Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const product = Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = Product.update(req.params.id, req.body);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const deleted = Product.delete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function adjustStock(req, res, next) {
  try {
    const product = Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const { delta } = req.body;
    if (typeof delta !== 'number') {
      return res.status(400).json({ error: 'delta must be a number' });
    }

    product.adjustStock(delta);
    res.json(product);
  } catch (err) {
    if (err instanceof RangeError) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct, adjustStock };
