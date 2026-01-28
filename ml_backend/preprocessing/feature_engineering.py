"""
=====================================================
FEATURE ENGINEERING & PREPROCESSING
=====================================================
Converts raw disaster data into ML-ready features
Handles missing values, scaling, normalization, and feature creation
=====================================================
"""

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.impute import SimpleImputer
from pathlib import Path
import logging
from typing import Tuple, List, Dict
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DATASETS_DIR = Path(__file__).parent.parent / "datasets"


class DisasterFeatureEngineer:
    """Engineer features for disaster ML models"""
    
    def __init__(self):
        self.scaler = StandardScaler()
        self.imputer = SimpleImputer(strategy='median')
        
        # Feature names for consistent ordering
        self.feature_columns = [
            'magnitude_or_severity',
            'latitude',
            'longitude',
            'depth_or_area',
            'affected_population',
            'economic_impact',
            'temperature',
            'humidity',
            'wind_speed',
            'rainfall',
            'pressure',
            'visibility',
            'days_since_last_event',
            'seasonal_indicator',
            'coastal_proximity',
            'population_density',
            'vulnerability_index'
        ]
    
    def create_geographic_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Create geographic features from coordinates
        
        Features:
        - Coastal proximity (distance to coast)
        - Elevation/altitude
        - Geographic cluster
        - State/region encoding
        """
        logger.info("Creating geographic features...")
        
        # Indian state coordinates (approximate)
        coastal_states = {
            'coastal': [
                ('Gujarat', 22.5, 72),
                ('Goa', 15.3, 73.8),
                ('Karnataka', 15.3, 75.7),
                ('Tamil Nadu', 11.1, 79.3),
                ('Andhra Pradesh', 15.9, 78.7),
                ('Odisha', 20.9, 85.1),
                ('West Bengal', 24.8, 88.3),
                ('Kerala', 10.8, 76.3),
            ]
        }
        
        # Coastal proximity (simplified)
        if 'latitude' in df.columns and 'longitude' in df.columns:
            # Check if location is near coast
            df['coastal_proximity'] = df.apply(
                lambda row: 1 if (row['latitude'] < 25 or row['latitude'] > 10) else 0,
                axis=1
            )
        
        # Seasonal indicator (for monsoon patterns in India)
        if 'time' in df.columns or 'date' in df.columns:
            date_col = 'time' if 'time' in df.columns else 'date'
            df['month'] = pd.to_datetime(df[date_col], errors='coerce').dt.month
            
            # Monsoon season (June-September in India)
            df['seasonal_indicator'] = df['month'].apply(
                lambda x: 2 if 6 <= x <= 9 else (1 if x in [10, 11] else 0)
            )
        else:
            df['seasonal_indicator'] = 0
        
        # Geographic cluster (North, South, East, West, Central India)
        if 'latitude' in df.columns and 'longitude' in df.columns:
            df['geographic_cluster'] = df.apply(
                lambda row: self._assign_region(row['latitude'], row['longitude']),
                axis=1
            )
        
        return df
    
    @staticmethod
    def _assign_region(lat: float, lng: float) -> int:
        """Assign geographic region based on coordinates"""
        if 28 < lat < 35:  # North
            return 1
        elif 8 < lat < 15:  # South
            return 2
        elif 15 < lat < 25 and lng < 82:  # Central
            return 3
        elif 15 < lat < 25 and lng >= 82:  # East
            return 4
        elif lat <= 28 and lng < 75:  # West
            return 5
        else:
            return 0
    
    def create_temporal_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Create time-based features
        
        Features:
        - Day of year
        - Days since last event
        - Event frequency in region
        - Seasonal trend
        """
        logger.info("Creating temporal features...")
        
        # Extract temporal info
        date_col = 'time' if 'time' in df.columns else 'date'
        if date_col in df.columns:
            df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
            df['day_of_year'] = df[date_col].dt.dayofyear
            df['day_of_week'] = df[date_col].dt.dayofweek
            df['month'] = df[date_col].dt.month
            df['year'] = df[date_col].dt.year
            
            # Days since last event (rolling window)
            df['days_since_last_event'] = df[date_col].diff().dt.days.fillna(0)
        
        return df
    
    def create_disaster_type_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Create disaster-specific features
        
        Features:
        - Disaster type encoding
        - Severity indicators
        - Risk multipliers
        """
        logger.info("Creating disaster type features...")
        
        disaster_risk_factors = {
            'Earthquake': {'base_risk': 0.8, 'factor': 3.0},
            'Cyclone': {'base_risk': 0.85, 'factor': 3.5},
            'Flood': {'base_risk': 0.75, 'factor': 2.5},
            'Wildfire': {'base_risk': 0.6, 'factor': 2.0},
            'Landslide': {'base_risk': 0.5, 'factor': 1.8},
            'Drought': {'base_risk': 0.4, 'factor': 1.2},
            'Tsunami': {'base_risk': 0.9, 'factor': 4.0},
            'Storm': {'base_risk': 0.65, 'factor': 2.2},
        }
        
        if 'type' in df.columns:
            df['disaster_risk_factor'] = df['type'].map(
                lambda x: disaster_risk_factors.get(x, {}).get('factor', 1.0)
            )
            df['base_risk_score'] = df['type'].map(
                lambda x: disaster_risk_factors.get(x, {}).get('base_risk', 0.5)
            )
        
        return df
    
    def scale_features(self, df: pd.DataFrame, fit: bool = True) -> pd.DataFrame:
        """
        Scale numerical features to [0, 1] range
        
        Fit on training data, transform on test data
        """
        logger.info("Scaling numerical features...")
        
        numerical_cols = df.select_dtypes(include=[np.number]).columns
        
        if fit:
            df[numerical_cols] = self.scaler.fit_transform(df[numerical_cols])
        else:
            df[numerical_cols] = self.scaler.transform(df[numerical_cols])
        
        return df
    
    def handle_missing_values(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Handle missing values using multiple strategies
        
        Strategy:
        - Numerical: median imputation
        - Categorical: forward fill then mode
        """
        logger.info(f"Handling missing values... ({df.isnull().sum().sum()} missing)")
        
        # Numerical columns
        numerical_cols = df.select_dtypes(include=[np.number]).columns
        for col in numerical_cols:
            if df[col].isnull().sum() > 0:
                df[col].fillna(df[col].median(), inplace=True)
        
        # Categorical columns
        categorical_cols = df.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            if df[col].isnull().sum() > 0:
                df[col].fillna(df[col].mode()[0] if not df[col].mode().empty else 'Unknown', inplace=True)
        
        return df
    
    def create_risk_score(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Create composite risk score (0-1)
        
        Risk Score = 0.3 * normalized_severity +
                     0.3 * disaster_risk_factor +
                     0.2 * population_impact +
                     0.2 * seasonal_factor
        """
        logger.info("Creating composite risk score...")
        
        df['risk_score'] = 0.0
        
        # Severity component
        if 'magnitude_or_severity' in df.columns:
            max_severity = df['magnitude_or_severity'].max()
            df['risk_score'] += 0.3 * (df['magnitude_or_severity'] / max_severity if max_severity > 0 else 0)
        
        # Disaster type component
        if 'disaster_risk_factor' in df.columns:
            df['risk_score'] += 0.3 * (df['disaster_risk_factor'] / 4.0)  # Normalize by max factor
        
        # Population impact component
        if 'affected_population' in df.columns:
            max_pop = df['affected_population'].max()
            df['risk_score'] += 0.2 * (df['affected_population'] / max_pop if max_pop > 0 else 0)
        
        # Seasonal component
        if 'seasonal_indicator' in df.columns:
            df['risk_score'] += 0.2 * (df['seasonal_indicator'] / 2)
        
        # Clip to [0, 1]
        df['risk_score'] = df['risk_score'].clip(0, 1)
        
        return df
    
    def preprocess_complete(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Complete preprocessing pipeline:
        1. Handle missing values
        2. Create features
        3. Scale features
        4. Create risk scores
        """
        logger.info("\nStarting complete preprocessing pipeline...")
        logger.info(f"Input shape: {df.shape}")
        
        # Step 1: Handle missing values
        df = self.handle_missing_values(df)
        
        # Step 2: Create features
        df = self.create_geographic_features(df)
        df = self.create_temporal_features(df)
        df = self.create_disaster_type_features(df)
        
        # Step 3: Create risk scores
        df = self.create_risk_score(df)
        
        # Step 4: Scale numerical features
        df = self.scale_features(df, fit=True)
        
        logger.info(f"Output shape: {df.shape}")
        logger.info(f"Features created: {len(df.columns)} columns")
        
        return df


def prepare_training_data(raw_data_path: str) -> Tuple[np.ndarray, np.ndarray, Dict]:
    """
    Prepare training data from raw CSV
    
    Returns:
    - X: Feature matrix
    - y: Target labels (risk level)
    - feature_info: Feature metadata
    """
    logger.info(f"\nLoading raw data from: {raw_data_path}")
    
    df = pd.read_csv(raw_data_path)
    logger.info(f"Loaded {len(df)} records")
    
    # Engineer features
    engineer = DisasterFeatureEngineer()
    df_processed = engineer.preprocess_complete(df)
    
    # Select features for training
    feature_cols = [col for col in df_processed.columns 
                   if col not in ['id', 'type', 'location', 'data_source', 'time', 'date']]
    
    X = df_processed[feature_cols].values
    
    # Create target: risk level classification
    # Low (0), Medium (1), High (2), Critical (3)
    y = pd.cut(df_processed['risk_score'], 
               bins=[0, 0.25, 0.5, 0.75, 1.0],
               labels=[0, 1, 2, 3],
               include_lowest=True).astype(int).values
    
    feature_info = {
        'feature_columns': feature_cols,
        'num_features': len(feature_cols),
        'num_samples': len(X),
        'class_distribution': np.bincount(y),
        'feature_shapes': X.shape,
        'preprocessor': 'DisasterFeatureEngineer'
    }
    
    logger.info(f"\n✓ Preprocessing complete")
    logger.info(f"  Features: {feature_info['num_features']}")
    logger.info(f"  Samples: {feature_info['num_samples']}")
    logger.info(f"  Classes: {feature_info['class_distribution']}")
    
    return X, y, feature_info


if __name__ == "__main__":
    # Test preprocessing pipeline
    logger.info("Testing Feature Engineering Pipeline\n")
    
    engineer = DisasterFeatureEngineer()
    
    # Create sample data
    sample_data = pd.DataFrame({
        'type': ['Earthquake', 'Flood', 'Cyclone'],
        'magnitude_or_severity': [7.2, 8.1, 9.0],
        'latitude': [25.5, 20.9, 15.3],
        'longitude': [85.3, 85.1, 75.7],
        'affected_population': [10000, 50000, 100000],
        'economic_impact': [1e8, 5e8, 1e9],
        'time': ['2024-01-15', '2024-02-20', '2024-03-10'],
    })
    
    processed = engineer.preprocess_complete(sample_data)
    logger.info("\nProcessed data columns:")
    logger.info(processed.columns.tolist())
    logger.info("\nRisk scores:")
    logger.info(processed['risk_score'].values)
