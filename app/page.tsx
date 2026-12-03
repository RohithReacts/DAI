import type { Metadata } from "next";
import { Hero } from "@/components/templates/hero";
import { Explore } from "@/components/templates/explore";
import { Agents } from "@/components/templates/agents";
import { DeveloperHome } from "@/components/templates/developer-home";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Home",
  description: "Everything you need to build powerful AI agents.",
};

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);

  if (isAuthenticated) {
    return (
      <main className="flex flex-1 flex-col bg-background font-sans">
        <DeveloperHome />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <Hero />
      <Explore />
      <Agents />
    </main>
  );
}
