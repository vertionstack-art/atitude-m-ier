import type { Metadata } from "next";
import Link from "next/link";
import { Cena } from "@/componentes/Cena";
import { Video } from "@/componentes/Video";
import { destinos } from "@/config/rotas";
import { fundamentos, igreja, institucional, mensagem } from "@/conteudo/igreja";
import { midias } from "@/conteudo/midias";
import { temFonte } from "@/dados/programacao";

export const metadata: Metadata = {
  title: "Quem Somos",
  description: "Conheça a missão, a visão e os valores da Igreja Batista Atitude Méier, uma comunidade de fé, presença e propósito no Rio de Janeiro.",
};

export default function QuemSomos() {
  return (
    <>
      <section className="pagina-topo">
        <h1>{institucional.titulo}</h1>
        <div><p>{institucional.texto}</p><p>{mensagem}</p></div>
      </section>
      <div className="pagina-cena"><Cena midia={midias.encontro} sizes="92vw" prioridade="critica" /></div>
      <section className="faixa declaracoes" id="missao" aria-label="Missão, visão e valores">
        {institucional.declaracoes.map((d) => <div key={d.titulo}><h2>{d.titulo}</h2><p>{d.texto}</p></div>)}
      </section>
      <section className="faixa duas" aria-labelledby="t-fund">
        <h2 id="t-fund">Uma igreja para todas as gerações.</h2>
        <div className="mensagem solta">
          <dl>{fundamentos.map((f) => <div key={f.titulo}><dt>{f.titulo}</dt><dd>{f.texto}</dd></div>)}</dl>
          <div className="acoes">
            <Link className="botao" href={destinos(temFonte).agenda}>Ver agenda</Link>
            {igreja.videoYoutube && <Video codigo={igreja.videoYoutube} />}
          </div>
        </div>
      </section>
    </>
  );
}
