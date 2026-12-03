import type { Metadata } from "next";
import { AuthForm } from "@/components/templates/auth-form";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create a new DAI account using your email and password.",
};

export default function SignupPage() {
  return (
    <main className="flex flex-1 flex-col bg-background font-sans">
      <AuthForm mode="signup" />
    </main>
  );
}

