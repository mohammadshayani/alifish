export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    price: number;
    compare_price: number | null;
    image_url: string | null;
    images: string[];
    stock: number;

    // Relations
    category_id: string | null;
    category?: Category; // Joined data

    // Legacy string field (optional, maybe keep for backward compat or remove)
    // category: string; 

    weight_unit: string;
    origin: string | null;
    catch_method: string | null;
    is_featured: boolean;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image_url: string | null;
    sort_order: number;
    created_at: string;
}

export interface Collection {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image_url: string | null;
    is_featured: boolean;
    sort_order: number;
    created_at: string;
}

export interface HeroSlide {
    id: string;
    title_line_1: string;
    title_line_2: string | null;
    subtitle: string | null;
    description: string | null;
    image_url: string;
    button_text: string;
    button_link: string;
    floating_tag_text: string | null;
    floating_tag_subtext: string | null;
    theme_color: string | null;
    sort_order: number;
    is_active: boolean;
    created_at: string;
}

export interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string | null;
}

export interface Order {
    id: string;
    order_number: string;
    user_id: string | null;
    email: string;
    status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
    subtotal: number;
    shipping_cost: number;
    tax: number;
    total: number;
    shipping_address: Address | null;
    billing_address: Address | null;
    stripe_payment_intent_id: string | null;
    stripe_session_id: string | null;
    notes: string | null;
    shipped_at: string | null;
    delivered_at: string | null;
    created_at: string;
    updated_at: string;
    items?: OrderItem[];
}

export interface OrderItem {
    id: string;
    order_id: string;
    product_id: string;
    product_name: string;
    product_image: string | null;
    quantity: number;
    unit_price: number;
    total_price: number;
}

export interface Address {
    full_name: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state?: string;
    zip_code: string;
    country: string;
    phone?: string;
}

export interface Profile {
    id: string;
    email: string;
    full_name: string | null;
    phone: string | null;
    avatar_url: string | null;
    role: 'customer' | 'admin';
    stripe_customer_id: string | null;
    created_at: string;
    updated_at: string;
}
