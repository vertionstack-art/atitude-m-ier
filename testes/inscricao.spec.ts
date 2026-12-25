import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { cpfValido, dataNascimentoValida } from "../src/dados/validacao";

const ATIVO = "http://localhost:3103", TRAVADO = "http://localhost:3104";
const recebidas = async () => (await fetch("http://localhost:4998/recebidas")).json();
const uuid = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

async function preencherDados(page: Page) {
  await page.getByLabel("Nome completo").fill("Pessoa de Teste");
  await page.getByLabel("E-mail").fill("teste@example.com");
  await page.getByLabel("Telefone com DDD").fill("(21) 90000-0000");
  await page.getByLabel("CPF").fill("529.982.247-25");
  await page.getByLabel("Data de nascimento").fill("1990-05-10");
}
test.beforeEach(recebidas);

test("validação de CPF e nascimento", () => {
  expect(cpfValido("529.982.247-25")).toBe(true);
  expect(cpfValido("529.982.247-24")).toBe(false);
  expect(cpfValido("111.111.111-11")).toBe(false);
  expect(dataNascimentoValida("1990-05-10")).toBe(true);
  expect(dataNascimentoValida("1990-02-31")).toBe(false);
  expect(dataNascimentoValida("2999-01-01")).toBe(false);
});

test("lista vem do Painel, sem eventos ocultos ou passados, e nada leva ao site atual", async ({ page }) => {
  await page.goto(ATIVO + "/eventos");
  await expect(page.locator(".destaque h3")).toHaveText("Retiro fictício pago");
  await expect(page.locator(".demais")).toContainText("Vagas esgotadas");
  await expect(page.getByText("oculto")).toHaveCount(0);
  await expect(page.getByText("já passou")).toHaveCount(0);
  const links = await page.locator("a").evaluateAll((l) => l.map((a) => a.getAttribute("href")!));
  expect(links.filter((h) => /atitudemeier\.com\.br\/(eventos|agenda)/.test(h))).toEqual([]);
  await page.goto(ATIVO + "/agenda");
  await expect(page.getByText("Encontro fictício grátis")).toBeVisible();
});

test("evento pago: do detalhe ao pagamento, com as respostas certas e um único envio", async ({ page }) => {
  await page.route("https://pagamento.exemplo.test/**", (r) => r.fulfill({ contentType: "text/html", body: "<h1>Pagamento de teste</h1>" }));
  await page.goto(ATIVO + "/eventos/retiro-pago");
  await page.getByRole("link", { name: "Fazer inscrição" }).click();
  await preencherDados(page);
  await page.getByLabel("Pergunta short_text").fill("Resposta");
  await page.getByLabel("Pergunta single_choice").selectOption("op-3-B");
  await expect(page.getByLabel("Parcelas")).toBeHidden();
  await page.getByLabel("Cartão de crédito").check();
  await page.getByLabel("Parcelas").selectOption("3");
  // Falta a múltipla escolha: avisa, não envia e mantém o que foi digitado.
  await page.getByRole("button", { name: "Continuar para o pagamento" }).click();
  await expect(page.getByText("Escolha pelo menos uma opção.")).toBeVisible();
  await expect(page.getByLabel("Nome completo")).toHaveValue("Pessoa de Teste");
  await expect(page.getByLabel("Parcelas")).toHaveValue("3");
  expect(await recebidas()).toEqual([]);

  await page.getByLabel("Opção A").check();
  await page.getByLabel("Pergunta boolean").check();
  await page.getByLabel("Pergunta number").fill("4");
  await page.getByRole("button", { name: "Continuar para o pagamento" }).click();
  await expect(page.getByRole("heading", { name: "Pagamento de teste" })).toBeVisible();
  expect(await recebidas()).toEqual([{
    eventId: uuid(1), attendeeName: "Pessoa de Teste", attendeeEmail: "teste@example.com", attendeePhone: "(21) 90000-0000", attendeeDocument: "529.982.247-25",
    attendeeBirthDate: "1990-05-10", ticketQuantity: 1, paymentMethod: "credit_card", installmentCount: 3,
    answers: [{ questionId: uuid(1), value: "Resposta" }, { questionId: uuid(2), value: ["op-2-A"] }, { questionId: uuid(3), value: "op-3-B" }, { questionId: uuid(4), value: true }, { questionId: uuid(5), value: 4 }],
  }]);
});

test("evento gratuito confirma no próprio site", async ({ page }) => {
  await page.goto(ATIVO + "/eventos/encontro-gratis/inscricao");
  await expect(page.getByText("Forma de pagamento")).toHaveCount(0);
  await preencherDados(page);
  await page.getByRole("button", { name: "Confirmar inscrição" }).click();
  await expect(page.getByText("Inscrição recebida")).toBeVisible();
  expect(await recebidas()).toMatchObject([{ eventId: uuid(2), paymentMethod: null, installmentCount: 1, answers: [] }]);
});

test("CPF inválido e recusa do Painel aparecem na tela", async ({ page }) => {
  await page.goto(ATIVO + "/eventos/recusado/inscricao");
  await preencherDados(page);
  await page.getByLabel("CPF").fill("123.456.789-00");
  await page.getByRole("button", { name: "Confirmar inscrição" }).click();
  await expect(page.getByText("Confira o CPF.")).toBeVisible();
  expect(await recebidas()).toEqual([]);
  await page.getByLabel("CPF").fill("529.982.247-25");
  await page.getByRole("button", { name: "Confirmar inscrição" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Motivo de teste.");
});

test("lotado, passado, oculto e inexistente", async ({ page }) => {
  for (const [slug, texto] of [["lotado", "Vagas esgotadas"], ["ja-passou", "Inscrições encerradas"]]) {
    await page.goto(`${ATIVO}/eventos/${slug}/inscricao`);
    await expect(page.locator(".aviso-titulo")).toHaveText(texto);
    await expect(page.locator("form")).toHaveCount(0);
  }
  await page.goto(ATIVO + "/eventos/equipe-oculta/inscricao");
  await expect(page.locator("form")).toHaveCount(1);
  await page.goto(ATIVO + "/eventos/equipe-oculta");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  expect((await page.goto(ATIVO + "/eventos/nao-existe/inscricao"))!.status()).toBe(404);
});

test("com a trava ligada, confere os dados e não envia", async ({ page }) => {
  await page.goto(TRAVADO + "/eventos/encontro-gratis/inscricao");
  await expect(page.getByText("Formulário em teste")).toBeVisible();
  await preencherDados(page);
  await page.getByRole("button", { name: "Confirmar inscrição" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("nenhuma inscrição foi enviada");
  expect(await recebidas()).toEqual([]);
});

for (const tema of ["light", "dark"] as const)
  for (const largura of [320, 390, 768, 1440])
    test(`formulário ${largura}px ${tema}: sem rolagem lateral nem falhas de acessibilidade`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: tema, reducedMotion: "reduce" });
      await page.setViewportSize({ width: largura, height: 844 });
      for (const url of ["/eventos/retiro-pago/inscricao", "/eventos/retiro-pago/confirmado"]) {
        await page.goto(ATIVO + url);
        if (url.endsWith("inscricao")) {
          await preencherDados(page);
          await page.getByLabel("Pergunta short_text").fill("x");
          await page.getByLabel("Pergunta single_choice").selectOption("op-3-A");
          await page.getByRole("button", { name: "Continuar para o pagamento" }).click();
          await expect(page.getByText("Escolha pelo menos uma opção.")).toBeVisible();
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        const r = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        expect(r.violations.map((v) => `${url} ${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
      }
    });
