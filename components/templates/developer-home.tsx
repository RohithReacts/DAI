"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, BookOpen, Blocks, Terminal } from "lucide-react";

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const workspaceLinks = [
  {
    title: "Builder",
    description:
      "Design, configure, and assemble custom AI agents and workflows.",
    href: "/builder",
    icon: Blocks,
  },
  {
    title: "Documentation",
    description:
      "Architecture guides, API references, and integration specifications.",
    href: "/documentation",
    icon: BookOpen,
  },
  {
    title: "Playground",
    description:
      "Experiment with prompts, inspect tool calls, and test agents in real time.",
    href: "/playground",
    icon: Terminal,
  },
];

export function DeveloperHome() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 pt-28 pb-20 sm:px-6 sm:pt-36 sm:pb-28 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--color-muted)_0%,transparent_70%)] opacity-70 dark:opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,#000_60%,transparent_100%)] opacity-40"
        />

        <div className="container mx-auto flex max-w-5xl flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="text-center text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl"
          >
            Start building.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: "easeOut" }}
            className="mt-3 max-w-xl text-center text-sm leading-relaxed text-muted-foreground sm:text-base"
          >
            Your clean developer home. Choose a workspace tool below to get
            started.
          </motion.p>

          <div className="mt-12 grid w-full grid-cols-1 gap-5 sm:grid-cols-3">
            {workspaceLinks.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.16 + index * 0.08,
                    ease: "easeOut",
                  }}
                >
                  <Link
                    href={item.href}
                    className="block h-full focus:outline-none"
                  >
                    <Card className="relative h-full bg-card/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-muted/40 hover:shadow-md hover:ring-foreground/25">
                      <CardHeader className="gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/70 text-foreground shadow-2xs transition-colors duration-300 group-hover/card:bg-primary group-hover/card:text-primary-foreground">
                          <Icon className="size-5" />
                        </div>
                        <CardAction>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-all duration-300 group-hover/card:bg-muted group-hover/card:text-foreground">
                            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5" />
                          </span>
                        </CardAction>
                        <div className="space-y-1.5 pt-1">
                          <CardTitle className="text-lg font-semibold tracking-tight">
                            {item.title}
                          </CardTitle>
                          <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                            {item.description}
                          </CardDescription>
                        </div>
                      </CardHeader>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

