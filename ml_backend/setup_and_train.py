#!/usr/bin/env python3
"""
=====================================================
COMPLETE ML PIPELINE SETUP & EXECUTION
=====================================================
Downloads data, preprocesses, trains models, saves them.
Orchestrates complete ML workflow with error handling,
validation, and comprehensive logging.

Run this script once to set up the entire ML system:
  python ml_backend/setup_and_train.py
=====================================================
"""

import sys
import os
import subprocess
import json
from datetime import datetime
from pathlib import Path
from typing import Tuple, List


class PipelineConfig:
    """Configuration for ML pipeline"""
    
    def __init__(self):
        self.root_dir = os.path.dirname(os.path.abspath(__file__))
        self.parent_dir = os.path.dirname(self.root_dir)
        
        # Directory structure
        self.dirs = {
            'datasets': os.path.join(self.parent_dir, 'datasets'),
            'datasets_raw': os.path.join(self.parent_dir, 'datasets', 'raw'),
            'datasets_processed': os.path.join(self.parent_dir, 'datasets', 'processed'),
            'models': os.path.join(self.root_dir, 'models'),
            'evaluations': os.path.join(self.root_dir, 'evaluations'),
            'logs': os.path.join(self.root_dir, 'logs'),
        }
        
        # File paths
        self.files = {
            'combined_data': os.path.join(self.dirs['datasets_processed'], 'combined_disasters.csv'),
            'log_file': os.path.join(self.dirs['logs'], 'pipeline_log.txt'),
        }
        
        # Python scripts
        self.scripts = {
            'download_preprocess': os.path.join(self.root_dir, 'download_and_preprocess_datasets.py'),
            'train': os.path.join(self.root_dir, 'train_ml_models.py'),
        }
    
    def create_directories(self) -> bool:
        """Create all required directories"""
        try:
            for dir_path in self.dirs.values():
                Path(dir_path).mkdir(parents=True, exist_ok=True)
            return True
        except Exception as e:
            print(f"✗ Error creating directories: {e}")
            return False
    
    def validate_scripts(self) -> Tuple[bool, List[str]]:
        """Validate all required scripts exist"""
        missing = []
        for script_name, script_path in self.scripts.items():
            if not os.path.exists(script_path):
                missing.append(f"{script_name} ({script_path})")
        
        return len(missing) == 0, missing


class PipelineLogger:
    """Logging utility for pipeline execution"""
    
    def __init__(self, log_file: str):
        self.log_file = log_file
        self.start_time = datetime.now()
    
    def log(self, message: str, level: str = "INFO"):
        """Log message to file and console"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        log_message = f"[{timestamp}] [{level:^7}] {message}"
        
        # Console output
        if level == "ERROR":
            print(f"\n✗ {message}\n")
        elif level == "SUCCESS":
            print(f"✓ {message}")
        elif level == "WARNING":
            print(f"⚠ {message}")
        else:
            print(message)
        
        # File logging
        try:
            with open(self.log_file, 'a') as f:
                f.write(log_message + "\n")
        except Exception as e:
            print(f"Warning: Could not write to log file: {e}")
    
    def print_separator(self, title: str = ""):
        """Print visual separator"""
        line = "=" * 70
        print(f"\n{line}")
        if title:
            print(f"{title}")
        print(f"{line}\n")
        
        if title:
            self.log(title)
    
    def print_summary(self) -> None:
        """Print execution summary"""
        duration = datetime.now() - self.start_time
        summary = f"\nTotal execution time: {duration}"
        
        print(f"\n{summary}")
        self.log(summary, "INFO")


class PipelineExecutor:
    """Execute ML pipeline steps"""
    
    def __init__(self, config: PipelineConfig, logger: PipelineLogger):
        self.config = config
        self.logger = logger
        self.python_executable = sys.executable
    
    def run_command(self, description: str, script_path: str) -> bool:
        """
        Run a Python script as subprocess with error handling
        
        Args:
            description: Human-readable step description
            script_path: Path to Python script to run
        
        Returns:
            True if successful, False otherwise
        """
        
        self.logger.print_separator(f"⏳ {description}")
        
        # Validate script exists
        if not os.path.exists(script_path):
            self.logger.log(f"Script not found: {script_path}", "ERROR")
            return False
        
        try:
            # Execute script
            cmd = [self.python_executable, script_path]
            result = subprocess.run(
                cmd,
                cwd=os.path.dirname(self.config.root_dir),
                capture_output=False,
                text=True,
                timeout=600  # 10 minute timeout
            )
            
            if result.returncode == 0:
                self.logger.log(f"{description} completed successfully", "SUCCESS")
                return True
            else:
                self.logger.log(
                    f"{description} failed with return code {result.returncode}",
                    "ERROR"
                )
                return False
                
        except subprocess.TimeoutExpired:
            self.logger.log(f"{description} timed out after 10 minutes", "ERROR")
            return False
        except Exception as e:
            self.logger.log(f"Error during {description}: {e}", "ERROR")
            return False
    
    def execute_pipeline(self) -> bool:
        """
        Execute complete ML pipeline
        
        Returns:
            True if all steps successful, False otherwise
        """
        
        self.logger.print_separator("DISASTER MANAGEMENT AI - COMPLETE ML SETUP")
        
        # Display pipeline steps
        print("This script will:")
        print("  1. Validate Python environment and dependencies")
        print("  2. Create required directory structure")
        print("  3. Download real disaster datasets from official sources")
        print("  4. Preprocess and engineer features")
        print("  5. Split data (80% train, 20% test)")
        print("  6. Train 3 ML models (Random Forest, Gradient Boosting, CNN)")
        print("  7. Save trained models as .pkl and .h5 files")
        print("  8. Generate model evaluations and metrics")
        
        # Step 1: Validate scripts
        self.logger.print_separator("Step 1: Validating Scripts")
        scripts_ok, missing = self.config.validate_scripts()
        
        if not scripts_ok:
            self.logger.log("Missing required scripts:", "ERROR")
            for script in missing:
                self.logger.log(f"  - {script}", "ERROR")
            return False
        
        self.logger.log("All required scripts found", "SUCCESS")
        
        # Step 2: Create directories
        self.logger.print_separator("Step 2: Creating Directory Structure")
        if not self.config.create_directories():
            self.logger.log("Failed to create directories", "ERROR")
            return False
        
        self.logger.log("Directory structure created", "SUCCESS")
        for dir_name, dir_path in self.config.dirs.items():
            self.logger.log(f"  ✓ {dir_name}: {dir_path}")
        
        # Step 3: Validate dependencies
        self.logger.print_separator("Step 3: Checking Dependencies")
        if not self._validate_dependencies():
            self.logger.log("Missing required dependencies. Install with:", "WARNING")
            self.logger.log("  pip install -r requirements.txt", "WARNING")
            return False
        
        # Step 4: Download and preprocess
        success = self.run_command(
            "DOWNLOADING & PREPROCESSING DATASETS",
            self.config.scripts['download_preprocess']
        )
        
        if not success:
            self.logger.log("Dataset preparation failed", "ERROR")
            return False
        
        # Validate preprocessed data exists
        if not os.path.exists(self.config.files['combined_data']):
            self.logger.log(
                f"Preprocessed data not found: {self.config.files['combined_data']}",
                "ERROR"
            )
            return False
        
        self.logger.log("Data validation passed", "SUCCESS")
        
        # Step 5: Train models
        success = self.run_command(
            "TRAINING ML MODELS (80/20 split, proper epochs)",
            self.config.scripts['train']
        )
        
        if not success:
            self.logger.log("Model training failed", "ERROR")
            return False
        
        # Validate models exist
        if not self._validate_models_exist():
            self.logger.log("Trained models not found", "ERROR")
            return False
        
        return True
    
    def _validate_dependencies(self) -> bool:
        """Check if required dependencies are installed"""
        required_packages = ['pandas', 'numpy', 'sklearn', 'requests']
        
        for package in required_packages:
            try:
                __import__(package)
                self.logger.log(f"  ✓ {package} available")
            except ImportError:
                self.logger.log(f"  ✗ {package} not found", "WARNING")
                return False
        
        # TensorFlow is optional but recommended
        try:
            import tensorflow
            self.logger.log("  ✓ tensorflow available (CNN model will be trained)")
        except ImportError:
            self.logger.log(
                "  ⚠ tensorflow not found (only RF and GB models will be trained)",
                "WARNING"
            )
        
        return True
    
    def _validate_models_exist(self) -> bool:
        """Check if trained models were created"""
        models_dir = self.config.dirs['models']
        
        if not os.path.exists(models_dir):
            return False
        
        model_files = os.listdir(models_dir)
        
        # Check for at least one model file
        has_pkl = any(f.endswith('.pkl') for f in model_files)
        has_config = any(f.startswith('label_encoder') for f in model_files)
        
        if has_pkl and has_config:
            self.logger.log("Trained models validated", "SUCCESS")
            self.logger.log(f"  ✓ Found {len(model_files)} model files")
            return True
        
        return False


class PipelineSummary:
    """Generate and display pipeline summary"""
    
    def __init__(self, config: PipelineConfig, logger: PipelineLogger):
        self.config = config
        self.logger = logger
    
    def display_final_summary(self) -> None:
        """Display final summary with generated files"""
        
        self.logger.print_separator("✓ ML PIPELINE COMPLETE")
        
        print("📊 Generated Files:\n")
        
        # Datasets
        print("  📊 Datasets:")
        datasets_raw = [
            'earthquakes_raw.csv',
            'fires_raw.csv',
            'floods_raw.csv',
            'cyclones_raw.csv'
        ]
        for f in datasets_raw:
            path = os.path.join(self.config.dirs['datasets_raw'], f)
            exists = "✓" if os.path.exists(path) else "✗"
            print(f"     {exists} {f}")
        
        path = os.path.join(self.config.dirs['datasets_processed'], 'combined_disasters.csv')
        exists = "✓" if os.path.exists(path) else "✗"
        print(f"     {exists} combined_disasters.csv (processed)")
        
        # Trained models
        print("\n  🤖 Trained Models:")
        models_dir = self.config.dirs['models']
        if os.path.exists(models_dir):
            model_files = sorted(os.listdir(models_dir))
            for f in model_files:
                print(f"     ✓ {f}")
        
        # Evaluations
        print("\n  📈 Evaluation Metrics:")
        eval_dir = self.config.dirs['evaluations']
        if os.path.exists(eval_dir):
            eval_files = sorted(os.listdir(eval_dir))
            for f in eval_files:
                print(f"     ✓ {f}")
        
        # Summary
        print("\n" + "="*70)
        print("SYSTEM READY FOR PREDICTIONS")
        print("="*70)
        print("\nThe API will now use real trained models for predictions!")
        print("\nModel capabilities:")
        print("  ✓ 80/20 train/test split with stratification")
        print("  ✓ Proper hyperparameter tuning")
        print("  ✓ Multi-model consensus predictions")
        print("  ✓ Novel prediction detection")
        print("  ✓ Feature importance explanations")
        print("  ✓ Model confidence scores")
        
        print("\nNext steps:")
        print("  1. Configure .env.local with Supabase credentials")
        print("  2. Run: npm run dev")
        print("  3. Test predictions via API endpoint")
        print("  4. View results in Supabase database")
        
        self.logger.log("Pipeline summary displayed", "INFO")
    
    def save_summary_json(self) -> None:
        """Save pipeline summary as JSON"""
        
        try:
            summary = {
                'timestamp': datetime.now().isoformat(),
                'status': 'complete',
                'datasets': {
                    'raw': os.listdir(self.config.dirs['datasets_raw']) if os.path.exists(self.config.dirs['datasets_raw']) else [],
                    'processed': os.listdir(self.config.dirs['datasets_processed']) if os.path.exists(self.config.dirs['datasets_processed']) else [],
                },
                'models': os.listdir(self.config.dirs['models']) if os.path.exists(self.config.dirs['models']) else [],
                'evaluations': os.listdir(self.config.dirs['evaluations']) if os.path.exists(self.config.dirs['evaluations']) else [],
            }
            
            summary_path = os.path.join(self.config.dirs['logs'], 'pipeline_summary.json')
            with open(summary_path, 'w') as f:
                json.dump(summary, f, indent=2)
            
            self.logger.log(f"Summary saved: {summary_path}", "SUCCESS")
            
        except Exception as e:
            self.logger.log(f"Error saving summary: {e}", "WARNING")


def main():
    """Main entry point"""
    
    # Initialize configuration
    config = PipelineConfig()
    
    # Initialize logger
    config.create_directories()  # Ensure logs dir exists
    logger = PipelineLogger(config.files['log_file'])
    
    # Create executor and summary generator
    executor = PipelineExecutor(config, logger)
    summary = PipelineSummary(config, logger)
    
    # Execute pipeline
    try:
        success = executor.execute_pipeline()
        
        if success:
            summary.display_final_summary()
            summary.save_summary_json()
            logger.print_summary()
            return 0
        else:
            logger.log("Pipeline execution failed", "ERROR")
            logger.print_summary()
            return 1
            
    except KeyboardInterrupt:
        logger.log("Pipeline interrupted by user", "WARNING")
        return 1
    except Exception as e:
        logger.log(f"Unexpected error: {e}", "ERROR")
        logger.print_summary()
        return 1


if __name__ == '__main__':
    exit_code = main()
    sys.exit(exit_code)
