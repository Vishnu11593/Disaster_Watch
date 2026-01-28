"""
=====================================================
INFERENCE API WRAPPER
=====================================================
Provides JSON-based inference interface for Next.js
Reads from stdin, outputs JSON to stdout
=====================================================
"""

import json
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

from model_inference import initialize_predictor


def main():
    """Main inference function"""
    
    try:
        # Initialize predictor with trained models
        predictor = initialize_predictor()
        
        # Read input from stdin
        input_data = json.loads(sys.stdin.read())
        
        # Make prediction
        prediction = predictor.predict(input_data)
        
        # Output result as JSON
        result = {
            'success': True,
            'consensus': prediction.get('consensus'),
            'consensus_confidence': prediction.get('consensus_confidence'),
            'models_in_agreement': prediction.get('models_in_agreement'),
            'is_novel_prediction': prediction.get('is_novel_prediction'),
            'models': prediction.get('models'),
            'input_features': prediction.get('input_features'),
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result))
        sys.exit(1)


if __name__ == '__main__':
    main()
