"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { Icons } from "@/components/icons";
import type { Product } from "@/lib/types";

interface ProductInfoProps {
    product: Product;
}

export function ProductInfo({ product }: ProductInfoProps) {
    const [quantity, setQuantity] = useState(1);
    const { addItem } = useCart();

    const handleAddToCart = () => {
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image_url,
            quantity: quantity
        });
    };

    return (
        <div className="product-info flex flex-col gap-6">
            {/* Title & Price */}
            <div>
                <h1 className="text-2xl lg:text-3xl font-semibold mb-2">{product.name}</h1>
                <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
                    ${product.price.toFixed(2)} <span className="text-sm">/ {product.weight_unit || 'lb'}</span>
                </p>
            </div>

            {/* Description */}
            {product.description && (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {product.description}
                </p>
            )}

            {/* Divider */}
            <hr style={{ borderColor: 'var(--border)' }} />

            {/* Quantity Selector */}
            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                    Quantity
                </label>
                <div className="inline-flex items-center border" style={{ borderColor: 'var(--border)' }}>
                    <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-12 h-12 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        style={{ color: 'var(--text)' }}
                    >
                        −
                    </button>
                    <span className="w-12 h-12 flex items-center justify-center text-sm font-medium" style={{ color: 'var(--text)' }}>
                        {quantity}
                    </span>
                    <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-12 h-12 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        style={{ color: 'var(--text)' }}
                    >
                        +
                    </button>
                </div>
            </div>

            {/* Add to Cart */}
            <button
                onClick={handleAddToCart}
                className="btn btn-primary w-full h-14 text-base"
            >
                <Icons.Bag className="w-5 h-5" />
                Add to Cart — ${(product.price * quantity).toFixed(2)}
            </button>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-3">
                    <Icons.Truck className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Free shipping over $100</span>
                </div>
                <div className="flex items-center gap-3">
                    <Icons.Shield className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Freshness guaranteed</span>
                </div>
                <div className="flex items-center gap-3">
                    <Icons.Clock className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>24hr delivery</span>
                </div>
                <div className="flex items-center gap-3">
                    <Icons.Leaf className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Sustainably sourced</span>
                </div>
            </div>
        </div>
    );
}
