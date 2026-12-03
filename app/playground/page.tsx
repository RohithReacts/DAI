import type { Metadata } from "next";
import { CatalogPage, type CatalogItem } from "@/components/templates/catalog-page";

export const metadata: Metadata = {
  title: "Playground",
  description: "Test, inspect, and iterate on prompts, tools, and AI agents interactively.",
};

const playgroundItems: CatalogItem[] = [];

export default function PlaygroundPage() {
  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <CatalogPage
        title="Developer Playground"
        description="Experiment with prompts, inspect tool calls, and test your AI agents in real time."
        items={playgroundItems}
        emptyTitle="No sessions yet"
        emptyDescription="Launch an interactive session to test your agents and skills here."
      />
    </main>
  );
}

