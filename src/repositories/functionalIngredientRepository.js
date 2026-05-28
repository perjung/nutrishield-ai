const { getDatabase } = require('../db/database');

async function bulkInsertOrReplace(ingredients) {
  const db = await getDatabase();
  
  await db.run('BEGIN TRANSACTION');
  try {
    const stmt = await db.prepare(`
      INSERT OR REPLACE INTO functional_ingredients (
        daily_intake, caution, recognition_no, function_content,
        applied_raw_material_name, normalized_applied_raw_material_name
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const ing of ingredients) {
      await stmt.run(
        ing.daily_intake,
        ing.caution,
        ing.recognition_no,
        ing.function_content,
        ing.applied_raw_material_name,
        ing.normalized_applied_raw_material_name
      );
    }
    await stmt.finalize();
    await db.run('COMMIT');
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}

async function findAll() {
  const db = await getDatabase();
  return db.all('SELECT * FROM functional_ingredients');
}

async function findByRecognitionNo(recognitionNo) {
  const db = await getDatabase();
  return db.get('SELECT * FROM functional_ingredients WHERE recognition_no = ?', recognitionNo);
}

async function count() {
  const db = await getDatabase();
  const row = await db.get('SELECT COUNT(*) as count FROM functional_ingredients');
  return row ? row.count : 0;
}

module.exports = {
  bulkInsertOrReplace,
  findAll,
  findByRecognitionNo,
  count
};
