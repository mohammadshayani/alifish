import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getStripe } from '@/lib/stripe';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import Stripe from 'stripe';

export async function POST(req: Request) {
    const stripe = getStripe();
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error('Missing STRIPE_WEBHOOK_SECRET');
        return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
    }

    const body = await req.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature');

    if (!signature) {
        return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
        console.error('Webhook signature verification failed:', err.message);
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object as Stripe.Checkout.Session;
                await handleCheckoutComplete(session);
                break;
            }
            case 'payment_intent.succeeded': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                console.log('Payment succeeded:', paymentIntent.id);
                break;
            }
            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                console.log('Payment failed:', paymentIntent.id);
                break;
            }
        }

        return NextResponse.json({ received: true });
    } catch (err: any) {
        console.error('Webhook handler error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

async function handleCheckoutComplete(session: Stripe.Checkout.Session) {
    const supabaseAdmin = getSupabaseAdmin();
    const orderItems = JSON.parse(session.metadata?.order_items || '[]');
    const customerDetails = session.customer_details;

    const subtotal = orderItems.reduce((sum: number, item: any) => sum + item.price * item.qty, 0);
    const shippingCost = subtotal >= 150 ? 0 : 25;
    const total = subtotal + shippingCost;

    // Create order in database
    const { data: order, error: orderError } = await supabaseAdmin
        .from('orders')
        .insert({
            email: session.customer_email || customerDetails?.email,
            status: 'paid',
            subtotal,
            shipping_cost: shippingCost,
            tax: 0,
            total,
            shipping_address: customerDetails?.address ? {
                full_name: customerDetails.name,
                address_line1: customerDetails.address.line1,
                address_line2: customerDetails.address.line2,
                city: customerDetails.address.city,
                state: customerDetails.address.state,
                zip_code: customerDetails.address.postal_code,
                country: customerDetails.address.country,
            } : null,
            stripe_session_id: session.id,
            stripe_payment_intent_id: session.payment_intent as string,
        })
        .select()
        .single();

    if (orderError) {
        console.error('Failed to create order:', orderError);
        throw orderError;
    }

    // Create order items
    const itemsToInsert = orderItems.map((item: any) => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        quantity: item.qty,
        unit_price: item.price,
        total_price: item.price * item.qty,
    }));

    const { error: itemsError } = await supabaseAdmin
        .from('order_items')
        .insert(itemsToInsert);

    if (itemsError) {
        console.error('Failed to create order items:', itemsError);
    }

    console.log('Order created:', order.order_number);
}
