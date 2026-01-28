"""
=====================================================
LSTM TIME-SERIES MODEL - DISASTER FORECASTING
=====================================================
Long Short-Term Memory network for temporal disaster pattern recognition
Predicts disaster likelihood and risk escalation trends
=====================================================
"""

import numpy as np
import pandas as pd
from pathlib import Path
import logging
from typing import Tuple
import json

# TensorFlow & Keras
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models, callbacks
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, mean_squared_error, mean_absolute_error

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).parent.parent / "models"
MODELS_DIR.mkdir(exist_ok=True)


class LSTMTimeSeriesPredictor:
    """
    LSTM-based time-series forecaster for disaster risk prediction
    
    Architecture:
    - Input: Historical time-series (past N days of weather/seismic data)
    - LSTM layers: Capture temporal dependencies
    - Dense layers: Risk prediction head
    - Output: Risk level for next 7/30/90 days
    """
    
    def __init__(self, sequence_length: int = 30, num_features: int = 12):
        """
        Initialize LSTM model
        
        Args:
            sequence_length: Number of timesteps (days) to use for prediction
            num_features: Number of features per timestep
        """
        self.sequence_length = sequence_length
        self.num_features = num_features
        self.model = None
        self.scaler = StandardScaler()
        self.history = None
        self.metrics = {}
        
        logger.info(f"Initializing LSTM Predictor (seq_len={sequence_length}, features={num_features})")
    
    def build_model(self) -> models.Model:
        """
        Build LSTM architecture
        
        Features tracked:
        - Temperature
        - Rainfall
        - Humidity
        - Pressure
        - Wind speed
        - Seismic activity
        - Soil moisture
        - NDVI
        - Population density
        - Historical event frequency
        - Seasonal indicator
        - Coastal/flood zone flag
        """
        logger.info("Building LSTM model architecture...")
        
        model = models.Sequential([
            # Input layer
            layers.Input(shape=(self.sequence_length, self.num_features)),
            
            # LSTM Block 1
            layers.LSTM(64, return_sequences=True, activation='relu'),
            layers.Dropout(0.2),
            layers.BatchNormalization(),
            
            # LSTM Block 2
            layers.LSTM(32, return_sequences=True, activation='relu'),
            layers.Dropout(0.2),
            layers.BatchNormalization(),
            
            # LSTM Block 3 - output only last state
            layers.LSTM(16, return_sequences=False, activation='relu'),
            layers.Dropout(0.2),
            layers.BatchNormalization(),
            
            # Dense layers
            layers.Dense(32, activation='relu'),
            layers.Dropout(0.3),
            layers.BatchNormalization(),
            
            layers.Dense(16, activation='relu'),
            layers.Dropout(0.2),
            
            # Output layer - risk level (0-1)
            layers.Dense(1, activation='sigmoid')
        ])
        
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss='mse',
            metrics=['mae', 'mse']
        )
        
        self.model = model
        logger.info(f"✓ LSTM Model built successfully")
        model.summary()
        
        return model
    
    def create_sequences(self, X: np.ndarray) -> np.ndarray:
        """
        Transform 2D data into sequences for LSTM
        
        Creates overlapping sliding windows of size sequence_length
        """
        sequences = []
        for i in range(len(X) - self.sequence_length):
            sequences.append(X[i:i + self.sequence_length])
        
        return np.array(sequences, dtype=np.float32)
    
    def generate_synthetic_training_data(self, num_samples: int = 1000) -> Tuple[np.ndarray, np.ndarray]:
        """
        Generate synthetic time-series data for training
        
        Features:
        1. Temperature (15-45°C)
        2. Rainfall (0-200mm)
        3. Humidity (20-95%)
        4. Pressure (950-1050 mb)
        5. Wind speed (0-80 km/h)
        6. Seismic magnitude (0-10)
        7. Soil moisture (0-100%)
        8. NDVI (-1 to 1)
        9. Population density (log scale)
        10. Event frequency (count)
        11. Seasonal indicator (0-2)
        12. Coastal proximity (0-1)
        
        In production: Replace with real time-series from NOAA, IMD, USGS APIs
        """
        logger.info(f"Generating {num_samples} synthetic time-series sequences...")
        
        # Feature names
        feature_names = [
            'temperature', 'rainfall', 'humidity', 'pressure',
            'wind_speed', 'seismic_mag', 'soil_moisture', 'ndvi',
            'population_density', 'event_frequency', 'seasonal', 'coastal_flag'
        ]
        
        X_list = []
        y_list = []
        
        for _ in range(num_samples):
            # Create 30-day sequence (30 timesteps x 12 features)
            sequence = np.random.randn(self.sequence_length, self.num_features) * 0.5
            
            # Add realistic patterns
            # Temperature trend (seasonal)
            sequence[:, 0] = 20 + 15 * np.sin(np.linspace(0, 2*np.pi, self.sequence_length)) + np.random.randn(self.sequence_length)
            
            # Rainfall (episodic - monsoon pattern)
            sequence[:, 1] = np.abs(50 + 40 * np.sin(np.linspace(0, 4*np.pi, self.sequence_length)) + np.random.randn(self.sequence_length) * 20)
            
            # Humidity (correlated with rainfall)
            sequence[:, 2] = 50 + sequence[:, 1] * 0.3 + np.random.randn(self.sequence_length) * 10
            
            # Pressure (inverse of rainfall)
            sequence[:, 3] = 1000 - sequence[:, 1] * 0.05 + np.random.randn(self.sequence_length)
            
            # Wind speed (sometimes correlated with rainfall)
            sequence[:, 4] = np.abs(10 + sequence[:, 1] * 0.1 + np.random.randn(self.sequence_length) * 5)
            
            # Seismic activity (random spikes)
            sequence[:, 5] = np.random.exponential(2, self.sequence_length)
            
            # Soil moisture (linked to rainfall)
            sequence[:, 6] = np.abs(50 + sequence[:, 1] * 0.2 + np.random.randn(self.sequence_length) * 10)
            
            # NDVI (vegetation - linked to rainfall)
            sequence[:, 7] = 0.3 + sequence[:, 1] * 0.005 + np.random.randn(self.sequence_length) * 0.1
            
            # Population density (constant within sequence)
            sequence[:, 8] = np.random.uniform(2, 6, self.sequence_length)
            
            # Event frequency (recent history)
            sequence[:, 9] = np.random.poisson(2, self.sequence_length)
            
            # Seasonal indicator (0-2)
            sequence[:, 10] = np.tile([np.random.randint(0, 3)], self.sequence_length)
            
            # Coastal flag
            sequence[:, 11] = np.tile([np.random.randint(0, 2)], self.sequence_length)
            
            # Normalize each feature
            for j in range(self.num_features):
                max_val = np.abs(sequence[:, j]).max() + 1e-6
                sequence[:, j] = sequence[:, j] / max_val
            
            X_list.append(sequence)
            
            # Target: Risk level (0-1)
            # Higher if: high rainfall, high seismic, high temp, low pressure, high wind
            risk = (np.mean(np.abs(sequence[:, 1])) * 0.25 +  # Rainfall
                   np.mean(np.abs(sequence[:, 5])) * 0.25 +  # Seismic
                   np.mean(np.abs(sequence[:, 4])) * 0.15 +  # Wind
                   np.mean(np.abs(1 - sequence[:, 3])) * 0.15 +  # Low pressure
                   np.mean(sequence[:, 10]) * 0.1)  # Seasonal
            
            y_list.append(min(risk, 1.0))  # Clip to [0, 1]
        
        X = np.array(X_list, dtype=np.float32)
        y = np.array(y_list, dtype=np.float32).reshape(-1, 1)
        
        logger.info(f"✓ Generated sequences: X={X.shape}, y={y.shape}")
        
        return X, y
    
    def train(self, X: np.ndarray, y: np.ndarray,
              epochs: int = 100, batch_size: int = 32, validation_split: float = 0.2):
        """
        Train LSTM model
        """
        logger.info(f"\nTraining LSTM model ({epochs} epochs, batch_size={batch_size})...")
        
        if self.model is None:
            self.build_model()
        
        # Split data
        X_train, X_val, y_train, y_val = train_test_split(
            X, y,
            test_size=validation_split,
            random_state=42
        )
        
        # Callbacks
        early_stop = callbacks.EarlyStopping(
            monitor='val_loss',
            patience=15,
            restore_best_weights=True
        )
        
        reduce_lr = callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=7,
            min_lr=0.00001
        )
        
        # Train
        self.history = self.model.fit(
            X_train, y_train,
            validation_data=(X_val, y_val),
            epochs=epochs,
            batch_size=batch_size,
            callbacks=[early_stop, reduce_lr],
            verbose=1
        )
        
        logger.info("✓ Training complete")
    
    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray) -> dict:
        """
        Evaluate model performance
        """
        logger.info("\nEvaluating LSTM model...")
        
        y_pred = self.model.predict(X_test)
        
        mse = mean_squared_error(y_test, y_pred)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mse)
        
        # Binary classification metrics (threshold 0.5)
        y_pred_binary = (y_pred > 0.5).astype(int)
        y_test_binary = (y_test > 0.5).astype(int)
        accuracy = accuracy_score(y_test_binary, y_pred_binary)
        
        self.metrics = {
            'mse': float(mse),
            'mae': float(mae),
            'rmse': float(rmse),
            'accuracy': float(accuracy),
            'model_name': 'LSTM Time Series Model',
            'sequence_length': self.sequence_length,
            'num_features': self.num_features,
            'test_samples': len(X_test)
        }
        
        logger.info(f"✓ MSE:  {mse:.4f}")
        logger.info(f"✓ MAE:  {mae:.4f}")
        logger.info(f"✓ RMSE: {rmse:.4f}")
        logger.info(f"✓ Accuracy (threshold 0.5): {accuracy:.4f}")
        
        return self.metrics
    
    def save(self, model_path: Path = None):
        """
        Save trained model
        """
        if model_path is None:
            model_path = MODELS_DIR / "lstm_model.h5"
        
        logger.info(f"\nSaving LSTM model to {model_path}...")
        self.model.save(model_path)
        
        # Save metrics
        metrics_path = MODELS_DIR / "lstm_metrics.json"
        with open(metrics_path, 'w') as f:
            json.dump(self.metrics, f, indent=2)
        
        logger.info(f"✓ Model saved: {model_path}")
        logger.info(f"✓ Metrics saved: {metrics_path}")
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """
        Make predictions on time-series sequences
        
        Returns:
        - Risk scores (0-1)
        """
        return self.model.predict(X)


def train_lstm_model():
    """
    Complete LSTM training pipeline
    """
    logger.info("=" * 60)
    logger.info("LSTM TIME-SERIES PREDICTOR - TRAINING PIPELINE")
    logger.info("=" * 60)
    
    # Initialize
    lstm = LSTMTimeSeriesPredictor(sequence_length=30, num_features=12)
    
    # Build model
    lstm.build_model()
    
    # Generate training data
    X, y = lstm.generate_synthetic_training_data(num_samples=2000)
    
    # Train
    lstm.train(X, y, epochs=100, batch_size=32)
    
    # Evaluate
    X_test, y_test = lstm.generate_synthetic_training_data(num_samples=500)
    lstm.evaluate(X_test, y_test)
    
    # Save
    lstm.save()
    
    logger.info("\n✓ LSTM Training Complete!")
    
    return lstm


if __name__ == "__main__":
    lstm = train_lstm_model()
