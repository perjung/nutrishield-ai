const matchingService = require('../services/matchingService');
const { detectRiskKeywords } = require('../utils/riskKeyword');
const aiService = require('../services/aiService');
const analysisRepository = require('../repositories/analysisRepository');

/**
 * Handle POST /api/analyze/ad
 * Analyzes advertisement copywriting for health supplements.
 */
async function analyzeAd(req, res) {
  try {
    const { adText, productRawMaterial, primaryFunction } = req.body;

    if (!adText || !productRawMaterial) {
      return res.status(400).json({ error: 'adText and productRawMaterial are required.' });
    }

    // 1. Compare input raw material text with functional ingredients DB
    const { matchStatus, matchedIngredients } = await matchingService.matchProductRawMaterialInput(productRawMaterial);

    // 2. Perform local 1차 keyword scan
    const detectedKeywords = detectRiskKeywords(adText);

    // 3. Request Gemini AI analysis
    const aiResult = await aiService.analyzeAdText(
      adText,
      productRawMaterial,
      primaryFunction || '',
      matchedIngredients,
      detectedKeywords,
      matchStatus
    );

    // 4. Save analysis results to database
    const dbPayload = {
      ad_text: adText,
      product_raw_material: productRawMaterial,
      primary_function: primaryFunction || '',
      match_status: matchStatus,
      matched_ingredients_json: JSON.stringify(matchedIngredients),
      detected_risk_keywords_json: JSON.stringify(detectedKeywords),
      ai_risk_level: aiResult.riskLevel,
      ai_risk_types_json: JSON.stringify(aiResult.riskTypes),
      ai_summary: aiResult.analysisSummary,
      recommended_revision: aiResult.recommendedRevision,
      disclaimer: aiResult.disclaimer
    };

    const savedId = await analysisRepository.insert(dbPayload);

    // 5. Send response mapping exactly to requirements
    return res.status(200).json({
      id: savedId,
      riskLevel: aiResult.riskLevel,
      riskTypes: aiResult.riskTypes,
      matchStatus: matchStatus,
      matchedIngredients: matchedIngredients,
      detectedRiskKeywords: detectedKeywords,
      summary: aiResult.analysisSummary,
      recommendedRevision: aiResult.recommendedRevision,
      disclaimer: aiResult.disclaimer
    });
  } catch (error) {
    console.error('Error analyzing advertisement copy:', error);
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  analyzeAd
};
