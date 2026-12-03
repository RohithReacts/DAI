import type { Metadata } from "next";
import { AuthForm } from "@/components/templates/auth-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your DAI account using your email and password.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError =
    error === "verification_failed"
      ? "Your verification link is invalid or has expired. Please try signing in or request a new link."
      : undefined;

  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <AuthForm mode="login" initialError={initialError} />
    </main>
  );
}

