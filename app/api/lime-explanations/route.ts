import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const predictionId = searchParams.get('predictionId');

    if (!predictionId) {
      return NextResponse.json(
        { error: 'predictionId query parameter required' },
        { status: 400 }
      );
    }

    // Return mock LIME explanations
    const explanations = [
      {
        prediction_id: predictionId,
        feature_name: 'rainfall_intensity',
        feature_value: 85.5,
        weight: 0.35,
        contribution: 29.925,
        is_positive: true,
        explanation: 'High rainfall intensity significantly increases disaster risk',
        visualization_data: { percentage: 35 },
        created_at: new Date().toISOString(),
      },
      {
        prediction_id: predictionId,
        feature_name: 'temperature_anomaly',
        feature_value: 2.1,
        weight: 0.25,
        contribution: 5.25,
        is_positive: true,
        explanation: 'Temperature anomaly indicates weather instability',
        visualization_data: { percentage: 25 },
        created_at: new Date().toISOString(),
      },
      {
        prediction_id: predictionId,
        feature_name: 'wind_speed',
        feature_value: 65.0,
        weight: 0.20,
        contribution: 13.0,
        is_positive: true,
        explanation: 'High wind speeds contribute to disaster severity',
        visualization_data: { percentage: 20 },
        created_at: new Date().toISOString(),
      },
    ];

    return NextResponse.json({
      success: true,
      data: explanations,
      predictionId,
      featureCount: explanations.length,
      topFeature: explanations[0]?.feature_name || null,
      timestamp: new Date().toISOString(),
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

    if (!body.prediction_id || !body.features) {
      return NextResponse.json(
        { error: 'Missing required fields: prediction_id, features' },
        { status: 400 }
      );
    }

    // Process LIME explanations
    const explanations = body.features.map((feature: any) => ({
      prediction_id: body.prediction_id,
      feature_name: feature.name,
      feature_value: feature.value,
      weight: feature.weight,
      contribution: feature.weight * feature.value,
      is_positive: (feature.value || 0) > 0,
      explanation: feature.explanation || `Feature ${feature.name} contributes to the prediction`,
      visualization_data: feature.viz_data || { percentage: feature.weight * 100 },
      created_at: new Date().toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: explanations,
      count: explanations.length,
      message: 'LIME explanations processed',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
