"""
=====================================================
RESNET CLASSIFIER - SATELLITE IMAGERY ANALYSIS
=====================================================
ResNet50-based deep classifier for satellite image analysis
Optimized for disaster extent mapping and damage assessment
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
from tensorflow.keras import layers, models, callbacks, applications
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).parent.parent / "models"
MODELS_DIR.mkdir(exist_ok=True)


class ResNetDisasterClassifier:
    """
    ResNet50-based classifier for satellite imagery analysis
    
    Uses transfer learning from ImageNet pre-trained weights
    Fine-tunes on disaster-specific satellite imagery
    
    Classes:
    - 8 disaster types
    - Continuous severity score (0-1)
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
    
    def __init__(self, input_shape: Tuple = (128, 128, 3)):
        """
        Initialize ResNet classifier
        
        Args:
            input_shape: Input image shape (height, width, channels)
        """
        self.input_shape = input_shape
        self.base_model = None
        self.model = None
        self.history = None
        self.metrics = {}
        
        logger.info(f"Initializing ResNet Classifier (input shape: {input_shape})")
    
    def build_model(self, transfer_learning: bool = True) -> models.Model:
        """
        Build ResNet architecture with transfer learning
        
        Args:
            transfer_learning: Use ImageNet pre-trained weights
        """
        logger.info("Building ResNet50 model with transfer learning...")
        
        if transfer_learning:
            # Load pre-trained ResNet50
            base_model = applications.ResNet50(
                weights='imagenet',
                input_shape=self.input_shape,
                include_top=False
            )
            
            # Freeze base model layers
            base_model.trainable = False
            logger.info("✓ Loaded pre-trained ResNet50 from ImageNet")
        else:
            # Build from scratch
            base_model = applications.ResNet50(
                weights=None,
                input_shape=self.input_shape,
                include_top=False
            )
            logger.info("✓ Built ResNet50 from scratch")
        
        self.base_model = base_model
        
        # Build complete model
        model = models.Sequential([
            layers.Input(shape=self.input_shape),
            
            # Data augmentation
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.15),
            layers.RandomZoom(0.1),
            layers.RandomContrast(0.1),
            
            # Normalization (ImageNet standard)
            layers.Normalization(mean=np.array([103.939, 116.779, 123.68]) / 255,
                                variance=np.array([1, 1, 1])),
            
            # Base ResNet50
            base_model,
            
            # Global pooling
            layers.GlobalAveragePooling2D(),
            
            # Custom head
            layers.Dense(512, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.5),
            
            layers.Dense(256, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.4),
            
            layers.Dense(128, activation='relu'),
            layers.BatchNormalization(),
            layers.Dropout(0.3),
            
            # Output heads
            layers.Dense(8, activation='softmax', name='disaster_class'),
            layers.Dense(1, activation='sigmoid', name='severity_score')
        ])
        
        # Compile
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss={
                'disaster_class': 'categorical_crossentropy',
                'severity_score': 'mse'
            },
            loss_weights={
                'disaster_class': 0.8,
                'severity_score': 0.2
            },
            metrics={
                'disaster_class': ['accuracy'],
                'severity_score': ['mae']
            }
        )
        
        self.model = model
        logger.info(f"✓ ResNet model built successfully")
        
        return model
    
    def unfreeze_base_model(self, num_layers: int = None):
        """
        Unfreeze base model layers for fine-tuning
        
        Args:
            num_layers: Number of layers from end to unfreeze (None = all)
        """
        logger.info("Unfreezing base model for fine-tuning...")
        
        if num_layers is None:
            self.base_model.trainable = True
            logger.info("✓ Unfroze all base model layers")
        else:
            # Freeze initial layers, unfreeze last num_layers
            for layer in self.base_model.layers[:-num_layers]:
                layer.trainable = False
            for layer in self.base_model.layers[-num_layers:]:
                layer.trainable = True
            logger.info(f"✓ Unfroze last {num_layers} layers")
        
        # Recompile with lower learning rate for fine-tuning
        self.model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.0001),
            loss={
                'disaster_class': 'categorical_crossentropy',
                'severity_score': 'mse'
            },
            loss_weights={
                'disaster_class': 0.8,
                'severity_score': 0.2
            },
            metrics={
                'disaster_class': ['accuracy'],
                'severity_score': ['mae']
            }
        )
    
    def generate_synthetic_training_data(self, num_samples: int = 1000) -> Tuple[np.ndarray, Tuple[np.ndarray, np.ndarray]]:
        """
        Generate synthetic satellite imagery data
        
        In production: Use real satellite imagery from:
        - Sentinel-2 (ESA)
        - Landsat-8 (USGS)
        - Copernicus Emergency Management Service
        """
        logger.info(f"Generating {num_samples} synthetic satellite images ({self.input_shape})...")
        
        X = []
        y_class = []
        y_severity = []
        
        for i in range(num_samples):
            # Generate 128x128x3 image
            disaster_idx = np.random.randint(0, 8)
            
            # Disaster-specific image patterns
            if disaster_idx == 0:  # Flood - blue/cyan patterns
                img = np.random.rand(128, 128, 3) * 0.4
                img[:, :, 2] += np.random.rand(128, 128) * 0.6  # Blue channel
                severity = np.random.uniform(0.4, 1.0)
            
            elif disaster_idx == 1:  # Cyclone - swirling dark patterns
                y, x = np.ogrid[-1:1:128j, -1:1:128j]
                img = np.exp(-(x**2 + y**2) * 2) * 0.5
                img = np.stack([img, img, img], axis=-1)
                img += np.random.rand(128, 128, 3) * 0.3
                severity = np.random.uniform(0.5, 1.0)
            
            elif disaster_idx == 2:  # Earthquake - gray disrupted patterns
                img = np.random.rand(128, 128, 3) * 0.6
                severity = np.random.uniform(0.3, 0.9)
            
            elif disaster_idx == 3:  # Wildfire - red/orange/brown
                img = np.random.rand(128, 128, 3) * 0.4
                img[:, :, 0] += np.random.rand(128, 128) * 0.6  # Red
                img[:, :, 1] += np.random.rand(128, 128) * 0.3  # Green
                severity = np.random.uniform(0.3, 0.95)
            
            elif disaster_idx == 4:  # Landslide - brown/tan disruption
                img = np.random.rand(128, 128, 3) * 0.5
                img[:, :, 0] += np.random.rand(128, 128) * 0.3  # Red
                img[:, :, 1] += np.random.rand(128, 128) * 0.2  # Green
                severity = np.random.uniform(0.2, 0.8)
            
            elif disaster_idx == 5:  # Drought - tan/yellow patterns
                img = np.random.rand(128, 128, 3) * 0.5
                img[:, :, 0:2] += np.random.rand(128, 128, 2) * 0.4
                severity = np.random.uniform(0.1, 0.7)
            
            elif disaster_idx == 6:  # Tsunami - blue with disruption
                img = np.random.rand(128, 128, 3) * 0.4
                img[:, :, 1:3] += np.random.rand(128, 128, 2) * 0.5  # Cyan/Blue
                severity = np.random.uniform(0.4, 1.0)
            
            else:  # Storm - gray-blue turbulent
                img = np.random.rand(128, 128, 3) * 0.5
                img += np.random.rand(128, 128, 3) * 0.3
                severity = np.random.uniform(0.3, 0.9)
            
            X.append(np.clip(img, 0, 1))
            
            # One-hot encode disaster type
            one_hot = np.zeros(8)
            one_hot[disaster_idx] = 1
            y_class.append(one_hot)
            y_severity.append([severity])
        
        X = np.array(X, dtype=np.float32)
        y_class = np.array(y_class, dtype=np.float32)
        y_severity = np.array(y_severity, dtype=np.float32)
        
        logger.info(f"✓ Generated satellite imagery: X={X.shape}, y_class={y_class.shape}, y_severity={y_severity.shape}")
        
        return X, (y_class, y_severity)
    
    def train(self, X: np.ndarray, y: Tuple[np.ndarray, np.ndarray],
              epochs: int = 30, batch_size: int = 16, validation_split: float = 0.2):
        """
        Train ResNet model
        """
        logger.info(f"\nTraining ResNet model ({epochs} epochs, batch_size={batch_size})...")
        
        if self.model is None:
            self.build_model()
        
        # Split data
        X_train, X_val, y_class_train, y_class_val, y_sev_train, y_sev_val = train_test_split(
            X, y[0], y[1],
            test_size=validation_split,
            random_state=42
        )
        
        # Callbacks
        early_stop = callbacks.EarlyStopping(
            monitor='val_loss',
            patience=8,
            restore_best_weights=True
        )
        
        reduce_lr = callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=4,
            min_lr=0.00001
        )
        
        # Train
        self.history = self.model.fit(
            X_train, {'disaster_class': y_class_train, 'severity_score': y_sev_train},
            validation_data=(X_val, {'disaster_class': y_class_val, 'severity_score': y_sev_val}),
            epochs=epochs,
            batch_size=batch_size,
            callbacks=[early_stop, reduce_lr],
            verbose=1
        )
        
        logger.info("✓ Training complete")
    
    def evaluate(self, X_test: np.ndarray, y_test: Tuple[np.ndarray, np.ndarray]) -> dict:
        """
        Evaluate model performance
        """
        logger.info("\nEvaluating ResNet model...")
        
        y_class_test, y_sev_test = y_test
        
        # Predictions
        class_pred, sev_pred = self.model.predict(X_test)
        class_pred_labels = np.argmax(class_pred, axis=1)
        class_test_labels = np.argmax(y_class_test, axis=1)
        
        # Metrics
        accuracy = accuracy_score(class_test_labels, class_pred_labels)
        precision = precision_score(class_test_labels, class_pred_labels, average='weighted', zero_division=0)
        recall = recall_score(class_test_labels, class_pred_labels, average='weighted', zero_division=0)
        f1 = f1_score(class_test_labels, class_pred_labels, average='weighted', zero_division=0)
        
        # Severity MAE
        severity_mae = np.mean(np.abs(sev_pred - y_sev_test))
        
        self.metrics = {
            'accuracy': float(accuracy),
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1),
            'severity_mae': float(severity_mae),
            'model_name': 'ResNet50 Classifier',
            'test_samples': len(X_test),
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
            model_path = MODELS_DIR / "resnet_model.h5"
        
        logger.info(f"\nSaving ResNet model to {model_path}...")
        self.model.save(model_path)
        
        # Save metrics
        metrics_path = MODELS_DIR / "resnet_metrics.json"
        with open(metrics_path, 'w') as f:
            json.dump(self.metrics, f, indent=2)
        
        logger.info(f"✓ Model saved: {model_path}")
        logger.info(f"✓ Metrics saved: {metrics_path}")
    
    def predict(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        Make predictions
        
        Returns:
        - disaster_class: One-hot encoded predictions (8 classes)
        - severity_score: Severity scores (0-1)
        """
        class_pred, severity_pred = self.model.predict(X)
        return class_pred, severity_pred


def train_resnet_model():
    """
    Complete ResNet training pipeline
    """
    logger.info("=" * 60)
    logger.info("RESNET50 CLASSIFIER - TRAINING PIPELINE")
    logger.info("=" * 60)
    
    # Initialize
    resnet = ResNetDisasterClassifier(input_shape=(128, 128, 3))
    
    # Build model with transfer learning
    resnet.build_model(transfer_learning=True)
    
    # Generate training data
    X, y = resnet.generate_synthetic_training_data(num_samples=1500)
    
    # Train initial model
    resnet.train(X, y, epochs=30, batch_size=16)
    
    # Evaluate on test set
    X_test, y_test = resnet.generate_synthetic_training_data(num_samples=500)
    resnet.evaluate(X_test, y_test)
    
    # Save
    resnet.save()
    
    logger.info("\n✓ ResNet Training Complete!")
    
    return resnet


if __name__ == "__main__":
    resnet = train_resnet_model()
