"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUp,
  Bot,
  Check,
  ChevronDown,
  Code2,
  Copy,
  FileText,
  Menu,
  MessageSquare,
  Paperclip,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Workflow,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ChatAttachment {
  name: string;
  size: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
  feedback?: "up" | "down" | null;
}

interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

const MODELS = [
  {
    id: "dai-fast",
    label: "DAI Fast",
    description: "Quick answers for everyday development",
  },
  {
    id: "dai-pro",
    label: "DAI Pro",
    description: "Deep reasoning for agents & architecture",
  },
] as const;

type ModelId = (typeof MODELS)[number]["id"];

const SUGGESTIONS = [
  {
    label: "Design an AI agent",
    prompt:
      "Help me design a modular AI agent architecture with tools and memory.",
    icon: Bot,
  },
  {
    label: "Write TypeScript code",
    prompt: "Write a type-safe Next.js Route Handler with request validation.",
    icon: Code2,
  },
  {
    label: "Build a workflow",
    prompt:
      "Outline a step-by-step automation workflow for triaging incoming tasks.",
    icon: Workflow,
  },
  {
    label: "Draft documentation",
    prompt: "Create a clean API reference template for a developer SDK.",
    icon: FileText,
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildReply(prompt: string, modelLabel: string): string {
  const cleaned = prompt.trim();
  return [
    `Here is a structured response from ${modelLabel} for your request:\n`,
    `> "${cleaned}"\n`,
    `1. Approach: Break the task into small, testable components with clear inputs and outputs.`,
    `2. Implementation: Keep your server logic isolated under lib/ and expose clean interfaces to your UI.`,
    `3. Next Step: Connect this chat composer to your preferred AI backend route whenever you are ready.`,
  ].join("\n");
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function DeveloperHome({ userName }: { userName?: string }) {
  const [threads, setThreads] = React.useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = React.useState<string | null>(
    null
  );
  const [input, setInput] = React.useState("");
  const [selectedModel, setSelectedModel] = React.useState<ModelId>("dai-pro");
  const [attachments, setAttachments] = React.useState<ChatAttachment[]>([]);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
  const streamTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const activeThread = React.useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? null,
    [threads, activeThreadId]
  );

  const activeMessages = React.useMemo(
    () => activeThread?.messages ?? [],
    [activeThread]
  );
  const hasMessages = activeMessages.length > 0;
  const currentModel =
    MODELS.find((m) => m.id === selectedModel) ?? MODELS[1];

  // Auto-resize composer textarea
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  // Smooth scroll to bottom on new messages
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, isGenerating]);

  // Cleanup any running stream timer on unmount
  React.useEffect(() => {
    return () => {
      if (streamTimerRef.current) {
        clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  const stopGeneration = React.useCallback(() => {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setIsGenerating(false);
  }, []);

  const streamAssistantMessage = React.useCallback(
    (threadId: string, assistantMessageId: string, fullText: string) => {
      stopGeneration();
      setIsGenerating(true);

      const tokens = fullText.split(/(\s+)/);
      let index = 0;

      streamTimerRef.current = setInterval(() => {
        index += 3;
        const partial = tokens.slice(0, index).join("");
        const done = index >= tokens.length;

        setThreads((prev) =>
          prev.map((thread) => {
            if (thread.id !== threadId) return thread;
            return {
              ...thread,
              messages: thread.messages.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: done ? fullText : partial }
                  : msg
              ),
              updatedAt: Date.now(),
            };
          })
        );

        if (done) {
          stopGeneration();
        }
      }, 28);
    },
    [stopGeneration]
  );

  const handleSend = React.useCallback(
    (overridePrompt?: string) => {
      const prompt = (overridePrompt ?? input).trim();
      if ((!prompt && attachments.length === 0) || isGenerating) return;

      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: prompt || "Attached files",
        attachments: attachments.length > 0 ? [...attachments] : undefined,
      };

      const assistantMessageId = createId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        feedback: null,
      };

      let targetThreadId = activeThreadId;

      if (!targetThreadId) {
        const newThreadId = createId();
        targetThreadId = newThreadId;
        const titleSource = prompt || attachments[0]?.name || "New chat";
        const newThread: ChatThread = {
          id: newThreadId,
          title:
            titleSource.length > 36
              ? `${titleSource.slice(0, 36)}...`
              : titleSource,
          messages: [userMessage, assistantPlaceholder],
          updatedAt: Date.now(),
        };
        setThreads((prev) => [newThread, ...prev]);
        setActiveThreadId(newThreadId);
      } else {
        setThreads((prev) =>
          prev.map((thread) =>
            thread.id === targetThreadId
              ? {
                  ...thread,
                  messages: [
                    ...thread.messages,
                    userMessage,
                    assistantPlaceholder,
                  ],
                  updatedAt: Date.now(),
                }
              : thread
          )
        );
      }

      setInput("");
      setAttachments([]);

      const reply = buildReply(
        prompt || "Review my attached files",
        currentModel.label
      );
      streamAssistantMessage(targetThreadId, assistantMessageId, reply);
    },
    [
      activeThreadId,
      attachments,
      currentModel.label,
      input,
      isGenerating,
      streamAssistantMessage,
    ]
  );

  const handleNewChat = () => {
    stopGeneration();
    setActiveThreadId(null);
    setInput("");
    setAttachments([]);
    setMobileSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const handleSelectThread = (id: string) => {
    stopGeneration();
    setActiveThreadId(id);
    setMobileSidebarOpen(false);
  };

  const handleDeleteThread = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (activeThreadId === id) {
      stopGeneration();
      setActiveThreadId(null);
    }
    setThreads((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleFeedback = (messageId: string, value: "up" | "down") => {
    if (!activeThreadId) return;
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== activeThreadId) return thread;
        return {
          ...thread,
          messages: thread.messages.map((msg) =>
            msg.id === messageId
              ? { ...msg, feedback: msg.feedback === value ? null : value }
              : msg
          ),
        };
      })
    );
  };

  const handleRegenerate = (messageIndex: number) => {
    if (!activeThread || isGenerating) return;
    const assistantMsg = activeThread.messages[messageIndex];
    const previousUserMsg = [...activeThread.messages]
      .slice(0, messageIndex)
      .reverse()
      .find((m) => m.role === "user");

    if (!assistantMsg || !previousUserMsg) return;

    const reply = buildReply(previousUserMsg.content, currentModel.label);
    streamAssistantMessage(activeThread.id, assistantMsg.id, reply);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setAttachments((prev) => [
      ...prev,
      ...files.map((file) => ({
        name: file.name,
        size: formatFileSize(file.size),
      })),
    ]);
    e.target.value = "";
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend =
    (input.trim().length > 0 || attachments.length > 0) && !isGenerating;

  const sidebarContent = (
    <div className="flex h-full flex-col p-3">
      <div className="flex items-center justify-between gap-2 pb-3">
        <Button
          type="button"
          variant="secondary"
          onClick={handleNewChat}
          className="h-10 flex-1 cursor-pointer justify-start gap-2.5 rounded-full px-4 text-sm font-medium shadow-none"
        >
          <SquarePen className="size-4" />
          <span>New chat</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => {
            setSidebarOpen(false);
            setMobileSidebarOpen(false);
          }}
          aria-label="Close sidebar"
          className="size-9 shrink-0 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
        >
          <PanelLeftClose className="size-4" />
        </Button>
      </div>

      <div className="mt-2 flex-1 overflow-y-auto pr-1">
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
          Recent
        </p>

        {threads.length === 0 ? (
          <p className="px-3 py-2 text-xs text-muted-foreground/75">
            Your conversations will appear here.
          </p>
        ) : (
          <ul className="space-y-1">
            {threads.map((thread) => {
              const isActive = thread.id === activeThreadId;
              return (
                <li key={thread.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectThread(thread.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectThread(thread.id);
                      }
                    }}
                    className={cn(
                      "group flex cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <MessageSquare className="size-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{thread.title}</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteThread(e, thread.id)}
                      aria-label={`Delete ${thread.title}`}
                      className="cursor-pointer rounded-full p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-background hover:text-destructive group-hover:opacity-100"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  const composer = (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-3xl border border-border bg-card/85 shadow-sm backdrop-blur-md transition-all focus-within:border-foreground/25 focus-within:shadow-md">
        {/* Attached file chips */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pt-3">
            {attachments.map((file, idx) => (
              <span
                key={`${file.name}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs text-foreground"
              >
                <Paperclip className="size-3 text-muted-foreground" />
                <span className="max-w-[160px] truncate font-medium">
                  {file.name}
                </span>
                <span className="text-muted-foreground">({file.size})</span>
                <button
                  type="button"
                  onClick={() => handleRemoveAttachment(idx)}
                  aria-label={`Remove ${file.name}`}
                  className="ml-0.5 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Textarea */}
        <div className="px-4 pt-3.5 pb-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask DAI"
            aria-label="Message DAI"
            className="max-h-[180px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-base"
          />
        </div>

        {/* Composer bottom toolbar */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5">
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach files"
              className="size-9 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
            >
              <Paperclip className="size-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 cursor-pointer gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
                  />
                }
              >
                <span>{currentModel.label}</span>
                <ChevronDown className="size-3.5 opacity-70" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={8}
                className="w-60 p-1.5"
              >
                {MODELS.map((model) => (
                  <DropdownMenuItem
                    key={model.id}
                    onClick={() => setSelectedModel(model.id)}
                    className="cursor-pointer flex-col items-start gap-0.5 px-3 py-2"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-medium">{model.label}</span>
                      {selectedModel === model.id && (
                        <Check className="size-3.5 text-primary" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {model.description}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-1.5">
            {isGenerating ? (
              <Button
                type="button"
                size="icon"
                onClick={stopGeneration}
                aria-label="Stop generating"
                className="size-9 cursor-pointer rounded-full"
              >
                <Square className="size-3.5 fill-current" />
              </Button>
            ) : (
              <Button
                type="button"
                size="icon"
                disabled={!canSend}
                onClick={() => handleSend()}
                aria-label="Send message"
                className={cn(
                  "size-9 rounded-full transition-all",
                  canSend
                    ? "cursor-pointer opacity-100"
                    : "cursor-not-allowed opacity-40"
                )}
              >
                <ArrowUp className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-center text-[11px] text-muted-foreground/80">
        DAI can make mistakes, so double-check important responses.
      </p>
    </div>
  );

  return (
    <div className="relative flex h-[calc(100dvh-3.75rem)] w-full overflow-hidden pt-16 sm:pt-20">
      {/* Subtle ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--color-muted)_0%,transparent_65%)] opacity-60 dark:opacity-35"
      />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border/60 bg-muted/25 backdrop-blur-sm transition-all duration-300 md:block",
          sidebarOpen
            ? "w-64 opacity-100"
            : "w-0 overflow-hidden border-r-0 opacity-0"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-background/60 backdrop-blur-xs md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed top-16 bottom-0 left-0 z-50 w-68 border-r border-border bg-background shadow-lg md:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Chat Canvas */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Top subtle chat bar */}
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open chat history"
              className="size-9 cursor-pointer rounded-full text-muted-foreground hover:text-foreground md:hidden"
            >
              <Menu className="size-4" />
            </Button>

            {!sidebarOpen && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="hidden size-9 cursor-pointer rounded-full text-muted-foreground hover:text-foreground md:inline-flex"
              >
                <PanelLeftOpen className="size-4" />
              </Button>
            )}

            {hasMessages && !sidebarOpen && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleNewChat}
                aria-label="New chat"
                className="hidden size-9 cursor-pointer rounded-full text-muted-foreground hover:text-foreground md:inline-flex"
              >
                <SquarePen className="size-4" />
              </Button>
            )}
          </div>

          {hasMessages && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleNewChat}
              className="h-8 cursor-pointer gap-1.5 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground md:hidden"
            >
              <SquarePen className="size-3.5" />
              <span>New chat</span>
            </Button>
          )}
        </div>

        {/* Empty Welcome State vs Active Thread */}
        {!hasMessages ? (
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-10 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="mb-8 flex w-full max-w-3xl flex-col items-start text-left sm:items-center sm:text-center"
            >
              <div className="mb-3 inline-flex items-center text-sm font-medium text-muted-foreground">
                <span>Hi{userName ? `, ${userName}` : ""}</span>
              </div>
              <h1 className="bg-gradient-to-r from-foreground via-foreground/85 to-muted-foreground bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-5xl sm:leading-tight">
                Where should we start?
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
              className="w-full"
            >
              {composer}
            </motion.div>

            {/* Quick Suggestion Chips */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: "easeOut" }}
              className="mt-6 flex w-full max-w-3xl flex-wrap items-center justify-center gap-2"
            >
              {SUGGESTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSend(item.prompt)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border/80 bg-card/60 px-4 py-2 text-xs font-medium text-muted-foreground backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-muted/60 hover:text-foreground sm:text-sm"
                  >
                    <Icon className="size-3.5 text-primary/80" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </motion.div>
          </div>
        ) : (
          <>
            {/* Scrollable Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 sm:px-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-6">
                {activeMessages.map((message, idx) => {
                  const isUser = message.role === "user";
                  const isLastAssistant =
                    !isUser && idx === activeMessages.length - 1;

                  if (isUser) {
                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex flex-col items-end gap-2"
                      >
                        {message.attachments &&
                          message.attachments.length > 0 && (
                            <div className="flex flex-wrap justify-end gap-1.5">
                              {message.attachments.map((file, fileIdx) => (
                                <span
                                  key={`${file.name}-${fileIdx}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
                                >
                                  <Paperclip className="size-3" />
                                  <span className="max-w-[160px] truncate">
                                    {file.name}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        <div className="max-w-[85%] rounded-3xl rounded-tr-md bg-muted px-5 py-3 text-sm leading-relaxed whitespace-pre-wrap text-foreground sm:max-w-[75%] sm:text-base">
                          {message.content}
                        </div>
                      </motion.div>
                    );
                  }

                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-start gap-3.5"
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs",
                          isLastAssistant && isGenerating && "animate-pulse"
                        )}
                      >
                        <Bot className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1 space-y-2.5 pt-1">
                        {message.content ? (
                          <div className="text-sm leading-7 whitespace-pre-wrap text-foreground/95 sm:text-base">
                            {message.content}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 py-2 text-xs text-muted-foreground">
                            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.2s]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.1s]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                          </div>
                        )}

                        {message.content &&
                          !(isLastAssistant && isGenerating) && (
                            <div className="flex items-center gap-1 pt-0.5">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  handleCopy(message.id, message.content)
                                }
                                aria-label="Copy response"
                                className="size-8 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
                              >
                                {copiedId === message.id ? (
                                  <Check className="size-3.5 text-primary" />
                                ) : (
                                  <Copy className="size-3.5" />
                                )}
                              </Button>

                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRegenerate(idx)}
                                aria-label="Regenerate response"
                                className="size-8 cursor-pointer rounded-full text-muted-foreground hover:text-foreground"
                              >
                                <RotateCcw className="size-3.5" />
                              </Button>

                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleFeedback(message.id, "up")}
                                aria-label="Good response"
                                className={cn(
                                  "size-8 cursor-pointer rounded-full hover:text-foreground",
                                  message.feedback === "up"
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground"
                                )}
                              >
                                <ThumbsUp className="size-3.5" />
                              </Button>

                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  handleFeedback(message.id, "down")
                                }
                                aria-label="Bad response"
                                className={cn(
                                  "size-8 cursor-pointer rounded-full hover:text-foreground",
                                  message.feedback === "down"
                                    ? "bg-muted text-foreground"
                                    : "text-muted-foreground"
                                )}
                              >
                                <ThumbsDown className="size-3.5" />
                              </Button>
                            </div>
                          )}
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Bottom Docked Composer */}
            <div className="px-4 pt-2 pb-4 sm:px-6">{composer}</div>
          </>
        )}
      </div>
    </div>
  );
}
