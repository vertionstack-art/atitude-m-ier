import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TentarNovamente } from "@/componentes/TentarNovamente";
import { BotaoInscricao, Capa, Dados } from "@/componentes/Programacao";
import { externo, SITE_URL, slugSeguro } from "@/config/rotas";
import { igreja } from "@/conteudo/igreja";
import { buscarEvento, temFonte, type Evento } from "@/dados/programacao";

type Props = { params: Promise<{ slug: string }> };

async function carregar(slug: string) {
  if (!slugSeguro(slug)) notFound();
  const r = await buscarEvento(slug);
  if (r.estado === "ok" && !r.evento) notFound();
  return r;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { evento } = await carregar((await params).slug);
  return evento ? { title: evento.nome, ...(evento.oculto && { robots: { index: false } }), description: evento.descricao?.slice(0, 160) ?? `${evento.nome}, na ${igreja.nome}.` } : { title: "Evento" };
}

function dadosEstruturados(e: Evento) {
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "Event", name: e.nome, startDate: e.inicio, endDate: e.fim ?? undefined, description: e.descricao ?? undefined,
    image: e.capa ?? undefined, url: `${SITE_URL}/eventos/${e.slug}`, organizer: { "@type": "Church", name: igreja.nome, url: SITE_URL },
    location: e.local ? { "@type": "Place", name: e.local } : undefined,
  }).replace(/</g, "\\u003c");
}

export default async function PaginaEvento({ params }: Props) {
  const { slug } = await params;
  const { estado, evento } = await carregar(slug);
  if (!evento) {
    const oficial = externo(`/eventos/${slug}`);
    return (
      <section className="faixa duas primeira">
        <h1>{estado === "erro" ? "Não foi possível carregar este evento." : "Detalhes do evento"}</h1>
        <div className="aviso">
          <p>{oficial ? "As informações e a inscrição estão na página oficial do evento." : "A secretaria informa datas, valores e vagas."}</p>
          <div className="acoes">
            {oficial && <a className="botao" href={oficial}>Abrir página do evento</a>}
            {temFonte && <TentarNovamente />}
            <a className="seta" href="#contato">Falar com a secretaria</a>
          </div>
        </div>
      </section>
    );
  }
  return (
    <article className="faixa evento primeira">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dadosEstruturados(evento) }} />
      <div className="evento-texto">
        <h1>{evento.nome}</h1>
        {evento.descricao && <p className="descricao">{evento.descricao}</p>}
        <Dados evento={evento} />
        {evento.informacoes && <><h2>Mais informações</h2><p className="descricao">{evento.informacoes}</p></>}
        {evento.condicoes && <><h2>Condições de pagamento</h2><p className="descricao">{evento.condicoes}</p></>}
        {evento.parcelamento && <><h2>Parcelamento</h2><p className="descricao">{evento.parcelamento}</p></>}
        <div className="acoes"><BotaoInscricao evento={evento} /><Link className="seta" href="/eventos">Ver todos os eventos</Link></div>
      </div>
      <Capa evento={evento} sizes="(min-width: 1000px) 45vw, 92vw" />
    </article>
  );
}
