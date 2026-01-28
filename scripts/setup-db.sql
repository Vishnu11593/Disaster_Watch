-- Disaster Management Platform Database Schema
-- This script creates all necessary tables for the disaster management system

-- Table: users
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: states (28 Indian states)
CREATE TABLE IF NOT EXISTS states (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  vulnerability_score DECIMAL(3, 2),
  population INTEGER,
  area_sq_km INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: disasters (historical records)
CREATE TABLE IF NOT EXISTS disasters (
  id SERIAL PRIMARY KEY,
  state_name VARCHAR(100),
  disaster_type VARCHAR(50),
  date TIMESTAMP,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  magnitude DECIMAL(3, 1),
  severity VARCHAR(20),
  affected_population INTEGER,
  damages_estimated BIGINT,
  deaths INTEGER,
  injuries INTEGER,
  news_title VARCHAR(500),
  news_url VARCHAR(500),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (state_name) REFERENCES states(name)
);

-- Table: live_news (real-time news feed)
CREATE TABLE IF NOT EXISTS live_news (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  url VARCHAR(500) NOT NULL,
  source VARCHAR(100),
  published_at TIMESTAMP,
  content TEXT,
  disaster_type VARCHAR(50),
  state_name VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  sentiment VARCHAR(20),
  fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: predictions (ML model predictions)
CREATE TABLE IF NOT EXISTS predictions (
  id SERIAL PRIMARY KEY,
  state_name VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  disaster_probability DECIMAL(5, 4),
  disaster_type VARCHAR(50),
  confidence_score DECIMAL(5, 4),
  model_name VARCHAR(100),
  prediction_date TIMESTAMP,
  is_high_risk BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (state_name) REFERENCES states(name)
);

-- Table: ml_models
CREATE TABLE IF NOT EXISTS ml_models (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  accuracy DECIMAL(5, 4),
  precision DECIMAL(5, 4),
  recall DECIMAL(5, 4),
  f1_score DECIMAL(5, 4),
  training_date TIMESTAMP,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: contacts (emergency services)
CREATE TABLE IF NOT EXISTS contacts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50),
  phone VARCHAR(20),
  email VARCHAR(255),
  website VARCHAR(500),
  address TEXT,
  city VARCHAR(100),
  state_name VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: seismic_zones (earthquake prone areas)
CREATE TABLE IF NOT EXISTS seismic_zones (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  zone_number INTEGER,
  states TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  pga_value DECIMAL(3, 2),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: weather_data (real-time weather)
CREATE TABLE IF NOT EXISTS weather_data (
  id SERIAL PRIMARY KEY,
  state_name VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  temperature DECIMAL(5, 2),
  humidity INTEGER,
  wind_speed DECIMAL(5, 2),
  precipitation DECIMAL(6, 2),
  pressure INTEGER,
  condition VARCHAR(100),
  alert_level VARCHAR(20),
  fetched_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: sos_requests (Emergency SOS requests)
CREATE TABLE IF NOT EXISTS sos_requests (
  id SERIAL PRIMARY KEY,
  request_id VARCHAR(50) UNIQUE NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  state_name VARCHAR(100),
  medical_condition VARCHAR(255),
  people_count INTEGER,
  children_count INTEGER,
  elderly_count INTEGER,
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  priority_level VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP,
  resolved_at TIMESTAMP,
  responder_info TEXT
);

-- Table: rescue_resources (Hospitals, rescue centers, etc.)
CREATE TABLE IF NOT EXISTS rescue_resources (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  resource_type VARCHAR(50),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  state_name VARCHAR(100),
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  website VARCHAR(500),
  capacity INTEGER,
  availability_status VARCHAR(20),
  distance_from_user DECIMAL(6, 2),
  response_time_minutes INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (state_name) REFERENCES states(name)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_disasters_state ON disasters(state_name);
CREATE INDEX IF NOT EXISTS idx_disasters_date ON disasters(date);
CREATE INDEX IF NOT EXISTS idx_disasters_type ON disasters(disaster_type);
CREATE INDEX IF NOT EXISTS idx_live_news_published ON live_news(published_at);
CREATE INDEX IF NOT EXISTS idx_predictions_state_id ON predictions(state_id);
CREATE INDEX IF NOT EXISTS idx_predictions_date ON predictions(prediction_date);
CREATE INDEX IF NOT EXISTS idx_weather_state ON weather_data(state_name);
CREATE INDEX IF NOT EXISTS idx_contacts_state ON contacts(state_name);

-- Insert 28 Indian States
INSERT INTO states (name, latitude, longitude, vulnerability_score, population, area_sq_km) VALUES
('Andhra Pradesh', 15.9129, 78.6675, 0.72, 49386799, 160205),
('Arunachal Pradesh', 28.2180, 94.7278, 0.85, 1382611, 83743),
('Assam', 26.2006, 92.9376, 0.78, 31205144, 78438),
('Bihar', 25.0961, 85.3131, 0.65, 103804637, 94163),
('Chhattisgarh', 21.2787, 81.8661, 0.68, 25545198, 135191),
('Goa', 15.2993, 73.8243, 0.55, 1457723, 3702),
('Gujarat', 22.2587, 71.1924, 0.70, 60439692, 196244),
('Haryana', 29.0588, 77.0745, 0.60, 25353081, 44212),
('Himachal Pradesh', 31.7433, 77.1205, 0.80, 6856509, 55673),
('Jharkhand', 23.6102, 85.2799, 0.72, 32988134, 79716),
('Karnataka', 15.3173, 75.7139, 0.70, 61130704, 191791),
('Kerala', 10.8505, 76.2711, 0.65, 33387677, 38852),
('Madhya Pradesh', 22.9375, 78.6553, 0.68, 72597565, 308245),
('Maharashtra', 19.7515, 75.7139, 0.75, 112372972, 307713),
('Manipur', 24.6637, 93.9063, 0.82, 2721756, 22327),
('Meghalaya', 25.4670, 91.3662, 0.80, 2966889, 22429),
('Mizoram', 23.1815, 92.9789, 0.78, 1097206, 21081),
('Nagaland', 26.1584, 94.5624, 0.85, 1978502, 16579),
('Odisha', 20.9517, 85.0985, 0.75, 41974218, 155707),
('Punjab', 31.1471, 75.3412, 0.62, 27743338, 50362),
('Rajasthan', 27.0238, 74.2179, 0.68, 68548437, 342239),
('Sikkim', 27.5330, 88.5122, 0.88, 607688, 7096),
('Tamil Nadu', 11.1271, 79.2787, 0.68, 72147030, 130060),
('Telangana', 15.3645, 78.4734, 0.70, 35193978, 112077),
('Tripura', 23.4408, 91.9882, 0.75, 3673917, 10486),
('Uttar Pradesh', 26.8467, 80.9462, 0.65, 199812341, 240928),
('Uttarakhand', 30.0668, 79.0193, 0.82, 10086292, 53483),
('West Bengal', 24.3745, 88.4631, 0.70, 91276115, 88752)
ON CONFLICT (name) DO NOTHING;

-- Insert ML Models
INSERT INTO ml_models (name, description, accuracy, precision, recall, f1_score, training_date) VALUES
('RandomForest_Classifier', 'Random Forest ensemble model for disaster prediction', 0.92, 0.90, 0.91, 0.905, NOW()),
('GradientBoosting_XGBoost', 'XGBoost gradient boosting model with feature engineering', 0.94, 0.93, 0.92, 0.925, NOW()),
('NeuralNetwork_LSTM', 'LSTM neural network for time-series disaster prediction', 0.91, 0.89, 0.90, 0.895, NOW())
ON CONFLICT (name) DO NOTHING;

-- Insert Rescue Resources
INSERT INTO rescue_resources (name, resource_type, latitude, longitude, state_name, address, phone, email, website, capacity, availability_status, response_time_minutes) VALUES
-- National Agencies
('National Disaster Management Authority (NDMA)', 'Government Agency', 28.6139, 77.2090, 'Delhi', 'NDMA Headquarters, Delhi', '+91-11-26701700', 'contact@ndma.gov.in', 'https://ndma.gov.in', 500, 'active', 60),
('Indian Red Cross Society', 'NGO', 28.5893, 77.2144, 'Delhi', 'Red Cross Bhawan, New Delhi', '+91-11-4141-4141', 'info@indianredcross.org', 'https://indianredcross.org', 1000, 'active', 45),
('National Disaster Response Force (NDRF)', 'Government Agency', 29.0168, 77.5890, 'Noida', 'NDRF Headquarters, Noida', '+91-120-2583-4000', 'contact@ndrf.gov.in', 'https://ndrf.gov.in', 2000, 'active', 30),

-- State-level Rescue Centers
('Maharashtra State Disaster Management Authority', 'State Agency', 19.0176, 72.8479, 'Maharashtra', 'Fort, Mumbai', '+91-22-2261-4949', 'contact@msdma.maharashtra.gov.in', 'https://msdma.maharashtra.gov.in', 500, 'active', 45),
('Tamil Nadu State Disaster Management Authority', 'State Agency', 13.0827, 80.2707, 'Tamil Nadu', 'Chennai', '+91-44-2532-4000', 'contact@tnsdma.tn.gov.in', 'https://tnsdma.tn.gov.in', 400, 'active', 50),
('Kerala State Disaster Management Authority', 'State Agency', 9.9312, 76.2673, 'Kerala', 'Thiruvananthapuram', '+91-471-2328-800', 'contact@sdma.kerala.gov.in', 'https://sdma.kerala.gov.in', 350, 'active', 40),

-- Major Hospitals
('All India Institute of Medical Sciences (AIIMS) Delhi', 'Hospital', 28.5683, 77.2089, 'Delhi', 'Ansari Nagar, New Delhi', '+91-11-2659-2152', 'contact@aiims.edu', 'https://aiims.edu', 1500, 'active', 20),
('Apollo Hospitals Chennai', 'Hospital', 13.0016, 80.2419, 'Tamil Nadu', 'Greams Lane, Chennai', '+91-44-2829-3333', 'contact@apollohospitals.com', 'https://apollohospitals.com', 1200, 'active', 15),
('Tata Memorial Hospital Mumbai', 'Hospital', 19.0176, 72.9457, 'Maharashtra', 'Parel, Mumbai', '+91-22-2417-7000', 'contact@tatamemorial.org', 'https://tatamemorial.org', 1000, 'active', 25),
('Christian Medical College Vellore', 'Hospital', 12.9689, 79.1344, 'Tamil Nadu', 'Vellore', '+91-416-228-4000', 'contact@cmch.ac.in', 'https://cmch.ac.in', 800, 'active', 30),

-- Rescue Centers
('Fire and Emergency Services Delhi', 'Rescue Center', 28.6139, 77.2090, 'Delhi', 'Multiple Stations Delhi', '+91-101', 'contact@delhifire.gov.in', 'https://delhifire.gov.in', 300, 'active', 10),
('National Disaster Response Force Unit Mumbai', 'Rescue Center', 19.0760, 72.8777, 'Maharashtra', 'Fort, Mumbai', '+91-22-2262-1800', 'ndrf.maharashtra@ndrf.gov.in', 'https://ndrf.gov.in', 200, 'active', 20),
('Disaster Management Team Chennai', 'Rescue Center', 13.0827, 80.2707, 'Tamil Nadu', 'Chennai', '+91-44-2458-2222', 'disaster@tn.gov.in', 'https://tn.gov.in', 250, 'active', 25);
