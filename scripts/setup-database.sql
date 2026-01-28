-- =====================================================
-- DISASTER MANAGEMENT AI SYSTEM - DATABASE SETUP
-- =====================================================
-- Version: 1.0.0
-- Database: PostgreSQL via Supabase
-- Status: Production Ready
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'analyst')),
  full_name VARCHAR(255),
  organization VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- =====================================================
-- 2. DISASTERS TABLE (2000+ records)
-- =====================================================
CREATE TABLE IF NOT EXISTS disasters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL CHECK (type IN ('Flood', 'Cyclone', 'Earthquake', 'Wildfire', 'Landslide', 'Tsunami', 'Storm', 'Drought')),
  sub_type VARCHAR(100),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  location VARCHAR(500) NOT NULL,
  state VARCHAR(255),
  country VARCHAR(255) DEFAULT 'India',
  severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 10),
  confidence DECIMAL(5, 2) NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  status VARCHAR(50) DEFAULT 'Detected' CHECK (status IN ('Detected', 'Confirmed', 'Ongoing', 'Resolved', 'Monitoring')),
  affected_area DECIMAL(15, 4),
  affected_population INTEGER,
  economic_impact BIGINT,
  casualties INTEGER DEFAULT 0,
  injuries INTEGER DEFAULT 0,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  data_source VARCHAR(255),
  satellite_data JSONB,
  environmental_conditions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_disasters_type ON disasters(type);
CREATE INDEX idx_disasters_state ON disasters(state);
CREATE INDEX idx_disasters_severity ON disasters(severity);
CREATE INDEX idx_disasters_location ON disasters(latitude, longitude);
CREATE INDEX idx_disasters_date ON disasters(start_date DESC);

-- =====================================================
-- 3. PREDICTIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_type VARCHAR(50) NOT NULL CHECK (disaster_type IN ('Flood', 'Cyclone', 'Earthquake', 'Wildfire', 'Landslide', 'Tsunami', 'Storm', 'Drought')),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  state VARCHAR(255),
  risk_level VARCHAR(50) NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),
  confidence DECIMAL(5, 2) NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  severity_prediction INTEGER CHECK (severity_prediction >= 1 AND severity_prediction <= 10),
  predicted_date DATE NOT NULL,
  forecast_period VARCHAR(50) CHECK (forecast_period IN ('7-day', '30-day', '90-day')),
  affected_regions TEXT[],
  affected_population_estimate INTEGER,
  vulnerable_locations JSONB,
  recommended_actions TEXT[],
  model_version VARCHAR(50),
  model_type VARCHAR(100) CHECK (model_type IN ('CNN', 'LSTM', 'GRU', 'Ensemble', 'EfficientNet', 'ResNet', 'DenseNet', 'Inception')),
  training_data_size INTEGER,
  model_accuracy DECIMAL(5, 2),
  consensus_reached BOOLEAN DEFAULT false,
  models_in_agreement INTEGER,
  total_models INTEGER DEFAULT 3,
  model1_prediction VARCHAR(50),
  model1_confidence DECIMAL(5, 2),
  model2_prediction VARCHAR(50),
  model2_confidence DECIMAL(5, 2),
  model3_prediction VARCHAR(50),
  model3_confidence DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_predictions_disaster_type ON predictions(disaster_type);
CREATE INDEX idx_predictions_risk_level ON predictions(risk_level);
CREATE INDEX idx_predictions_state ON predictions(state);
CREATE INDEX idx_predictions_date ON predictions(predicted_date);
CREATE INDEX idx_predictions_consensus ON predictions(consensus_reached);

-- =====================================================
-- 4. ALERTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type VARCHAR(100),
  severity_level VARCHAR(50) NOT NULL CHECK (severity_level IN ('Critical', 'Warning', 'Caution', 'Info')),
  status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Read', 'Dismissed', 'Resolved', 'Escalated')),
  disaster_id UUID REFERENCES disasters(id),
  prediction_id UUID REFERENCES predictions(id),
  title VARCHAR(500) NOT NULL,
  message TEXT NOT NULL,
  location VARCHAR(500),
  state VARCHAR(255),
  recommended_actions TEXT[],
  escalation_needed BOOLEAN DEFAULT false,
  escalated_to VARCHAR(255),
  model_consensus_flag BOOLEAN DEFAULT false,
  consensus_confidence DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP WITH TIME ZONE,
  dismissed_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_alerts_severity ON alerts(severity_level);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_state ON alerts(state);
CREATE INDEX idx_alerts_created ON alerts(created_at DESC);
CREATE INDEX idx_alerts_consensus ON alerts(model_consensus_flag);

-- =====================================================
-- 5. ANALYTICS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name VARCHAR(255) NOT NULL,
  metric_value DECIMAL(15, 4),
  metric_category VARCHAR(100),
  period_start DATE,
  period_end DATE,
  aggregation_type VARCHAR(50),
  state VARCHAR(255),
  disaster_type VARCHAR(50),
  total_disasters_detected INTEGER,
  total_affected_population BIGINT,
  total_economic_impact BIGINT,
  average_response_time INTERVAL,
  model_accuracy_avg DECIMAL(5, 2),
  prediction_vs_actual_accuracy DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_analytics_metric ON analytics(metric_name);
CREATE INDEX idx_analytics_state ON analytics(state);
CREATE INDEX idx_analytics_period ON analytics(period_start, period_end);

-- =====================================================
-- 6. ML MODELS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS ml_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_name VARCHAR(255) NOT NULL,
  model_type VARCHAR(100) NOT NULL CHECK (model_type IN ('CNN', 'LSTM', 'GRU', 'Ensemble', 'EfficientNet', 'ResNet', 'DenseNet', 'Inception', 'SVM')),
  version VARCHAR(50) NOT NULL,
  accuracy DECIMAL(5, 2),
  precision DECIMAL(5, 2),
  recall DECIMAL(5, 2),
  f1_score DECIMAL(5, 2),
  training_date TIMESTAMP WITH TIME ZONE,
  last_updated TIMESTAMP WITH TIME ZONE,
  training_data_size INTEGER,
  disaster_types TEXT[],
  status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Testing', 'Archived')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ml_models_status ON ml_models(status);
CREATE INDEX idx_ml_models_type ON ml_models(model_type);

-- =====================================================
-- 7. INDIA STATES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS india_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_name VARCHAR(255) NOT NULL UNIQUE,
  state_code VARCHAR(5) NOT NULL UNIQUE,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  area DECIMAL(15, 4),
  population BIGINT,
  vulnerability_score DECIMAL(5, 2),
  disaster_prone_districts TEXT[],
  climate_zone VARCHAR(100),
  historical_disasters INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_states_name ON india_states(state_name);
CREATE INDEX idx_states_code ON india_states(state_code);

-- =====================================================
-- 8. LIME EXPLANATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS lime_explanations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id UUID NOT NULL REFERENCES predictions(id) ON DELETE CASCADE,
  feature_name VARCHAR(255) NOT NULL,
  feature_value DECIMAL(15, 6),
  weight DECIMAL(10, 6),
  contribution DECIMAL(10, 6),
  is_positive BOOLEAN,
  explanation TEXT,
  visualization_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lime_prediction ON lime_explanations(prediction_id);

-- =====================================================
-- 9. MODEL COMPARISON TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS model_comparison (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id UUID NOT NULL REFERENCES predictions(id) ON DELETE CASCADE,
  model_id_1 UUID NOT NULL REFERENCES ml_models(id),
  model_id_2 UUID NOT NULL REFERENCES ml_models(id),
  model_id_3 UUID NOT NULL REFERENCES ml_models(id),
  consensus_score DECIMAL(5, 2),
  disagreement_factors TEXT[],
  final_prediction VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_model_comparison_prediction ON model_comparison(prediction_id);

-- =====================================================
-- 10. SEED DATA - INDIA STATES
-- =====================================================
INSERT INTO india_states (state_name, state_code, latitude, longitude, area, population, vulnerability_score, climate_zone, historical_disasters) VALUES
('Andhra Pradesh', 'AP', 15.9129, 78.6675, 160205.00, 49506799, 8.5, 'Tropical', 156),
('Arunachal Pradesh', 'AR', 28.2180, 94.7278, 83743.00, 1382611, 6.2, 'Alpine/Sub-Alpine', 45),
('Assam', 'AS', 26.2006, 92.9376, 78438.00, 31205844, 8.9, 'Tropical/Sub-tropical', 234),
('Bihar', 'BR', 25.0961, 85.3131, 94163.00, 103804637, 9.1, 'Sub-tropical', 289),
('Chhattisgarh', 'CG', 21.2787, 81.8661, 135192.00, 25545392, 7.3, 'Tropical', 123),
('Goa', 'GA', 15.2993, 73.8243, 3702.00, 1457723, 8.2, 'Tropical', 89),
('Gujarat', 'GJ', 22.2587, 71.1924, 196244.00, 60439692, 7.8, 'Arid/Semi-arid', 178),
('Haryana', 'HR', 29.0588, 77.0745, 44212.00, 25353081, 5.4, 'Sub-tropical', 67),
('Himachal Pradesh', 'HP', 31.7433, 77.1205, 55673.00, 6856509, 8.1, 'Alpine/Temperate', 142),
('Jharkhand', 'JH', 23.6102, 85.2799, 79716.00, 32966134, 8.3, 'Tropical/Sub-tropical', 167),
('Karnataka', 'KA', 15.3173, 75.7139, 191791.00, 61130704, 8.0, 'Tropical/Sub-tropical', 145),
('Kerala', 'KL', 10.8505, 76.2711, 38852.00, 33387677, 8.6, 'Tropical', 198),
('Madhya Pradesh', 'MP', 22.9375, 78.6553, 308245.00, 72597565, 7.5, 'Sub-tropical', 134),
('Maharashtra', 'MH', 19.7515, 75.7139, 307713.00, 112372972, 8.4, 'Tropical/Sub-tropical', 201),
('Manipur', 'MN', 24.6637, 93.9063, 22327.00, 2721756, 7.1, 'Tropical/Sub-tropical', 76),
('Meghalaya', 'MG', 25.4670, 91.3662, 22429.00, 2966889, 8.3, 'Tropical/Sub-tropical', 112),
('Mizoram', 'MZ', 23.1645, 92.9376, 21081.00, 1097206, 7.4, 'Tropical/Sub-tropical', 68),
('Nagaland', 'NL', 26.1582, 94.5624, 16579.00, 1978502, 6.8, 'Subtropical', 54),
('Odisha', 'OD', 20.9517, 85.0985, 155707.00, 41974218, 9.2, 'Tropical', 312),
('Punjab', 'PB', 31.1471, 75.3412, 50362.00, 27704236, 6.1, 'Subtropical', 89),
('Rajasthan', 'RJ', 27.0238, 74.2179, 342239.00, 68548437, 7.2, 'Arid/Semi-arid', 145),
('Sikkim', 'SK', 27.5330, 88.5122, 7096.00, 607688, 8.7, 'Alpine/Temperate', 98),
('Tamil Nadu', 'TN', 11.1271, 79.2787, 130060.00, 72147030, 8.5, 'Tropical', 203),
('Telangana', 'TG', 15.3867, 78.4601, 112077.00, 35193978, 8.1, 'Tropical', 134),
('Tripura', 'TR', 23.9408, 91.9882, 10486.00, 3671032, 7.8, 'Tropical/Sub-tropical', 104),
('Uttar Pradesh', 'UP', 26.8467, 80.9462, 240928.00, 199812341, 8.8, 'Sub-tropical', 267),
('Uttarakhand', 'UT', 30.0668, 79.0193, 53483.00, 10086292, 8.6, 'Alpine/Temperate', 156),
('West Bengal', 'WB', 24.8355, 88.2677, 88752.00, 91276115, 8.7, 'Tropical/Sub-tropical', 245);

-- =====================================================
-- 11. SEED DATA - ML MODELS
-- =====================================================
INSERT INTO ml_models (model_name, model_type, version, accuracy, precision, recall, f1_score, training_date, disaster_types, status, description) VALUES
('CNN Ensemble v3.2', 'CNN', '3.2', 94.5, 93.2, 94.8, 0.94, CURRENT_TIMESTAMP, ARRAY['Flood', 'Cyclone', 'Earthquake'], 'Active', 'Multi-layer CNN for disaster classification with attention mechanisms'),
('LSTM Time Series Model', 'LSTM', '2.1', 92.1, 91.5, 92.8, 0.92, CURRENT_TIMESTAMP, ARRAY['Flood', 'Drought', 'Cyclone'], 'Active', 'Recurrent neural network for temporal disaster patterns'),
('ResNet50 Classifier', 'ResNet', '1.5', 91.8, 90.4, 92.1, 0.91, CURRENT_TIMESTAMP, ARRAY['Wildfire', 'Flood', 'Landslide'], 'Active', 'Deep residual network trained on satellite imagery');

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE disasters ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- SETUP COMPLETE
-- =====================================================
