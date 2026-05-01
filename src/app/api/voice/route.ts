import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const text = formData.get('text')

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'text field is required (audio transcription placeholder)' },
        { status: 400 }
      )
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system:
        'You are a business assistant. When a new lead arrives: respond professionally, ask clarifying questions, guide toward booking, suggest follow-up.',
      messages: [{ role: 'user', content: text }],
    })

    const text_response =
      message.content[0].type === 'text' ? message.content[0].text : ''

    return NextResponse.json({ text_response, audio_url: null })
  } catch (error) {
    console.error('Voice route error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
