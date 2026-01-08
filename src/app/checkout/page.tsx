"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useState } from "react";
import { CreditCard, Truck, Check, Loader2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import clsx from "clsx";

export default function CheckoutPage() {
    const { items, subtotal, shipping, total } = useCart();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");

    const handleCheckout = async () => {
        if (!email) {
            setError("Please enter your email address");
            return;
        }

        if (items.length === 0) {
            setError("Your cart is empty");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: items.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        image: item.image,
                    })),
                    email,
                }),
            });

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            // Redirect to Stripe Checkout
            if (data.url) {
                window.location.href = data.url;
            } else if (data.sessionId) {
                window.location.href = `https://checkout.stripe.com/pay/${data.sessionId}`;
            }
        } catch (err: any) {
            console.error("Checkout error:", err);
            setError(err.message || "Failed to initiate checkout");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-deep-ocean">
            <Navbar />

            <div className="container pt-32 pb-20 max-w-4xl">
                {/* Progress */}
                <div className="flex justify-center gap-8 mb-12">
                    <Step icon={Truck} label="Shipping" active />
                    <Step icon={CreditCard} label="Payment" />
                    <Step icon={Check} label="Complete" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    {/* Form */}
                    <div className="lg:col-span-3 glass-panel p-8">
                        <h2 className="text-2xl font-bold text-white mb-6">Contact Information</h2>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Email Address *</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary"
                                    required
                                />
                            </div>

                            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                <h3 className="text-sm font-medium text-white mb-2">Shipping Address</h3>
                                <p className="text-xs text-gray-400">
                                    You'll enter your shipping address on the secure Stripe checkout page.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleCheckout}
                                disabled={loading || items.length === 0}
                                className="w-full btn btn-primary py-4 text-lg gap-2 disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard size={20} />
                                        Pay ${total.toFixed(2)}
                                    </>
                                )}
                            </button>

                            <p className="text-xs text-center text-gray-500">
                                You will be redirected to Stripe's secure checkout to complete your payment.
                            </p>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-2">
                        <div className="glass-panel p-6 sticky top-32">
                            <h3 className="text-lg font-bold text-white mb-4">Order Summary</h3>

                            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                                {items.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span className="text-gray-300">{item.name} x{item.quantity}</span>
                                        <span className="text-white">${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-white/10 pt-4 space-y-2">
                                <div className="flex justify-between text-sm text-gray-400">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-400">
                                    <span>Shipping</span>
                                    <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between font-bold text-white pt-2 border-t border-white/10">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}

function Step({ icon: Icon, label, active = false }: { icon: any; label: string; active?: boolean }) {
    return (
        <div className="flex items-center gap-2">
            <div
                className={clsx(
                    "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                    active ? "bg-primary border-primary text-deep-ocean" : "bg-transparent border-white/20 text-gray-500"
                )}
            >
                <Icon size={18} />
            </div>
            <span className={clsx("text-sm font-medium", active ? "text-white" : "text-gray-500")}>{label}</span>
        </div>
    );
}
