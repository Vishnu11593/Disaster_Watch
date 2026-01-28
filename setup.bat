@echo off
REM DisasterWatch - Complete Setup Script (Windows)
REM Automates ML model training and project setup

echo ==================================
echo DisasterWatch - Setup ^& Training
echo ==================================
echo.

REM Check Python version
echo Checking Python version...
python --version

if %errorlevel% neq 0 (
    echo Error: Python not found. Please install Python 3.11+
    exit /b 1
)

REM Create directories
echo Creating directories...
if not exist ml_backend\models mkdir ml_backend\models
if not exist ml_backend\evaluations mkdir ml_backend\evaluations
if not exist datasets\raw mkdir datasets\raw
if not exist datasets\processed mkdir datasets\processed

REM Install Python dependencies
echo.
echo Installing Python dependencies...
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo Error: Failed to install Python dependencies
    exit /b 1
)

REM Install Node dependencies
echo.
echo Installing Node dependencies...
call npm install

if %errorlevel% neq 0 (
    echo Error: Failed to install Node packages
    exit /b 1
)

REM Run ML pipeline
echo.
echo ==================================
echo Starting ML Training Pipeline
echo ==================================
echo.
python ml_backend\setup_and_train.py

if %errorlevel% neq 0 (
    echo Error: ML training failed
    exit /b 1
)

REM Create environment file template
echo.
echo Creating .env.local template...
(
echo # Supabase Configuration
echo NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
echo NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
echo SUPABASE_SERVICE_ROLE_KEY=your_service_key
echo.
echo # Optional: API Keys for data sources
echo OPENWEATHER_API_KEY=your_api_key
echo USGS_API_KEY=optional_for_earthquakes
echo NASA_FIRMS_API_KEY=optional_for_fire_data
) > .env.local.example

echo.
echo ==================================
echo Setup Complete!
echo ==================================
echo.
echo Next steps:
echo 1. Copy .env.local.example to .env.local
echo 2. Add your Supabase credentials
echo 3. Run: npm run dev
echo 4. Visit: http://localhost:3000
echo.
echo Models trained and ready to use!
echo.
pause
