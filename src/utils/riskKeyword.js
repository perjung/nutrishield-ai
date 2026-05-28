const RISK_KEYWORDS = {
  '질병 치료 암시': [
    '치료', '완치', '낫는다', '회복', '통증', '염증', '관절염', '당뇨', 
    '고혈압', '고지혈증', '암', '비만', '탈모', '완화'
  ],
  '질병 예방 암시': [
    '예방', '방지', '막아준다', '차단', '보호한다'
  ],
  '효과 보장': [
    '100%', '무조건', '즉시', '확실히', '보장', '완벽', '반드시'
  ],
  '의약품 오인': [
    '약 대신', '약대신', '처방', '복용', '병원', '의사 추천', '의사추천', '약효'
  ],
  '과도한 감량': [
    '단기간 감량', '단기간감량', '10kg 감량', '10kg감량', 
    '요요 없음', '요요없음', '폭풍감량', '살 빠짐 보장', '살빠짐보장'
  ]
};

/**
 * Detects restricted risk keywords within the advertisement text.
 * @param {string} adText - The text to scan.
 * @returns {string[]} List of detected keywords.
 */
function detectRiskKeywords(adText) {
  if (!adText) return [];
  
  const detected = [];
  for (const category in RISK_KEYWORDS) {
    for (const keyword of RISK_KEYWORDS[category]) {
      if (adText.includes(keyword)) {
        if (!detected.includes(keyword)) {
          detected.push(keyword);
        }
      }
    }
  }
  return detected;
}

/**
 * Returns the categories of the detected risk keywords.
 * @param {string} adText - The text to scan.
 * @returns {string[]} List of risk categories.
 */
function getRiskCategories(adText) {
  if (!adText) return [];
  
  const categories = [];
  for (const category in RISK_KEYWORDS) {
    for (const keyword of RISK_KEYWORDS[category]) {
      if (adText.includes(keyword)) {
        if (!categories.includes(category)) {
          categories.push(category);
        }
        break;
      }
    }
  }
  return categories;
}

module.exports = {
  RISK_KEYWORDS,
  detectRiskKeywords,
  getRiskCategories
};
