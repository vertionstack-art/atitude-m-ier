"use client";
import { useRef, useState } from "react";

/** O player só é baixado depois do clique, sem reprodução automática. */
export function Video({ codigo }: { codigo: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" className="seta" onClick={() => { setAberto(true); dialogo.current?.showModal(); }}>Assistir ao vídeo</button>
      <dialog ref={dialogo} className="video" aria-label="Vídeo institucional" onClose={() => setAberto(false)}>
        <button type="button" className="fechar-menu" onClick={() => dialogo.current?.close()}>Fechar vídeo</button>
        {aberto && (
          <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(codigo)}`} title="Vídeo institucional da Igreja Batista Atitude Méier"
            allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        )}
      </dialog>
    </>
  );
}
