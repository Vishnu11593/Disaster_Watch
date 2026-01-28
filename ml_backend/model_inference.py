"""
=====================================================
ML MODEL LOADER & INFERENCE ENGINE
=====================================================
Loads trained models and provides inference
Handles model selection, consensus predictions,
and feature preprocessing
=====================================================
"""

import os
import json
import pickle
import numpy as np
import pandas as pd
from typing import Dict, List, Tuple
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

try:
    from tensorflow import keras
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False


class ModelLoader:
    """Load trained ML models from disk"""
    
    def __init__(self, models_dir: str = 'ml_backend/models'):
        self.models_dir = models_dir
        self.models = {}
        self.scalers = {}
        self.label_encoder = None
        self.feature_cols = None
        self.latest_model_timestamp = None
    
    def find_latest_models(self) -> bool:
        """Find latest trained models"""
        
        if not os.path.exists(self.models_dir):
            print(f"✗ Models directory not found: {self.models_dir}")
            return False
        
        # Find latest model files
        files = os.listdir(self.models_dir)
        timestamps = set()
        
        for f in files:
            parts = f.split('_')
            if len(parts) >= 4:
                timestamp = f"{parts[-2]}_{parts[-1].split('.')[0]}"
                timestamps.add(timestamp)
        
        if not timestamps:
            print("✗ No trained models found")
            return False
        
        self.latest_model_timestamp = sorted(timestamps)[-1]
        print(f"✓ Found models from: {self.latest_model_timestamp}")
        return True
    
    def load_all_models(self) -> bool:
        """Load all trained models"""
        
        if not self.find_latest_models():
            return False
        
        ts = self.latest_model_timestamp
        
        # Load Random Forest
        rf_path = f'{self.models_dir}/random_forest_model_{ts}.pkl'
        if os.path.exists(rf_path):
            with open(rf_path, 'rb') as f:
                self.models['random_forest'] = pickle.load(f)
            print(f"✓ Loaded Random Forest")
        
        # Load Gradient Boosting
        gb_path = f'{self.models_dir}/gradient_boosting_model_{ts}.pkl'
        if os.path.exists(gb_path):
            with open(gb_path, 'rb') as f:
                self.models['gradient_boosting'] = pickle.load(f)
            print(f"✓ Loaded Gradient Boosting")
        
        # Load CNN
        if TENSORFLOW_AVAILABLE:
            cnn_path = f'{self.models_dir}/cnn_model_{ts}.h5'
            if os.path.exists(cnn_path):
                self.models['cnn'] = keras.models.load_model(cnn_path)
                print(f"✓ Loaded CNN Model")
        
        # Load scalers
        for model_name in ['rf', 'gb', 'cnn']:
            scaler_path = f'{self.models_dir}/{model_name}_scaler_{ts}.pkl'
            if os.path.exists(scaler_path):
                with open(scaler_path, 'rb') as f:
                    self.scalers[model_name] = pickle.load(f)
        
        # Load label encoder
        le_path = f'{self.models_dir}/label_encoder_{ts}.pkl'
        if os.path.exists(le_path):
            with open(le_path, 'rb') as f:
                encoders = pickle.load(f)
                self.label_encoder = encoders['risk_level']
            print(f"✓ Loaded Label Encoder")
        
        # Load feature columns
        feat_path = f'{self.models_dir}/feature_columns_{ts}.json'
        if os.path.exists(feat_path):
            with open(feat_path, 'r') as f:
                self.feature_cols = json.load(f)
            print(f"✓ Loaded Feature Columns: {len(self.feature_cols)} features")
        
        return len(self.models) > 0


class FeaturePreprocessor:
    """Preprocess raw input data for ML inference"""
    
    def __init__(self, feature_cols: List[str]):
        self.feature_cols = feature_cols
    
    def preprocess_single(self, disaster_data: Dict) -> np.ndarray:
        """Preprocess a single disaster for prediction"""
        
        features = {}
        
        # Extract and validate features
        features['latitude'] = float(disaster_data.get('latitude', 20.0))
        features['longitude'] = float(disaster_data.get('longitude', 75.0))
        features['severity'] = float(disaster_data.get('severity', 5))
        
        # Distance to coast
        features['distance_from_coast_km'] = self._calculate_distance_to_coast(
            features['latitude'], features['longitude']
        )
        
        # Time features
        timestamp = disaster_data.get('timestamp', datetime.now().isoformat())
        if isinstance(timestamp, str):
            dt = datetime.fromisoformat(timestamp)
        else:
            dt = timestamp
        
        features['month'] = dt.month
        features['days_since_event'] = (datetime.now() - dt).days
        
        # Weather/Environmental features
        features['rainfall'] = float(disaster_data.get('rainfall', 50.0))
        features['wind_speed'] = float(disaster_data.get('wind_speed', 20.0))
        features['water_level'] = float(disaster_data.get('water_level', 2.0))
        features['sst'] = float(disaster_data.get('sst', 28.0))  # Sea surface temp
        features['pressure'] = float(disaster_data.get('pressure', 1010.0))
        features['brightness'] = float(disaster_data.get('brightness', 300.0))
        
        # Impact features
        features['affected_population'] = float(disaster_data.get('affected_population', 5000))
        features['affected_area'] = float(disaster_data.get('affected_area', 100.0))
        features['confidence'] = float(disaster_data.get('confidence', 0.85))
        
        # Create feature vector in correct order
        feature_vector = np.array([features.get(col, 0.0) for col in self.feature_cols])
        
        return feature_vector
    
    def _calculate_distance_to_coast(self, lat: float, lng: float) -> float:
        """Calculate distance to nearest coast"""
        coastal_zones = [
            (20.9517, 85.0985),   # Odisha coast
            (15.9129, 78.6675),   # AP coast
            (11.1271, 79.2787),   # TN coast
            (10.8505, 76.2711),   # Kerala coast
            (17.3673, 78.4734),   # Telangana-Andhra coast
        ]
        
        min_dist = 1000
        for c_lat, c_lng in coastal_zones:
            dist = ((lat - c_lat)**2 + (lng - c_lng)**2)**0.5 * 111  # Rough km conversion
            min_dist = min(min_dist, dist)
        
        return round(min_dist, 2)


class DisasterPredictor:
    """Make predictions using trained models"""
    
    def __init__(self, model_loader: ModelLoader):
        self.loader = model_loader
        self.preprocessor = FeaturePreprocessor(model_loader.feature_cols)
        self.predictions_history = []
    
    def predict(self, disaster_data: Dict) -> Dict:
        """
        Make prediction using consensus of multiple models
        Returns unique predictions not seen in training
        """
        
        # Preprocess input
        feature_vector = self.preprocessor.preprocess_single(disaster_data)
        
        predictions = {
            'models': {},
            'consensus': None,
            'consensus_confidence': 0.0,
            'models_in_agreement': 0,
            'is_novel_prediction': False,
            'feature_importance': {},
            'input_features': dict(zip(self.loader.feature_cols, feature_vector.tolist())),
        }
        
        # Get predictions from Random Forest
        if 'random_forest' in self.loader.models:
            rf_pred = self._predict_random_forest(feature_vector)
            predictions['models']['random_forest'] = rf_pred
        
        # Get predictions from Gradient Boosting
        if 'gradient_boosting' in self.loader.models:
            gb_pred = self._predict_gradient_boosting(feature_vector)
            predictions['models']['gradient_boosting'] = gb_pred
        
        # Get predictions from CNN
        if 'cnn' in self.loader.models and TENSORFLOW_AVAILABLE:
            cnn_pred = self._predict_cnn(feature_vector)
            predictions['models']['cnn'] = cnn_pred
        
        # Calculate consensus
        if predictions['models']:
            consensus = self._calculate_consensus(predictions['models'])
            predictions['consensus'] = consensus['risk_level']
            predictions['consensus_confidence'] = consensus['confidence']
            predictions['models_in_agreement'] = consensus['agreement_count']
            
            # Check if this is a novel prediction
            predictions['is_novel_prediction'] = self._is_novel_prediction(
                disaster_data, consensus['risk_level']
            )
        
        # Add to history
        self.predictions_history.append({
            'timestamp': datetime.now().isoformat(),
            'input': disaster_data,
            'prediction': predictions
        })
        
        return predictions
    
    def _predict_random_forest(self, features: np.ndarray) -> Dict:
        """Predict using Random Forest"""
        
        rf_model = self.loader.models['random_forest']
        rf_scaler = self.loader.scalers['rf']
        
        # Scale features
        features_scaled = rf_scaler.transform(features.reshape(1, -1))
        
        # Predict
        pred_encoded = rf_model.predict(features_scaled)[0]
        pred_proba = rf_model.predict_proba(features_scaled)[0]
        
        # Decode
        pred_label = self.loader.label_encoder.inverse_transform([pred_encoded])[0]
        confidence = float(np.max(pred_proba))
        
        # Feature importance
        feature_importance = dict(zip(
            self.loader.feature_cols,
            rf_model.feature_importances_.tolist()
        ))
        
        return {
            'model': 'Random Forest',
            'prediction': pred_label,
            'confidence': round(confidence, 4),
            'all_probabilities': dict(zip(
                self.loader.label_encoder.classes_,
                [float(p) for p in pred_proba]
            )),
            'top_features': dict(sorted(feature_importance.items(), 
                                       key=lambda x: x[1], reverse=True)[:5])
        }
    
    def _predict_gradient_boosting(self, features: np.ndarray) -> Dict:
        """Predict using Gradient Boosting"""
        
        gb_model = self.loader.models['gradient_boosting']
        gb_scaler = self.loader.scalers['gb']
        
        # Scale features
        features_scaled = gb_scaler.transform(features.reshape(1, -1))
        
        # Predict
        pred_encoded = gb_model.predict(features_scaled)[0]
        pred_proba = gb_model.predict_proba(features_scaled)[0]
        
        # Decode
        pred_label = self.loader.label_encoder.inverse_transform([pred_encoded])[0]
        confidence = float(np.max(pred_proba))
        
        # Feature importance
        feature_importance = dict(zip(
            self.loader.feature_cols,
            gb_model.feature_importances_.tolist()
        ))
        
        return {
            'model': 'Gradient Boosting',
            'prediction': pred_label,
            'confidence': round(confidence, 4),
            'all_probabilities': dict(zip(
                self.loader.label_encoder.classes_,
                [float(p) for p in pred_proba]
            )),
            'top_features': dict(sorted(feature_importance.items(), 
                                       key=lambda x: x[1], reverse=True)[:5])
        }
    
    def _predict_cnn(self, features: np.ndarray) -> Dict:
        """Predict using CNN"""
        
        if not TENSORFLOW_AVAILABLE:
            return {}
        
        cnn_model = self.loader.models['cnn']
        cnn_scaler = self.loader.scalers['cnn']
        
        # Scale and reshape for CNN
        features_scaled = cnn_scaler.transform(features.reshape(1, -1))
        features_reshaped = features_scaled.reshape(features_scaled.shape[0], features_scaled.shape[1], 1)
        
        # Predict
        pred_proba = cnn_model.predict(features_reshaped, verbose=0)[0]
        pred_encoded = np.argmax(pred_proba)
        
        # Decode
        pred_label = self.loader.label_encoder.inverse_transform([pred_encoded])[0]
        confidence = float(np.max(pred_proba))
        
        return {
            'model': 'CNN',
            'prediction': pred_label,
            'confidence': round(confidence, 4),
            'all_probabilities': dict(zip(
                self.loader.label_encoder.classes_,
                [float(p) for p in pred_proba]
            )),
            'top_features': {}
        }
    
    def _calculate_consensus(self, model_predictions: Dict) -> Dict:
        """Calculate consensus prediction from all models"""
        
        predictions_list = [m['prediction'] for m in model_predictions.values()]
        confidences = [m['confidence'] for m in model_predictions.values()]
        
        # Count agreements
        from collections import Counter
        pred_counts = Counter(predictions_list)
        
        # Get most common prediction
        consensus_pred = pred_counts.most_common(1)[0][0]
        agreement_count = pred_counts.most_common(1)[0][1]
        
        # Average confidence
        avg_confidence = sum(confidences) / len(confidences)
        
        return {
            'risk_level': consensus_pred,
            'confidence': round(avg_confidence, 4),
            'agreement_count': agreement_count,
            'total_models': len(model_predictions)
        }
    
    def _is_novel_prediction(self, disaster_data: Dict, prediction: str) -> bool:
        """
        Check if this prediction is novel
        (something other models haven't predicted for this location/type combination)
        """
        
        location_key = (
            disaster_data.get('latitude', 0),
            disaster_data.get('longitude', 0),
            disaster_data.get('type', 'Unknown')
        )
        
        # Check against prediction history
        for prev in self.predictions_history[:-1]:  # Exclude current
            prev_location = (
                prev['input'].get('latitude', 0),
                prev['input'].get('longitude', 0),
                prev['input'].get('type', 'Unknown')
            )
            
            if prev_location == location_key:
                if prev['prediction'].get('consensus') == prediction:
                    return False  # Same prediction for same location
        
        return True  # Novel prediction
    
    def get_prediction_history(self) -> List[Dict]:
        """Get prediction history"""
        return self.predictions_history


def initialize_predictor() -> DisasterPredictor:
    """Initialize the disaster predictor"""
    
    loader = ModelLoader()
    if not loader.load_all_models():
        raise RuntimeError("Failed to load trained models")
    
    return DisasterPredictor(loader)
