"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Tema } from "./Tema";

type Props = { agenda: string; eventos: string; painel: string | null };

export function Navegacao({ agenda, eventos, painel }: Props) {
  const caminho = usePathname();
  const dialogo = useRef<HTMLDialogElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const [aberto, setAberto] = useState(false);
  const fechar = () => dialogo.current?.close();

  // Ao passar para a versão de computador, o menu móvel não pode ficar aberto por trás.
  useEffect(() => {
    const largo = matchMedia("(min-width: 1000px)");
    const ouvir = () => largo.matches && dialogo.current?.close();
    largo.addEventListener("change", ouvir);
    return () => largo.removeEventListener("change", ouvir);
  }, []);

  const itens = [
    { nome: "Início", href: "/", ativo: caminho === "/" },
    { nome: "Quem Somos", href: "/quem-somos", ativo: caminho === "/quem-somos" },
    { nome: "Eventos", href: eventos, ativo: caminho.startsWith("/eventos") },
    { nome: "Contato", href: "#contato", ativo: false },
  ];
  const lista = (
    <ul>
      {itens.map((i) => (
        <li key={i.nome}>
          <Link href={i.href} aria-current={i.ativo ? "page" : undefined} onClick={fechar}>{i.nome}</Link>
        </li>
      ))}
      <li>
        <Link className="botao" href={agenda} aria-current={caminho === "/agenda" ? "page" : undefined} onClick={fechar}>Ver agenda</Link>
      </li>
    </ul>
  );

  return (
    <>
      <div className="utilitarios">
        {painel && <a className="painel" href={painel}>Painel</a>}
        <Tema />
      </div>
      <nav className="menu" aria-label="Principal">{lista}</nav>
      <button ref={botao} type="button" className="abrir-menu" aria-haspopup="dialog" aria-expanded={aberto} aria-controls="menu-movel"
        onClick={() => { dialogo.current?.showModal(); setAberto(true); }}>
        Menu
      </button>
      <dialog id="menu-movel" ref={dialogo} className="menu-movel" aria-label="Menu"
        onClose={() => { setAberto(false); botao.current?.focus({ preventScroll: true }); }}>
        <button type="button" className="fechar-menu" onClick={fechar}>Fechar</button>
        <nav aria-label="Menu principal">{lista}</nav>
        {painel && <a className="painel" href={painel}>Painel da igreja</a>}
      </dialog>
    </>
  );
}
