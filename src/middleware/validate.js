const HttpError = require('../utils/httpError');

// Works for any resource: the rules come from the model as findProblems(body, options).
function validate(findProblems, options) {
  return (req, res, next) => {
    const problems = findProblems(req.body, options);
    if (problems.length > 0) {
      throw new HttpError(400, 'Validation failed', problems);
    }
    next();
  };
}

module.exports = validate;
