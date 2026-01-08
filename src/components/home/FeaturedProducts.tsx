"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Icons } from "@/components/icons";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

function ProductCard({ product, index }: { product: Product; index: number }) {
    const { addItem } = useCart();
    const [isAdding, setIsAdding] = useState(false);

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsAdding(true);
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image_url,
            quantity: 1
        });
        setTimeout(() => setIsAdding(false), 1000);
    };

    const imageUrl = product.image_url?.startsWith('http')
        ? product.image_url
        : 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=600&h=800&fit=crop';

    return (
        <Link href={`/products/${product.slug}`} className="product-card group block">
            {/* Image */}
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 mb-4">
                <Image
                    src={imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    priority={index < 4}
                />

                {/* Badges */}
                {product.is_featured && (
                    <div className="absolute top-3 left-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-golden-orange-500)] text-white text-xs font-bold rounded-full shadow-lg">
                            <Icons.Star className="w-3 h-3" />
                            Best Seller
                        </span>
                    </div>
                )}

                {/* Quick Add Button */}
                <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                    <button
                        onClick={handleQuickAdd}
                        className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${isAdding
                                ? 'bg-green-500 text-white'
                                : 'bg-white/95 backdrop-blur-sm text-gray-900 hover:bg-[var(--color-golden-orange-500)] hover:text-white shadow-lg'
                            }`}
                    >
                        {isAdding ? (
                            <>
                                <Icons.Check className="w-4 h-4" />
                                Added!
                            </>
                        ) : (
                            <>
                                <Icons.Bag className="w-4 h-4" />
                                Quick Add
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Info */}
            <div className="space-y-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-[var(--color-golden-orange-600)] transition-colors">
                    {product.name}
                </h3>
                <div className="flex items-center gap-2">
                    <span className="font-bold text-[var(--color-golden-orange-600)]">
                        ${product.price.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-400">/ lb</span>
                </div>
            </div>
        </Link>
    );
}

export function FeaturedProducts() {
    const container = useRef<HTMLDivElement>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProducts() {
            try {
                const res = await fetch('/api/products');
                const data = await res.json();
                setProducts(data.products?.slice(0, 8) || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, []);

    useGSAP(() => {
        if (!loading && products.length > 0) {
            gsap.from(".product-card", {
                scrollTrigger: {
                    trigger: container.current,
                    start: "top bottom-=100",
                },
                y: 60,
                opacity: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: "power3.out"
            });
        }
    }, { scope: container, dependencies: [loading, products] });

    if (!loading && products.length === 0) return null;

    return (
        <section ref={container} className="py-24 lg:py-32 bg-[var(--color-golden-orange-50)]">
            <div className="container">

                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-16">
                    <span className="inline-block px-4 py-1.5 bg-white text-[var(--color-golden-orange-700)] text-sm font-semibold rounded-full shadow-sm mb-4">
                        ⭐ Customer Favorites
                    </span>
                    <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                        Best Sellers This Week
                    </h2>
                    <p className="text-gray-600 text-lg">
                        Our most popular catches, hand-selected for quality and freshness.
                    </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-12">
                    {loading ? (
                        [...Array(8)].map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="aspect-[3/4] bg-white rounded-2xl mb-4" />
                                <div className="h-5 bg-white rounded w-3/4 mb-2" />
                                <div className="h-4 bg-white rounded w-1/4" />
                            </div>
                        ))
                    ) : (
                        products.map((product, i) => (
                            <ProductCard key={product.id} product={product} index={i} />
                        ))
                    )}
                </div>

                {/* CTA */}
                <div className="mt-12 lg:mt-16 text-center">
                    <Link
                        href="/products"
                        className="inline-flex items-center gap-3 px-8 py-4 bg-black text-white font-semibold rounded-full hover:bg-[var(--color-golden-orange-600)] transition-all hover:shadow-lg"
                    >
                        View All Products
                        <Icons.ArrowRight className="w-5 h-5" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
