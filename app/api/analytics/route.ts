import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const state = searchParams.get('state');
    const periodStart = searchParams.get('periodStart');
    const periodEnd = searchParams.get('periodEnd');

    let query = supabase
      .from('analytics')
      .select('*');

    if (state) {
      query = query.eq('state', state);
    }

    if (periodStart && periodEnd) {
      query = query
        .gte('period_start', periodStart)
        .lte('period_end', periodEnd);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    // Calculate aggregates
    const totalDisasters = data?.reduce((sum, row) => sum + (row.total_disasters_detected || 0), 0) || 0;
    const avgAccuracy = data?.length > 0
      ? data.reduce((sum, row) => sum + (row.model_accuracy_avg || 0), 0) / data.length
      : 0;

    return NextResponse.json({
      success: true,
      data,
      aggregates: {
        totalDisasters,
        avgAccuracy: parseFloat(avgAccuracy.toFixed(2)),
        records: data?.length || 0,
      },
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

    if (!body.metric_name || !body.metric_value) {
      return NextResponse.json(
        { error: 'Missing required fields: metric_name, metric_value' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('analytics')
      .insert([
        {
          metric_name: body.metric_name,
          metric_value: body.metric_value,
          metric_category: body.metric_category || 'General',
          period_start: body.period_start || new Date().toISOString().split('T')[0],
          period_end: body.period_end || new Date().toISOString().split('T')[0],
          aggregation_type: body.aggregation_type || 'daily',
          state: body.state,
          disaster_type: body.disaster_type,
          total_disasters_detected: body.total_disasters_detected || 0,
          total_affected_population: body.total_affected_population || 0,
          model_accuracy_avg: body.model_accuracy_avg || 0,
          created_at: new Date().toISOString(),
        },
      ])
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
      message: 'Analytics record created',
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
