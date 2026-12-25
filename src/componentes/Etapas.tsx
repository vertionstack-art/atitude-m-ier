import Link from "next/link";
import { etapas } from "@/conteudo/igreja";

export function Etapas({ eventos }: { eventos?: string }) {
  return (
    <section className="faixa etapas" aria-labelledby="t-etapas">
      <h2 id="t-etapas">Como se inscrever</h2>
      <ol>
        {etapas.map((e, i) => (
          <li key={e.titulo}>
            <span className="numero" aria-hidden="true">0{i + 1}</span>
            <h3>{e.titulo}</h3>
            <p>{e.texto}</p>
          </li>
        ))}
      </ol>
      {eventos && <Link className="seta" href={eventos}>Ver eventos</Link>}
    </section>
  );
}
