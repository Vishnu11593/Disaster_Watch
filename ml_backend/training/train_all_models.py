"""
=====================================================
COMPLETE ML TRAINING PIPELINE
=====================================================
Trains all 3 models and creates an ensemble system
=====================================================
"""

import sys
import logging
from pathlib import Path

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Add paths
ml_backend_path = Path(__file__).parent.parent
training_path = ml_backend_path / "training"
preprocessing_path = ml_backend_path / "preprocessing"

sys.path.insert(0, str(training_path))
sys.path.insert(0, str(preprocessing_path))

# Import training modules
from train_cnn import train_cnn_model
from train_lstm import train_lstm_model
from train_resnet import train_resnet_model
from model_ensemble import ModelEnsemble, test_ensemble
from lime_explainer import LIMEExplainer, generate_sample_explanations


def train_all_models():
    """Train all 3 models in the ensemble"""
    
    logger.info("\n" + "="*70)
    logger.info("DISASTER MANAGEMENT AI - COMPLETE ML TRAINING PIPELINE")
    logger.info("="*70)
    
    try:
        # 1. Train CNN Model
        logger.info("\n\n" + "-"*70)
        logger.info("STEP 1: Training CNN Model")
        logger.info("-"*70)
        cnn = train_cnn_model()
        
        # 2. Train LSTM Model
        logger.info("\n\n" + "-"*70)
        logger.info("STEP 2: Training LSTM Model")
        logger.info("-"*70)
        lstm = train_lstm_model()
        
        # 3. Train ResNet Model
        logger.info("\n\n" + "-"*70)
        logger.info("STEP 3: Training ResNet Model")
        logger.info("-"*70)
        resnet = train_resnet_model()
        
        # 4. Test Ensemble
        logger.info("\n\n" + "-"*70)
        logger.info("STEP 4: Testing Model Ensemble")
        logger.info("-"*70)
        test_ensemble()
        
        # 5. Generate LIME Explanations
        logger.info("\n\n" + "-"*70)
        logger.info("STEP 5: Generating LIME Explanations")
        logger.info("-"*70)
        generate_sample_explanations()
        
        logger.info("\n\n" + "="*70)
        logger.info("✓ ALL MODELS TRAINED SUCCESSFULLY!")
        logger.info("="*70)
        logger.info("\nModel Files Created:")
        logger.info("  ✓ cnn_model.h5")
        logger.info("  ✓ lstm_model.h5")
        logger.info("  ✓ resnet_model.h5")
        logger.info("\nMetrics Files:")
        logger.info("  ✓ cnn_metrics.json")
        logger.info("  ✓ lstm_metrics.json")
        logger.info("  ✓ resnet_metrics.json")
        logger.info("\nYou can now integrate these models into the API!")
        logger.info("="*70 + "\n")
        
        return True
        
    except Exception as e:
        logger.error(f"\n✗ Training pipeline failed: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = train_all_models()
    sys.exit(0 if success else 1)
