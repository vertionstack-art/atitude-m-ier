import "server-only";

/**
 * Leitura do banco que o Painel da igreja já usa (Supabase do site atual).
 * Este projeto não cria tabelas nem altera dados: lê eventos e perguntas e envia a
 * inscrição para a mesma função do site atual ("create-event-checkout").
 */
const base = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const chave = (process.env.SUPABASE_ANON_KEY ?? "").trim();
export const temPainel = Boolean(base && chave);

/** Trava de segurança: sem "true", o formulário confere os dados, mas não envia nada. */
export const inscricoesAtivas = process.env.INSCRICOES_ATIVAS === "true";

const cabecalhos = { apikey: chave, authorization: `Bearer ${chave}`, accept: "application/json" };
type Linha = Record<string, unknown>;

async function ler(caminho: string, atual: boolean): Promise<Linha[]> {
  const segundos = Number(process.env.PROGRAMACAO_CACHE_SEGUNDOS ?? 300);
  const r = await fetch(`${base}/rest/v1/${caminho}`, {
    headers: cabecalhos,
    signal: AbortSignal.timeout(8000),
    ...(segundos > 0 && !atual ? { next: { revalidate: segundos } } : { cache: "no-store" as const }),
  });
  if (!r.ok) throw new Error(`Painel respondeu HTTP ${r.status}`);
  const j = await r.json();
  if (!Array.isArray(j)) throw new Error("formato inesperado");
  return j;
}

const CAMPOS =
  "id,slug,title,description,landing_description,event_date,price,max_installments,image_url,total_capacity,filled_spots,location,registration_deadline,allow_public_registration,show_on_site,hide_capacity_on_site,show_on_agenda,agenda_order";
const VISIVEIS = `events?select=${CAMPOS}&active=eq.true&deleted_at=is.null`;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Passa uma linha do Painel para o formato de docs/DADOS.md. */
function paraEvento(l: Linha): Linha {
  const total = l.total_capacity == null ? null : Number(l.total_capacity);
  const livres = total == null ? null : Math.max(total - Number(l.filled_spots ?? 0), 0);
  const preco = Number(l.price ?? 0);
  const parcelas = Math.min(12, Math.max(1, Number(l.max_installments ?? 4)));
  return {
    id: l.id, slug: l.slug || l.id, nome: l.title, inicio: l.event_date, local: l.location, descricao: l.description,
    informacoes: l.landing_description, capa: l.image_url, preco, parcelas,
    parcelamento: preco > 0 && parcelas > 1 ? `Cartão de crédito em até ${parcelas}x.` : null,
    vagas: l.hide_capacity_on_site ? null : livres,
    inscricoes: l.allow_public_registration ? (livres === 0 ? "esgotadas" : "abertas") : null,
    inscricoesAte: l.registration_deadline,
    oculto: l.show_on_site !== true,
  };
}

export async function lerPainel() {
  const linhas = await ler(`${VISIVEIS}&or=(show_on_site.is.true,show_on_agenda.is.true)&order=event_date.asc,agenda_order.asc.nullslast`, false);
  return {
    eventos: linhas.filter((l) => l.show_on_site === true).map(paraEvento),
    agenda: linhas.filter((l) => l.show_on_agenda === true).map((l) => ({
      id: l.id, titulo: l.title, inicio: l.event_date, local: l.location, eventoSlug: l.allow_public_registration ? l.slug || l.id : null,
    })),
  };
}

/** Busca pelo link direto. Inclui eventos marcados no Painel para não aparecer na lista. */
export async function lerEventoDoPainel(slug: string, atual: boolean): Promise<Linha | null> {
  const [linha] = await ler(`${VISIVEIS}&${UUID.test(slug) ? "id" : "slug"}=eq.${encodeURIComponent(slug)}&limit=1`, atual);
  return linha ? paraEvento(linha) : null;
}

export type Pergunta = {
  id: string;
  texto: string;
  tipo: "short_text" | "long_text" | "number" | "date" | "boolean" | "single_choice" | "multiple_choice";
  ajuda: string | null;
  exemplo: string | null;
  obrigatoria: boolean;
  opcoes: { id: string; nome: string }[];
};
const TIPOS = ["short_text", "long_text", "number", "date", "boolean", "single_choice", "multiple_choice"];
const txt = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

export async function lerPerguntas(eventoId: string): Promise<Pergunta[]> {
  const [q] = await ler(`event_questionnaires?select=id&event_id=eq.${encodeURIComponent(eventoId)}&status=eq.published&order=version.desc&limit=1`, true);
  if (!q) return [];
  const perguntas = await ler(`event_questions?select=id,question_text,question_type,help_text,placeholder,is_required&questionnaire_id=eq.${q.id}&order=sort_order.asc`, true);
  if (!perguntas.length) return [];
  const opcoes = await ler(`event_question_options?select=id,question_id,label&question_id=in.(${perguntas.map((p) => p.id).join(",")})&order=sort_order.asc`, true);
  return perguntas.map((p) => ({
    id: String(p.id), texto: String(p.question_text ?? ""), ajuda: txt(p.help_text), exemplo: txt(p.placeholder), obrigatoria: p.is_required === true,
    tipo: (TIPOS.includes(p.question_type as string) ? p.question_type : "short_text") as Pergunta["tipo"],
    opcoes: opcoes.filter((o) => o.question_id === p.id).map((o) => ({ id: String(o.id), nome: String(o.label ?? "") })),
  }));
}

export type Pedido = {
  eventId: string; attendeeName: string; attendeeEmail: string; attendeePhone: string; attendeeDocument: string; attendeeBirthDate: string;
  ticketQuantity: 1; paymentMethod: "pix" | "credit_card" | null; installmentCount: number;
  answers: { questionId: string; value: string | number | boolean | string[] }[];
};
export type Resultado = { ok: true; pagamento: string | null } | { ok: false; motivo: string | null; incerto: boolean };

/** Envia uma única vez. Sem resposta clara, "incerto" evita que a pessoa se inscreva em dobro. */
export async function enviarInscricao(pedido: Pedido): Promise<Resultado> {
  let r: Response;
  try {
    r = await fetch(`${base}/functions/v1/create-event-checkout`, {
      method: "POST", headers: { ...cabecalhos, "content-type": "application/json" }, body: JSON.stringify(pedido), cache: "no-store", signal: AbortSignal.timeout(30000),
    });
  } catch {
    console.error("Inscrição sem resposta do Painel");
    return { ok: false, motivo: null, incerto: true };
  }
  const j = (await r.json().catch(() => null)) as Linha | null;
  if (!r.ok || j?.error) {
    console.error("Inscrição recusada: HTTP", r.status);
    return { ok: false, motivo: txt(j?.error), incerto: !j };
  }
  if (!j) return { ok: false, motivo: null, incerto: true };
  if (!j.requiresPayment) return { ok: true, pagamento: null };
  const destino = txt(j.checkoutUrl);
  return destino && /^https:\/\//.test(destino) ? { ok: true, pagamento: destino } : { ok: false, motivo: null, incerto: true };
}
