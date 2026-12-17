import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["eslint", "typescript"],
  ignorePatterns: ["lib", "node_modules"],
  categories: {
    correctness: "error",
  },
  rules: {
    "no-unused-vars": [
      "warn",
      {
        argsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      },
    ],
    "typescript/no-explicit-any": "warn",
  },
});
