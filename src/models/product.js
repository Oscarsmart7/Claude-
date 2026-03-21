/**
 * In-memory Product model.
 */

const products = new Map();
let nextId = 1;

class Product {
  constructor({ id, name, price, stock = 0, category = 'other', createdAt = new Date() }) {
    this.id = id;
    this.name = name.trim();
    this.price = Number(price);
    this.stock = Number(stock);
    this.category = category;
    this.createdAt = createdAt;
  }

  static create(data) {
    const product = new Product({ id: nextId++, ...data });
    products.set(product.id, product);
    return product;
  }

  static findById(id) {
    return products.get(Number(id)) || null;
  }

  static findAll({ category, minPrice, maxPrice, inStock } = {}) {
    let result = Array.from(products.values());
    if (category) result = result.filter(p => p.category === category);
    if (minPrice !== undefined) result = result.filter(p => p.price >= minPrice);
    if (maxPrice !== undefined) result = result.filter(p => p.price <= maxPrice);
    if (inStock) result = result.filter(p => p.stock > 0);
    return result;
  }

  static update(id, updates) {
    const product = Product.findById(id);
    if (!product) return null;
    if (updates.name !== undefined) product.name = updates.name.trim();
    if (updates.price !== undefined) product.price = Number(updates.price);
    if (updates.stock !== undefined) product.stock = Number(updates.stock);
    if (updates.category !== undefined) product.category = updates.category;
    return product;
  }

  static delete(id) {
    return products.delete(Number(id));
  }

  adjustStock(delta) {
    const newStock = this.stock + delta;
    if (newStock < 0) throw new RangeError('Stock cannot go below zero');
    this.stock = newStock;
    return this;
  }

  applyDiscount(percent) {
    if (percent < 0 || percent > 100) throw new RangeError('Discount must be 0-100');
    this.price = parseFloat((this.price * (1 - percent / 100)).toFixed(2));
    return this;
  }

  static _reset() {
    products.clear();
    nextId = 1;
  }
}

module.exports = Product;
