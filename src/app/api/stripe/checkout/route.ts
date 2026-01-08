import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import type { CartItem } from '@/lib/types';

export async function POST(req: Request) {
    try {
        const stripe = getStripe();
        const { items, email } = await req.json() as {
            items: CartItem[];
            email: string;
        };

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
        }

        const lineItems = items.map((item) => ({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.name,
                    images: item.image ? [`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${item.image}`] : [],
                },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        }));

        // Calculate shipping (free over $150)
        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const shippingCost = subtotal >= 150 ? 0 : 25;

        if (shippingCost > 0) {
            lineItems.push({
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: 'Overnight Shipping',
                        images: [],
                    },
                    unit_amount: shippingCost * 100,
                },
                quantity: 1,
            });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cart`,
            customer_email: email,
            shipping_address_collection: {
                allowed_countries: ['US', 'CA', 'GB', 'AU'],
            },
            metadata: {
                order_items: JSON.stringify(items.map((i) => ({ id: i.id, name: i.name, qty: i.quantity, price: i.price }))),
            },
        });

        return NextResponse.json({ sessionId: session.id, url: session.url });
    } catch (err: any) {
        console.error('Stripe checkout error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
