"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { SecureInput } from "@/components/ui/SecureInput";
import Image from "next/image";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                console.warn("Login warning:", error.message);
                // For prototype without full auth backend setup or valid users, we might redirect anyway
                // router.push("/"); 
            }

            // Just redirect for demo flow
            router.push("/");
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2">

            {/* Left Column: Visuals */}
            <div className="hidden lg:block relative bg-[#0B1120] overflow-hidden">
                <Image
                    src="https://images.unsplash.com/photo-1544551763-46a013bb5f71?w=1600&fit=crop"
                    alt="Ocean"
                    fill
                    className="object-cover opacity-60 mix-blend-overlay"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-transparent" />

                <div className="absolute bottom-20 left-20 z-10 text-white max-w-md">
                    <h2 className="text-5xl font-serif mb-6 leading-tight">
                        Fresh From the <span className="text-[var(--color-terracotta)]">Ocean</span>
                    </h2>
                    <div className="w-16 h-1 bg-white/20 mb-6" />
                    <p className="text-lg text-gray-300 font-light leading-relaxed">
                        Experience the finest selection of sashimi-grade seafood, delivered directly to your doorstep with guaranteed freshness.
                    </p>
                </div>
            </div>

            {/* Right Column: Form */}
            <div className="flex items-center justify-center p-8 lg:p-24 bg-white">
                <div className="w-full max-w-md">
                    <div className="mb-12">
                        <Link href="/" className="text-2xl font-bold font-display tracking-tight text-[var(--color-golden-orange-900)] mb-2 block">
                            Ali<span className="text-[var(--color-terracotta)]">Fish</span>
                        </Link>
                        <h1 className="text-4xl font-serif text-gray-900 mb-2">Welcome Back</h1>
                        <p className="text-gray-500">Sign in to access your account and order history.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-none p-4 text-gray-900 focus:outline-none focus:border-[var(--color-terracotta)] focus:ring-1 focus:ring-[var(--color-terracotta)] transition-all"
                                placeholder="name@example.com"
                                required
                            />
                        </div>

                        <div>
                            <SecureInput
                                label="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                            />
                            <div className="flex justify-end mt-2">
                                <Link href="/auth/forgot-password" text-sm className="text-xs text-gray-500 hover:text-[var(--color-terracotta)]">
                                    Forgot Password?
                                </Link>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-[var(--color-golden-orange-900)] text-white font-bold uppercase tracking-widest hover:bg-[var(--color-terracotta)] transition-all flex items-center justify-center gap-2 group"
                        >
                            {loading ? "Signing In..." : "Sign In"}
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:translate-x-1 transition-transform">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>
                    </form>

                    <div className="mt-12 text-center border-t border-gray-100 pt-8">
                        <p className="text-gray-500 mb-4">Don't have an account?</p>
                        <Link
                            href="/auth/signup"
                            className="inline-block px-8 py-3 border-2 border-[var(--color-golden-orange-900)] text-[var(--color-golden-orange-900)] font-bold uppercase tracking-widest hover:bg-[var(--color-golden-orange-900)] hover:text-white transition-all text-sm"
                        >
                            Create Account
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
