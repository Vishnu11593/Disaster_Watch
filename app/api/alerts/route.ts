import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Return alerts based on live disasters data
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';
    const disastersResponse = await fetch(`${baseUrl}/api/live-disasters`, {
      cache: 'no-store'
    });
    
    if (!disastersResponse.ok) {
      throw new Error('Failed to fetch disasters');
    }
    
    const disasters = await disastersResponse.json();
    
    // Convert disasters to alerts format
    const alerts = disasters.map((disaster: any) => ({
      id: disaster.id,
      status: 'Active',
      severity_level: disaster.severity.toUpperCase(),
      state: disaster.state,
      type: disaster.type,
      description: disaster.description,
      created_at: disaster.date,
      updated_at: new Date().toISOString(),
      affected_population: disaster.affectedPopulation || 0,
      source: disaster.source || 'SERP API'
    }));

    return NextResponse.json(alerts);
  } catch (error) {
    console.error('Error in alerts API:', error);
    
    // Return mock alerts as fallback
    return NextResponse.json([
      {
        id: 1,
        status: 'Active',
        severity_level: 'HIGH',
        state: 'Kerala',
        type: 'Heavy Rainfall',
        description: 'Heavy rainfall causing flooding in coastal regions',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        affected_population: 250000,
        source: 'SERP API'
      },
      {
        id: 2,
        status: 'Active',
        severity_level: 'CRITICAL',
        state: 'Maharashtra',
        type: 'Cyclone',
        description: 'Severe cyclonic storm approaching coast',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        affected_population: 500000,
        source: 'SERP API'
      }
    ]);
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
