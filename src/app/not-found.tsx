import Link from "next/link";
export default function NaoEncontrada() {
  return (
    <section className="faixa duas primeira">
      <h1>Esta página não existe.</h1>
      <div className="aviso">
        <p>O endereço pode ter mudado ou o evento já saiu da programação.</p>
        <div className="acoes"><Link className="botao" href="/">Ir para o início</Link><Link className="seta" href="/eventos">Ver eventos</Link></div>
      </div>
    </section>
  );
}
