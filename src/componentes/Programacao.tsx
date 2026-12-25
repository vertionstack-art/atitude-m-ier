import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/conteudo/igreja";
import { destinos, externo, inscricao } from "@/config/rotas";
import { chaveDia, moeda, partes, periodo } from "@/dados/datas";
import { buscarProgramacao, futuros, separarDestaque, temFonte, type Encontro, type Evento } from "@/dados/programacao";
import { temPainel } from "@/dados/painel";
import { TentarNovamente } from "./TentarNovamente";

const d = destinos(temFonte);

export function Carregando({ rotulo }: { rotulo: string }) {
  return (
    <div className="aviso" role="status">
      <p>{rotulo}</p>
      <noscript><a className="seta" href="#contato">Falar com a secretaria</a></noscript>
    </div>
  );
}

function Erro({ caminho }: { caminho: "/agenda" | "/eventos" }) {
  const oficial = externo(caminho);
  return (
    <div className="aviso" role="alert">
      <p className="aviso-titulo">Não foi possível carregar a programação.</p>
      <p>Tente de novo em instantes ou fale com a secretaria pelo telefone <a href={igreja.telefoneHref}>{igreja.telefone}</a>.</p>
      <div className="acoes"><TentarNovamente />{oficial && <a className="seta" href={oficial}>Abrir no site atual</a>}</div>
    </div>
  );
}

/* ---------- Primeira dobra ---------- */
export async function ProximoEncontro() {
  const p = await buscarProgramacao();
  if (p.estado === "ok") {
    const encontro = futuros(p.agenda)[0];
    const evento = futuros(p.eventos)[0];
    const inicio = encontro?.inicio ?? evento?.inicio;
    if (inicio) {
      const t = partes(inicio);
      return <><strong>{encontro ? "Próximo encontro" : "Próximo evento"}</strong><span>{t.semana}, {t.dia} {t.mes}{t.hora && `, ${t.hora}`}</span><span>{encontro?.titulo ?? evento?.nome}</span></>;
    }
  }
  return <SemHorario />;
}
export const SemHorario = () => (
  <><strong>Programação</strong><a href="#contato">Consultar horários com a secretaria</a><Link href={d.eventos}>Ver eventos</Link></>
);

/* ---------- Agenda ---------- */
function ListaAgenda({ itens }: { itens: Encontro[] }) {
  const dias = Map.groupBy(itens, (i) => chaveDia(i.inicio));
  return (
    <ol className="agenda">
      {[...dias].map(([dia, lista]) => {
        const t = partes(dia);
        return (
          <li key={dia} className="agenda-dia">
            <h3><time dateTime={dia}><b>{t.dia}</b> {t.mes}<span>{t.semana}</span></time></h3>
            <ul>
              {lista.map((i) => (
                <li key={i.id}>
                  <p className="agenda-hora">{partes(i.inicio).hora ?? "Horário a confirmar"}</p>
                  <div>
                    <p className="agenda-titulo">{i.titulo}</p>
                    {i.local && <p>{i.local}</p>}
                  </div>
                  {i.eventoSlug ? <Link className="seta" href={`/eventos/${i.eventoSlug}`} aria-label={`Com inscrição: ver detalhes de ${i.titulo}`}>Com inscrição</Link> : <p className="livre">Encontro livre</p>}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}

export async function Agenda({ limite }: { limite?: number }) {
  const p = await buscarProgramacao();
  if (p.estado === "erro") return <Erro caminho="/agenda" />;
  const oficial = externo("/agenda");
  if (p.estado === "sem-fonte" && oficial)
    return (
      <div className="aviso">
        <p className="aviso-titulo">Os encontros da semana estão na agenda da igreja.</p>
        <p>Lá você confere dias, horários e atividades. Se preferir, a secretaria informa por telefone.</p>
        <div className="acoes"><a className="botao" href={oficial}>Ver agenda completa</a><a className="seta" href="#contato">Falar com a secretaria</a></div>
      </div>
    );
  const itens = p.estado === "ok" ? futuros(p.agenda) : [];
  if (!itens.length)
    return (
      <div className="aviso">
        <p className="aviso-titulo">Agenda em atualização</p>
        <p>Os próximos encontros ainda serão divulgados. A secretaria informa os horários.</p>
        <div className="acoes"><a className="botao" href="#contato">Falar com a secretaria</a><Link className="seta" href={d.eventos}>Ver eventos</Link></div>
      </div>
    );
  return (
    <>
      <ListaAgenda itens={limite ? itens.slice(0, limite) : itens} />
      {limite && <Link className="seta" href="/agenda">Ver agenda completa</Link>}
    </>
  );
}

/* ---------- Eventos ---------- */
const dominios = (process.env.CAPAS_DOMINIOS || "i.ibb.co").split(",").map((x) => x.trim()).filter(Boolean);
export function Capa({ evento, sizes }: { evento: Evento; sizes: string }) {
  if (!evento.capa || !/^https:\/\//.test(evento.capa)) return null;
  const otimizada = dominios.includes(new URL(evento.capa).hostname);
  return (
    <div className="capa">
      {otimizada
        ? <Image src={evento.capa} alt={`Arte de divulgação: ${evento.nome}`} fill sizes={sizes} />
        // eslint-disable-next-line @next/next/no-img-element -- domínio ainda não liberado em CAPAS_DOMINIOS
        : <img src={evento.capa} alt={`Arte de divulgação: ${evento.nome}`} loading="lazy" decoding="async" />}
    </div>
  );
}

export function valor(e: Evento) {
  if (e.gratuito || e.preco === 0) return "Gratuito";
  return e.preco != null ? moeda(e.preco) : null;
}
export function situacao(e: Evento) {
  if (e.inscricoes === "encerradas") return "Inscrições encerradas";
  if (e.inscricoes === "esgotadas") return "Vagas esgotadas";
  if (e.inscricoes === "abertas") return e.vagas != null ? `Inscrições abertas, ${e.vagas} ${e.vagas === 1 ? "vaga" : "vagas"}` : "Inscrições abertas";
  return null;
}
export function Dados({ evento: e }: { evento: Evento }) {
  const hora = partes(e.inicio).hora;
  const linhas = [
    ["Quando", periodo(e.inicio, e.fim) + (hora ? `, ${hora}` : "")],
    ["Onde", e.local],
    ["Valor", valor(e)],
    ["Situação", situacao(e)],
  ].filter((l) => l[1]);
  return <dl className="dados">{linhas.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>;
}
export function BotaoInscricao({ evento }: { evento: Evento }) {
  const href = inscricao(evento.slug, temPainel);
  if (evento.inscricoes !== "abertas") return null;
  return href ? <Link className="botao" href={href}>Fazer inscrição</Link> : <a className="botao" href="#contato">Inscrever-se com a secretaria</a>;
}

export async function Eventos({ completa }: { completa?: boolean }) {
  const p = await buscarProgramacao();
  if (p.estado === "erro") return <Erro caminho="/eventos" />;
  const oficial = externo("/eventos");
  if (p.estado === "sem-fonte" && oficial)
    return (
      <div className="aviso">
        <p className="aviso-titulo">Datas, valores e vagas ficam na página de eventos.</p>
        <p>Escolha a programação, veja os detalhes e faça sua inscrição por lá.</p>
        <div className="acoes"><a className="botao" href={oficial}>Ver todos os eventos</a></div>
      </div>
    );
  const { destaque, demais } = separarDestaque(p.estado === "ok" ? p.eventos : []);
  if (!destaque)
    return (
      <div className="aviso">
        <p className="aviso-titulo">Nenhum evento com data marcada agora.</p>
        <p>Enquanto isso, participe dos encontros da semana.</p>
        <div className="acoes"><Link className="botao" href={d.agenda}>Ver agenda</Link><a className="seta" href="#contato">Falar com a secretaria</a></div>
      </div>
    );
  const lista = completa ? demais : demais.slice(0, 4);
  return (
    <>
      <article className={`destaque ${destaque.capa ? "" : "sem-capa"}`}>
        <Capa evento={destaque} sizes="(min-width: 1000px) 55vw, 92vw" />
        <div>
          <h3>{destaque.nome}</h3>
          {destaque.descricao && <p className="resumo">{destaque.descricao}</p>}
          <Dados evento={destaque} />
          <Link className="botao" href={`/eventos/${destaque.slug}`} aria-label={`Ver detalhes de ${destaque.nome}`}>Ver detalhes</Link>
        </div>
      </article>
      {lista.length > 0 && (
        <ul className="demais">
          {lista.map((e) => (
            <li key={e.slug}>
              <Capa evento={e} sizes="180px" />
              <div>
                <h3><Link href={`/eventos/${e.slug}`}>{e.nome}</Link></h3>
                <p>{periodo(e.inicio, e.fim)}{e.local && `. ${e.local}`}</p>
              </div>
              <p className="demais-situacao">{[valor(e), situacao(e)].filter(Boolean).join(". ")}</p>
              <Link className="seta" href={`/eventos/${e.slug}`} aria-label={`Ver detalhes de ${e.nome}`}>Ver detalhes</Link>
            </li>
          ))}
        </ul>
      )}
      {!completa && <Link className="seta" href="/eventos">Ver todos os eventos</Link>}
    </>
  );
}
