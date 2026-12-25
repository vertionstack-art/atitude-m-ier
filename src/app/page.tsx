import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Cena } from "@/componentes/Cena";
import { Etapas } from "@/componentes/Etapas";
import { Agenda, Carregando, Eventos, ProximoEncontro, SemHorario } from "@/componentes/Programacao";
import { Video } from "@/componentes/Video";
import { destinos } from "@/config/rotas";
import { apoioAbertura, fundamentos, igreja, mensagem, temas } from "@/conteudo/igreja";
import { midias, recorteGeracoes } from "@/conteudo/midias";
import { temFonte } from "@/dados/programacao";

export default function Inicio() {
  const d = destinos(temFonte);
  return (
    <>
      <section className="abertura" aria-labelledby="titulo">
        <div className="abertura-titulo">
          <p>{igreja.nome}</p>
          <h1 id="titulo"><span>Aqui você </span><span>é <em>amado.</em></span></h1>
        </div>
        <Cena midia={midias.comunidade} className="cena-cor" sizes="(min-width: 1000px) 34vw, 92vw" prioridade="critica" />
        <div className="abertura-apoio">
          <p>{apoioAbertura}</p>
          <div className="acoes">
            <Link className="botao" href={d.agenda}>Ver agenda</Link>
            <Link className="seta" href="/quem-somos">Conhecer a igreja</Link>
          </div>
        </div>
        <Cena midia={midias.encontro} className="cena-pb" sizes="(min-width: 1000px) 34vw, 80vw" prioridade="primeira-dobra" />
        <p className="info info-local"><strong>Onde estamos</strong><span>{igreja.bairro}</span>{igreja.mapa ? <a href={igreja.mapa}>Como chegar</a> : <a href={igreja.telefoneHref}>{igreja.telefone}</a>}</p>
        <p className="info info-agenda"><Suspense fallback={<SemHorario />}><ProximoEncontro /></Suspense></p>
      </section>

      <section aria-labelledby="t-vida">
        <h2 id="t-vida" className="so-leitor">A vida da igreja</h2>
        <ul className="temas">
          {temas.map((t) => <li key={t.titulo}><h3>{t.titulo}</h3><p>{t.texto}</p></li>)}
        </ul>
      </section>

      <section className="geracoes" aria-labelledby="t-geracoes">
        <h2 id="t-geracoes">
          <span>Uma igreja </span><span className="manuscrito">para todas </span><span className="linha-2">as gerações.</span>
        </h2>
        <p className="lateral">{igreja.nomeCurto}<br />Rio de Janeiro</p>
        <div className="panorama">
          <Cena midia={midias.geracoes} sizes="(min-width: 1000px) 92vw, 250vw" />
          {recorteGeracoes && <Image className="recorte" src={recorteGeracoes} alt="" sizes="(min-width: 1000px) 92vw, 250vw" style={{ objectPosition: `${midias.geracoes.foco.split(" ")[0]} 100%` }} />}
        </div>
        <div className="mensagem">
          <div>
            <p>{mensagem}</p>
            <div className="acoes">
              <Link className="seta" href="/quem-somos#missao">Conheça nossa missão</Link>
              {igreja.videoYoutube && <Video codigo={igreja.videoYoutube} />}
            </div>
          </div>
          <dl>{fundamentos.map((f) => <div key={f.titulo}><dt>{f.titulo}</dt><dd>{f.texto}</dd></div>)}</dl>
        </div>
      </section>

      <section className="faixa duas realce" id="agenda" aria-labelledby="t-agenda">
        <h2 id="t-agenda">Quando nos encontramos?</h2>
        <div><Suspense fallback={<Carregando rotulo="Carregando a agenda" />}><Agenda limite={6} /></Suspense></div>
      </section>

      <section className="faixa eventos" id="eventos" aria-labelledby="t-eventos">
        <div className="cabeca"><h2 id="t-eventos">Próximos eventos</h2><p><strong>Viva o que Deus tem preparado.</strong><br />Momentos especiais para crescer, se conectar e experimentar o melhor de Deus.</p></div>
        <div><Suspense fallback={<Carregando rotulo="Carregando os eventos" />}><Eventos /></Suspense></div>
      </section>

      <Etapas eventos={d.eventos} />
    </>
  );
}
