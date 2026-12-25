import Image from "next/image";
import type { Midia } from "@/conteudo/midias";

type Props = { midia: Midia; className?: string; sizes: string; prioridade?: "critica" | "primeira-dobra" };

/** Cena fotográfica com ponto focal. A etiqueta só aparece em imagens provisórias. */
export function Cena({ midia, className = "", sizes, prioridade }: Props) {
  return (
    <figure className={`cena ${className}`}>
      <Image
        src={midia.src}
        alt={midia.alt}
        sizes={sizes}
        preload={prioridade === "critica"}
        loading={prioridade ? "eager" : "lazy"}
        fetchPriority={prioridade === "critica" ? "high" : undefined}
        style={{ objectPosition: midia.foco }}
      />
      {midia.provisoria && <figcaption>Imagem provisória</figcaption>}
    </figure>
  );
}
