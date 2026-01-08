"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCart } from "@/lib/cart-context";
import { usePathname } from "next/navigation";
import { Icons } from "@/components/icons";
import { X, Search } from "lucide-react";

const navLinks = [
    { href: "/products", label: "Shop All" },
    { href: "/products?category=fresh-fish", label: "Fresh Fish" },
    { href: "/products?category=shellfish", label: "Shellfish" },
    { href: "/products?category=sushi-grade", label: "Sushi Grade" },
];

export function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const { itemCount } = useCart();
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Show background after some scroll
            setScrolled(currentScrollY > 20);

            // Hide/Show based on direction
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setHidden(true); // Scrolling down
            } else {
                setHidden(false); // Scrolling up
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY]);

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-in-out ${hidden ? '-translate-y-full' : 'translate-y-0'
                    } ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-transparent'}`}
            >
                {/* Top Bar */}
                <div className={`bg-[var(--color-golden-orange-500)] text-white text-center py-2 text-sm font-medium transition-all duration-300 ${scrolled ? 'h-0 opacity-0 overflow-hidden py-0' : 'h-auto opacity-100 py-2'}`}>
                    🎉 Free Shipping on Orders $100+ | Fresh Daily Catch Available
                </div>

                <nav className="container">
                    <div className="flex items-center justify-between h-16 lg:h-20">

                        {/* Left - Mobile Menu + Logo */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors relative z-50"
                            >
                                {mobileMenuOpen ? (
                                    <X className="w-6 h-6" />
                                ) : (
                                    <Icons.Menu className="w-6 h-6" />
                                )}
                            </button>

                            <Link href="/" className="flex items-center gap-2 relative z-50">
                                <div className="w-10 h-10 rounded-xl bg-[var(--color-golden-orange-500)] flex items-center justify-center">
                                    <span className="text-white font-bold text-lg">A</span>
                                </div>
                                <span className="text-xl font-bold tracking-tight hidden sm:block">
                                    Ali<span className="text-[var(--color-golden-orange-500)]">Fish</span>
                                </span>
                            </Link>
                        </div>

                        {/* Center - Navigation */}
                        <div className="hidden lg:flex items-center gap-1 bg-gray-100/80 rounded-full px-2 py-1.5">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${pathname === link.href
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>

                        {/* Right - Actions */}
                        <div className="flex items-center gap-2 relative z-50">
                            <button
                                onClick={() => setSearchOpen(true)}
                                className="p-2.5 rounded-full hover:bg-gray-100 transition-colors"
                            >
                                <Icons.Search className="w-5 h-5" />
                            </button>

                            <Link href="/auth/login" className="p-2.5 rounded-full hover:bg-gray-100 transition-colors hidden sm:flex">
                                <Icons.User className="w-5 h-5" />
                            </Link>

                            <Link
                                href="/cart"
                                className="relative p-2.5 rounded-full bg-[var(--color-golden-orange-50)] hover:bg-[var(--color-golden-orange-100)] transition-colors group"
                            >
                                <Icons.Bag className="w-5 h-5 text-[var(--color-golden-orange-600)]" />
                                {itemCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-[10px] font-bold bg-[var(--color-golden-orange-500)] text-white rounded-full ring-2 ring-white">
                                        {itemCount > 9 ? '9+' : itemCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </nav>
            </header>

            {/* Mobile Menu - Clip Path Animation from Top */}
            <div
                className="fixed inset-0 z-40 bg-white transition-[clip-path] duration-700 ease-in-out lg:hidden pt-24 px-6"
                style={{
                    clipPath: mobileMenuOpen ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)'
                }}
            >
                <nav className="flex flex-col space-y-4">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-3xl font-serif font-medium text-gray-900 hover:text-[var(--color-terracotta)] transition-colors"
                        >
                            {link.label}
                        </Link>
                    ))}
                    <div className="h-px bg-gray-100 w-full my-6" />
                    <Link
                        href="/auth/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-lg font-medium text-gray-600 flex items-center gap-2"
                    >
                        <Icons.User className="w-5 h-5" /> Sign In / Account
                    </Link>
                </nav>
            </div>

            {/* Search Panel Overlay */}
            {searchOpen && (
                <div className="fixed inset-0 z-[60] bg-white/95 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="container h-full pt-32 relative">
                        <button
                            onClick={() => setSearchOpen(false)}
                            className="absolute top-8 right-8 p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X size={32} />
                        </button>

                        <div className="max-w-3xl mx-auto text-center">
                            <h2 className="text-3xl font-serif mb-8 text-gray-900">What are you looking for?</h2>
                            <div className="relative group">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6 group-focus-within:text-[var(--color-terracotta)] transition-colors" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search fresh fish, shellfish, etc..."
                                    className="w-full bg-gray-100 border-none rounded-full py-6 pl-16 pr-8 text-xl focus:ring-2 focus:ring-[var(--color-terracotta)] transition-all"
                                    autoFocus
                                />
                            </div>

                            <div className="mt-8 flex flex-wrap justify-center gap-4">
                                <span className="text-sm text-gray-400 uppercase tracking-widest font-bold">Popular:</span>
                                <button className="text-sm text-gray-600 hover:text-[var(--color-terracotta)] underline">Salmon</button>
                                <button className="text-sm text-gray-600 hover:text-[var(--color-terracotta)] underline">Oysters</button>
                                <button className="text-sm text-gray-600 hover:text-[var(--color-terracotta)] underline">Tuna</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
