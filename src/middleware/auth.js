const jwt = require('jsonwebtoken');

// authenticate: read the Bearer token from the Authorization header,
// verify it with JWT_SECRET, put { id: payload.sub, role: payload.role } on req.user,
// otherwise respond 401 with { error }
function authenticate(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
        if (err) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        req.user = { id: payload.sub, role: payload.role };
        next();
    });
}

// authorize(...roles): respond 403 with { error } if req.user.role is not in roles
const authorize = (...roles) => (req, res, next) => {

    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
};

module.exports = { authenticate, authorize };