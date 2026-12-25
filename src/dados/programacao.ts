import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { fimDe, lerData } from "./datas";
import { slugSeguro } from "@/config/rotas";
import { lerEventoDoPainel, lerPainel, temPainel } from "./painel";

/** Contrato de dados da programação. Descrito em docs/DADOS.md. */
export type Situacao = "abertas" | "encerradas" | "esgotadas";
export type Evento = {
  slug: string;
  nome: string;
  inicio: string;
  fim?: string | null;
  local?: string | null;
  descricao?: string | null;
  capa?: string | null;
  preco?: number | null;
  gratuito?: boolean | null;
  vagas?: number | null;
  inscricoes?: Situacao | null;
  inscricoesAte?: string | null;
  parcelamento?: string | null;
  condicoes?: string | null;
  /** Só vêm do Painel. */
  id?: string | null;
  informacoes?: string | null;
  parcelas?: number | null;
  oculto?: boolean;
};
export type Encontro = { id: string; titulo: string; inicio: string; fim?: string | null; local?: string | null; eventoSlug?: string | null };

export type Programacao =
  | { estado: "sem-fonte" }
  | { estado: "erro" }
  | { estado: "ok"; agenda: Encontro[]; eventos: Evento[] };

const url = process.env.PROGRAMACAO_URL;
export const temFonte = Boolean(url) || temPainel;

const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const numero = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const data = (v: unknown) => (typeof v === "string" && lerData(v) ? v : null);

function lerEvento(b: Record<string, unknown>): Evento | null {
  const slug = texto(b.slug), nome = texto(b.nome), inicio = data(b.inicio);
  if (!slug || !slugSeguro(slug) || !nome || !inicio) return null;
  const situacao = ["abertas", "encerradas", "esgotadas"].includes(b.inscricoes as string) ? (b.inscricoes as Situacao) : null;
  const e: Evento = {
    slug, nome, inicio, fim: data(b.fim), local: texto(b.local), descricao: texto(b.descricao), capa: texto(b.capa),
    preco: numero(b.preco), gratuito: b.gratuito === true, vagas: numero(b.vagas), inscricoes: situacao,
    inscricoesAte: data(b.inscricoesAte), parcelamento: texto(b.parcelamento), condicoes: texto(b.condicoes),
    id: texto(b.id), informacoes: texto(b.informacoes), parcelas: numero(b.parcelas), oculto: b.oculto === true,
  };
  if (e.inscricoes === "abertas" && e.vagas === 0) e.inscricoes = "esgotadas";
  if (e.inscricoes === "abertas" && e.inscricoesAte && fimDe(e.inscricoesAte, e.inscricoesAte) < Date.now()) e.inscricoes = "encerradas";
  if (fimDe(e.inicio, e.fim) < Date.now() && e.inscricoes) e.inscricoes = "encerradas";
  return e;
}
function lerEncontro(b: Record<string, unknown>, i: number): Encontro | null {
  const titulo = texto(b.titulo), inicio = data(b.inicio), slug = texto(b.eventoSlug);
  if (!titulo || !inicio) return null;
  return { id: texto(b.id) ?? String(i), titulo, inicio, fim: data(b.fim), local: texto(b.local), eventoSlug: slug && slugSeguro(slug) ? slug : null };
}

const porData = (a: { inicio: string }, b: { inicio: string }) => lerData(a.inicio)!.instante.getTime() - lerData(b.inicio)!.instante.getTime();

async function lerArquivo(endereco: string) {
  const segundos = Number(process.env.PROGRAMACAO_CACHE_SEGUNDOS ?? 300);
  const r = await fetch(endereco, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(8000),
    ...(segundos > 0 ? { next: { revalidate: segundos } } : { cache: "no-store" as const }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (!Array.isArray(j?.agenda) || !Array.isArray(j?.eventos)) throw new Error("formato inesperado");
  return j as { agenda: Record<string, unknown>[]; eventos: Record<string, unknown>[] };
}

/** Falha de leitura vira "erro"; lista vazia continua "ok". As duas situações nunca se confundem. */
export const buscarProgramacao = cache(async (): Promise<Programacao> => {
  if (!temFonte) return { estado: "sem-fonte" };
  await connection(); // sempre avaliada na visita: uma falha momentânea não fica gravada na página
  try {
    const j = url ? await lerArquivo(url) : await lerPainel();
    return {
      estado: "ok",
      agenda: (j.agenda as Record<string, unknown>[]).map(lerEncontro).filter((x) => x !== null).sort(porData),
      eventos: (j.eventos as Record<string, unknown>[]).map(lerEvento).filter((x) => x !== null).sort(porData),
    };
  } catch (e) {
    console.error("Programação indisponível:", e instanceof Error ? e.message : e);
    return { estado: "erro" };
  }
});

/** Um evento pelo link direto. "atual" ignora a memória e serve para conferir vagas na inscrição. */
export const buscarEvento = cache(async (slug: string, atual = false): Promise<{ estado: Programacao["estado"]; evento: Evento | null }> => {
  if (url || !temPainel) {
    const p = await buscarProgramacao();
    return { estado: p.estado, evento: p.estado === "ok" ? (p.eventos.find((e) => e.slug === slug) ?? null) : null };
  }
  await connection();
  try {
    const linha = await lerEventoDoPainel(slug, atual);
    return { estado: "ok", evento: linha && lerEvento(linha) };
  } catch (e) {
    console.error("Evento indisponível:", e instanceof Error ? e.message : e);
    return { estado: "erro", evento: null };
  }
});

export const futuros = <T extends { inicio: string; fim?: string | null }>(lista: T[]) =>
  lista.filter((x) => fimDe(x.inicio, x.fim) >= Date.now());

/** O destaque é o evento mais próximo com inscrições abertas; sem nenhum, o mais próximo. */
export function separarDestaque(eventos: Evento[]) {
  const lista = futuros(eventos);
  const destaque = lista.find((e) => e.inscricoes === "abertas") ?? lista[0] ?? null;
  return { destaque, demais: lista.filter((e) => e !== destaque) };
}
