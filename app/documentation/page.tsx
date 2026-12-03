import type { Metadata } from "next";
import { CatalogPage, type CatalogItem } from "@/components/templates/catalog-page";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Guides, references, and specifications for building with DAI.",
};

const docsItems: CatalogItem[] = [];

export default function DocumentationPage() {
  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <CatalogPage
        title="Developer Documentation"
        description="Architecture guides, API references, and integration specifications for your agents and skills."
        items={docsItems}
        emptyTitle="No documentation yet"
        emptyDescription="Add your guides, references, and technical documentation here."
      />
    </main>
  );
}

