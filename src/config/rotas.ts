/**
 * Mapa central de caminhos. Páginas que este projeto já entrega são locais;
 * o que ainda vive no site atual usa o domínio de origem configurável.
 */
const limpar = (u: string) => u.replace(/\/+$/, "");

export const SITE_URL = limpar(process.env.NEXT_PUBLIC_SITE_URL || "https://www.atitudemeier.com.br");
export const PUBLICADO = process.env.NEXT_PUBLIC_PUBLICADO === "true";
const origem = limpar(process.env.NEXT_PUBLIC_SITE_ATUAL || "https://www.atitudemeier.com.br");

/** Depois da troca de domínio, origem igual ao site novo criaria um círculo. Nesse caso, fica nula. */
export const SITE_ATUAL: string | null =
  PUBLICADO && new URL(origem).host === new URL(SITE_URL).host ? null : origem;

export const externo = (caminho: string) => (SITE_ATUAL ? SITE_ATUAL + caminho : null);

export const slugSeguro = (slug: string) => /^[a-z0-9][a-z0-9-]{0,120}$/i.test(slug);
/** Com o Painel ligado, a inscrição acontece aqui. Sem ele, segue no site atual. */
export const inscricao = (slug: string, aqui: boolean) => {
  const caminho = `/eventos/${encodeURIComponent(slug)}/inscricao`;
  return aqui ? caminho : externo(caminho);
};
export const painel = externo("/admin");

/** Agenda e eventos: página local quando há fonte de dados; senão, a página oficial. */
export function destinos(temFonte: boolean) {
  return {
    agenda: (!temFonte && externo("/agenda")) || "/agenda",
    eventos: (!temFonte && externo("/eventos")) || "/eventos",
  };
}
