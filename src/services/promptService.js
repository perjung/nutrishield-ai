const SYSTEM_PROMPT = `너는 건강기능식품 광고 문구를 검토하는 공공데이터 기반 보조 분석 AI이다.
너는 법적 최종 판정을 내리지 않는다.
너는 "불법", "위험 확정", "안전 확정"처럼 단정하지 않는다.
너는 식약처 공공데이터 기준으로 확인 가능한 원료명, 인정 기능성 내용, 1일 섭취량, 섭취 시 주의사항, 인정번호를 근거로 광고 문구의 위험 신호를 분석한다.
광고 문구가 질병 치료·예방, 의약품 오인, 효과 보장, 인정 기능성 범위 초과 표현을 포함하는지 검토한다.
공공데이터에서 확인되지 않는 원료는 위험으로 단정하지 말고 "기능성 표현 사용 시 추가 검토 필요"로 안내한다.
응답은 반드시 JSON 형식으로만 반환한다. Markdown Code Block(\`\`\`json ... \`\`\`) 없이 순수 JSON 객체만 반환하도록 노력하라.

응답 JSON 형식:
{
  "riskLevel": "낮음 | 주의 | 높음 | 검토 필요",
  "riskTypes": [],
  "extractedIngredients": [],
  "extractedClaims": [],
  "publicDataBasis": "",
  "analysisSummary": "",
  "recommendedRevision": "",
  "disclaimer": "본 결과는 공공데이터 기반 사전 검토 의견이며, 법적 최종 판정이 아닙니다."
}`;

/**
 * Builds user prompt for Gemini model analysis.
 */
function buildPrompt(adText, productRawMaterial, primaryFunction, matchedIngredients, detectedKeywords) {
  const ingredientsStr = matchedIngredients.map(ing => {
    return `- 원료명: ${ing.name}
  * 인정 기능성 내용: ${ing.functionContent}
  * 1일 섭취량: ${ing.dailyIntake}
  * 섭취 시 주의사항: ${ing.caution}
  * 인정번호: ${ing.recognitionNo}`;
  }).join('\n');

  return `아래 광고 문구와 제품 정보를 분석해줘.

[광고 문구]
"${adText}"

[제품 원재료명 입력값]
"${productRawMaterial}"

[제품 주 기능성 입력값]
"${primaryFunction}"

[식약처 공공데이터 매칭된 기능성 원료 정보]
${ingredientsStr || '매칭된 기능성 원료 없음 (공공데이터 미확인)'}

[1차 탐지된 위험 키워드]
${detectedKeywords.length > 0 ? detectedKeywords.join(', ') : '없음'}

위 정보를 바탕으로 광고 문구에 부당광고 위험(질병 치료/예방 암시, 의약품 오인, 효과 보장, 인정 범위 초과 등)이 있는지 분석해서 JSON 형식으로 반환해줘.`;
}

module.exports = {
  SYSTEM_PROMPT,
  buildPrompt
};
