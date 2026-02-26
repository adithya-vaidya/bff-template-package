/**
 * Validation Middleware
 * Middleware wrapper for Joi schema validation
 */

/**
 * Validate request body against Joi schema
 * 
 * @param {Joi.Schema} schema - Joi schema to validate against
 * @returns {Function} Express middleware
 */
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }
    
    // Replace req.body with validated data
    req.body = value;
    next();
  };
};
