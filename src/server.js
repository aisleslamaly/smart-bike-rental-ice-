require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

const port = process.env.PORT || 3000;

// fail fast if the PostgreSQL server is unreachable
pool.query('SELECT NOW()')
  .then(() => app.listen(port, () => console.log(`API on :${port}`)))
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });
