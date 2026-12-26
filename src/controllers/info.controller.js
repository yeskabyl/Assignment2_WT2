const API_INFO = {
  fullName: 'MEREY YESKABYL',
  group: 'SE-2531',
  variant: 4,
  resource: 'products',
  endpoints: [
    'GET /',
    'GET /api/products',
    'GET /api/products?category=<value>',
    'GET /api/products/:id',
    'POST /api/products',
    'PUT /api/products/:id',
    'PATCH /api/products/:id',
    'DELETE /api/products/:id',
  ],
};

function getInfo(req, res) {
  res.json({ data: API_INFO });
}

module.exports = { getInfo };
