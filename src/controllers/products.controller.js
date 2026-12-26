const Product = require('../models/products.model');
const HttpError = require('../utils/httpError');

function productNotFound() {
  return new HttpError(404, 'Product not found');
}

async function listProducts(req, res) {
  // ?category=a&category=b arrives as an array: use the first value, as in Assignment 1.
  const [category] = [req.query.category].flat();
  const products = await Product.findAll({ category });
  res.json({ count: products.length, data: products });
}

async function getProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw productNotFound();
  }
  res.json({ data: product });
}

async function createProduct(req, res) {
  const product = await Product.create(req.body);
  res.status(201).set('Location', `${req.baseUrl}/${product.id}`).json({ data: product });
}

async function replaceProduct(req, res) {
  const product = await Product.replace(req.params.id, req.body);
  if (!product) {
    throw productNotFound();
  }
  res.json({ data: product });
}

async function updateProduct(req, res) {
  const product = await Product.update(req.params.id, req.body);
  if (!product) {
    throw productNotFound();
  }
  res.json({ data: product });
}

async function deleteProduct(req, res) {
  const removed = await Product.remove(req.params.id);
  if (!removed) {
    throw productNotFound();
  }
  res.status(204).end();
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  replaceProduct,
  updateProduct,
  deleteProduct,
};
