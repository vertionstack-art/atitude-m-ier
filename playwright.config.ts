import { defineConfig } from "@playwright/test";

/** 3101: sem fonte de dados (estado atual). 3102: dados FICTÍCIOS servidos por testes/servidor-ficticio.mjs. */
export default defineConfig({
  testDir: "testes",
  outputDir: "resultados",
  workers: 1,
  use: { locale: "pt-BR", timezoneId: "Europe/Lisbon" },
  webServer: [
    { command: "node testes/servidor-ficticio.mjs", url: "http://localhost:4999/dados", reuseExistingServer: true },
    { command: "npx next start -p 3101", url: "http://localhost:3101", reuseExistingServer: true },
    { command: "npx next start -p 3102", url: "http://localhost:3102", reuseExistingServer: true,
      env: { PASTA_BUILD: ".next-teste", PROGRAMACAO_URL: "http://localhost:4999/dados", PROGRAMACAO_CACHE_SEGUNDOS: "0" } },
  ],
});
