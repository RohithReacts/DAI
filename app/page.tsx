import type { Metadata } from "next";
import { Hero } from "@/components/templates/hero";
import { Explore } from "@/components/templates/explore";
import { Agents } from "@/components/templates/agents";
import { DeveloperHome } from "@/components/templates/developer-home";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Home",
  description:
    "A prompt-based chat interface where natural language requests are automatically routed to the right agent, skill, connector, playbook, or tool.",
};

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const isAuthenticated = Boolean(claims);

  if (isAuthenticated) {
    const email = typeof claims?.email === "string" ? claims.email : "";
    const handle = email ? email.split("@")[0].replace(/[._-]+/g, " ") : "";
    const userName = handle
      ? handle.charAt(0).toUpperCase() + handle.slice(1)
      : undefined;

    return (
      <main className="flex flex-1 flex-col bg-background font-sans">
        <DeveloperHome userName={userName} />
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
