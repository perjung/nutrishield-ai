const { getDatabase } = require('../db/database');

async function bulkInsertOrReplace(products) {
  const db = await getDatabase();
  
  // Use transaction for bulk insert (crucial for SQLite performance)
  await db.run('BEGIN TRANSACTION');
  try {
    const stmt = await db.prepare(`
      INSERT OR REPLACE INTO product_raw_materials (
        report_no, shape, product_shape_name, license_no, product_caution,
        standard_spec, appearance, primary_function, expiration_days,
        storage_method, intake_method, raw_material_name, normalized_raw_material_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of products) {
      await stmt.run(
        p.report_no,
        p.shape,
        p.product_shape_name,
        p.license_no,
        p.product_caution,
        p.standard_spec,
        p.appearance,
        p.primary_function,
        p.expiration_days,
        p.storage_method,
        p.intake_method,
        p.raw_material_name,
        p.normalized_raw_material_name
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
  return db.all('SELECT * FROM product_raw_materials');
}

async function findByReportNo(reportNo) {
  const db = await getDatabase();
  return db.get('SELECT * FROM product_raw_materials WHERE report_no = ?', reportNo);
}

async function count() {
  const db = await getDatabase();
  const row = await db.get('SELECT COUNT(*) as count FROM product_raw_materials');
  return row ? row.count : 0;
}

module.exports = {
  bulkInsertOrReplace,
  findAll,
  findByReportNo,
  count
};
