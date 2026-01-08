import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { TrustBadges } from "@/components/home/TrustBadges";
import { HotSale } from "@/components/home/HotSale";
import { Categories } from "@/components/home/Categories";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

async function getHeroSlides() {
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("hero_slides")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return data || [];
  } catch (error) {
    console.error("Failed to fetch hero slides:", error);
    return [];
  }
}

export default async function HomePage() {
  const slides = await getHeroSlides();

  return (
    <main className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <Hero slides={slides} />

      {/* Trust Badges */}
      <TrustBadges />

      {/* Categories - 3D Gallery (Restored) */}
      <Categories />

      {/* Category Showcase (Disabled) */}
      {/* <CategoryShowcase /> */}

      {/* Hot Sale - Tab Based */}
      <HotSale />

      {/* Footer with Newsletter */}
      <Footer />
    </main>
  );
}
