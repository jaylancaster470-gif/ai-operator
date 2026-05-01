import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

const TIER_PRICING: Record<string, { setup: number; monthly: number }> = {
  'quick-win': { setup: 500, monthly: 197 },
  operator: { setup: 3000, monthly: 597 },
  'voice-operator': { setup: 5000, monthly: 1500 },
  'compliance-gov': { setup: 15000, monthly: 5000 },
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { client_id, tier } = body

    if (!client_id || !tier) {
      return NextResponse.json({ error: 'client_id and tier are required' }, { status: 400 })
    }

    const pricing = TIER_PRICING[tier]
    if (!pricing) {
      return NextResponse.json(
        { error: `tier must be one of: ${Object.keys(TIER_PRICING).join(', ')}` },
        { status: 400 }
      )
    }

    // Update client status to pending (non-blocking, graceful if table missing)
    const { error: updateError } = await supabase
      .from('ai_operator_clients')
      .update({ status: 'pending', selected_tier: tier })
      .eq('id', client_id)

    if (updateError) {
      console.log('Supabase update skipped (table may not exist):', updateError.message)
    }

    let payment_url: string | null = null

    if (process.env.STRIPE_SECRET_KEY) {
      const Stripe = (await import('stripe')).default
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

      // Create a product + price for setup fee (one-time)
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: { name: `AI Operator — ${tier} (Setup Fee)` },
              unit_amount: pricing.setup * 100,
            },
            quantity: 1,
          },
          {
            price_data: {
              currency: 'usd',
              product_data: { name: `AI Operator — ${tier} (Monthly)` },
              unit_amount: pricing.monthly * 100,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          },
        ],
        metadata: { client_id, tier },
        success_url: `${request.nextUrl.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${request.nextUrl.origin}/pricing`,
      })

      payment_url = session.url
    }

    return NextResponse.json({ payment_url, client_id })
  } catch (error) {
    console.error('Checkout route error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
