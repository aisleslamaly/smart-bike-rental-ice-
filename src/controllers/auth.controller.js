const authService = require('../services/auth.service');

const handle = (fn, status) => async (req, res) => {
  try {
    res.status(status).json(await fn(req.body));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

module.exports = {
  register: handle(authService.register, 201),
  login: handle(authService.login, 200),
};