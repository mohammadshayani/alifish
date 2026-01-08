"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { SecureInput } from "@/components/ui/SecureInput";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase.auth.signUp({
                email,
                password,
            });

            if (error) {
                console.warn("Supabase signup failed (expected if keys invalid):", error.message);
            } else {
                alert("Account created! Please sign in.");
                router.push("/auth/login");
                return;
            }

            // Redirect for demo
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
                    src="https://images.unsplash.com/photo-1615141982880-19ed7e6656fa?q=80&w=1600&auto=format&fit=crop"
                    alt="Ocean Depths"
                    fill
                    className="object-cover opacity-60 mix-blend-overlay"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-transparent" />

                <div className="absolute bottom-20 left-20 z-10 text-white max-w-md">
                    <h2 className="text-5xl font-serif mb-6 leading-tight">
                        Join the <span className="text-[var(--color-terracotta)]">Crew</span>
                    </h2>
                    <div className="w-16 h-1 bg-white/20 mb-6" />
                    <p className="text-lg text-gray-300 font-light leading-relaxed">
                        Create an account to track orders, save your favorite items, and get exclusive access to fresh catch alerts.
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
                        <h1 className="text-4xl font-serif text-gray-900 mb-2">Create Account</h1>
                        <p className="text-gray-500">Enter your details to get started.</p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-8">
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
                                placeholder="Create a password"
                                required
                            />
                            <p className="text-xs text-gray-400 mt-2">Must be at least 8 characters long.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-[var(--color-golden-orange-900)] text-white font-bold uppercase tracking-widest hover:bg-[var(--color-terracotta)] transition-all flex items-center justify-center gap-2 group"
                        >
                            {loading ? "Creating..." : "Sign Up"}
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:translate-x-1 transition-transform">
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </button>
                    </form>

                    <div className="mt-12 text-center border-t border-gray-100 pt-8">
                        <p className="text-gray-500 mb-4">Already have an account?</p>
                        <Link
                            href="/auth/login"
                            className="inline-block px-8 py-3 border-2 border-[var(--color-golden-orange-900)] text-[var(--color-golden-orange-900)] font-bold uppercase tracking-widest hover:bg-[var(--color-golden-orange-900)] hover:text-white transition-all text-sm"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
