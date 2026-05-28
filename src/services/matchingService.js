const productRawMaterialRepository = require('../repositories/productRawMaterialRepository');
const functionalIngredientRepository = require('../repositories/functionalIngredientRepository');
const ingredientMatchResultRepository = require('../repositories/ingredientMatchResultRepository');
const normalizeText = require('../utils/normalizeText');

/**
 * Run matching process across all records in DB and save results to ingredient_match_results table.
 * Returns statistics.
 */
async function runMatchingProcess() {
  const products = await productRawMaterialRepository.findAll();
  const ingredients = await functionalIngredientRepository.findAll();

  const matchResults = [];

  for (const product of products) {
    const normProductMaterial = product.normalized_raw_material_name;
    if (!normProductMaterial) {
      matchResults.push({
        product_raw_material_id: product.id,
        match_status: '확인 필요',
        matched_applied_raw_material_names: '',
        matched_function_contents: '',
        matched_daily_intakes: '',
        matched_cautions: '',
        matched_recognition_numbers: ''
      });
      continue;
    }

    const matchedList = [];
    for (const ing of ingredients) {
      const normIngName = ing.normalized_applied_raw_material_name;
      if (!normIngName) continue;

      // Match logic: If functional ingredient name is included in product raw material
      if (normProductMaterial.includes(normIngName)) {
        matchedList.push(ing);
      }
    }

    if (matchedList.length > 0) {
      matchResults.push({
        product_raw_material_id: product.id,
        match_status: '공공데이터 기준 확인',
        matched_applied_raw_material_names: matchedList.map(i => i.applied_raw_material_name).join(', '),
        matched_function_contents: matchedList.map(i => i.function_content).join(', '),
        matched_daily_intakes: matchedList.map(i => i.daily_intake).join(', '),
        matched_cautions: matchedList.map(i => i.caution).join(', '),
        matched_recognition_numbers: matchedList.map(i => i.recognition_no).join(', ')
      });
    } else {
      matchResults.push({
        product_raw_material_id: product.id,
        match_status: '확인 필요',
        matched_applied_raw_material_names: '',
        matched_function_contents: '',
        matched_daily_intakes: '',
        matched_cautions: '',
        matched_recognition_numbers: ''
      });
    }
  }

  if (matchResults.length > 0) {
    await ingredientMatchResultRepository.bulkInsertOrReplace(matchResults);
  }

  // Retrieve statistical count
  return ingredientMatchResultRepository.getStatistics();
}

/**
 * Matches user-provided raw material list against functional ingredients database
 */
async function matchProductRawMaterialInput(inputRawMaterials) {
  const normInput = normalizeText(inputRawMaterials);
  if (!normInput) {
    return {
      matchStatus: '확인 필요',
      matchedIngredients: []
    };
  }

  const ingredients = await functionalIngredientRepository.findAll();
  const matchedIngredients = [];

  for (const ing of ingredients) {
    const normIngName = ing.normalized_applied_raw_material_name;
    if (!normIngName) continue;

    // Check if ingredient name is found in user input
    if (normInput.includes(normIngName)) {
      matchedIngredients.push({
        name: ing.applied_raw_material_name,
        functionContent: ing.function_content,
        dailyIntake: ing.daily_intake,
        caution: ing.caution,
        recognitionNo: ing.recognition_no
      });
    }
  }

  // Deduplicate matched ingredients by recognitionNo (to be safe)
  const uniqueMatched = [];
  const seenNos = new Set();
  for (const item of matchedIngredients) {
    if (!seenNos.has(item.recognitionNo)) {
      seenNos.add(item.recognitionNo);
      uniqueMatched.push(item);
    }
  }

  return {
    matchStatus: uniqueMatched.length > 0 ? '공공데이터 기준 확인' : '확인 필요',
    matchedIngredients: uniqueMatched
  };
}

module.exports = {
  runMatchingProcess,
  matchProductRawMaterialInput
};
