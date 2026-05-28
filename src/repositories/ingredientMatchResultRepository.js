const { getDatabase } = require('../db/database');

async function bulkInsertOrReplace(matchResults) {
  const db = await getDatabase();
  
  await db.run('BEGIN TRANSACTION');
  try {
    const stmt = await db.prepare(`
      INSERT OR REPLACE INTO ingredient_match_results (
        product_raw_material_id, match_status, matched_applied_raw_material_names,
        matched_function_contents, matched_daily_intakes, matched_cautions,
        matched_recognition_numbers
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const res of matchResults) {
      await stmt.run(
        res.product_raw_material_id,
        res.match_status,
        res.matched_applied_raw_material_names,
        res.matched_function_contents,
        res.matched_daily_intakes,
        res.matched_cautions,
        res.matched_recognition_numbers
      );
    }
    await stmt.finalize();
    await db.run('COMMIT');
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}

async function findByProductRawMaterialId(productRawMaterialId) {
  const db = await getDatabase();
  return db.get('SELECT * FROM ingredient_match_results WHERE product_raw_material_id = ?', productRawMaterialId);
}

async function getStatistics() {
  const db = await getDatabase();
  const row = await db.get(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN match_status = '공공데이터 기준 확인' THEN 1 ELSE 0 END) as confirmed,
      SUM(CASE WHEN match_status = '확인 필요' THEN 1 ELSE 0 END) as needsReview
    FROM ingredient_match_results
  `);
  
  const total = row ? row.total : 0;
  const confirmed = row ? (row.confirmed || 0) : 0;
  const needsReview = row ? (row.needsReview || 0) : 0;
  const confirmedRate = total > 0 ? parseFloat(((confirmed / total) * 100).toFixed(1)) : 0.0;

  return {
    total,
    confirmed,
    needsReview,
    confirmedRate
  };
}

module.exports = {
  bulkInsertOrReplace,
  findByProductRawMaterialId,
  getStatistics
};
