const { body, validationResult } = require('express-validator');

const validate = (checks) => async (req, res, next) => {
  await Promise.all(checks.map(check => check.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  next();
};

module.exports = { validate, body };
