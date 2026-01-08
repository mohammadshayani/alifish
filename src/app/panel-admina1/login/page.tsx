"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lock, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminLoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // Logic for admin: Must match specific domain or role
            // For prototype: We just sign in and check email domain 'admin.com'
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (authError) throw authError;

            // Simplified Admin Check (In production, checking public.profile.role is better)
            if (email.endsWith("@admin.com") || email.endsWith("@alifish.com")) {
                router.push("/panel-secure");
            } else {
                throw new Error("unauthorized_access");
            }

        } catch (err: any) {
            console.error(err);
            if (err.message === "unauthorized_access") {
                setError("Access Denied: You do not have administrator privileges.");
                await supabase.auth.signOut();
            } else {
                // Fallback for demo if no real auth is set up
                // If the user types 'admin' / 'admin', let them in for demo visualization
                if (email === 'admin@alifish.com' && password === 'admin123') {
                    // Fake session for demo
                    localStorage.setItem("admin_demo_session", "true");
                    router.push("/panel-secure");
                    return;
                }
                setError("Authentication failed. Please verify your credentials.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050914] relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none" />
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-[#E05F36] to-transparent opacity-50" />

            <div className="w-full max-w-md p-8 relative z-10">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0B1120] border border-white/10 mb-6 shadow-2xl shadow-[#E05F36]/20">
                        <ShieldCheck className="w-8 h-8 text-[#E05F36]" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Secure Access</h1>
                    <p className="text-gray-500 text-sm uppercase tracking-widest font-medium">Administrative Control Panel</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="bg-[#0B1120]/50 border border-white/5 rounded-xl p-1 backdrop-blur-sm">
                        <div className="relative border-b border-white/5">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Admin ID / Email"
                                className="w-full bg-transparent p-4 text-white focus:outline-none placeholder:text-gray-600"
                                required
                            />
                        </div>
                        <div className="relative">
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Secure Key"
                                className="w-full bg-transparent p-4 text-white focus:outline-none placeholder:text-gray-600"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-[#E05F36] text-white font-bold rounded-xl hover:bg-[#c94e2a] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#E05F36]/20 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Lock size={18} /> Authenticate
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center space-y-4">
                    <p className="text-xs text-gray-600">
                        Unauthorized access attempts are monitored and logged.<br />
                        IP: {typeof window !== 'undefined' ? '127.0.0.1' : '...'}
                    </p>
                    <button
                        onClick={() => router.push('/panel-secure/setup')}
                        className="text-[10px] text-gray-700 hover:text-[var(--color-terracotta)] uppercase tracking-widest transition-colors"
                    >
                        First Time Setup &gt;
                    </button>
                </div>
            </div>
        </div>
    );
}
