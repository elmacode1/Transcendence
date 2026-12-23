import { DirectionProvider, MantineProvider } from "@mantine/core";
import type { ReactNode } from "react";
import { theme } from "./theme.ts";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <DirectionProvider>
      <MantineProvider theme={theme}>{children}</MantineProvider>
    </DirectionProvider>
  );
}
