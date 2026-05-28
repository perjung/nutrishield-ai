const axios = require('axios');
const productRawMaterialRepository = require('../repositories/productRawMaterialRepository');
const functionalIngredientRepository = require('../repositories/functionalIngredientRepository');
const normalizeText = require('../utils/normalizeText');
require('dotenv').config();

const API_KEY = process.env.FOODSAFETY_API_KEY;
const BASE_URL = 'https://openapi.foodsafetykorea.go.kr/api';

/**
 * Sync C003 API (Health Supplement Product Raw Materials)
 */
async function syncC003() {
  if (!API_KEY || API_KEY === '식품안전나라_API_KEY') {
    throw new Error('Invalid or missing FOODSAFETY_API_KEY in environment variables.');
  }

  const url = `${BASE_URL}/${API_KEY}/C003/json/1/1000`;
  const response = await axios.get(url);
  
  if (!response.data || !response.data.C003 || !response.data.C003.row) {
    const errMsg = response.data?.C003?.RESULT?.MSG || 'Unknown API Error or Empty Rows';
    throw new Error(`FoodSafety C003 API Error: ${errMsg}`);
  }

  const rows = response.data.C003.row;
  const products = rows.map(row => {
    const rawMaterial = row.RAWMTRL_NM || '';
    return {
      report_no: String(row.PRDLST_REPORT_NO || '').trim(),
      shape: String(row.SHAP || '').trim(),
      product_shape_name: String(row.PRDT_SHAP_CD_NM || '').trim(),
      license_no: String(row.LCNS_NO || '').trim(),
      product_caution: String(row.IFTKN_ATNT_MATR_CN || '').trim(),
      standard_spec: String(row.STDR_STND || '').trim(),
      appearance: String(row.DISPOS || '').trim(),
      primary_function: String(row.PRIMARY_FNCLTY || '').trim(),
      expiration_days: String(row.POG_DAYCNT || '').trim(),
      storage_method: String(row.CSTDY_MTHD || '').trim(),
      intake_method: String(row.NTK_MTHD || '').trim(),
      raw_material_name: rawMaterial,
      normalized_raw_material_name: normalizeText(rawMaterial)
    };
  }).filter(p => p.report_no);

  await productRawMaterialRepository.bulkInsertOrReplace(products);
  return products.length;
}

/**
 * Sync I-0040 API (Functional Ingredient Approval Status)
 */
async function syncI0040() {
  if (!API_KEY || API_KEY === '식품안전나라_API_KEY') {
    throw new Error('Invalid or missing FOODSAFETY_API_KEY in environment variables.');
  }

  const url = `${BASE_URL}/${API_KEY}/I-0040/json/1/1000`;
  const response = await axios.get(url);

  // Key is I-0040 with a hyphen
  if (!response.data || !response.data['I-0040'] || !response.data['I-0040'].row) {
    const errMsg = response.data?.['I-0040']?.RESULT?.MSG || 'Unknown API Error or Empty Rows';
    throw new Error(`FoodSafety I-0040 API Error: ${errMsg}`);
  }

  const rows = response.data['I-0040'].row;
  const ingredients = rows.map(row => {
    const appliedRawMaterial = row.APLC_RAWMTRL_NM || '';
    return {
      daily_intake: String(row.DAY_INTK_CN || '').trim(),
      caution: String(row.IFTKN_ATNT_MATR_CN || '').trim(),
      recognition_no: String(row.HF_FNCLTY_MTRAL_RCOGN_NO || '').trim(),
      function_content: String(row.FNCLTY_CN || '').trim(),
      applied_raw_material_name: appliedRawMaterial,
      normalized_applied_raw_material_name: normalizeText(appliedRawMaterial)
    };
  }).filter(ing => ing.recognition_no);

  await functionalIngredientRepository.bulkInsertOrReplace(ingredients);
  return ingredients.length;
}

module.exports = {
  syncC003,
  syncI0040
};
