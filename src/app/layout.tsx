import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Marca } from "@/componentes/Marca";
import { Navegacao } from "@/componentes/Navegacao";
import { Contato, Rodape } from "@/componentes/Rodape";
import { scriptTema } from "@/config/tema";
import { destinos, painel, PUBLICADO, SITE_URL } from "@/config/rotas";
import { igreja } from "@/conteudo/igreja";
import { temFonte } from "@/dados/programacao";
import "./estilo.css";

const sans = localFont({
  src: [
    { path: "../fontes/dm-sans-latin-opsz-normal.woff2", style: "normal", weight: "100 1000" },
    { path: "../fontes/dm-sans-latin-opsz-italic.woff2", style: "italic", weight: "100 1000" },
  ],
  variable: "--sans", display: "swap", adjustFontFallback: "Arial",
});
const mao = localFont({ src: "../fontes/mr-de-haviland-latin-400-normal.woff2", variable: "--mao", display: "swap", preload: false });

const descricao = "Uma família que caminha junto no Méier, Rio de Janeiro. Conheça a igreja, veja a agenda, inscreva-se nos eventos e fale com a secretaria.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${igreja.nome} | Rio de Janeiro`, template: `%s | ${igreja.nomeCurto}` },
  description: descricao,
  alternates: { canonical: "./" },
  robots: PUBLICADO ? undefined : { index: false, follow: false },
  openGraph: { type: "website", locale: "pt_BR", siteName: igreja.nome, title: igreja.nome, description: descricao, url: "./" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#FBF8F2" }, { media: "(prefers-color-scheme: dark)", color: "#191816" }],
};

const dadosIgreja = {
  "@context": "https://schema.org", "@type": "Church", name: igreja.nome, url: SITE_URL, telephone: "+55 21 99512-9424", email: igreja.email,
  address: { "@type": "PostalAddress", addressLocality: "Rio de Janeiro", addressRegion: "RJ", addressCountry: "BR", ...(igreja.endereco && { streetAddress: igreja.endereco }) },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const d = destinos(temFonte);
  return (
    <html lang="pt-BR" className={`${sans.variable} ${mao.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
        <noscript><style>{`.menu{display:flex!important}.abrir-menu,.tema{display:none!important}.topo{flex-wrap:wrap}`}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosIgreja).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <a className="pular" href="#conteudo">Pular para o conteúdo</a>
        <header className="topo">
          <Marca />
          <Navegacao agenda={d.agenda} eventos={d.eventos} painel={painel} />
        </header>
        <main id="conteudo" tabIndex={-1}>
          {children}
          <Contato />
        </main>
        <Rodape />
      </body>
    </html>
  );
}
