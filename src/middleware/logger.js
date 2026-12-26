function logger(req, res, next) {
  const startedAt = new Date();
  const start = performance.now();

  // The status code and duration are only known once the response has been sent.
  res.on('finish', () => {
    const duration = Math.round(performance.now() - start);
    const shortId = req.id.slice(0, 8);
    console.log(
      `[${startedAt.toISOString()}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
    );
  });

  next();
}

module.exports = logger;
