import {
  Badge,
  Card,
  Checkbox,
  Chip,
  createTheme,
  defaultVariantColorsResolver,
  Menu,
  Modal,
  NumberInput,
  Paper,
  PasswordInput,
  Select,
  Tabs,
  Text,
  Textarea,
  TextInput,
} from "@mantine/core";
import type { CSSVariablesResolver, MantineColorsTuple } from "@mantine/core";

const dark: MantineColorsTuple = [
  "#F5F2EC", // 0: primary text on dark surfaces
  "#DFDAD0", // 1: secondary text
  "#A8A095", // 2: dimmed text (WCAG AA on #181715 & #0F0F0E)
  "#7D766D", // 3: muted / placeholder
  "#3A3631", // 4: warm subtle border
  "#24221F", // 5: elevated inputs & pills
  "#181715", // 6: card / surface espresso
  "#0F0F0E", // 7: obsidian canvas body
  "#0A0A09", // 8: deep espresso
  "#050504", // 9: deepest obsidian
];

const gray: MantineColorsTuple = [
  "#FAF8F5", // 0: warm cream
  "#F5F0E8", // 1: warm parchment
  "#ECE4D8", // 2: warm sand hover
  "#E5DDD2", // 3: warm stone border
  "#DDD4C7", // 4: warm stone
  "#B5ABA0", // 5: warm taupe
  "#786F66", // 6: muted umber
  "#4A433B", // 7: warm espresso body neutral
  "#302B26", // 8: deep umber
  "#1C1917", // 9: espresso ink
];

const honey: MantineColorsTuple = [
  "#FDF6E7",
  "#FAEAC6",
  "#F7DC9F",
  "#F4CB7F",
  "#F0B865", // 4: Dark Mode bright honey gold
  "#DF9A3B",
  "#C17618",
  "#9E5608", // 7: Light Mode deep spiced caramel
  "#7F4406",
  "#613304",
];

const sage: MantineColorsTuple = [
  "#EEF8F1",
  "#D6EFE0",
  "#B4E1C5",
  "#91D0A5",
  "#6FBF86", // 4: Dark Mode fresh sage
  "#52A96C",
  "#3D9259",
  "#2F7D4A", // 7: Light Mode deep herb
  "#24633A",
  "#194A2B",
];

export const theme = createTheme({
  primaryColor: "honey",
  primaryShade: { light: 7, dark: 4 },
  autoContrast: true,
  luminanceThreshold: 0.35,
  black: "#141210",
  white: "#FFFFFF",
  colors: {
    dark,
    gray,
    honey,
    sage,
  },
  variantColorResolver: (input) => {
    const resolved = defaultVariantColorsResolver(input);
    if (input.variant === "filled") {
      const colorKey = input.color ?? input.theme.primaryColor;
      if (colorKey === "honey") {
        return { ...resolved, color: "var(--bistro-honey-contrast)" };
      }
      if (colorKey === "sage") {
        return { ...resolved, color: "var(--bistro-sage-contrast)" };
      }
    }
    return resolved;
  },
  fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  headings: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontWeight: "700",
  },
  defaultRadius: "lg",
  components: {
    Text: Text.extend({
      defaultProps: {
        fw: 400,
      },
    }),
    Badge: Badge.extend({
      styles: (_theme, props) =>
        props.variant === "dot"
          ? {
              root: {
                backgroundColor: "var(--bistro-pill-bg)",
                borderColor: "var(--bistro-pill-border)",
                color: "var(--bistro-pill-text)",
              },
            }
          : {},
    }),
    Card: Card.extend({
      defaultProps: {
        radius: "lg",
        shadow: "sm",
      },
      styles: {
        root: {
          backgroundColor: "var(--bistro-surface)",
          border: "var(--bistro-card-border)",
        },
      },
    }),
    Paper: Paper.extend({
      defaultProps: {
        radius: "lg",
      },
      styles: {
        root: {
          backgroundColor: "var(--bistro-surface)",
        },
      },
    }),
    Modal: Modal.extend({
      defaultProps: {
        radius: "lg",
        centered: true,
      },
      styles: {
        content: {
          backgroundColor: "var(--bistro-surface)",
          border: "var(--bistro-card-border)",
        },
        header: {
          backgroundColor: "var(--bistro-surface)",
        },
      },
    }),
    TextInput: TextInput.extend({
      styles: {
        input: {
          backgroundColor: "var(--bistro-input-bg)",
          borderColor: "var(--bistro-input-border)",
        },
      },
    }),
    PasswordInput: PasswordInput.extend({
      styles: {
        input: {
          backgroundColor: "var(--bistro-input-bg)",
          borderColor: "var(--bistro-input-border)",
        },
      },
    }),
    Textarea: Textarea.extend({
      styles: {
        input: {
          backgroundColor: "var(--bistro-input-bg)",
          borderColor: "var(--bistro-input-border)",
        },
      },
    }),
    NumberInput: NumberInput.extend({
      styles: {
        input: {
          backgroundColor: "var(--bistro-input-bg)",
          borderColor: "var(--bistro-input-border)",
        },
      },
    }),
    Select: Select.extend({
      styles: {
        input: {
          backgroundColor: "var(--bistro-input-bg)",
          borderColor: "var(--bistro-input-border)",
        },
        dropdown: {
          backgroundColor: "var(--bistro-surface)",
          border: "var(--bistro-card-border)",
        },
      },
    }),
    Menu: Menu.extend({
      defaultProps: {
        radius: "md",
        shadow: "md",
      },
      styles: {
        dropdown: {
          backgroundColor: "var(--bistro-surface)",
          border: "var(--bistro-card-border)",
        },
      },
    }),
    Checkbox: Checkbox.extend({
      defaultProps: {
        iconColor: "var(--bistro-honey-contrast)",
      },
    }),
    Chip: Chip.extend({
      defaultProps: {
        autoContrast: true,
        radius: "xl",
      },
    }),
    Tabs: Tabs.extend({
      defaultProps: {
        color: "honey",
        radius: "md",
      },
      styles: {
        list: {
          borderColor: "var(--mantine-color-default-border)",
          flexWrap: "nowrap",
          overflowX: "auto",
          scrollbarWidth: "none",
          gap: "0.25rem",
        },
        tab: {
          fontWeight: 500,
          whiteSpace: "nowrap",
          flexShrink: 0,
          paddingInline: "0.625rem",
          paddingBlock: "0.625rem",
          fontSize: "0.875rem",
        },
      },
    }),
  },
});

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--mantine-color-body": "#FAF8F5",
    "--mantine-color-text": "#1C1917",
    "--mantine-color-dimmed": "#5C554D",
    "--mantine-color-default": "#FFFFFF",
    "--mantine-color-default-hover": "#F5F0E8",
    "--mantine-color-default-border": "#E5DDD2",
    "--mantine-primary-color-contrast": "#FFFFFF",
    "--bistro-honey-contrast": "#FFFFFF",
    "--bistro-sage-contrast": "#FFFFFF",
    "--bistro-surface": "#FFFFFF",
    "--bistro-surface-elevated": "#F5F0E8",
    "--bistro-input-bg": "#FFFFFF",
    "--bistro-input-border": "#E5DDD2",
    "--bistro-pill-bg": "#FFFFFF",
    "--bistro-pill-border": "#E5DDD2",
    "--bistro-pill-text": "#4A433B",
    "--bistro-card-border": "1px solid rgba(28, 25, 23, 0.07)",
    "--bistro-header-border": "1px solid #E8E0D5",
  },
  dark: {
    "--mantine-color-body": "#0F0F0E",
    "--mantine-color-text": "#F5F2EC",
    "--mantine-color-dimmed": "#A8A095",
    "--mantine-color-default": "#24221F",
    "--mantine-color-default-hover": "#2E2B27",
    "--mantine-color-default-border": "#332F2B",
    "--mantine-primary-color-contrast": "#141210",
    "--bistro-honey-contrast": "#141210",
    "--bistro-sage-contrast": "#141210",
    "--bistro-surface": "#181715",
    "--bistro-surface-elevated": "#24221F",
    "--bistro-input-bg": "#24221F",
    "--bistro-input-border": "#332F2B",
    "--bistro-pill-bg": "#24221F",
    "--bistro-pill-border": "#36322D",
    "--bistro-pill-text": "#DFDAD0",
    "--bistro-card-border": "1px solid #2A2724",
    "--bistro-header-border": "1px solid #262421",
  },
});
