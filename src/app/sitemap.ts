import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/rotas";
import { buscarProgramacao, futuros, temFonte } from "@/dados/programacao";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const p = await buscarProgramacao();
  const eventos = p.estado === "ok" ? futuros(p.eventos).map((e) => `/eventos/${e.slug}`) : [];
  return ["", "/quem-somos", ...(temFonte ? ["/agenda", "/eventos"] : []), ...eventos].map((c) => ({ url: SITE_URL + c }));
}
