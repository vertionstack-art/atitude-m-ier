import type { Metadata } from "next";
import { Suspense } from "react";
import { Agenda, Carregando } from "@/componentes/Programacao";

export const metadata: Metadata = { title: "Agenda", description: "Dias e horários dos encontros da Igreja Batista Atitude Méier, no Rio de Janeiro." };

export default function PaginaAgenda() {
  return (
    <section className="faixa duas primeira">
      <h1>Quando nos encontramos?</h1>
      <div><Suspense fallback={<Carregando rotulo="Carregando a agenda" />}><Agenda /></Suspense></div>
    </section>
  );
}
