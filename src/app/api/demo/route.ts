import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '@/lib/supabase'

const SYSTEM_PROMPTS: Record<string, string> = {
  lead: 'You are a business assistant. When a new lead arrives: respond professionally, ask clarifying questions, guide toward booking, suggest follow-up.',
  inbox: 'You are an executive assistant. For any input: summarize, extract action items, draft replies, prioritize urgency.',
  research: 'You are an analyst. Compare options, highlight pros/cons, give recommendation, keep concise.',
  followup: 'You are a follow-up specialist. Draft professional follow-up messages based on context.',
  compare: 'You are a comparison analyst. Take inputs and create structured comparisons with recommendations.',
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { input, type } = body

    if (!input || typeof input !== 'string') {
      return NextResponse.json({ error: 'input is required and must be a string' }, { status: 400 })
    }

    if (!type || !SYSTEM_PROMPTS[type]) {
      return NextResponse.json(
        { error: `type must be one of: ${Object.keys(SYSTEM_PROMPTS).join(', ')}` },
        { status: 400 }
      )
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPTS[type],
      messages: [{ role: 'user', content: input }],
    })

    const output =
      message.content[0].type === 'text' ? message.content[0].text : ''

    // Log interaction non-blocking
    void supabase
      .from('ai_operator_interactions')
      .insert({ type, input, output })

    return NextResponse.json({ output })
  } catch (error) {
    console.error('Demo route error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
