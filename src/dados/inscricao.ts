"use server";
import { redirect } from "next/navigation";
import { slugSeguro } from "@/config/rotas";
import { enviarInscricao, inscricoesAtivas, lerPerguntas, temPainel, type Pedido } from "./painel";
import { buscarEvento } from "./programacao";
import { cpfValido, dataNascimentoValida } from "./validacao";

export type EstadoInscricao = { mensagem: string; campos: Record<string, string> } | null;

const falha = (mensagem: string, campos: Record<string, string> = {}): EstadoInscricao => ({ mensagem, campos });

export async function inscrever(slug: string, _anterior: EstadoInscricao, dados: FormData): Promise<EstadoInscricao> {
  if (!temPainel || !slugSeguro(slug)) return falha("A inscrição não está disponível agora. Fale com a secretaria.");
  const { estado, evento } = await buscarEvento(slug, true);
  if (estado !== "ok") return falha("Não foi possível falar com o sistema de inscrições. Nada foi enviado. Tente de novo em instantes.");
  if (!evento?.id || evento.inscricoes !== "abertas") return falha("As inscrições deste evento não estão abertas.");
  const perguntas = await lerPerguntas(evento.id).catch(() => null);
  if (!perguntas) return falha("Não foi possível carregar as perguntas do evento. Nada foi enviado. Tente de novo em instantes.");

  const ler = (nome: string) => String(dados.get(nome) ?? "").trim().slice(0, 3000);
  const campos: Record<string, string> = {};
  const nome = ler("nome"), email = ler("email"), telefone = ler("telefone"), cpf = ler("cpf"), nascimento = ler("nascimento");
  if (!/\S+\s+\S+/.test(nome)) campos.nome = "Escreva nome e sobrenome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) campos.email = "Confira o e-mail.";
  if (!/^(55)?\d{10,11}$/.test(telefone.replace(/\D/g, ""))) campos.telefone = "Escreva o telefone com DDD.";
  if (!cpfValido(cpf)) campos.cpf = "Confira o CPF.";
  if (!dataNascimentoValida(nascimento)) campos.nascimento = "Confira a data de nascimento.";

  const pago = (evento.preco ?? 0) > 0;
  const forma = ler("pagamento");
  if (pago && forma !== "pix" && forma !== "credit_card") campos.pagamento = "Escolha a forma de pagamento.";
  const parcelas = forma === "credit_card" ? Math.min(Math.max(Math.trunc(Number(ler("parcelas"))) || 1, 1), evento.parcelas ?? 1) : 1;

  const answers: Pedido["answers"] = [];
  for (const p of perguntas) {
    const campo = `q-${p.id}`;
    if (p.tipo === "boolean") {
      answers.push({ questionId: p.id, value: dados.get(campo) === "sim" });
      continue;
    }
    if (p.tipo === "multiple_choice") {
      const escolhas = dados.getAll(campo).map(String).filter((v) => p.opcoes.some((o) => o.id === v));
      if (escolhas.length) answers.push({ questionId: p.id, value: escolhas });
      else if (p.obrigatoria) campos[campo] = "Escolha pelo menos uma opção.";
      continue;
    }
    const v = ler(campo);
    if (!v) {
      if (p.obrigatoria) campos[campo] = "Responda a esta pergunta.";
    } else if (p.tipo === "single_choice" && !p.opcoes.some((o) => o.id === v)) campos[campo] = "Escolha uma das opções.";
    else if (p.tipo === "number" && !Number.isFinite(Number(v))) campos[campo] = "Escreva um número.";
    else answers.push({ questionId: p.id, value: p.tipo === "number" ? Number(v) : v });
  }
  if (Object.keys(campos).length) return falha("Confira os campos marcados abaixo.", campos);

  if (!inscricoesAtivas) return falha("Site em teste: os dados foram conferidos, mas nenhuma inscrição foi enviada.");

  const r = await enviarInscricao({
    eventId: evento.id, attendeeName: nome, attendeeEmail: email, attendeePhone: telefone, attendeeDocument: cpf, attendeeBirthDate: nascimento,
    ticketQuantity: 1, paymentMethod: pago ? (forma as "pix" | "credit_card") : null, installmentCount: parcelas, answers,
  });
  if (!r.ok)
    return falha(
      r.incerto
        ? "Não recebemos a confirmação do sistema. Sua inscrição pode ter sido registrada: antes de enviar de novo, fale com a secretaria."
        : `Não foi possível concluir sua inscrição.${r.motivo ? ` ${r.motivo}` : " Tente de novo ou fale com a secretaria."}`,
    );
  redirect(r.pagamento ?? `/eventos/${evento.slug}/confirmado`);
}
