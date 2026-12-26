function describeError(err, requestId) {
  // Set by express.json(). A SyntaxError check would also match a corrupted data file.
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'Invalid JSON in request body' };
  }

  // HttpError and Express's own client errors, such as a body that is too large.
  if (err.status >= 400 && err.status < 500) {
    return { status: err.status, message: err.message, details: err.details };
  }

  return { status: 500, message: 'Internal server error', requestId };
}

// Express recognises an error handler by its four arguments.
function errorHandler(err, req, res, next) {
  const error = describeError(err, req.id);
  if (error.status === 500) {
    console.error(`Request ${req.id} failed:`, err);
  }

  // The response has already started, so Express can only close the connection.
  if (res.headersSent) {
    next(err);
    return;
  }

  res.status(error.status).json({ error });
}

module.exports = errorHandler;
