const { getDatabase } = require('../db/database');

async function insert(result) {
  const db = await getDatabase();
  const res = await db.run(`
    INSERT INTO ad_analysis_results (
      ad_text, product_raw_material, primary_function, match_status,
      matched_ingredients_json, detected_risk_keywords_json, ai_risk_level,
      ai_risk_types_json, ai_summary, recommended_revision, disclaimer
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    result.ad_text,
    result.product_raw_material,
    result.primary_function,
    result.match_status,
    result.matched_ingredients_json,
    result.detected_risk_keywords_json,
    result.ai_risk_level,
    result.ai_risk_types_json,
    result.ai_summary,
    result.recommended_revision,
    result.disclaimer
  ]);
  
  return res.lastID;
}

async function findById(id) {
  const db = await getDatabase();
  return db.get('SELECT * FROM ad_analysis_results WHERE id = ?', id);
}

module.exports = {
  insert,
  findById
};
