import { defineConfig } from "@playwright/test";

/** 3103 e 3104: Painel FICTÍCIO de testes/painel-ficticio.mjs, com envio liberado e travado. 3101: sem fonte de dados (estado atual). 3102: dados FICTÍCIOS servidos por testes/servidor-ficticio.mjs. */
const semPainel = { SUPABASE_URL: "", SUPABASE_ANON_KEY: "" };
const painel = { PASTA_BUILD: ".next-teste/com", PROGRAMACAO_URL: "", SUPABASE_URL: "http://localhost:4998", SUPABASE_ANON_KEY: "chave-ficticia", PROGRAMACAO_CACHE_SEGUNDOS: "0" };

export default defineConfig({
  testDir: "testes",
  outputDir: "resultados",
  workers: 1,
  // NAVEGADOR=msedge ou NAVEGADOR=chrome usa o navegador já instalado, sem baixar outro.
  use: { locale: "pt-BR", timezoneId: "Europe/Lisbon", channel: process.env.NAVEGADOR || undefined },
  webServer: [
    { command: "node testes/servidor-ficticio.mjs", url: "http://localhost:4999/dados", reuseExistingServer: true },
    { command: "node testes/painel-ficticio.mjs", url: "http://localhost:4998", reuseExistingServer: true },
    { command: "npx next start -p 3101", url: "http://localhost:3101", reuseExistingServer: true, env: { ...semPainel, PASTA_BUILD: ".next-teste/sem", PROGRAMACAO_URL: "" } },
    { command: "npx next start -p 3102", url: "http://localhost:3102", reuseExistingServer: true,
      env: { ...semPainel, PASTA_BUILD: ".next-teste/com", PROGRAMACAO_URL: "http://localhost:4999/dados", PROGRAMACAO_CACHE_SEGUNDOS: "0" } },
    { command: "npx next start -p 3103", url: "http://localhost:3103", reuseExistingServer: true, env: { ...painel, INSCRICOES_ATIVAS: "true" } },
    { command: "npx next start -p 3104", url: "http://localhost:3104", reuseExistingServer: true, env: { ...painel, INSCRICOES_ATIVAS: "false" } },
  ],
});
