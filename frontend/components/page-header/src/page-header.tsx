import { styles } from "./styles";
import type { PageHeaderProps } from "./types";

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  if (!eyebrow || !title || !description) {
    return null;
  }

  return (
    <div className={styles.root}>
      <div>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </div>

      {action}
    </div>
  );
}
