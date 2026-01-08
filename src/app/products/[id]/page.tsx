"use client";

import { use, useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Check } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product/ProductCard";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: slug } = use(params);
    const [product, setProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);
    const { addItem } = useCart();

    useEffect(() => {
        fetchProduct();
    }, [slug]);

    const fetchProduct = async () => {
        try {
            const res = await fetch("/api/products");
            const data = await res.json();
            const allProducts: Product[] = data.products || [];
            const found = allProducts.find((p) => p.slug === slug || p.id === slug);
            setProduct(found || null);
            setRelatedProducts(allProducts.filter(p => p.id !== found?.id).slice(0, 4));
        } catch (error) {
            console.error("Failed to fetch product:", error);
        } finally {
            setLoading(false);
        }
    };

    const getImageUrl = (path: string | null) => {
        if (!path) return null;
        if (path.startsWith("http")) return path;
        return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${path}`;
    };

    const handleAddToCart = () => {
        if (!product) return;
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity,
            image: product.image_url,
        });
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    // Skeleton Loading State
    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-gray-50)]">
                <Navbar />
                <main className="pt-[140px] pb-24">
                    <div className="container">
                        {/* Breadcrumb Skeleton */}
                        <div className="h-3 w-48 bg-[var(--color-gray-200)] rounded mb-12 animate-pulse" />

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
                            {/* Image Skeleton */}
                            <div className="aspect-[4/5] bg-[var(--color-gray-200)] rounded animate-pulse" />

                            {/* Content Skeleton */}
                            <div className="space-y-8">
                                <div className="h-4 w-24 bg-[var(--color-gray-200)] rounded animate-pulse" />
                                <div className="h-12 w-3/4 bg-[var(--color-gray-200)] rounded animate-pulse" />
                                <div className="space-y-3">
                                    <div className="h-4 w-full bg-[var(--color-gray-200)] rounded animate-pulse" />
                                    <div className="h-4 w-5/6 bg-[var(--color-gray-200)] rounded animate-pulse" />
                                </div>
                                <div className="h-8 w-32 bg-[var(--color-gray-200)] rounded animate-pulse" />
                                <div className="grid grid-cols-2 gap-6 pt-8 border-t border-[var(--color-gray-200)]">
                                    <div className="h-12 bg-[var(--color-gray-200)] rounded animate-pulse" />
                                    <div className="h-12 bg-[var(--color-gray-200)] rounded animate-pulse" />
                                </div>
                                <div className="h-14 w-full bg-[var(--color-gray-300)] rounded animate-pulse" />
                            </div>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    // Not Found State
    if (!product) {
        return (
            <div className="min-h-screen bg-[var(--color-gray-50)]">
                <Navbar />
                <main className="pt-[140px] pb-24 flex-1 flex flex-col items-center justify-center text-center px-4">
                    <h1 className="text-4xl font-serif text-[var(--color-gray-900)] mb-4">Product Not Found</h1>
                    <p className="text-[var(--color-gray-500)] mb-8">We couldn't find what you were looking for.</p>
                    <Link href="/products" className="px-8 py-3 bg-[var(--color-gray-900)] text-white font-medium uppercase tracking-widest text-sm hover:bg-[var(--color-terracotta)] transition-colors">
                        Back to Shop
                    </Link>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--color-gray-50)]">
            <Navbar />

            <main className="pt-[140px] pb-24">
                <div className="container">

                    {/* Breadcrumbs */}
                    <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--color-gray-400)] mb-12">
                        <Link href="/" className="hover:text-[var(--color-gray-900)] transition-colors">Home</Link>
                        <span>/</span>
                        <Link href="/products" className="hover:text-[var(--color-gray-900)] transition-colors">Shop</Link>
                        <span>/</span>
                        <span className="text-[var(--color-gray-900)] font-medium">{product.name}</span>
                    </nav>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 items-start">

                        {/* LEFT: Image */}
                        <div className="relative aspect-[4/5] bg-[var(--color-gray-100)] sticky top-32">
                            {product.image_url ? (
                                <Image
                                    src={getImageUrl(product.image_url)!}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-[var(--color-gray-400)] font-serif italic text-xl">
                                    No Image
                                </div>
                            )}
                        </div>

                        {/* RIGHT: Details */}
                        <div className="space-y-8">

                            {/* Stock Badge */}
                            {product.stock > 0 && product.stock <= 10 && (
                                <span className="inline-block px-3 py-1 bg-[var(--color-golden-orange-100)] text-[var(--color-golden-orange-700)] text-xs font-bold uppercase tracking-widest">
                                    Low Stock
                                </span>
                            )}

                            {/* Title */}
                            <h1 className="text-4xl lg:text-5xl font-serif text-[var(--color-gray-900)] leading-tight">
                                {product.name}
                            </h1>

                            {/* Description */}
                            <p className="text-[var(--color-gray-500)] leading-relaxed">
                                {product.description || "Premium quality seafood, sustainably sourced and delivered fresh."}
                            </p>

                            {/* Price */}
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-medium text-[var(--color-gray-900)]">
                                    ${product.price}
                                </span>
                                {product.compare_price && (
                                    <span className="text-lg text-[var(--color-gray-400)] line-through">
                                        ${product.compare_price}
                                    </span>
                                )}
                                <span className="text-sm text-[var(--color-gray-400)]">
                                    / {product.weight_unit || 'lb'}
                                </span>
                            </div>

                            {/* Specs */}
                            <div className="grid grid-cols-2 gap-x-8 gap-y-4 py-8 border-y border-[var(--color-gray-200)]">
                                {product.origin && (
                                    <div>
                                        <span className="block text-xs text-[var(--color-gray-400)] uppercase tracking-widest mb-1">Origin</span>
                                        <span className="font-medium text-[var(--color-gray-900)]">{product.origin}</span>
                                    </div>
                                )}
                                {product.catch_method && (
                                    <div>
                                        <span className="block text-xs text-[var(--color-gray-400)] uppercase tracking-widest mb-1">Catch Method</span>
                                        <span className="font-medium text-[var(--color-gray-900)]">{product.catch_method}</span>
                                    </div>
                                )}
                                <div>
                                    <span className="block text-xs text-[var(--color-gray-400)] uppercase tracking-widest mb-1">Category</span>
                                    <span className="font-medium text-[var(--color-gray-900)]">{product.category}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-4">
                                {/* Quantity */}
                                <div className="flex items-center border border-[var(--color-gray-200)]">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 hover:bg-[var(--color-gray-100)] transition-colors">
                                        <Minus size={16} />
                                    </button>
                                    <span className="w-12 text-center font-medium">{quantity}</span>
                                    <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 hover:bg-[var(--color-gray-100)] transition-colors">
                                        <Plus size={16} />
                                    </button>
                                </div>

                                {/* Add to Cart */}
                                <button
                                    onClick={handleAddToCart}
                                    disabled={product.stock === 0}
                                    className="flex-1 py-4 bg-[var(--color-gray-900)] text-white font-medium uppercase tracking-widest text-sm hover:bg-[var(--color-terracotta)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {added ? (
                                        <><Check size={18} /> Added</>
                                    ) : product.stock === 0 ? (
                                        "Out of Stock"
                                    ) : (
                                        <><ShoppingCart size={18} /> Add to Cart</>
                                    )}
                                </button>
                            </div>

                            {/* Shipping Note */}
                            <p className="text-xs text-[var(--color-gray-400)] uppercase tracking-widest text-center">
                                Free overnight shipping on orders over $150
                            </p>
                        </div>
                    </div>

                    {/* Related Products */}
                    {relatedProducts.length > 0 && (
                        <section className="mt-32 pt-16 border-t border-[var(--color-gray-200)]">
                            <h2 className="text-2xl font-serif text-[var(--color-gray-900)] mb-10">
                                You May Also Like
                            </h2>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                                {relatedProducts.map(p => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        </section>
                    )}

                </div>
            </main>

            <Footer />
        </div>
    );
}
