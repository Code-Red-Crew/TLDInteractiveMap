import type { ReactNode } from 'react';

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
}

/** Link to another site that looks like the main button of a dialog. It opens in a new tab, so the page stays as it is. */
export function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <a className="button is-primary" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
