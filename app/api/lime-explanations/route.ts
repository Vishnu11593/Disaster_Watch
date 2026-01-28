import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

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

    const { data, error } = await supabase
      .from('lime_explanations')
      .select('*')
      .eq('prediction_id', predictionId)
      .order('weight', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    // Sort by importance
    const sorted = data?.sort((a, b) => (b.weight || 0) - (a.weight || 0)) || [];

    return NextResponse.json({
      success: true,
      data: sorted,
      predictionId,
      featureCount: sorted.length,
      topFeature: sorted[0]?.feature_name || null,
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

    // Insert LIME explanations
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

    const { data, error } = await supabase
      .from('lime_explanations')
      .insert(explanations)
      .select();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
      count: data?.length || 0,
      message: 'LIME explanations created',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
