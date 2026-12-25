import type { StaticImageData } from "next/image";
import comunidade from "@/midia/provisoria-comunidade.webp";
import encontro from "@/midia/provisoria-encontro.webp";
import geracoes from "@/midia/provisoria-geracoes.webp";
import recorte from "@/midia/provisoria-geracoes-recorte.webp";

export type Midia = {
  src: StaticImageData;
  alt: string;
  /** Ponto focal em "horizontal vertical": o que nunca pode ser cortado. */
  foco: string;
  /** true mostra a etiqueta "Imagem provisória". Mude para false ao usar foto oficial. */
  provisoria: boolean;
};

export const midias = {
  comunidade: { src: comunidade, alt: "Ilustração de seis pessoas abraçadas, vistas de costas, diante das montanhas", foco: "50% 60%", provisoria: true },
  encontro: { src: encontro, alt: "Ilustração em preto e branco de duas pessoas em um abraço", foco: "75% 40%", provisoria: true },
  geracoes: { src: geracoes, alt: "Ilustração de crianças, adultos e idosos de mãos dadas em um campo aberto", foco: "4% 50%", provisoria: true },
} satisfies Record<string, Midia>;

/**
 * Recorte da MESMA imagem de `geracoes`, com fundo transparente e a mesma largura,
 * só que mais alto: o excedente fica acima da moldura. Use null para desligar o efeito.
 */
export const recorteGeracoes: StaticImageData | null = recorte;
