import { Brand } from "@ai-accountant/brand";
import { Button } from "@ai-accountant/button";
import { PageHeader } from "@ai-accountant/page-header";
import { TextField } from "@ai-accountant/text-field";
import type { FormEvent } from "react";
import { FIELDS, HEADER, SUBMIT_LABEL, SUBMITTING_LABEL } from "./constants";
import { styles } from "./styles";
import type { LoginFormProps } from "./types";

export function LoginForm({ error, submitting = false, onSubmit }: LoginFormProps) {
  if (!onSubmit) {
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const email = form.get(FIELDS.email.name);
    const password = form.get(FIELDS.password.name);
    onSubmit({ email: String(email), password: String(password) });
  }

  // `post` keeps the password out of the address bar if the form is sent before scripts load.
  return (
    <main className={styles.root}>
      <section className={styles.card}>
        <div className={styles.brand}>
          <Brand />
        </div>

        <PageHeader {...HEADER} />

        <form method="post" onSubmit={handleSubmit}>
          <TextField {...FIELDS.email} required />
          <TextField {...FIELDS.password} required />

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? SUBMITTING_LABEL : SUBMIT_LABEL}
          </Button>
        </form>
      </section>
    </main>
  );
}
