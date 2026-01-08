"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lock, ShieldCheck, Database, Server } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SecureInput } from "@/components/ui/SecureInput"; // Reuse existing component

export default function AdminSetupPage() {
    // Mode: 'login' | 'claim'
    const [step, setStep] = useState<'login' | 'claim'>('login');
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    // 1. First, user must be authenticated (Sign In or Sign Up)
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            // Check if user exists by trying to sign in
            const { data, error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (signInError) {
                // If sign in fails, try to sign up! (This is "Install Mode", assume new system)
                // In a real system, you might want to be more explicit.
                setMessage("Sign in failed, attempting to create new admin account...");

                const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                    email,
                    password
                });

                if (signUpError) throw signUpError;

                // If auto-confirm is off, they might need to confirm email. 
                // However, for admin panel setup we often assume dev/controlled env.
                if (signUpData.session) {
                    setMessage("Account created. Proceeding to system initialization...");
                    setStep('claim');
                } else {
                    setMessage("Account created! Please check your email to confirm, then refresh this page.");
                }
            } else {
                setMessage("Authenticated. Proceeding to system initialization...");
                setStep('claim');
            }

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    // 2. Claim the 'super_admin' role
    const handleClaim = async () => {
        setLoading(true);
        setError("");

        try {
            // Call the RPC function we defined in SQL
            const { error: rpcError } = await supabase.rpc('claim_initial_admin');

            if (rpcError) {
                if (rpcError.message.includes("Admin already initialized")) {
                    // This is actually fine, maybe we are just re-authenticating an existing admin
                    // Check if *we* are the admin?
                    // For now, just warn but maybe let them through if they are admin
                    throw new Error("System already initialized. Access restricted.");
                }
                throw rpcError;
            }

            // Success
            alert("System Initialized! You are now the Super Admin.");
            router.push("/panel-secure");

        } catch (err: any) {
            // Hard fail
            console.error(err);
            if (err.message.includes("System already initialized")) {
                setError("System is already initialized. Please login normally at /panel-secure/login");
            } else {
                setError("Failed to claim admin role: " + err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050914] relative overflow-hidden font-sans">
            {/* Tech Background */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(224,95,54,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(224,95,54,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--color-terracotta)] to-transparent opacity-50" />

            <div className="w-full max-w-lg p-8 relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#0B1120] border border-[var(--color-terracotta)]/20 mb-6 shadow-[0_0_30px_-5px_var(--color-terracotta)]">
                        <Database className="w-10 h-10 text-[var(--color-terracotta)]" />
                    </div>
                    <h1 className="text-4xl font-bold text-white tracking-tight mb-2">System Setup</h1>
                    <p className="text-gray-400 text-sm tracking-wide">OceanFancy Enterprise Initialization</p>
                </div>

                <div className="bg-[#0B1120]/80 border border-white/5 rounded-2xl p-8 backdrop-blur-xl shadow-2xl">

                    {step === 'login' && (
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2 text-center mb-6">
                                <h2 className="text-white text-lg font-medium">1. Administrator Account</h2>
                                <p className="text-gray-500 text-xs">Sign in or create the primary admin account.</p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[var(--color-terracotta)] focus:outline-none transition-colors"
                                    placeholder="admin@alifish.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password</label>
                                <SecureInput
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="!bg-black/20 !border-white/10"
                                />
                            </div>

                            {message && <p className="text-blue-400 text-xs text-center">{message}</p>}
                            {error && <p className="text-red-400 text-xs text-center">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-[var(--color-terracotta)] text-white font-bold rounded-xl hover:bg-[#c94e2a] transition-all flex items-center justify-center gap-2"
                            >
                                {loading ? "Processing..." : "Continue"}
                            </button>
                        </form>
                    )}

                    {step === 'claim' && (
                        <div className="text-center space-y-8 animate-in fade-in zoom-in duration-300">
                            <div className="space-y-2">
                                <h2 className="text-white text-lg font-medium">2. Database Initialization</h2>
                                <p className="text-gray-500 text-xs">Claim ownership of the system and initialize tables.</p>
                            </div>

                            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                                <p className="text-green-400 text-sm flex items-center justify-center gap-2">
                                    <ShieldCheck size={16} /> Authenticated as {email}
                                </p>
                            </div>

                            {error && <p className="text-red-400 text-xs text-center">{error}</p>}

                            <button
                                onClick={handleClaim}
                                disabled={loading}
                                className="w-full py-4 bg-[var(--color-terracotta)] text-white font-bold rounded-xl hover:bg-[#c94e2a] transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(224,95,54,0.4)] flex items-center justify-center gap-2"
                            >
                                {loading ? "Initializing..." : "Initialize System"}
                                <Server size={18} />
                            </button>
                        </div>
                    )}

                </div>

                <div className="mt-8 text-center">
                    <button
                        onClick={() => router.push('/panel-secure/login')}
                        className="text-xs text-gray-600 hover:text-white transition-colors"
                    >
                        ← Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
}
