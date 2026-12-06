const jwt = require('jsonwebtoken');

// authenticate: read the Bearer token from the Authorization header,
// verify it with JWT_SECRET, put { id, role } on req.user, else return 401
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
  if (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = { id: decoded.sub, role: decoded.role };
  next();
});
}

// authorize: accept a list of allowed roles, return 403 if req.user.role is not in the list
function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden' });
        }
        next();
    };
}

module.exports = { authenticate, authorize };


