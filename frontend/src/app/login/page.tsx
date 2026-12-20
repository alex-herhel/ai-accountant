"use client";

import { LoginForm } from "@ai-accountant/login-form";
import { useSignIn } from "@/features/auth/use-sign-in";

export default function LoginPage() {
  const { error, submitting, signIn } = useSignIn();

  return <LoginForm error={error} submitting={submitting} onSubmit={signIn} />;
}
