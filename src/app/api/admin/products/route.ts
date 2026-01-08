import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// GET all products (admin view includes inactive)
export async function GET() {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const { data, error } = await supabaseAdmin
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return NextResponse.json({ products: data });
    } catch (error: any) {
        console.error("Products API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST create new product
export async function POST(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const body = await req.json();

        // Generate slug from name
        const slug = body.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

        const { data, error } = await supabaseAdmin
            .from('products')
            .insert({
                ...body,
                slug: `${slug}-${Date.now().toString(36)}`,
            })
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ product: data }, { status: 201 });
    } catch (error: any) {
        console.error("Products API Create Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// PUT update product
export async function PUT(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const body = await req.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
        }

        const { data, error } = await supabaseAdmin
            .from('products')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ product: data });
    } catch (error: any) {
        console.error("Products API Update Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE product
export async function DELETE(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
        }

        const { error } = await supabaseAdmin
            .from('products')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Products API Delete Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
