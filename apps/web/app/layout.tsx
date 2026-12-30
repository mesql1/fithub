import type { CSSProperties, ReactNode } from "react";
import { appName, colors, radius, touchTarget } from "@fithub/design-tokens";
import "./style.css";

export const metadata = { title: appName, description: "Seu espaço para treinar e evoluir." };

const theme = Object.fromEntries(
  Object.entries({
    ...colors,
    panel: radius.panel + "px",
    control: radius.control + "px",
    target: touchTarget + "px",
  }).map(([key, value]) => ["--" + key, value]),
) as CSSProperties;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" style={theme}>
      <body>
        <header>
          <a href="/" className="brand" aria-label={appName + " · Início"}>
            <svg width="39" height="34" viewBox="0 0 39 34" aria-hidden="true" fill="currentColor">
              <path d="M0 32 11 2h28l-2.7 7.5H17L8.7 32Zm13 0 6.9-18.8h14L31.2 21h-6L21 32Z" />
            </svg>
            {appName}
          </a>
          <a className="account" href="/perfil">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="7" r="4" />
              <path d="M4 21v-1a8 7 0 0 1 16 0v1" />
            </svg>
            Meu perfil
          </a>
        </header>
        {children}
      </body>
    </html>
  );
}
