const FUSO = "America/Sao_Paulo";
const SO_DATA = /^\d{4}-\d{2}-\d{2}$/;

/** "2027-01-10" é um dia local, sem hora. Com hora e sem fuso, vale o horário de São Paulo. */
export function lerData(valor: string): { instante: Date; temHora: boolean } | null {
  if (SO_DATA.test(valor)) return validar(`${valor}T00:00:00-03:00`, false);
  return validar(/(Z|[+-]\d{2}:?\d{2})$/.test(valor) ? valor : `${valor.replace(" ", "T")}-03:00`, true);
}
function validar(iso: string, temHora: boolean) {
  const instante = new Date(iso);
  return Number.isNaN(instante.getTime()) ? null : { instante, temHora };
}

/** Instante em que a programação termina. Sem hora, vale até o fim do dia. */
export function fimDe(inicio: string, fim?: string | null): number {
  const alvo = lerData(fim || inicio);
  if (!alvo) return 0;
  // Com hora de início e sem término informado, permanece visível até o fim daquele dia.
  if (alvo.temHora && fim) return alvo.instante.getTime();
  return new Date(`${chaveDia(fim || inicio)}T23:59:59-03:00`).getTime();
}

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, ...o });

export function chaveDia(valor: string): string {
  const d = lerData(valor);
  return d ? new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(d.instante) : "";
}

export function partes(valor: string) {
  const d = lerData(valor)!;
  const dia = fmt({ day: "2-digit" }).format(d.instante);
  const mes = fmt({ month: "short" }).format(d.instante).replace(".", "");
  const semana = fmt({ weekday: "long" }).format(d.instante);
  return { dia, mes, semana: semana[0].toUpperCase() + semana.slice(1), hora: d.temHora ? hora(d.instante) : null };
}
function hora(d: Date) {
  const [h, m] = fmt({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d).split(":");
  return m === "00" ? `${Number(h)}h` : `${Number(h)}h${m}`;
}

export function periodo(inicio: string, fim?: string | null): string {
  const a = lerData(inicio)!;
  const longa = (d: Date) => fmt({ day: "numeric", month: "long", year: "numeric" }).format(d);
  if (!fim || chaveDia(fim) === chaveDia(inicio)) return longa(a.instante);
  const b = lerData(fim)!;
  const [aa, am, ad] = chaveDia(inicio).split("-");
  const [ba, bm] = chaveDia(fim).split("-");
  if (aa === ba && am === bm) return `${Number(ad)} a ${longa(b.instante)}`;
  if (aa === ba) return `${fmt({ day: "numeric", month: "long" }).format(a.instante)} a ${longa(b.instante)}`;
  return `${longa(a.instante)} a ${longa(b.instante)}`;
}

export const moeda = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
