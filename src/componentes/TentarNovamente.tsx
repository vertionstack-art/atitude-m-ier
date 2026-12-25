"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function TentarNovamente() {
  const rota = useRouter();
  const [carregando, iniciar] = useTransition();
  return (
    <button type="button" className="botao" disabled={carregando} onClick={() => iniciar(() => rota.refresh())}>
      {carregando ? "Carregando" : "Tentar de novo"}
    </button>
  );
}
