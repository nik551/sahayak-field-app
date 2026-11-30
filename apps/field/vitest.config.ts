import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom", // a fake browser DOM, so components can render under Node
    globals: true, // lets Testing Library clean up after each test automatically
  },
});
