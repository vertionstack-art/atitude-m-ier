import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Formulario } from "@/componentes/Formulario";
import { Dados, situacao } from "@/componentes/Programacao";
import { TentarNovamente } from "@/componentes/TentarNovamente";
import { slugSeguro } from "@/config/rotas";
import { igreja } from "@/conteudo/igreja";
import { inscricoesAtivas, lerPerguntas, temPainel } from "@/dados/painel";
import { buscarEvento } from "@/dados/programacao";

export const metadata: Metadata = { title: "Inscrição", robots: { index: false } };

export default async function PaginaInscricao({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!temPainel || !slugSeguro(slug)) notFound();
  const { estado, evento } = await buscarEvento(slug, true);
  if (estado === "ok" && !evento) notFound();
  const perguntas = evento?.id && evento.inscricoes === "abertas" ? await lerPerguntas(evento.id).catch(() => null) : null;

  if (!evento || (evento.inscricoes === "abertas" && !perguntas))
    return (
      <section className="faixa duas primeira">
        <h1>Não foi possível abrir a inscrição.</h1>
        <div className="aviso" role="alert">
          <p>Tente de novo em instantes ou fale com a secretaria pelo telefone <a href={igreja.telefoneHref}>{igreja.telefone}</a>.</p>
          <div className="acoes"><TentarNovamente /></div>
        </div>
      </section>
    );

  return (
    <section className="faixa duas primeira inscricao">
      <div>
        <p>Inscrição</p>
        <h1>{evento.nome}</h1>
        <Dados evento={evento} />
        <Link className="seta" href={`/eventos/${evento.slug}`}>Ver detalhes do evento</Link>
      </div>
      {perguntas ? (
        <div>
          {!inscricoesAtivas && <div className="aviso teste"><p className="aviso-titulo">Formulário em teste</p><p>Você pode preencher para conferir, mas nenhuma inscrição será enviada por aqui.</p></div>}
          <Formulario slug={evento.slug} preco={evento.preco ?? 0} parcelas={evento.parcelas ?? 1} perguntas={perguntas} />
          <p className="ajuda">Seus dados vão para a secretaria da igreja, que cuida desta inscrição.{(evento.preco ?? 0) > 0 && " O pagamento é feito na página do Asaas."}{igreja.privacidade && <> <a href={igreja.privacidade}>Política de Privacidade</a></>}</p>
        </div>
      ) : (
        <div className="aviso">
          <p className="aviso-titulo">{situacao(evento) ?? "As inscrições deste evento não estão abertas."}</p>
          <div className="acoes"><Link className="botao" href="/eventos">Ver outros eventos</Link><a className="seta" href="#contato">Falar com a secretaria</a></div>
        </div>
      )}
    </section>
  );
}
