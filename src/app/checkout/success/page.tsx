"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Package, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart-context";

function SuccessContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const { clearCart } = useCart();
    const [cleared, setCleared] = useState(false);

    useEffect(() => {
        if (sessionId && !cleared) {
            clearCart();
            setCleared(true);
        }
    }, [sessionId, clearCart, cleared]);

    return (
        <div className="min-h-screen bg-deep-ocean flex items-center justify-center p-4">
            <div className="glass-panel max-w-lg w-full p-12 text-center animate-in fade-in zoom-in duration-500">
                <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Check size={40} />
                </div>

                <h1 className="text-4xl font-bold text-white mb-4">Order Confirmed!</h1>

                <p className="text-gray-300 mb-8 leading-relaxed">
                    Thank you for your order. We've sent a confirmation email with your order details.
                    Your fresh catch will be carefully packed and shipped within 24 hours.
                </p>

                <div className="bg-white/5 rounded-lg p-6 mb-8 text-left">
                    <div className="flex items-center gap-3 mb-4">
                        <Package className="text-primary" />
                        <h3 className="font-bold text-white">What's Next?</h3>
                    </div>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li>• You'll receive an email confirmation shortly</li>
                        <li>• We'll pack your order with care and ice</li>
                        <li>• Overnight shipping ensures freshness</li>
                        <li>• Track your order via the link in your email</li>
                    </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <Link href="/products" className="flex-1 btn btn-outline gap-2">
                        Continue Shopping
                    </Link>
                    <Link href="/" className="flex-1 btn btn-primary gap-2">
                        Return Home <ArrowRight size={16} />
                    </Link>
                </div>

                {sessionId && (
                    <p className="text-xs text-gray-500 mt-8">
                        Order Reference: {sessionId.slice(0, 20)}...
                    </p>
                )}
            </div>
        </div>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-deep-ocean flex items-center justify-center">
                <div className="text-white">Loading...</div>
            </div>
        }>
            <SuccessContent />
        </Suspense>
    );
}
