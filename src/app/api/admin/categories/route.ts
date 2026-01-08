import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// GET all categories
export async function GET() {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const { data, error } = await supabaseAdmin
            .from('categories')
            .select('*')
            .order('sort_order', { ascending: true });

        if (error) throw error;
        return NextResponse.json({ categories: data });
    } catch (error: any) {
        console.error("Categories API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST create new category
export async function POST(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const body = await req.json();

        let slug = body.slug;
        if (!slug && body.name) {
            slug = body.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
        }

        const { data, error } = await supabaseAdmin
            .from('categories')
            .insert({ ...body, slug: slug || `cat-${Date.now()}` })
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ category: data }, { status: 201 });
    } catch (error: any) {
        console.error("Categories API Create Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// PUT update category
export async function PUT(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const body = await req.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: 'Category ID required' }, { status: 400 });
        }

        const { data, error } = await supabaseAdmin
            .from('categories')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ category: data });
    } catch (error: any) {
        console.error("Categories API Update Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE category
export async function DELETE(req: Request) {
    try {
        const supabaseAdmin = getSupabaseAdmin();
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Category ID required' }, { status: 400 });
        }

        const { error } = await supabaseAdmin
            .from('categories')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Categories API Delete Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
