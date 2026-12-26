const express = require('express');
const { getInfo } = require('../controllers/info.controller');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router.route('/').get(getInfo).all(methodNotAllowed('GET'));

module.exports = router;
