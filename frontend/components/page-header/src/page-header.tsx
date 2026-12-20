import { styles } from "./page-header.styles";
import type { PageHeaderProps } from "./page-header.types";

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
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
