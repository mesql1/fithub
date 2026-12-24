import type { ReactNode } from "react";
import "./style.css";

export const metadata = { title: "FitHub · Prova de identidade" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body><main>{children}</main></body>
    </html>
  );
}
