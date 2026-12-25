import type { Metadata } from "next";
import { Suspense } from "react";
import { Etapas } from "@/componentes/Etapas";
import { Carregando, Eventos } from "@/componentes/Programacao";

export const metadata: Metadata = { title: "Eventos", description: "Próximos eventos da Igreja Batista Atitude Méier: datas, valores, vagas e inscrição." };

export default function PaginaEventos() {
  return (
    <>
      <section className="faixa eventos primeira">
        <div className="cabeca"><h1>Próximos eventos</h1><p>Viva o que Deus tem preparado.</p></div>
        <h2 className="so-leitor">Lista de eventos</h2>
        <div><Suspense fallback={<Carregando rotulo="Carregando os eventos" />}><Eventos completa /></Suspense></div>
      </section>
      <Etapas />
    </>
  );
}
