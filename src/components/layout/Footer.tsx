"use client";

import Link from "next/link";
import { useState } from "react";
import { Icons } from "@/components/icons";

const footerLinks = {
    company: [
        { label: "AliFish Stores", href: "/stores" },
        { label: "Career", href: "/careers" },
        { label: "Our Story", href: "/about" },
        { label: "Sustainability", href: "/sustainability" },
    ],
    services: [
        { label: "All services", href: "/services" },
        { label: "Return & exchange", href: "/returns" },
        { label: "Delivery & shipping", href: "/shipping" },
    ],
    legal: [
        { label: "Compliance", href: "/compliance" },
        { label: "Legal", href: "/legal" },
        { label: "Privacy & Cookie notice", href: "/privacy" },
        { label: "Accessibility", href: "/accessibility" },
    ],
};

export function Footer() {
    const [email, setEmail] = useState("");

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
    };

    return (
        <div className="flex flex-col bg-[var(--color-golden-orange-50)] pb-12 pt-12">

            {/* Main Colored Footer Block - Inset Container */}
            <div className="container">
                <div className="bg-[var(--color-terracotta)] text-white" style={{ padding: '64px 48px' }}>
                    <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">

                        {/* Left: Newsletter (40%) */}
                        <div className="lg:w-5/12">
                            <h3 className="text-3xl font-serif mb-4">Subscribe to our newsletter</h3>
                            <p className="text-white/80 text-sm leading-relaxed mb-10 max-w-md">
                                Receive our latest updates, exclusive offers, and stories from the sea directly to your inbox.
                            </p>

                            <form onSubmit={handleSubscribe} className="max-w-md mb-8">
                                <div className="relative">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Your email address"
                                        className="w-full bg-transparent border-b border-white/30 py-3 text-white placeholder:text-white/50 outline-none focus:border-white transition-colors"
                                    />
                                    <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors">
                                        <Icons.ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </form>

                            <p className="text-[10px] text-white/50 leading-relaxed max-w-sm">
                                By clicking the arrow, I acknowledge that my email address will be processed by AliFish S.p.A. in accordance with the provisions of the <Link href="/privacy" className="underline underline-offset-2 hover:text-white">Privacy Policy</Link>.
                            </p>
                        </div>

                        {/* Right: Links (60%) */}
                        <div className="lg:w-7/12 grid grid-cols-2 md:grid-cols-3 gap-10">

                            {/* Column 1 */}
                            <div>
                                <h4 className="text-sm font-medium mb-6 text-white/90">Company</h4>
                                <ul className="space-y-4">
                                    {footerLinks.company.map((link) => (
                                        <li key={link.href}>
                                            <Link href={link.href} className="text-sm text-white/70 hover:text-white transition-colors">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Column 2 */}
                            <div>
                                <h4 className="text-sm font-medium mb-6 text-white/90">Services</h4>
                                <ul className="space-y-4">
                                    {footerLinks.services.map((link) => (
                                        <li key={link.href}>
                                            <Link href={link.href} className="text-sm text-white/70 hover:text-white transition-colors">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Column 3 */}
                            <div>
                                <h4 className="text-sm font-medium mb-6 text-white/90">Legal & Cookies</h4>
                                <ul className="space-y-4">
                                    {footerLinks.legal.map((link) => (
                                        <li key={link.href}>
                                            <Link href={link.href} className="text-sm text-white/70 hover:text-white transition-colors">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar - Centered below colored block */}
            <div className="container mt-12">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-[var(--color-golden-orange-900)]">

                    {/* Left: Region */}
                    <div className="flex items-center gap-2 text-xs font-medium tracking-wide opacity-80 hover:opacity-100 cursor-pointer">
                        <Icons.Globe className="w-4 h-4" />
                        <span>United Arab Emirates (English)</span>
                    </div>

                    {/* Center: Logo */}
                    <div className="flex-1 flex justify-center">
                        <Link href="/" className="font-serif text-3xl font-bold tracking-tight text-[var(--color-golden-orange-800)] hover:text-[var(--color-terracotta)] transition-colors">
                            AliFish
                            <span className="text-[var(--color-terracotta)]">.</span>
                        </Link>
                    </div>

                    {/* Right: Socials */}
                    <div className="flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest opacity-80">
                        <Link href="#" className="hover:text-[var(--color-terracotta)] transition-colors">Instagram</Link>
                        <Link href="#" className="hover:text-[var(--color-terracotta)] transition-colors">Facebook</Link>
                        <Link href="#" className="hover:text-[var(--color-terracotta)] transition-colors">LinkedIn</Link>
                        <Link href="#" className="hover:text-[var(--color-terracotta)] transition-colors">WeChat</Link>
                        <Link href="#" className="hover:text-[var(--color-terracotta)] transition-colors">Weibo</Link>
                    </div>

                </div>

                {/* Copyright */}
                <div className="mt-8 text-center">
                    <p className="text-[10px] text-[var(--color-golden-orange-400)]">
                        AliFish S.p.A. {new Date().getFullYear()} VAT Number: 01611400027
                    </p>
                </div>
            </div>
        </div>
    );
}
