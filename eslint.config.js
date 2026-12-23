import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["**/dist", "**/generated"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  { files: ["backend/**", "*.js"], languageOptions: { globals: globals.node } },
  {
    files: ["frontend/src/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  prettier, // last: turns off the rules that would fight with Prettier
);
