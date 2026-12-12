import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Hero } from "@/components/templates/hero";
import { Explore } from "@/components/templates/explore";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Home",
  description:
    "A prompt-based chat interface where natural language requests are automatically routed to the right agent, skill, connector, playbook, or tool.",
};

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);

  if (isAuthenticated) {
    redirect("/agents");
  }

  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <Hero />
      <Explore />
    </main>
  );
}
