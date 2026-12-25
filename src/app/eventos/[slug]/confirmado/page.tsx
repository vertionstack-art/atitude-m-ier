import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Inscrição recebida", robots: { index: false } };

export default function PaginaConfirmado() {
  return (
    <section className="faixa duas primeira">
      <h1>Que alegria ter você conosco.</h1>
      <div className="aviso">
        <p className="aviso-titulo">Inscrição recebida</p>
        <p>Nossa equipe está preparando tudo com carinho. Se tiver alguma dúvida, fale com a secretaria.</p>
        <div className="acoes"><Link className="botao" href="/eventos">Ver outros eventos</Link><Link className="seta" href="/">Voltar ao início</Link></div>
      </div>
    </section>
  );
}
