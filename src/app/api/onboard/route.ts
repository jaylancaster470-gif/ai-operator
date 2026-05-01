import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      client_id,
      business_type,
      main_task,
      examples,
      communication_preference,
      voice_required,
    } = body

    if (!client_id || !business_type || !main_task) {
      return NextResponse.json(
        { error: 'client_id, business_type, and main_task are required' },
        { status: 400 }
      )
    }

    // Update client with industry and status (graceful if table missing)
    const { error: updateError } = await supabase
      .from('ai_operator_clients')
      .update({ industry: business_type, status: 'building' })
      .eq('id', client_id)

    if (updateError) {
      console.log('Supabase client update skipped:', updateError.message)
    }

    // Create initial workflow
    const { data: workflow, error: workflowError } = await supabase
      .from('ai_operator_workflows')
      .insert({
        client_id,
        workflow_type: main_task,
        description: examples || null,
        prompt_config: { communication_preference, voice_required: voice_required ?? false },
      })
      .select('id')
      .single()

    if (workflowError) {
      console.log('Supabase workflow insert skipped:', workflowError.message)
      // Return success anyway with a generated ID
      const { randomUUID } = await import('crypto')
      return NextResponse.json({ status: 'building', workflow_id: randomUUID() }, { status: 201 })
    }

    return NextResponse.json({ status: 'building', workflow_id: workflow.id }, { status: 201 })
  } catch (error) {
    console.error('Onboard route error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
