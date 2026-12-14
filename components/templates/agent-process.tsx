"use client";

import { motion } from "motion/react";

const steps = [
  {
    num: "01",
    title: "Define",
    desc: "Describe the goal, role, and workflows your AI agent should automate.",
  },
  {
    num: "02",
    title: "Equip",
    desc: "Attach reusable skills, tools, and external connectors to extend capabilities.",
  },
  {
    num: "03",
    title: "Orchestrate",
    desc: "Configure step-by-step playbooks, permissions, and guardrails for reliable execution.",
  },
  {
    num: "04",
    title: "Test",
    desc: "Verify prompts, tool responses, edge cases, and user flows inside RAH.",
  },
  {
    num: "05",
    title: "Launch",
    desc: "Deploy your agent to your workspace and automate production tasks.",
  },
];

export function AgentProcess() {
  return (
    <section
      id="process"
      className="relative w-full px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mb-12 text-center md:text-left"
        >
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            From Idea to Autonomous Agent
          </h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-primary md:mx-0" />
        </motion.div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.07, ease: "easeOut" }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card/60 p-6 shadow-xs backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-muted/30 hover:shadow-md"
            >
              <div className="pointer-events-none absolute -top-2 -right-2 text-5xl font-black text-muted-foreground/15 transition-transform duration-300 select-none group-hover:scale-110">
                {step.num}
              </div>

              <div className="relative z-10 mt-4">
                <h3 className="mb-3 flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                  <span className="text-sm font-semibold text-muted-foreground">
                    {step.num} —
                  </span>
                  <span>{step.title}</span>
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

