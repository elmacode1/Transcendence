import { createTheme } from "@mantine/core";
import type { MantineColorsTuple } from "@mantine/core";

const terracotta: MantineColorsTuple = [
  "#fff3eb",
  "#fde4d5",
  "#f8c7a9",
  "#f2a779",
  "#ec8b51",
  "#e97938",
  "#e76f2a",
  "#ce5d1d",
  "#b85117",
  "#a1440e",
];

export const theme = createTheme({
  primaryColor: "terracotta",
  primaryShade: 6,
  colors: {
    terracotta,
  },
  fontFamily:
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  headings: {
    fontWeight: "700",
  },
  defaultRadius: "md",
});
