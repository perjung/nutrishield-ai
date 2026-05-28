const publicDataService = require('../services/publicDataService');
const excelImportService = require('../services/excelImportService');
const matchingService = require('../services/matchingService');

/**
 * Sync C003 (Product Raw Materials) from Foodsafety API
 */
async function syncC003(req, res) {
  try {
    const count = await publicDataService.syncC003();
    return res.status(200).json({
      message: 'C003 API data synchronized successfully',
      count
    });
  } catch (error) {
    console.error('Error synchronizing C003:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Sync I-0040 (Functional Ingredients) from Foodsafety API
 */
async function syncI0040(req, res) {
  try {
    const count = await publicDataService.syncI0040();
    return res.status(200).json({
      message: 'I-0040 API data synchronized successfully',
      count
    });
  } catch (error) {
    console.error('Error synchronizing I-0040:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Import C003 raw materials from local Excel file
 */
async function importC003(req, res) {
  try {
    const count = await excelImportService.importC003();
    return res.status(200).json({
      message: 'C003 Excel data imported successfully',
      count
    });
  } catch (error) {
    console.error('Error importing C003 Excel:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Import I-0040 functional ingredients from local Excel file
 */
async function importI0040(req, res) {
  try {
    const count = await excelImportService.importI0040();
    return res.status(200).json({
      message: 'I-0040 Excel data imported successfully',
      count
    });
  } catch (error) {
    console.error('Error importing I-0040 Excel:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Import pre-calculated matching results from local Excel file
 */
async function importMatchingResult(req, res) {
  try {
    const count = await excelImportService.importMatchingResult();
    return res.status(200).json({
      message: 'Matching results Excel data imported successfully',
      count
    });
  } catch (error) {
    console.error('Error importing matching results Excel:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Import all three local Excel files sequentially (C003 -> I-0040 -> Matches)
 */
async function importAll(req, res) {
  try {
    const result = await excelImportService.importAll();
    return res.status(200).json({
      message: 'All Excel files imported successfully',
      c003Count: result.c003Count,
      i0040Count: result.i0040Count,
      matchCount: result.matchCount
    });
  } catch (error) {
    console.error('Error importing all Excel files:', error);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Run dynamic normalization and matching logic across DB, storing results and returning stats
 */
async function runMatch(req, res) {
  try {
    const statistics = await matchingService.runMatchingProcess();
    return res.status(200).json(statistics);
  } catch (error) {
    console.error('Error running ingredient matching process:', error);
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  syncC003,
  syncI0040,
  importC003,
  importI0040,
  importMatchingResult,
  importAll,
  runMatch
};
