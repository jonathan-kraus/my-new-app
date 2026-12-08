import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@/auth": path.resolve(import.meta.dirname, "auth.ts"), // put this FIRST
      "@/emails": path.resolve(import.meta.dirname, "emails"),
      "@/components": path.resolve(import.meta.dirname, "app/components"),
      "@/hooks": path.resolve(import.meta.dirname, "hooks"),
      "@/lib": path.resolve(import.meta.dirname, "src/lib"),
      "@/types": path.resolve(import.meta.dirname, "types"),
      "@/tests": path.resolve(import.meta.dirname, "tests"),
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  test: {
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    environment: "node",
    server: {
      deps: {
        inline: ["next-auth", "next"],
      },
    },

    include: [
      "app/**/*.test.{ts,tsx}",
      "lib/**/*.test.{ts,tsx}",
      "src/**/*.test.{ts,tsx}",
      "app/**/__test__/**/*.{ts,tsx}",
      "tests/**/*.{ts,tsx}",
    ],
    exclude: ["tests/log/__mocks__/**", "tests/fixtures/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json", "json-summary"],
      exclude: [
        "src/lib/axiom.ts",
        "src/lib/log/client.ts",
        "src/lib/runtime/config.ts",
        "src/lib/utils/global.ts",
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80,
      },
    },
  },
});
