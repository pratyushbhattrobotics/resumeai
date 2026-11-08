const { neon } = require("@neondatabase/serverless");

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile(".env.local");
  } catch (error) {
    // Ignore if .env.local is not available
  }
}

const sql = neon(process.env.DATABASE_URL);

module.exports = sql;