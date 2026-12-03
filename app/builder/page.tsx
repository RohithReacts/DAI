import type { Metadata } from "next";
import { CatalogPage, type CatalogItem } from "@/components/templates/catalog-page";

export const metadata: Metadata = {
  title: "Builder",
  description: "Design, configure, and assemble your own AI agents and workflows.",
};

const builderItems: CatalogItem[] = [];

export default function BuilderPage() {
  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <CatalogPage
        title="Agent Builder"
        description="Design, configure, and assemble custom AI agents, skills, and automated workflows."
        items={builderItems}
        emptyTitle="No builds yet"
        emptyDescription="Start creating your first custom agent workflow in the builder."
      />
    </main>
  );
}

