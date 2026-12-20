export const HEADER = {
  eyebrow: "Welcome back",
  title: "Sign in",
  description: "Access your finance workspace.",
};

export const FIELDS = {
  email: { label: "Email", name: "email", type: "email", autoComplete: "username" },
  password: {
    label: "Password",
    name: "password",
    type: "password",
    autoComplete: "current-password",
  },
} as const;

export const SUBMIT_LABEL = "Sign in";
export const SUBMITTING_LABEL = "Signing in…";
