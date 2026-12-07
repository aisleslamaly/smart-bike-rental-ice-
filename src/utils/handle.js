module.exports = (fn, status = 200) => async (req, res) => {
  try {
    res.status(status).json(await fn(req));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};