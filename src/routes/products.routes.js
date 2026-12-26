const express = require('express');
const products = require('../controllers/products.controller');
const Product = require('../models/products.model');
const methodNotAllowed = require('../middleware/methodNotAllowed');
const validate = require('../middleware/validate');

const router = express.Router();

router
  .route('/')
  .get(products.listProducts)
  .post(validate(Product.validate), products.createProduct)
  .all(methodNotAllowed('GET', 'POST'));

router
  .route('/:id')
  .get(products.getProduct)
  .put(validate(Product.validate), products.replaceProduct)
  .patch(validate(Product.validate, { partial: true }), products.updateProduct)
  .delete(products.deleteProduct)
  .all(methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE'));

module.exports = router;
