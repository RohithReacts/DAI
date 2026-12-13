import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeveloperHome } from "@/components/templates/developer-home";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "RAH",
  description: "Developer home and interactive chat workspace.",
};

export default async function ChatPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    redirect("/login");
  }

  const email = typeof claims.email === "string" ? claims.email : "";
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

