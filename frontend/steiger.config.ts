import { defineConfig } from "steiger";
import fsd from "@feature-sliced/steiger-plugin";

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Префикс исключает конфликт с Next.js Pages Router. Steiger 0.8.2
    // распознаёт этот слой, но проверка опечаток пока не учитывает префикс.
    files: ["**/_pages/**"],
    rules: { "fsd/typo-in-layer-name": "off" },
  },
  {
    rules: {
      "fsd/insignificant-slice": "warn",
      "fsd/excessive-slicing": "warn",
    },
  },
]);
