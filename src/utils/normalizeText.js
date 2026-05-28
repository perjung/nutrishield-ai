/**
 * Normalizes input text for accurate comparison.
 * - Converts to lowercase
 * - Removes all spaces
 * - Removes specific characters: ( ) [ ] { } , . / - : ;
 * - Converts "정보 없음" / "정보없음" / "null" / "undefined" to empty string
 */
function normalizeText(text) {
  if (text === null || text === undefined) {
    return '';
  }
  
  let str = String(text).trim();
  
  // Handle empty or "no information" placeholders
  if (
    str === '정보 없음' || 
    str === '정보없음' || 
    str.toLowerCase() === 'null' || 
    str.toLowerCase() === 'undefined'
  ) {
    return '';
  }
  
  // Lowercase
  str = str.toLowerCase();
  
  // Remove whitespace
  str = str.replace(/\s+/g, '');
  
  // Remove brackets, parentheses, comma, period, slash, hyphen, colon, semicolon
  // Note: Escaped bracket characters in regex class [()\[\]\{\},\.\/\-:;]
  str = str.replace(/[()\[\]\{\},\.\/\-:;]/g, '');
  
  return str;
}

module.exports = normalizeText;
