import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/conteudo/igreja";
import clara from "@/midia/marca-fundo-claro.png";
import escura from "@/midia/marca-fundo-escuro.png";

/** Marca oficial, em duas versões. O tema decide qual aparece. */
export function Marca() {
  return (
    <Link href="/" className="marca" aria-label={`${igreja.nome}, página inicial`}>
      <Image className="marca-clara" src={clara} alt="" sizes="220px" loading="eager" />
      <Image className="marca-escura" src={escura} alt="" sizes="220px" loading="eager" />
    </Link>
  );
}
