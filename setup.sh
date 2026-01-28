#!/bin/bash
# DisasterWatch - Complete Setup Script
# Automates ML model training and project setup

echo "=================================="
echo "DisasterWatch - Setup & Training"
echo "=================================="
echo ""

# Check Python version
echo "Checking Python version..."
python --version

if [ $? -ne 0 ]; then
    echo "❌ Python not found. Please install Python 3.11+"
    exit 1
fi

# Create directories
echo "Creating directories..."
mkdir -p ml_backend/models
mkdir -p ml_backend/evaluations
mkdir -p datasets/raw
mkdir -p datasets/processed

# Install Python dependencies
echo ""
echo "Installing Python dependencies..."
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Install Node dependencies
echo ""
echo "Installing Node dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install Node packages"
    exit 1
fi

# Run ML pipeline
echo ""
echo "=================================="
echo "Starting ML Training Pipeline"
echo "=================================="
echo ""
python ml_backend/setup_and_train.py

if [ $? -ne 0 ]; then
    echo "❌ ML training failed"
    exit 1
fi

# Create environment file template
echo ""
echo "Creating .env.local template..."
cat > .env.local.example << 'EOF'
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key

# Optional: API Keys for data sources
OPENWEATHER_API_KEY=your_api_key
USGS_API_KEY=optional_for_earthquakes
NASA_FIRMS_API_KEY=optional_for_fire_data
EOF

echo ""
echo "=================================="
echo "✅ Setup Complete!"
echo "=================================="
echo ""
echo "Next steps:"
echo "1. Copy .env.local.example to .env.local"
echo "2. Add your Supabase credentials"
echo "3. Run: npm run dev"
echo "4. Visit: http://localhost:3000"
echo ""
echo "Models trained and ready to use! 🚀"
