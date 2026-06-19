function roleMiddleware(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized. Please authenticate.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Forbidden. Access restricted to roles: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
}

module.exports = roleMiddleware;
