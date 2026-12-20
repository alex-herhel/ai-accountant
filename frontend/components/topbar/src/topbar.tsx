import { Button } from "@ai-accountant/button";
import { SIGN_OUT_LABEL, TOPBAR_TITLE } from "./constants";
import { styles } from "./styles";
import type { TopbarProps } from "./types";

export function Topbar({ email, onSignOut }: TopbarProps) {
  if (!onSignOut) {
    return null;
  }

  const initial = email?.charAt(0).toUpperCase();

  return (
    <header className={styles.root}>
      <small className={styles.title}>{TOPBAR_TITLE}</small>

      <div className={styles.profile}>
        {initial && <span className={styles.avatar}>{initial}</span>}
        {email && <span>{email}</span>}

        <Button variant="text" onClick={onSignOut}>
          {SIGN_OUT_LABEL}
        </Button>
      </div>
    </header>
  );
}
