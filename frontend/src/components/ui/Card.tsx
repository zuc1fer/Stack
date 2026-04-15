import type { PropsWithChildren, ReactNode } from "react";

type CardProps = PropsWithChildren<{
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}>;


export function Card({ children, title, description, action, className = "" }: CardProps) {
  return (
    <section className={`surface card ${className}`.trim()}>
      {(title || description || action) && (
        <header className="card-header">
          <div>
            {title ? <h2>{title}</h2> : null}
            {description ? <p className="muted-text">{description}</p> : null}
          </div>
          {action ? <div>{action}</div> : null}
        </header>
      )}
      {children}
    </section>
  );
}
