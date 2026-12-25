import Link from "next/link";
import { igreja, rodape } from "@/conteudo/igreja";
import { destinos } from "@/config/rotas";
import { temFonte } from "@/dados/programacao";

export function Contato() {
  return (
    <section id="contato" className="contato" aria-labelledby="t-contato" tabIndex={-1}>
      <h2 id="t-contato">Quer falar com a gente?</h2>
      <div className="contato-canais">
        <p>A secretaria responde por telefone e por e-mail sobre horários, eventos e como chegar.</p>
        <address>
          <a className="canal" href={igreja.telefoneHref}><small>Telefone</small>{igreja.telefone}</a>
          <a className="canal canal-email" href={igreja.emailHref}><small>E-mail</small>secretariameier<wbr />@ibatitude.com.br</a>
          {igreja.endereco && igreja.mapa && <a className="canal canal-email" href={igreja.mapa}><small>Como chegar</small>{igreja.endereco}</a>}
        </address>
      </div>
    </section>
  );
}

export function Rodape() {
  const d = destinos(temFonte);
  return (
    <footer className="rodape">
      <div>
        <p className="rodape-nome">{igreja.nome}</p>
        <p>{igreja.cidade}</p>
      </div>
      <p className="rodape-texto">{rodape}</p>
      <nav aria-label="Links rápidos">
        <ul>
          <li><Link href="/">Início</Link></li>
          <li><Link href="/quem-somos">Quem Somos</Link></li>
          <li><Link href={d.eventos}>Eventos</Link></li>
          <li><Link href={d.agenda}>Agenda</Link></li>
        </ul>
        <ul>
          <li><a href="#contato">Contato</a></li>
          {igreja.redes.map((r) => <li key={r.nome}><a href={r.href}>{r.nome}</a></li>)}
          {igreja.privacidade && <li><a href={igreja.privacidade}>Política de Privacidade</a></li>}
          {igreja.termos && <li><a href={igreja.termos}>Termos de Uso</a></li>}
        </ul>
      </nav>
      <p className="legal">
        © {new Date().getFullYear()} {igreja.nome}. Todos os direitos reservados.{" "}
        <span>Desenvolvido por {igreja.credito.href ? <a href={igreja.credito.href}>{igreja.credito.nome}</a> : igreja.credito.nome}</span>
      </p>
    </footer>
  );
}
