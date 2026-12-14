import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Agents } from "@/components/templates/agents";
import { AgentProcess } from "@/components/templates/agent-process";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Agents",
  description: "Ready-to-use AI assistants to automate your workflows.",
};

export default async function AgentsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    redirect("/login");
  }

  return (
    <main className="flex flex-1 flex-col justify-center bg-background pt-16 font-sans">
      <AgentProcess />
      <Agents />
    </main>
  );
}

