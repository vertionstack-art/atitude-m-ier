import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { fimDe, partes, periodo } from "../src/dados/datas";

const SEM = "http://localhost:3101", COM = "http://localhost:3102";
const cenario = (n: string) => fetch(`http://localhost:4999/cenario/${n}`);
const semSobra = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test.describe("datas", () => {
  test("dia sem hora não muda com o fuso", () => {
    expect(partes("2027-01-10")).toEqual({ dia: "10", mes: "jan", semana: "Domingo", hora: null });
    expect(partes("2027-01-11T00:30:00Z")).toMatchObject({ dia: "10", hora: "21h30" });
    expect(partes("2027-01-10T19:00:00").hora).toBe("19h");
  });
  test("períodos e término", () => {
    expect(periodo("2027-01-10", "2027-01-13")).toBe("10 a 13 de janeiro de 2027");
    expect(periodo("2027-01-30", "2027-02-02")).toBe("30 de janeiro a 2 de fevereiro de 2027");
    expect(new Date(fimDe("2027-01-10", "2027-01-13")).toISOString()).toBe("2027-01-14T02:59:59.000Z");
  });
});

for (const tema of ["light", "dark"] as const)
  for (const largura of [320, 390, 768, 1024, 1440, 1920])
    test(`${largura}px ${tema}: sem rolagem lateral, erros ou falhas de acessibilidade`, async ({ page }) => {
      const erros: string[] = [];
      page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
      page.on("pageerror", (e) => erros.push(e.message));
      await cenario("varios");
      await page.emulateMedia({ colorScheme: tema, reducedMotion: "reduce" });
      await page.setViewportSize({ width: largura, height: 844 });
      for (const url of [SEM + "/", SEM + "/quem-somos", COM + "/", COM + "/agenda", COM + "/eventos", COM + "/eventos/evento-aberto"]) {
        await page.goto(url);
        await expect(page.locator("h1")).toHaveCount(1);
        await semSobra(page);
        if (largura === 390 || largura === 1440) {
          const r = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
          expect(r.violations.map((v) => `${url} ${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
        }
      }
      expect(erros).toEqual([]);
    });

test("menu móvel: abre, fecha com Esc e devolve o foco", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(SEM);
  const botao = page.getByRole("button", { name: "Menu", exact: true });
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await expect(page.locator(".abrir-menu")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(botao).toBeFocused();
  await botao.click();
  await page.getByRole("button", { name: "Fechar" }).click();
  await expect(botao).toBeFocused();
  await botao.click();
  await page.getByRole("dialog").getByRole("link", { name: "Contato" }).click();
  await expect(page.locator("#contato")).toBeInViewport();
});

test("tema alterna e continua após recarregar", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(SEM);
  await page.getByRole("button", { name: /Alternar/ }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "escuro");
});

test("primeiro Tab oferece pular para o conteúdo", async ({ page }) => {
  await page.goto(SEM);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toBeFocused();
});

test("sem fonte de dados: caminhos levam ao site atual e nenhum link é falso", async ({ page, request }) => {
  await page.goto(SEM);
  await expect(page.locator(".abertura .botao")).toHaveAttribute("href", "https://www.atitudemeier.com.br/agenda");
  await expect(page.locator(".utilitarios .painel")).toHaveAttribute("href", "https://www.atitudemeier.com.br/admin");
  for (const rota of ["/", "/quem-somos", "/agenda", "/eventos"]) {
    await page.goto(SEM + rota);
    const links = await page.locator("a").evaluateAll((l) => l.map((a) => a.getAttribute("href")));
    for (const h of new Set(links)) {
      expect(h).toBeTruthy();
      expect(h).not.toBe("#");
      if (h!.startsWith("#")) await expect(page.locator(h!)).toHaveCount(1);
      if (h!.startsWith("/")) expect((await request.get(SEM + h)).status(), h!).toBe(200);
    }
  }
});

test("vários eventos: destaque aberto, regras de prazo e percurso até a inscrição", async ({ page }) => {
  await cenario("varios");
  await page.goto(COM);
  await expect(page.locator(".destaque h3")).toHaveText("Evento fictício aberto");
  await expect(page.locator(".destaque")).toContainText("R$ 1.250,50");
  await expect(page.getByText("já passou")).toHaveCount(0);
  await expect(page.locator(".demais")).toContainText("em andamento");
  await expect(page.locator(".demais")).toContainText("Vagas esgotadas");
  await expect(page.locator(".info-agenda")).toContainText("19h30");
  await page.locator(".destaque").getByRole("link", { name: /Ver detalhes/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Evento fictício aberto");
  await expect(page.getByText("Em até 3 vezes (teste).")).toBeVisible();
  await expect(page.getByRole("link", { name: "Fazer inscrição" })).toHaveAttribute("href", "https://www.atitudemeier.com.br/eventos/evento-aberto/inscricao");
  await page.goto(COM + "/eventos/evento-encerrado");
  await expect(page.getByRole("link", { name: "Fazer inscrição" })).toHaveCount(0);
  await page.goto(COM + "/eventos/evento-passado");
  await expect(page.getByRole("link", { name: "Fazer inscrição" })).toHaveCount(0);
  expect((await page.goto(COM + "/eventos/nao-existe"))!.status()).toBe(404);
});

test("um evento", async ({ page }) => {
  await cenario("um");
  await page.goto(COM);
  await expect(page.locator(".destaque")).toHaveCount(1);
  await expect(page.locator(".demais")).toHaveCount(0);
});

for (const c of ["vazio", "passados"])
  test(`agenda e eventos: ${c}`, async ({ page }) => {
    await cenario(c);
    await page.goto(COM);
    await expect(page.getByText("Agenda em atualização")).toBeVisible();
    await expect(page.getByText("Nenhum evento com data marcada agora.")).toBeVisible();
    await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
  });

for (const c of ["falha", "malformado"])
  test(`${c}: erro diferente de vazio, com nova tentativa`, async ({ page }) => {
    await cenario(c);
    await page.goto(COM + "/agenda");
    await expect(page.getByText("Não foi possível carregar a programação.")).toBeVisible();
    await expect(page.getByText("Agenda em atualização")).toHaveCount(0);
    await cenario("varios");
    await page.getByRole("button", { name: "Tentar de novo" }).click();
    await expect(page.getByText("Segundo encontro de teste")).toBeVisible();
  });

test("sem JavaScript o conteúdo principal continua acessível", async ({ browser }) => {
  const p = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await p.goto(SEM);
  await expect(p.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(p.getByRole("navigation", { name: "Principal" })).toBeVisible();
  await expect(p.locator("#agenda .botao")).toBeVisible();
});
