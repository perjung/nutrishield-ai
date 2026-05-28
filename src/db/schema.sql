-- Create table: product_raw_materials
CREATE TABLE IF NOT EXISTS product_raw_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_no TEXT UNIQUE,
    shape TEXT,
    product_shape_name TEXT,
    license_no TEXT,
    product_caution TEXT,
    standard_spec TEXT,
    appearance TEXT,
    primary_function TEXT,
    expiration_days TEXT,
    storage_method TEXT,
    intake_method TEXT,
    raw_material_name TEXT,
    normalized_raw_material_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create table: functional_ingredients
CREATE TABLE IF NOT EXISTS functional_ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    daily_intake TEXT,
    caution TEXT,
    recognition_no TEXT UNIQUE,
    function_content TEXT,
    applied_raw_material_name TEXT,
    normalized_applied_raw_material_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create table: ingredient_match_results
CREATE TABLE IF NOT EXISTS ingredient_match_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_raw_material_id INTEGER UNIQUE,
    match_status TEXT,
    matched_applied_raw_material_names TEXT,
    matched_function_contents TEXT,
    matched_daily_intakes TEXT,
    matched_cautions TEXT,
    matched_recognition_numbers TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(product_raw_material_id) REFERENCES product_raw_materials(id) ON DELETE CASCADE
);

-- Create table: ad_analysis_results
CREATE TABLE IF NOT EXISTS ad_analysis_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ad_text TEXT,
    product_raw_material TEXT,
    primary_function TEXT,
    match_status TEXT,
    matched_ingredients_json TEXT,
    detected_risk_keywords_json TEXT,
    ai_risk_level TEXT,
    ai_risk_types_json TEXT,
    ai_summary TEXT,
    recommended_revision TEXT,
    disclaimer TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
