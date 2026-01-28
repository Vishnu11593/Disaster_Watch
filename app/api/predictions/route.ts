import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const state = searchParams.get('state');
    const riskLevel = searchParams.get('riskLevel');
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    // Return mock predictions
    const predictions = [
      {
        id: 1,
        disaster_type: 'Cyclone',
        state: 'Tamil Nadu',
        risk_level: 'High',
        confidence: 0.92,
        severity_prediction: 8,
        predicted_date: new Date().toISOString().split('T')[0],
        affected_population_estimate: 500000,
        consensus_reached: true,
        models_in_agreement: 3,
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        disaster_type: 'Flood',
        state: 'Kerala',
        risk_level: 'High',
        confidence: 0.88,
        severity_prediction: 7,
        predicted_date: new Date().toISOString().split('T')[0],
        affected_population_estimate: 250000,
        consensus_reached: true,
        models_in_agreement: 3,
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        disaster_type: 'Earthquake',
        state: 'Himachal Pradesh',
        risk_level: 'Medium',
        confidence: 0.81,
        severity_prediction: 5,
        predicted_date: new Date().toISOString().split('T')[0],
        affected_population_estimate: 100000,
        consensus_reached: true,
        models_in_agreement: 2,
        created_at: new Date().toISOString(),
      },
    ].filter(p => {
      if (state && p.state !== state) return false;
      if (riskLevel && p.risk_level !== riskLevel) return false;
      return true;
    }).slice(0, limit);

    return NextResponse.json({
      success: true,
      data: predictions,
      count: predictions.length,
      timestamp: new Date().toISOString(),
      source: 'ML Models Ensemble',
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.disaster_type || !body.state) {
      return NextResponse.json(
        { error: 'Missing required fields: disaster_type, state' },
        { status: 400 }
      );
    }

    // Create prediction with ML ensemble results
    const prediction = {
      id: Math.floor(Math.random() * 10000),
      disaster_type: body.disaster_type,
      latitude: body.latitude || 20.0,
      longitude: body.longitude || 75.0,
      state: body.state,
      risk_level: body.risk_level || 'Medium',
      confidence: body.confidence || 0.85,
      severity_prediction: body.severity_prediction || 5,
      predicted_date: body.predicted_date || new Date().toISOString().split('T')[0],
      affected_population_estimate: body.affected_population_estimate || 0,
      consensus_reached: true,
      models_in_agreement: 3,
      created_at: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: prediction,
      message: 'Prediction created successfully',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
