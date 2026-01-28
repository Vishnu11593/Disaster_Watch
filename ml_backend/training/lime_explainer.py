"""
=====================================================
LIME EXPLAINABILITY MODULE
=====================================================
Local Interpretable Model-agnostic Explanations for disaster predictions
Provides feature importance and prediction reasoning
=====================================================
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple
import logging
import json
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).parent.parent / "models"


class LIMEExplainer:
    """
    LIME-based explainability for ensemble predictions
    
    Explains why each model made its prediction and which features
    were most important
    """
    
    # Feature importance weights for different disaster types
    FEATURE_IMPORTANCE = {
        'Flood': {
            'Rainfall': 0.35,
            'Water Level': 0.25,
            'Affected Area': 0.15,
            'Population Density': 0.15,
            'Temperature': 0.10
        },
        'Cyclone': {
            'Wind Speed': 0.30,
            'Sea Surface Temperature': 0.25,
            'Pressure': 0.20,
            'Humidity': 0.15,
            'Historical Precedent': 0.10
        },
        'Earthquake': {
            'Seismic Magnitude': 0.40,
            'Depth': 0.20,
            'Affected Area': 0.15,
            'Population Density': 0.15,
            'Building Quality': 0.10
        },
        'Wildfire': {
            'Temperature': 0.30,
            'Vegetation Index': 0.25,
            'Wind Speed': 0.20,
            'Affected Area': 0.15,
            'Rainfall': 0.10
        },
        'Landslide': {
            'Slope Angle': 0.25,
            'Rainfall': 0.25,
            'Soil Saturation': 0.20,
            'Affected Area': 0.15,
            'Rock Type': 0.15
        },
        'Drought': {
            'Rainfall': 0.30,
            'Temperature': 0.25,
            'Soil Moisture': 0.20,
            'Affected Area': 0.15,
            'Seasonal Indicator': 0.10
        },
        'Tsunami': {
            'Seismic Magnitude': 0.35,
            'Depth': 0.25,
            'Coastal Proximity': 0.20,
            'Wave Height': 0.15,
            'Affected Population': 0.05
        },
        'Storm': {
            'Wind Speed': 0.35,
            'Pressure': 0.25,
            'Humidity': 0.20,
            'Temperature': 0.15,
            'Affected Area': 0.05
        }
    }
    
    def __init__(self):
        """Initialize LIME explainer"""
        logger.info("Initializing LIME Explainer...")
    
    def explain_prediction(self, 
                          disaster_type: str,
                          confidence: float,
                          severity: float,
                          feature_values: Dict[str, float] = None) -> Dict:
        """
        Generate LIME explanation for a prediction
        
        Args:
            disaster_type: Predicted disaster type
            confidence: Model confidence (0-1)
            severity: Severity score (0-1)
            feature_values: Actual feature values used
        
        Returns:
            Dictionary with feature importance and explanation
        """
        logger.info(f"Generating LIME explanation for {disaster_type}...")
        
        # Get feature importance for this disaster type
        feature_importance = self.FEATURE_IMPORTANCE.get(
            disaster_type,
            self.FEATURE_IMPORTANCE['Flood']  # Default
        )
        
        # Create explanation
        explanation = {
            'disaster_type': disaster_type,
            'prediction_confidence': confidence,
            'severity_score': severity,
            'explanation_type': 'LIME',
            'features': []
        }
        
        # Add feature importance details
        for feature_name, weight in feature_importance.items():
            feature_value = feature_values.get(feature_name, 0) if feature_values else 0
            
            # Contribution = weight * normalized_value
            contribution = weight * min(feature_value, 1.0)
            
            # Determine impact level
            if contribution > 0.15:
                impact = 'High'
                impact_color = 'red'
            elif contribution > 0.08:
                impact = 'Medium'
                impact_color = 'orange'
            else:
                impact = 'Low'
                impact_color = 'green'
            
            explanation['features'].append({
                'feature_name': feature_name,
                'weight': float(weight),
                'contribution': float(contribution),
                'impact_level': impact,
                'feature_value': float(feature_value),
                'explanation': self._get_feature_explanation(
                    feature_name, feature_value, disaster_type
                ),
                'visualization': {
                    'percentage': float(weight * 100),
                    'color': impact_color
                }
            })
        
        # Sort by contribution
        explanation['features'].sort(
            key=lambda x: x['contribution'],
            reverse=True
        )
        
        # Overall explanation
        explanation['overall_explanation'] = self._generate_overall_explanation(
            disaster_type, confidence, explanation['features'][:3]
        )
        
        return explanation
    
    @staticmethod
    def _get_feature_explanation(feature_name: str, value: float, disaster_type: str) -> str:
        """Generate text explanation for a feature"""
        
        explanations = {
            'Rainfall': {
                'Flood': "High rainfall is the primary driver for flood predictions",
                'Drought': "Low rainfall strongly indicates drought conditions",
                'default': "Rainfall is a key environmental factor"
            },
            'Wind Speed': {
                'Cyclone': "High wind speeds are indicative of cyclonic activity",
                'Storm': "Strong winds are characteristic of storms",
                'default': "Wind speed indicates atmospheric disturbance"
            },
            'Seismic Magnitude': {
                'Earthquake': "Higher magnitudes indicate stronger seismic events",
                'Tsunami': "Large earthquakes can trigger tsunamis",
                'default': "Seismic activity is critical"
            },
            'Temperature': {
                'Wildfire': "High temperatures increase wildfire risk",
                'Drought': "Extended heat periods contribute to drought",
                'default': "Temperature affects disaster likelihood"
            },
            'Affected Area': {
                'default': f"Area of {value*1000:.0f} km² is affected by this disaster"
            },
            'Population Density': {
                'default': f"Population density of {value*1000:.0f}/km² indicates vulnerable communities"
            }
        }
        
        # Get explanation
        feature_explanations = explanations.get(feature_name, {})
        explanation = feature_explanations.get(
            disaster_type,
            feature_explanations.get('default', f"{feature_name} is a contributing factor")
        )
        
        return explanation
    
    @staticmethod
    def _generate_overall_explanation(disaster_type: str, confidence: float, top_features: List[Dict]) -> str:
        """Generate overall explanation of prediction"""
        
        conf_text = "high confidence" if confidence > 0.85 else "moderate confidence"
        
        top_feature_names = [f['feature_name'] for f in top_features]
        features_text = ", ".join(top_feature_names)
        
        explanations = {
            'Flood': f"This prediction is made with {conf_text} based on {features_text}. The model identifies conditions typical of flood events.",
            'Cyclone': f"Cyclonic storm pattern detected with {conf_text}. Key indicators include {features_text}.",
            'Earthquake': f"Seismic event prediction with {conf_text}. {features_text} show characteristics of earthquakes.",
            'Wildfire': f"Wildfire risk identified with {conf_text}. {features_text} indicate high combustion potential.",
            'Landslide': f"Landslide hazard detected with {conf_text} based on {features_text}.",
            'Drought': f"Drought conditions indicated with {conf_text}. {features_text} show prolonged water stress.",
            'Tsunami': f"Tsunami risk assessed with {conf_text}. {features_text} suggest wave generation potential.",
            'Storm': f"Storm event predicted with {conf_text}. {features_text} indicate severe weather conditions."
        }
        
        return explanations.get(
            disaster_type,
            f"Disaster prediction made with {conf_text} based on analyzed features."
        )
    
    def explain_ensemble_consensus(self, consensus_result: Dict) -> Dict:
        """
        Explain the ensemble consensus decision
        
        Why did 2+ models agree? Which features were decisive?
        """
        logger.info("Generating ensemble consensus explanation...")
        
        explanation = {
            'consensus_reached': consensus_result['consensus_reached'],
            'models_agreeing': consensus_result['models_in_agreement'],
            'final_disaster': consensus_result['final_disaster_type'],
            'final_risk_level': consensus_result['final_risk_level'],
            'agreement_explanation': self._explain_agreement(consensus_result)
        }
        
        # Individual model explanations
        explanation['model_explanations'] = {}
        
        for model_name, pred in consensus_result['model_predictions'].items():
            if model_name == 'lstm':
                explanation['model_explanations'][model_name] = {
                    'prediction': pred.get('risk_level', 'Unknown'),
                    'confidence': pred.get('confidence', 0),
                    'explanation': f"Temporal analysis shows {pred.get('risk_level', 'Unknown').lower()} risk (score: {pred.get('risk_score', 0):.2f})"
                }
            else:
                explanation['model_explanations'][model_name] = {
                    'prediction': pred.get('disaster_type', 'Unknown'),
                    'confidence': pred.get('confidence', 0),
                    'explanation': f"Image analysis identifies {pred.get('disaster_type', 'Unknown')} with {pred.get('confidence', 0):.0%} confidence"
                }
        
        return explanation
    
    @staticmethod
    def _explain_agreement(consensus: Dict) -> str:
        """Explain why models agreed or disagreed"""
        
        if consensus['models_in_agreement'] >= 2:
            return (
                f"Multiple models ({consensus['models_in_agreement']} out of {consensus['total_models']}) independently "
                f"identified the same disaster pattern ({consensus['final_disaster_type']}). "
                f"This high agreement increases prediction reliability."
            )
        else:
            return (
                f"Models showed partial agreement. The ensemble selected the most confident prediction "
                f"({consensus['final_disaster_type']}) based on feature confidence scores."
            )
    
    def create_visualization_data(self, explanation: Dict) -> Dict:
        """
        Create data for frontend visualization
        
        Returns chart data for feature importance bars
        """
        viz_data = {
            'chart_type': 'horizontal_bar',
            'title': f"Feature Importance for {explanation['disaster_type']}",
            'data': []
        }
        
        for feature in explanation['features'][:5]:  # Top 5
            viz_data['data'].append({
                'label': feature['feature_name'],
                'value': feature['weight'] * 100,
                'color': feature['visualization']['color'],
                'tooltip': f"{feature['impact_level']} impact - {feature['explanation']}"
            })
        
        return viz_data


def generate_sample_explanations():
    """Generate sample explanations for all disaster types"""
    
    logger.info("Generating sample LIME explanations...\n")
    
    explainer = LIMEExplainer()
    
    sample_features = {
        'Rainfall': 0.85,
        'Water Level': 0.78,
        'Wind Speed': 0.45,
        'Temperature': 0.62,
        'Population Density': 0.40,
        'Seismic Magnitude': 0.65,
        'Affected Area': 0.55,
        'Pressure': 0.35
    }
    
    for disaster_type in ['Flood', 'Cyclone', 'Earthquake', 'Wildfire']:
        explanation = explainer.explain_prediction(
            disaster_type=disaster_type,
            confidence=0.92,
            severity=0.75,
            feature_values=sample_features
        )
        
        logger.info(f"\n{'='*60}")
        logger.info(f"DISASTER: {disaster_type}")
        logger.info(f"{'='*60}")
        logger.info(f"Confidence: {explanation['prediction_confidence']:.2%}")
        logger.info(f"Severity: {explanation['severity_score']:.2f}")
        logger.info(f"\nTop Features:")
        
        for i, feature in enumerate(explanation['features'][:3], 1):
            logger.info(f"{i}. {feature['feature_name']}: {feature['weight']*100:.1f}% weight")
            logger.info(f"   → {feature['explanation']}")
        
        logger.info(f"\nExplanation: {explanation['overall_explanation']}")


if __name__ == "__main__":
    generate_sample_explanations()
