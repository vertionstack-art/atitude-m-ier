"use client";


export function Tema() {
  function alternar() {
    const raiz = document.documentElement;
    const atual = raiz.dataset.tema ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro");
    const novo = atual === "escuro" ? "claro" : "escuro";
    raiz.dataset.tema = novo;
    try { localStorage.setItem("tema", novo); } catch {}
  }
  return (
    <button type="button" className="tema" onClick={alternar} aria-label="Alternar entre tema claro e escuro" title="Alternar tema">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
      </svg>
    </button>
  );
}
