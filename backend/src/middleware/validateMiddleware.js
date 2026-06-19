const schemas = require('../validators/validators');

function validateMiddleware(schemaName) {
  return (req, res, next) => {
    if (!schemas[schemaName]) {
      return next(new Error(`Validation schema '${schemaName}' not found.`));
    }

    const errors = schemas[schemaName](req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed.',
        errors
      });
    }

    next();
  };
}

module.exports = validateMiddleware;
