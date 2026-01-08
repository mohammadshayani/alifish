"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface SecureInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function SecureInput({ label, error, className = "", ...props }: SecureInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="w-full">
            {label && <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">{label}</label>}
            <div className="relative">
                <input
                    type={showPassword ? "text" : "password"}
                    className={`w-full bg-gray-50 border border-gray-200 rounded-none p-4 text-gray-900 focus:outline-none focus:border-[var(--color-terracotta)] focus:ring-1 focus:ring-[var(--color-terracotta)] transition-all ${className} ${error ? "border-red-500" : ""}`}
                    {...props}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}
