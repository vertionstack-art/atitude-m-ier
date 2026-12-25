"use client";
import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { moeda } from "@/dados/datas";
import { inscrever, type EstadoInscricao } from "@/dados/inscricao";
import type { Pergunta } from "@/dados/painel";

type Props = { slug: string; preco: number; parcelas: number; perguntas: Pergunta[] };

export function Formulario({ slug, preco, parcelas, perguntas }: Props) {
  const [estado, enviar, enviando] = useActionState<EstadoInscricao, FormData>(inscrever.bind(null, slug), null);
  const aviso = useRef<HTMLDivElement>(null);
  useEffect(() => { if (estado) aviso.current?.focus(); }, [estado]);

  // Enviar por aqui, e não direto pelo "action", preserva o que foi digitado quando algo precisa de correção.
  const aoEnviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (enviando) return;
    const dados = new FormData(e.currentTarget);
    startTransition(() => enviar(dados));
  };
  const erro = (campo: string) => estado?.campos[campo];
  const marca = (campo: string) => ({ id: campo, name: campo, "aria-invalid": erro(campo) ? true : undefined, "aria-describedby": erro(campo) ? `${campo}-erro` : undefined });

  return (
    <form className="formulario" action={enviar} onSubmit={aoEnviar}>
      {estado && <div ref={aviso} className="aviso" role="alert" tabIndex={-1}><p className="aviso-titulo">{estado.mensagem}</p></div>}

      <fieldset>
        <legend>Seus dados</legend>
        <Campo rotulo="Nome completo" campo="nome" erro={erro("nome")} obrigatorio><input {...marca("nome")} required autoComplete="name" /></Campo>
        <Campo rotulo="E-mail" campo="email" erro={erro("email")} obrigatorio><input {...marca("email")} required type="email" autoComplete="email" /></Campo>
        <Campo rotulo="Telefone com DDD" campo="telefone" erro={erro("telefone")} obrigatorio><input {...marca("telefone")} required type="tel" autoComplete="tel-national" /></Campo>
        <Campo rotulo="CPF" campo="cpf" erro={erro("cpf")} obrigatorio><input {...marca("cpf")} required inputMode="numeric" maxLength={14} autoComplete="off" /></Campo>
        <Campo rotulo="Data de nascimento" campo="nascimento" erro={erro("nascimento")} obrigatorio><input {...marca("nascimento")} required type="date" min="1900-01-01" autoComplete="bday" /></Campo>
      </fieldset>

      {perguntas.length > 0 && (
        <fieldset>
          <legend>Perguntas do evento</legend>
          {perguntas.map((p) => <Resposta key={p.id} p={p} erro={erro(`q-${p.id}`)} marca={marca(`q-${p.id}`)} />)}
        </fieldset>
      )}

      {preco > 0 && (
        <fieldset className="pagamento">
          <legend>Forma de pagamento</legend>
          <div className="opcoes">
            <label><input type="radio" name="pagamento" value="pix" defaultChecked /> PIX, {moeda(preco)}</label>
            <label><input type="radio" name="pagamento" value="credit_card" /> Cartão de crédito</label>
          </div>
          <div className="parcelas">
            <Campo rotulo="Parcelas" campo="parcelas" ajuda="Valores aproximados. O valor final aparece na página de pagamento do Asaas.">
              <select id="parcelas" name="parcelas">
                {Array.from({ length: parcelas }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}x de {moeda(preco / n)}</option>)}
              </select>
            </Campo>
          </div>
        </fieldset>
      )}

      <button className="botao" type="submit" disabled={enviando}>{enviando ? "Enviando" : preco > 0 ? "Continuar para o pagamento" : "Confirmar inscrição"}</button>
    </form>
  );
}

function Campo({ rotulo, campo, erro, ajuda, obrigatorio, children }: { rotulo: string; campo: string; erro?: string; ajuda?: string | null; obrigatorio?: boolean; children: ReactNode }) {
  return (
    <div className="campo">
      <label htmlFor={campo}>{rotulo}{!obrigatorio && campo !== "parcelas" && <span> (opcional)</span>}</label>
      {ajuda && <p className="ajuda">{ajuda}</p>}
      {children}
      {erro && <p className="erro" id={`${campo}-erro`}>{erro}</p>}
    </div>
  );
}

function Resposta({ p, erro, marca }: { p: Pergunta; erro?: string; marca: { id: string; name: string } }) {
  if (p.tipo === "multiple_choice")
    return (
      <fieldset className="campo" id={marca.id} aria-describedby={erro ? `${marca.id}-erro` : undefined}>
        <legend>{p.texto}{!p.obrigatoria && <span> (opcional)</span>}</legend>
        {p.ajuda && <p className="ajuda">{p.ajuda}</p>}
        <div className="opcoes">{p.opcoes.map((o) => <label key={o.id}><input type="checkbox" name={marca.name} value={o.id} /> {o.nome}</label>)}</div>
        {erro && <p className="erro" id={`${marca.id}-erro`}>{erro}</p>}
      </fieldset>
    );
  if (p.tipo === "boolean")
    return <div className="campo opcoes"><label><input {...marca} type="checkbox" value="sim" /> {p.texto}</label>{p.ajuda && <p className="ajuda">{p.ajuda}</p>}</div>;
  const comum = { ...marca, required: p.obrigatoria, placeholder: p.exemplo ?? undefined };
  return (
    <Campo rotulo={p.texto} campo={marca.id} erro={erro} ajuda={p.ajuda} obrigatorio={p.obrigatoria}>
      {p.tipo === "long_text" ? <textarea {...comum} rows={4} maxLength={3000} />
        : p.tipo === "single_choice" ? <select {...marca} required={p.obrigatoria} defaultValue=""><option value="">Selecione</option>{p.opcoes.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}</select>
        : <input {...comum} type={p.tipo === "number" ? "number" : p.tipo === "date" ? "date" : "text"} step={p.tipo === "number" ? "any" : undefined} maxLength={p.tipo === "short_text" ? 3000 : undefined} />}
    </Campo>
  );
}
