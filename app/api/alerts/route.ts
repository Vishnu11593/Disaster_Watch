import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') || 'Active';
    const severityLevel = searchParams.get('severity');
    const state = searchParams.get('state');
    const consensusOnly = searchParams.get('consensusOnly') === 'true';

    let query = supabase
      .from('alerts')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (severityLevel) {
      query = query.eq('severity_level', severityLevel);
    }

    if (state) {
      query = query.eq('state', state);
    }

    if (consensusOnly) {
      query = query.eq('model_consensus_flag', true);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    // Count by severity
    const criticalCount = data?.filter(a => a.severity_level === 'Critical').length || 0;
    const consensusCount = data?.filter(a => a.model_consensus_flag === true).length || 0;

    return NextResponse.json({
      success: true,
      data,
      stats: {
        total: data?.length || 0,
        critical: criticalCount,
        consensus: consensusCount,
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

    if (!body.title || !body.severity_level) {
      return NextResponse.json(
        { error: 'Missing required fields: title, severity_level' },
        { status: 400 }
      );
    }

    // Check for consensus in related prediction
    let modelConsensusFlag = false;
    if (body.prediction_id) {
      const { data: predData } = await supabase
        .from('predictions')
        .select('consensus_reached')
        .eq('id', body.prediction_id)
        .single();

      modelConsensusFlag = predData?.consensus_reached || false;
    }

    const { data, error } = await supabase
      .from('alerts')
      .insert([
        {
          alert_type: body.alert_type || body.severity_level,
          severity_level: body.severity_level,
          status: 'Active',
          prediction_id: body.prediction_id,
          title: body.title,
          message: body.message || '',
          location: body.location,
          state: body.state,
          recommended_actions: body.recommended_actions || [],
          model_consensus_flag: modelConsensusFlag,
          consensus_confidence: body.consensus_confidence || 0,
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

    // If critical and consensus, escalate to authorities
    if (body.severity_level === 'Critical' && modelConsensusFlag) {
      // Future: Call authority escalation webhook
      console.log('[v0] Escalating critical consensus alert to authorities');
    }

    return NextResponse.json({
      success: true,
      data,
      escalated: body.severity_level === 'Critical' && modelConsensusFlag,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.id) {
      return NextResponse.json(
        { error: 'Alert ID required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('alerts')
      .update({
        status: body.status || 'Read',
        read_at: body.status === 'Read' ? new Date().toISOString() : undefined,
      })
      .eq('id', body.id)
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
      message: `Alert ${body.status?.toLowerCase() || 'updated'}`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
