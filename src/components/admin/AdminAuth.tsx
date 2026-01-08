"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Loader2, LogIn, Shield, ShieldCheck, Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";
import clsx from "clsx";

// ============================================================================
// TYPES
// ============================================================================
interface AdminAuthState {
    user: User | null;
    isAdmin: boolean;
    adminRole: string | null;
    isLoading: boolean;
}

interface AdminAuthContextValue extends AdminAuthState {
    signOut: () => Promise<void>;
}

// ============================================================================
// CONTEXT
// ============================================================================
const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth() {
    const ctx = useContext(AdminAuthContext);
    if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
    return ctx;
}

// ============================================================================
// ADMIN AUTH PROVIDER
// ============================================================================
interface AdminAuthProviderProps {
    children: ReactNode;
}

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
    const [state, setState] = useState<AdminAuthState>({
        user: null,
        isAdmin: false,
        adminRole: null,
        isLoading: true,
    });
    const [authView, setAuthView] = useState<"loading" | "login" | "setup" | "denied" | "authenticated">("loading");
    const [adminExists, setAdminExists] = useState<boolean | null>(null);
    const [setupMode, setSetupMode] = useState<boolean | null>(null); // null = auto, true = force setup, false = force login

    useEffect(() => {
        checkAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                checkAdminStatus(session.user);
            } else {
                setState({ user: null, isAdmin: false, adminRole: null, isLoading: false });
                checkIfAdminExists();
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    async function checkAuth() {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                await checkAdminStatus(session.user);
            } else {
                await checkIfAdminExists();
                setState(s => ({ ...s, isLoading: false }));
            }
        } catch (error) {
            console.error("Auth check failed:", error);
            setState(s => ({ ...s, isLoading: false }));
        }
    }

    async function checkIfAdminExists() {
        try {
            const { data, error } = await supabase.rpc("admin_exists");
            if (error) {
                // If function doesn't exist, assume no admin exists (show setup)
                console.warn("admin_exists check failed - showing setup:", error.message);
                setAdminExists(false);
            } else {
                setAdminExists(data === true);
            }
        } catch {
            // On any error, show setup screen (safer for first-time users)
            setAdminExists(false);
        }
    }

    async function checkAdminStatus(user: User) {
        try {
            const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");

            if (adminError) {
                console.warn("is_admin check failed:", adminError.message);
                await checkIfAdminExists();
                setState({ user, isAdmin: false, adminRole: null, isLoading: false });
                return;
            }

            if (isAdmin) {
                const { data: role } = await supabase.rpc("get_admin_role");
                // Update last login (ignore errors)
                try {
                    await supabase.rpc("update_admin_last_login");
                } catch { }

                setState({ user, isAdmin: true, adminRole: role || "admin", isLoading: false });
                setAuthView("authenticated");
            } else {
                await checkIfAdminExists();
                setState({ user, isAdmin: false, adminRole: null, isLoading: false });
            }
        } catch (error) {
            console.error("Admin status check failed:", error);
            setState({ user, isAdmin: false, adminRole: null, isLoading: false });
        }
    }

    async function signOut() {
        await supabase.auth.signOut();
        setState({ user: null, isAdmin: false, adminRole: null, isLoading: false });
        setAuthView("login");
    }

    // Determine view
    // setupMode: null = auto-detect, true = force setup, false = force login
    useEffect(() => {
        if (state.isLoading) {
            setAuthView("loading");
        } else if (state.isAdmin) {
            setAuthView("authenticated");
        } else if (state.user && !state.isAdmin) {
            // User is logged in but not admin
            if (adminExists === false) {
                setAuthView("setup"); // Let them claim admin
            } else {
                setAuthView("denied");
            }
        } else {
            // Not logged in - respect user's explicit choice first
            if (setupMode === true) {
                setAuthView("setup");
            } else if (setupMode === false) {
                setAuthView("login");
            } else {
                // Auto-detect: show setup only if no admin exists
                setAuthView(adminExists === false ? "setup" : "login");
            }
        }
    }, [state, adminExists, setupMode]);

    // Render
    if (authView === "loading") {
        return <LoadingScreen />;
    }

    if (authView === "login") {
        return <LoginScreen onSuccess={checkAuth} onSetupClick={() => setSetupMode(true)} />;
    }

    if (authView === "setup") {
        return <SetupScreen user={state.user} onSuccess={checkAuth} onBackToLogin={() => setSetupMode(false)} />;
    }

    if (authView === "denied") {
        return <AccessDeniedScreen user={state.user} onSignOut={signOut} />;
    }

    return (
        <AdminAuthContext.Provider value={{ ...state, signOut }}>
            {children}
        </AdminAuthContext.Provider>
    );
}

// ============================================================================
// LOADING SCREEN
// ============================================================================
function LoadingScreen() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
            <div className="text-center space-y-4">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-primary/20 rounded-full animate-pulse" />
                    <Loader2 className="w-8 h-8 animate-spin text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <p className="text-gray-500 text-sm font-medium">Initializing...</p>
            </div>
        </div>
    );
}

// ============================================================================
// LOGIN SCREEN - Improved Design
// ============================================================================
function LoginScreen({ onSuccess, onSetupClick }: { onSuccess: () => void; onSetupClick: () => void }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            onSuccess();
        } catch (err: any) {
            // Provide user-friendly error messages
            const msg = err.message?.toLowerCase() || "";
            if (msg.includes("invalid login") || msg.includes("invalid credentials")) {
                setError("Invalid email or password. If you don't have an account, click 'Set up admin account' below.");
            } else if (msg.includes("email not confirmed")) {
                setError("Please check your email and confirm your account before logging in.");
            } else {
                setError(err.message || "Login failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center p-6">
            <div className="w-full max-w-lg">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/10">
                        <Shield className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admin Login</h1>
                    <p className="text-gray-500 mt-3 text-base">Sign in to access the control panel</p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/50 border border-gray-100 p-8 md:p-10">
                    <form onSubmit={handleLogin} className="space-y-6">
                        {error && (
                            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm">
                                <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-4 text-gray-900 text-base focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all"
                                    placeholder="admin@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-14 py-4 text-gray-900 text-base focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 focus:bg-white transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={clsx(
                                "w-full py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-3 transition-all mt-4",
                                loading
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                    : "bg-primary text-white hover:bg-primary/90 shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-0.5"
                            )}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={22} />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    <LogIn size={22} />
                                    Sign In
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-gray-400">or</span>
                        </div>
                    </div>

                    {/* Setup Link */}
                    <button
                        onClick={onSetupClick}
                        className="w-full py-4 rounded-2xl font-medium text-base flex items-center justify-center gap-2 bg-gray-50 text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-all border border-gray-200"
                    >
                        <ShieldCheck size={20} />
                        First time? Set up admin account
                        <ArrowRight size={18} className="ml-1" />
                    </button>
                </div>

                <p className="text-center text-sm text-gray-400 mt-8">
                    Protected admin area. Unauthorized access is prohibited.
                </p>
            </div>
        </div>
    );
}

// ============================================================================
// SETUP SCREEN - Improved Design
// ============================================================================
function SetupScreen({ user, onSuccess, onBackToLogin }: { user: User | null; onSuccess: () => void; onBackToLogin: () => void }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [step, setStep] = useState<"register" | "claim">(user ? "claim" : "register");

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/panel-admina1`
                }
            });
            if (signUpError) throw signUpError;

            // Check if email confirmation is required
            if (signUpData.user && !signUpData.session) {
                // Email confirmation is required
                setSuccess("Account created! Please check your email and click the confirmation link, then come back and log in.");
                return;
            }

            // If session exists, email confirmation is disabled - proceed to claim
            if (signUpData.session) {
                setStep("claim");
            }
        } catch (err: any) {
            if (err.message?.includes("already registered")) {
                setError("This email is already registered. Go back to login and sign in.");
            } else {
                setError(err.message || "Registration failed");
            }
        } finally {
            setLoading(false);
        }
    }

    async function handleClaim() {
        setLoading(true);
        setError("");

        try {
            const { data, error } = await supabase.rpc("claim_first_admin");
            if (error) throw error;

            if (data?.success) {
                onSuccess();
            } else {
                setError(data?.error || "Failed to claim admin. The SQL migration may not be applied yet.");
            }
        } catch (err: any) {
            setError(err.message || "Failed to claim admin. Please run the SQL migration first.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-6">
            <div className="w-full max-w-lg">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-100">
                        <ShieldCheck className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">First-Time Setup</h1>
                    <p className="text-gray-500 mt-3 text-base">
                        {step === "register"
                            ? "Create your super admin account"
                            : "Claim admin privileges for your account"}
                    </p>
                </div>

                <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/50 border border-gray-100 p-8 md:p-10">
                    {error && (
                        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm mb-6">
                            <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="flex items-start gap-3 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm mb-6">
                            <ShieldCheck size={20} className="flex-shrink-0 mt-0.5 text-emerald-600" />
                            <div>
                                <p className="font-semibold mb-1">Check your email!</p>
                                <p>{success}</p>
                                <button
                                    onClick={onBackToLogin}
                                    className="mt-3 text-emerald-700 font-medium underline hover:no-underline"
                                >
                                    Go to Login →
                                </button>
                            </div>
                        </div>
                    )}

                    {step === "register" ? (
                        <form onSubmit={handleRegister} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Admin Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-gray-900 text-base focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all"
                                    placeholder="admin@yourstore.com"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-gray-900 text-base focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all"
                                    placeholder="Choose a strong password"
                                    minLength={8}
                                    required
                                />
                                <p className="text-xs text-gray-400 pl-1">Minimum 8 characters</p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 rounded-2xl font-semibold text-base bg-emerald-600 text-white hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/30 hover:shadow-2xl hover:shadow-emerald-600/40 hover:-translate-y-0.5 mt-4"
                            >
                                {loading ? <Loader2 className="animate-spin" size={22} /> : <ShieldCheck size={22} />}
                                Create Admin Account
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div className="p-5 bg-blue-50 border border-blue-100 rounded-2xl">
                                <p className="text-sm text-blue-700">
                                    Logged in as: <strong className="font-semibold">{user?.email}</strong>
                                </p>
                            </div>

                            <button
                                onClick={handleClaim}
                                disabled={loading}
                                className="w-full py-4 rounded-2xl font-semibold text-base bg-emerald-600 text-white hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/30"
                            >
                                {loading ? <Loader2 className="animate-spin" size={22} /> : <ShieldCheck size={22} />}
                                Claim Super Admin
                            </button>
                        </div>
                    )}

                    {/* Back to login */}
                    <button
                        onClick={onBackToLogin}
                        className="w-full mt-6 py-3 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        ← Back to login
                    </button>
                </div>
            </div>
        </div>
    );
}

// ============================================================================
// ACCESS DENIED SCREEN
// ============================================================================
function AccessDeniedScreen({ user, onSignOut }: { user: User | null; onSignOut: () => void }) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center p-6">
            <div className="w-full max-w-lg text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-100">
                    <AlertCircle className="w-10 h-10 text-red-600" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-3">Access Denied</h1>
                <p className="text-gray-500 mb-8 text-base">
                    The account <strong className="text-gray-700">{user?.email}</strong> does not have admin privileges.
                </p>

                <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/50 border border-gray-100 p-8">
                    <p className="text-gray-600 mb-6">
                        Contact an existing admin to grant you access, or sign in with a different account.
                    </p>
                    <button
                        onClick={onSignOut}
                        className="w-full py-4 rounded-2xl font-semibold text-base bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
