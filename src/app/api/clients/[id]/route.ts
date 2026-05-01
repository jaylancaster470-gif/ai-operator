import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 })
    }

    // Fetch client
    const { data: client, error: clientError } = await supabase
      .from('ai_operator_clients')
      .select('*')
      .eq('id', id)
      .single()

    if (clientError || !client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    // Fetch workflows
    const { data: workflows } = await supabase
      .from('ai_operator_workflows')
      .select('*')
      .eq('client_id', id)
      .order('created_at', { ascending: false })

    // Fetch recent interactions
    const { data: interactions } = await supabase
      .from('ai_operator_interactions')
      .select('*')
      .eq('client_id', id)
      .order('created_at', { ascending: false })
      .limit(20)

    return NextResponse.json({
      ...client,
      workflows: workflows || [],
      interactions: interactions || [],
    })
  } catch (error) {
    console.error('Client fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
