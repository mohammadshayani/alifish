"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export default function CartPage() {
    const { items, removeItem, updateQuantity, subtotal, shipping, total, itemCount } = useCart();

    if (items.length === 0) {
        return (
            <div className="min-h-screen">
                <Navbar />
                <div className="container pt-32 pb-20 text-center">
                    <h1 className="text-4xl text-white mb-6 font-bold">Your Cart is Empty</h1>
                    <p className="text-gray-400 mb-8">Looks like you haven't added any fresh catch yet!</p>
                    <Link href="/products" className="btn btn-primary">
                        Browse Products
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="container pt-32 pb-20">
                <h1 className="text-4xl text-white mb-10 font-bold">Your Cart ({itemCount})</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-6">
                        {items.map((item) => (
                            <div key={item.id} className="glass-panel p-4 flex gap-6 items-center">
                                <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                                    {item.image && (
                                        <Image
                                            src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${item.image}`}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between mb-2">
                                        <h3 className="font-bold text-lg text-white">{item.name}</h3>
                                        <span className="font-bold text-white">${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                    <p className="text-gray-400 text-sm mb-4">${item.price.toFixed(2)} / lb</p>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center bg-white/5 rounded-lg border border-white/5">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="p-2 hover:text-white text-gray-400"
                                            >
                                                <Minus size={16} />
                                            </button>
                                            <span className="px-4 text-sm font-medium">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="p-2 hover:text-white text-gray-400"
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-red-400 hover:text-red-300 p-2"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Summary */}
                    <div className="lg:col-span-1">
                        <div className="glass-panel p-8 sticky top-32">
                            <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-gray-400">
                                    <span>Subtotal</span>
                                    <span className="text-white">${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-400">
                                    <span>Shipping</span>
                                    <span className="text-white">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                                </div>
                                {shipping > 0 && (
                                    <p className="text-xs text-gray-500">Free shipping on orders over $150</p>
                                )}
                                <div className="border-t border-white/10 pt-4 flex justify-between font-bold text-lg text-white">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>
                            <Link href="/checkout" className="btn btn-primary w-full text-center block">
                                Proceed to Checkout
                            </Link>
                            <p className="text-xs text-center text-gray-500 mt-4">
                                Secure checkout powered by Stripe.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
