const { GoogleGenerativeAI } = require('@google/generative-ai');
const { SYSTEM_PROMPT, buildPrompt } = require('./promptService');
require('dotenv').config();

/**
 * Returns a rule-based fallback response if the Gemini API is unavailable or fails.
 */
function getFallbackResult(adText, detectedKeywords, matchStatus) {
  const hasKeywords = detectedKeywords.length > 0;
  const isConfirmed = matchStatus === '공공데이터 기준 확인';
  
  let riskLevel = '검토 필요';
  let riskTypes = [];
  let summary = '';
  let revision = '';

  if (hasKeywords && !isConfirmed) {
    riskLevel = '높음';
    riskTypes = ['질병 치료 예방 암시', '기능성 표현 사용 시 추가 검토 필요'];
    summary = '광고 문구 내 위험 키워드가 감지되었으나, 입력된 원재료명이 식약처 공공데이터 기능성 원료로 매칭되지 않습니다. 광고 표현 수정 및 원재료 재검토가 강력히 권장됩니다.';
    revision = '원재료 확인 필요 및 부당광고 표현(치료/예방 암시 등) 삭제 권고';
  } else if (hasKeywords && isConfirmed) {
    riskLevel = '주의';
    riskTypes = ['질병 치료 예방 암시', '인정 기능성 범위 초과 가능성'];
    summary = '원재료는 식약처 공공데이터에서 확인되나, 광고 문구 내에 질병 치료나 예방을 암시하는 주의 키워드가 포함되어 있습니다. 공공데이터 기준 인정 기능성 범위를 초과하는 표현일 가능성이 있으므로 주의하십시오.';
    revision = '인정된 기능성 범위 내 표현으로 수정 권장 (예: "~에 도움을 줄 수 있음")';
  } else if (!hasKeywords && !isConfirmed) {
    riskLevel = '검토 필요';
    riskTypes = ['기능성 표현 사용 시 추가 검토 필요'];
    summary = '광고 문구에 명확한 위험 키워드는 없으나, 제품 원재료명이 식약처 공공데이터 기준 기능성 원료로 확인되지 않습니다. 비기능성 일반 식품이거나 신규 개별인정형 원료일 수 있으므로 기능성 표현 사용 시 확인이 필요합니다.';
    revision = '사용 원재료의 기능성 원료 인정 여부 확인 권장';
  } else {
    // !hasKeywords && isConfirmed
    riskLevel = '낮음';
    riskTypes = [];
    summary = '제품 원재료가 식약처 공공데이터 기능성 원료로 정상 매칭되고, 광고 문구에서 1차적인 부당광고 위험 키워드가 발견되지 않아 비교적 안전한 것으로 보입니다.';
    revision = '현재 광고안 유지 가능 (최종 심의 필요)';
  }

  return {
    riskLevel,
    riskTypes,
    extractedIngredients: [],
    extractedClaims: [],
    publicDataBasis: isConfirmed ? '공공데이터 매칭 성공' : '공공데이터 매칭 실패 (미확인 원료)',
    analysisSummary: `[Fallback 결과] ${summary}`,
    recommendedRevision: revision,
    disclaimer: '본 결과는 공공데이터 기반 사전 검토 의견이며, 법적 최종 판정이 아닙니다. (AI 분석 실패에 따른 Fallback 결과)'
  };
}

/**
 * Analyzes advertisement copy using Gemini AI, falling back to rule-based safety classification on failure.
 */
async function analyzeAdText(adText, productRawMaterial, primaryFunction, matchedIngredients, detectedKeywords, matchStatus) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

  if (!apiKey || apiKey === 'Gemini_API_KEY') {
    console.warn('GEMINI_API_KEY is not set. Executing fallback analysis.');
    return getFallbackResult(adText, detectedKeywords, matchStatus);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const userPrompt = buildPrompt(adText, productRawMaterial, primaryFunction, matchedIngredients, detectedKeywords);
    
    const result = await model.generateContent(userPrompt);
    const textResponse = result.response.text();
    
    // Parse response JSON
    let parsedResult;
    try {
      let cleanedText = textResponse.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.substring(7, cleanedText.length - 3).trim();
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.substring(3, cleanedText.length - 3).trim();
      }
      parsedResult = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('Error parsing Gemini JSON response:', parseError, '\nRaw response was:', textResponse);
      throw parseError;
    }

    return {
      riskLevel: parsedResult.riskLevel || '검토 필요',
      riskTypes: parsedResult.riskTypes || [],
      extractedIngredients: parsedResult.extractedIngredients || [],
      extractedClaims: parsedResult.extractedClaims || [],
      publicDataBasis: parsedResult.publicDataBasis || '',
      analysisSummary: parsedResult.analysisSummary || '',
      recommendedRevision: parsedResult.recommendedRevision || '',
      disclaimer: parsedResult.disclaimer || '본 결과는 공공데이터 기반 사전 검토 의견이며, 법적 최종 판정이 아닙니다.'
    };
  } catch (error) {
    console.error('Gemini API request failed. Falling back to rule-based analysis.', error);
    return getFallbackResult(adText, detectedKeywords, matchStatus);
  }
}

module.exports = {
  analyzeAdText
};
