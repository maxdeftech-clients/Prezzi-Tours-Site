import type { ReactNode } from "react";
import { OptimizedImage } from "./OptimizedImage";
import { BRAND_LOGO_PATH } from "../data/toursData";
import { Button } from "./ui/button";
import "./landing.css";
import "./portal-header.css";

export function PortalHeader({ children, account }: { children: ReactNode; account: ReactNode }) {
  return (
    <header className="island-header portal-header">
      <div className="island-nav">
        <a href="/" className="island-wordmark" aria-label="Prezzi Tours home">
          <OptimizedImage className="official-nav-logo" src={BRAND_LOGO_PATH} loading="eager" alt="Prezzi Tours" />
        </a>
        {children}
        <div className="portal-actions">
          {account}
          <Button asChild variant="outline" className="island-button island-nav-cta">
            <a href="/">View site</a>
          </Button>
        </div>
      </div>
    </header>
  );
}
