import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { randomUUID } from 'crypto'
import { writeFileSync, readFileSync, existsSync } from 'fs'
import { join } from 'path'

const LEADS_FILE = join(process.cwd(), 'leads.json')

function getLocalLeads(): Record<string, unknown>[] {
  if (!existsSync(LEADS_FILE)) return []
  return JSON.parse(readFileSync(LEADS_FILE, 'utf-8'))
}

function saveLocalLead(lead: Record<string, unknown>) {
  const leads = getLocalLeads()
  leads.push(lead)
  writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2))
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, business_name, selected_tier, voice_enabled } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'name and email are required' }, { status: 400 })
    }

    // Try Supabase first
    const { data, error } = await supabase
      .from('ai_operator_clients')
      .insert({
        name,
        contact_email: email,
        contact_phone: phone || null,
        business_name: business_name || null,
        selected_tier: selected_tier || null,
        voice_enabled: voice_enabled ?? false,
        status: 'lead',
      })
      .select('id, status')
      .single()

    if (!error && data) {
      return NextResponse.json({ id: data.id, status: data.status }, { status: 201 })
    }

    // Fallback: save locally
    console.log('Supabase unavailable, saving lead locally:', error?.message)
    const id = randomUUID()
    const lead = { id, name, email, phone, business_name, selected_tier, voice_enabled, status: 'lead', created_at: new Date().toISOString() }
    saveLocalLead(lead)
    return NextResponse.json({ id, status: 'lead' }, { status: 201 })
  } catch (error) {
    console.error('Leads route error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
