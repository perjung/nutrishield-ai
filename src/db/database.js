const sq = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Default path if not specified in .env
const dbPath = path.resolve(process.env.DB_PATH || './src/db/nutrishield.db');

// Ensure db directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

let dbInstance = null;

async function getDatabase() {
  if (dbInstance) return dbInstance;

  dbInstance = await sq.open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign key constraints
  await dbInstance.run('PRAGMA foreign_keys = ON');

  return dbInstance;
}

async function initDatabase() {
  const db = await getDatabase();
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  
  // Execute schema.sql to create tables if they do not exist
  await db.exec(schemaSql);
  console.log('Database initialized successfully at:', dbPath);
}

module.exports = {
  getDatabase,
  initDatabase
};
