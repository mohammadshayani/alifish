import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// GET all orders or single order
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const supabaseAdmin = getSupabaseAdmin();

        // Base query with relations
        let query = supabaseAdmin
            .from('orders')
            .select(`
                *,
                order_items (*)
            `);

        if (id) {
            // Fetch single order
            query = query.eq('id', id).single();
            const { data, error } = await query;
            if (error) throw error;
            return NextResponse.json({ order: data });
        } else {
            // Fetch all orders
            query = query.order('created_at', { ascending: false });
            const { data, error } = await query;
            if (error) throw error;
            return NextResponse.json({ orders: data });
        }

    } catch (error: any) {
        console.error("Orders API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// PUT update order status
export async function PUT(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const body = await req.json();
        const { id, status, notes, shipped_at, delivered_at } = body;

        if (!id) {
            return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
        }

        const updates: any = { status };
        if (notes !== undefined) updates.notes = notes;
        if (shipped_at) updates.shipped_at = shipped_at;
        if (delivered_at) updates.delivered_at = delivered_at;

        const { data, error } = await supabaseAdmin
            .from('orders')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ order: data });
    } catch (error: any) {
        console.error("Orders API Update Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
