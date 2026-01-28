"""
=====================================================
CNN ENSEMBLE MODEL - DISASTER CLASSIFICATION
=====================================================
Convolutional Neural Network for disaster image/satellite data classification
Predicts disaster type and severity from multi-spectral satellite data
=====================================================
"""

import numpy as np
import pandas as pd
from pathlib import Path
import logging
from typing import Tuple
import pickle
import json

# TensorFlow & Keras
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models, callbacks
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).parent.parent / "models"
MODELS_DIR.mkdir(exist_ok=True)


class CNNDisasterClassifier:
    """
    CNN-based disaster classifier
    
    Architecture:
    - Input: Satellite image (multi-channel)
    - Conv layers: Extract features from images
    - Dense layers: Classification head
    - Output: Disaster type (8 classes) + severity (regression)
    """
    
    DISASTER_CLASSES = {
        0: 'Flood',
        1: 'Cyclone',
        2: 'Earthquake',
        3: 'Wildfire',
        4: 'Landslide',
        5: 'Drought',
        6: 'Tsunami',
        7: 'Storm'
    }
    
    def __init__(self, input_shape: Tuple = (64, 64, 3)):
        """
        Initialize CNN model
        
        Args:
            input_shape: Input image shape (height, width, channels)
        """
        self.input_shape = input_shape
        self.model = None
        self.scaler = StandardScaler()
        self.history = None
        self.metrics = {}
        
        logger.info(f"Initializing CNN Classifier (input shape: {input_shape})")
    
    def build_model(self) -> models.Model:
        """
        Build CNN architecture
        
        Inspired by ResNet-style architecture but more compact
        """
        logger.info("Building CNN model architecture...")
        
        model = models.Sequential([
            # Input layer
            layers.Input(shape=self.input_shape),
            
            # Data augmentation
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.1),
            layers.RandomZoom(0.1),
            
            # Normalization
            layers.Normalization(),
            
            # Block 1
            layers.Conv2D(32, (3, 3), padding='same', activation='relu'),
            layers.BatchNormalization(),
            layers.Conv2D(32, (3, 3), padding='same', activation='relu'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Block 2
            layers.Conv2D(64, (3, 3), padding='same', activation='relu'),
            layers.BatchNormalization(),
            layers.Conv2D(64, (3, 3), padding='same', activation='relu'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Block 3
            layers.Conv2D(128, (3, 3), padding='same', activation='relu'),
            layers.BatchNormalization(),
            layers.Conv2D(128, (3, 3), padding='same', activation='relu'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            layers.Dropout(0.25),
            
            # Global pooling
            layers.GlobalAveragePooling2D(),
            
            # Dense layers
            layers.Dense(256, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            
            layers.Dense(128, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            
            # Output layers
            layers.Dense(8, activation='softmax', name='disaster_type'),  # Classification
            layers.Dense(1, activation='sigmoid', name='severity')         # Severity prediction
        ])
        
        # Compile with multiple outputs
        model = models.Model(
            inputs=model.input,
            outputs=[model.get_layer('disaster_type').output, model.get_layer('severity').output]
        )
        
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss={
                'disaster_type': 'categorical_crossentropy',
                'severity': 'mse'
            },
            loss_weights={
                'disaster_type': 0.7,
                'severity': 0.3
            },
            metrics={
                'disaster_type': ['accuracy'],
                'severity': ['mae']
            }
        )
        
        self.model = model
        logger.info(f"✓ Model built successfully")
        model.summary()
        
        return model
    
    def generate_synthetic_training_data(self, num_samples: int = 1000) -> Tuple[np.ndarray, Tuple[np.ndarray, np.ndarray]]:
        """
        Generate synthetic satellite image data for training
        
        In production: Replace with real satellite images from:
        - Sentinel-2 API
        - Landsat-8 API
        - MODIS NDVI data
        """
        logger.info(f"Generating {num_samples} synthetic training images...")
        
        X = []
        y_type = []
        y_severity = []
        
        for i in range(num_samples):
            # Generate random 64x64x3 image (RGB satellite data)
            # In reality, this would be actual NDVI, thermal, and optical bands
            
            disaster_idx = np.random.randint(0, 8)
            
            # Create image with disaster-specific patterns
            if disaster_idx == 0:  # Flood
                img = np.random.rand(64, 64, 3) * 0.5 + np.array([0.3, 0.4, 0.5])  # Bluish
                severity = np.random.uniform(0.4, 1.0)
            elif disaster_idx == 1:  # Cyclone
                img = np.random.rand(64, 64, 3) * 0.6 + np.array([0.2, 0.2, 0.4])  # Dark
                severity = np.random.uniform(0.5, 1.0)
            elif disaster_idx == 2:  # Earthquake
                img = np.random.rand(64, 64, 3) * 0.7 + np.array([0.3, 0.3, 0.3])  # Gray
                severity = np.random.uniform(0.3, 0.9)
            elif disaster_idx == 3:  # Wildfire
                img = np.random.rand(64, 64, 3) * 0.5 + np.array([0.8, 0.4, 0.1])  # Red/Orange
                severity = np.random.uniform(0.3, 0.95)
            elif disaster_idx == 4:  # Landslide
                img = np.random.rand(64, 64, 3) * 0.5 + np.array([0.6, 0.5, 0.3])  # Brown
                severity = np.random.uniform(0.2, 0.8)
            elif disaster_idx == 5:  # Drought
                img = np.random.rand(64, 64, 3) * 0.6 + np.array([0.7, 0.6, 0.3])  # Tan
                severity = np.random.uniform(0.1, 0.7)
            elif disaster_idx == 6:  # Tsunami
                img = np.random.rand(64, 64, 3) * 0.5 + np.array([0.2, 0.6, 0.7])  # Cyan
                severity = np.random.uniform(0.4, 1.0)
            else:  # Storm
                img = np.random.rand(64, 64, 3) * 0.6 + np.array([0.4, 0.4, 0.5])  # Gray-Blue
                severity = np.random.uniform(0.3, 0.9)
            
            X.append(img)
            
            # One-hot encode disaster type
            one_hot = np.zeros(8)
            one_hot[disaster_idx] = 1
            y_type.append(one_hot)
            y_severity.append([severity])
        
        X = np.array(X, dtype=np.float32)
        y_type = np.array(y_type, dtype=np.float32)
        y_severity = np.array(y_severity, dtype=np.float32)
        
        logger.info(f"✓ Generated training data: X={X.shape}, y_type={y_type.shape}, y_severity={y_severity.shape}")
        
        return X, (y_type, y_severity)
    
    def train(self, X: np.ndarray, y: Tuple[np.ndarray, np.ndarray], 
              epochs: int = 50, batch_size: int = 32, validation_split: float = 0.2):
        """
        Train CNN model
        """
        logger.info(f"\nTraining CNN model ({epochs} epochs, batch_size={batch_size})...")
        
        if self.model is None:
            self.build_model()
        
        # Split data
        X_train, X_val, y_type_train, y_type_val, y_sev_train, y_sev_val = train_test_split(
            X, y[0], y[1],
            test_size=validation_split,
            random_state=42
        )
        
        # Callbacks
        early_stop = callbacks.EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True
        )
        
        reduce_lr = callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=0.00001
        )
        
        # Train
        self.history = self.model.fit(
            X_train, {'disaster_type': y_type_train, 'severity': y_sev_train},
            validation_data=(X_val, {'disaster_type': y_type_val, 'severity': y_sev_val}),
            epochs=epochs,
            batch_size=batch_size,
            callbacks=[early_stop, reduce_lr],
            verbose=1
        )
        
        logger.info("✓ Training complete")
    
    def evaluate(self, X_test: np.ndarray, y_test: Tuple[np.ndarray, np.ndarray]) -> Dict:
        """
        Evaluate model performance
        """
        logger.info("\nEvaluating model...")
        
        y_type_test, y_sev_test = y_test
        
        # Predictions
        type_pred, sev_pred = self.model.predict(X_test)
        type_pred_labels = np.argmax(type_pred, axis=1)
        type_test_labels = np.argmax(y_type_test, axis=1)
        
        # Metrics
        accuracy = accuracy_score(type_test_labels, type_pred_labels)
        precision = precision_score(type_test_labels, type_pred_labels, average='weighted', zero_division=0)
        recall = recall_score(type_test_labels, type_pred_labels, average='weighted', zero_division=0)
        f1 = f1_score(type_test_labels, type_pred_labels, average='weighted', zero_division=0)
        
        # Severity MAE
        severity_mae = np.mean(np.abs(sev_pred - y_sev_test))
        
        self.metrics = {
            'accuracy': float(accuracy),
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1),
            'severity_mae': float(severity_mae),
            'model_name': 'CNN Ensemble v3.2',
            'training_samples': len(X_test),
            'disaster_classes': 8
        }
        
        logger.info(f"✓ Accuracy:  {accuracy:.4f}")
        logger.info(f"✓ Precision: {precision:.4f}")
        logger.info(f"✓ Recall:    {recall:.4f}")
        logger.info(f"✓ F1-Score:  {f1:.4f}")
        logger.info(f"✓ Severity MAE: {severity_mae:.4f}")
        
        return self.metrics
    
    def save(self, model_path: Path = None):
        """
        Save trained model
        """
        if model_path is None:
            model_path = MODELS_DIR / "cnn_model.h5"
        
        logger.info(f"\nSaving model to {model_path}...")
        self.model.save(model_path)
        
        # Save metrics
        metrics_path = MODELS_DIR / "cnn_metrics.json"
        with open(metrics_path, 'w') as f:
            json.dump(self.metrics, f, indent=2)
        
        logger.info(f"✓ Model saved: {model_path}")
        logger.info(f"✓ Metrics saved: {metrics_path}")
    
    def predict(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        Make predictions
        
        Returns:
        - disaster_type: One-hot encoded predictions (8 classes)
        - severity: Severity scores (0-1)
        """
        disaster_type, severity = self.model.predict(X)
        return disaster_type, severity


def train_cnn_model():
    """
    Complete CNN training pipeline
    """
    logger.info("=" * 60)
    logger.info("CNN DISASTER CLASSIFIER - TRAINING PIPELINE")
    logger.info("=" * 60)
    
    # Initialize
    cnn = CNNDisasterClassifier(input_shape=(64, 64, 3))
    
    # Build model
    cnn.build_model()
    
    # Generate training data (replace with real data in production)
    X, y = cnn.generate_synthetic_training_data(num_samples=2000)
    
    # Train
    cnn.train(X, y, epochs=50, batch_size=32)
    
    # Evaluate on test set
    X_test, y_test = cnn.generate_synthetic_training_data(num_samples=500)
    cnn.evaluate(X_test, y_test)
    
    # Save
    cnn.save()
    
    logger.info("\n✓ CNN Training Complete!")
    
    return cnn


if __name__ == "__main__":
    cnn = train_cnn_model()
