/** Roda antes da pintura, para a página não piscar no tema errado. */
export const scriptTema = `try{var t=localStorage.getItem("tema");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t}catch(e){}`;
