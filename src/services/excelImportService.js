const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');
const productRawMaterialRepository = require('../repositories/productRawMaterialRepository');
const functionalIngredientRepository = require('../repositories/functionalIngredientRepository');
const ingredientMatchResultRepository = require('../repositories/ingredientMatchResultRepository');
const normalizeText = require('../utils/normalizeText');

function readExcelFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(worksheet);
}

async function importC003() {
  const filePath = path.resolve(__dirname, '../../data/c003_selected_raw_material_1000.xlsx');
  const rows = readExcelFile(filePath);
  
  const products = rows.map(row => {
    const rawMaterial = row['원재료명'] || '';
    return {
      report_no: String(row['품목제조보고번호'] || '').trim(),
      shape: String(row['제품형태형상'] || '').trim(),
      product_shape_name: String(row['제품형태명'] || '').trim(),
      license_no: String(row['인허가번호'] || '').trim(),
      product_caution: String(row['섭취시주의사항'] || '').trim(),
      standard_spec: String(row['기준규격'] || '').trim(),
      appearance: String(row['성상'] || '').trim(),
      primary_function: String(row['주된기능성'] || '').trim(),
      expiration_days: String(row['소비기한유통기한일수'] || '').trim(),
      storage_method: String(row['보관방법'] || '').trim(),
      intake_method: String(row['섭취방법'] || '').trim(),
      raw_material_name: rawMaterial,
      normalized_raw_material_name: normalizeText(rawMaterial)
    };
  }).filter(p => p.report_no);

  await productRawMaterialRepository.bulkInsertOrReplace(products);
  return products.length;
}

async function importI0040() {
  const filePath = path.resolve(__dirname, '../../data/functional_ingredient_I0040_cleaned.xlsx');
  const rows = readExcelFile(filePath);

  const ingredients = rows.map(row => {
    const appliedRawMaterial = row['신청원료명'] || '';
    return {
      daily_intake: String(row['일일섭취량내용'] || '').trim(),
      caution: String(row['섭취시주의사항내용'] || '').trim(),
      recognition_no: String(row['기능성원료인정번호'] || '').trim(),
      function_content: String(row['기능성내용'] || '').trim(),
      applied_raw_material_name: appliedRawMaterial,
      normalized_applied_raw_material_name: normalizeText(appliedRawMaterial)
    };
  }).filter(ing => ing.recognition_no);

  await functionalIngredientRepository.bulkInsertOrReplace(ingredients);
  return ingredients.length;
}

async function importMatchingResult() {
  const filePath = path.resolve(__dirname, '../../data/c003_i0040_matching_result.xlsx');
  const rows = readExcelFile(filePath);

  const matchResults = [];
  for (const row of rows) {
    const reportNo = String(row['품목제조보고번호'] || '').trim();
    if (!reportNo) continue;
    
    // Find the product raw material ID
    const product = await productRawMaterialRepository.findByReportNo(reportNo);
    if (!product) {
      console.warn(`Product raw material with report_no: ${reportNo} not found. Skipping match import.`);
      continue;
    }

    matchResults.push({
      product_raw_material_id: product.id,
      match_status: String(row['기능성원료매칭여부'] || '확인 필요').trim(),
      matched_applied_raw_material_names: String(row['매칭된신청원료명'] || '').trim(),
      matched_function_contents: String(row['매칭된기능성내용'] || '').trim(),
      matched_daily_intakes: String(row['매칭된일일섭취량'] || '').trim(),
      matched_cautions: String(row['매칭된섭취시주의사항'] || '').trim(),
      matched_recognition_numbers: String(row['매칭된인정번호'] || '').trim()
    });
  }

  if (matchResults.length > 0) {
    await ingredientMatchResultRepository.bulkInsertOrReplace(matchResults);
  }
  return matchResults.length;
}

async function importAll() {
  const c003Count = await importC003();
  const i0040Count = await importI0040();
  const matchCount = await importMatchingResult();
  
  return {
    c003Count,
    i0040Count,
    matchCount
  };
}

module.exports = {
  importC003,
  importI0040,
  importMatchingResult,
  importAll
};
