require('dotenv').config();
const app = require('./app');
const { initDatabase } = require('./db/database');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // 1. Initialize SQLite database schemas
    console.log('Initializing SQLite database schema...');
    await initDatabase();
    
    // 2. Listen for incoming HTTP connections
    app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(` NutriShield AI Backend running on port ${PORT}`);
      console.log(` Mode: Development`);
      console.log(` Health Check: http://localhost:${PORT}/`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error('Fatal error starting NutriShield AI Backend:', error);
    process.exit(1);
  }
}

startServer();
