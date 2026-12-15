"use client";

import type { ReactNode } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { PortfolioChatbotProvider } from "@/components/PortfolioChatbot";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <PortfolioChatbotProvider>
            <CommandPaletteProvider>
              <Toaster />
              {children}
            </CommandPaletteProvider>
          </PortfolioChatbotProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
