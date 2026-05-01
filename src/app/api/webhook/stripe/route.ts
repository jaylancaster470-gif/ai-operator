import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    // Signature verification placeholder
    // When STRIPE_WEBHOOK_SECRET is set, verify the signature:
    if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET && signature) {
      const Stripe = (await import('stripe')).default
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

      try {
        const event = stripe.webhooks.constructEvent(
          body,
          signature,
          process.env.STRIPE_WEBHOOK_SECRET
        )
        return await handleEvent(event as unknown as StripeEvent)
      } catch (err) {
        console.error('Webhook signature verification failed:', err)
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
      }
    }

    // Fallback: parse without verification (dev mode)
    const event = JSON.parse(body) as StripeEvent
    return await handleEvent(event)
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

interface StripeEvent {
  type: string
  data: { object: Record<string, unknown> }
}

async function handleEvent(event: StripeEvent) {
  const obj = event.data.object

  switch (event.type) {
    case 'checkout.session.completed': {
      const clientId = (obj.metadata as Record<string, string>)?.client_id
      if (clientId) {
        const { error } = await supabase
          .from('ai_operator_clients')
          .update({ status: 'closed', setup_paid: true })
          .eq('id', clientId)

        if (error) console.error('Failed to update client on checkout complete:', error)
      }
      break
    }

    case 'invoice.paid': {
      const subscriptionId = obj.subscription as string
      if (subscriptionId) {
        // Find client by subscription metadata or update broadly
        const { error } = await supabase
          .from('ai_operator_clients')
          .update({ subscription_active: true })
          .eq('stripe_subscription_id', subscriptionId)

        if (error) console.error('Failed to update subscription status:', error)
      }
      break
    }

    default:
      console.log(`Unhandled event type: ${event.type}`)
  }

  return NextResponse.json({ received: true })
}
