"use client";

import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { useState } from "react"; // Added useState import

interface ProductCardProps {
    product: Product;
    priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
    const [isHovered, setIsHovered] = useState(false);

    // Use the realistic salmon image as default or fallback
    const displayImage = product.image_url
        ? (product.image_url.startsWith('http') ? product.image_url : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${product.image_url}`)
        : "/hero-salmon.png"; // Fallback to local realistic image

    // Also ensuring if image load fails we might fallback, but for now just setting the default logic.
    return (
        <Link href={`/products/${product.slug}`} className="product-card group">
            {/* Image Container - 3:4 Aspect Ratio */}
            <div className="product-card-image">
                <Image
                    src={displayImage}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    priority={priority}
                    unoptimized={displayImage.startsWith('http') || displayImage === '/hero-salmon.png'}
                />

                {/* Quick Actions - Shows on Hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />

                {/* Badge */}
                {product.is_featured && (
                    <div className="absolute top-3 left-3">
                        <span className="inline-block px-2 py-1 text-[10px] font-semibold uppercase tracking-wider bg-black text-white">
                            Bestseller
                        </span>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="product-card-info">
                <h3 className="product-card-title">{product.name}</h3>
                <p className="product-card-price">${product.price.toFixed(2)}</p>
            </div>
        </Link>
    );
}
