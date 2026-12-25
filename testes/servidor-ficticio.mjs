// Servidor de dados FICTÍCIOS. Só existe para os testes: o site publicado nunca usa este arquivo.
import http from "node:http";

const dia = (n, hora) => {
  const d = new Date(Date.now() + n * 864e5);
  const data = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);
  return hora ? `${data}T${hora}:00-03:00` : data;
};
const agenda = [
  { id: "1", titulo: "Encontro de teste", inicio: dia(2, "19:30"), local: "Local de teste" },
  { id: "2", titulo: "Segundo encontro de teste", inicio: dia(5, "10:00") },
  { id: "3", titulo: "Encontro de teste com inscrição", inicio: dia(5, "18:00"), eventoSlug: "evento-aberto" },
  { id: "0", titulo: "Encontro que já passou", inicio: dia(-3, "10:00") },
];
const aberto = { slug: "evento-aberto", nome: "Evento fictício aberto", inicio: dia(20), fim: dia(23), local: "Local de teste", descricao: "Descrição de teste do evento.", preco: 1250.5, vagas: 12, inscricoes: "abertas", parcelamento: "Em até 3 vezes (teste).", condicoes: "Condições de teste." };
const encerrado = { slug: "evento-encerrado", nome: "Evento fictício com inscrições encerradas", inicio: dia(9, "09:00"), preco: 0, inscricoes: "encerradas" };
const longo = { slug: "evento-longo", nome: "Encontro fictício de famílias, jovens e adolescentes com um título excepcionalmente longo para testar quebras", inicio: dia(40, "19:00"), gratuito: true, vagas: 0, inscricoes: "abertas" };
const passado = { slug: "evento-passado", nome: "Evento que já passou", inicio: dia(-10), fim: dia(-8), inscricoes: "abertas" };
const emCurso = { slug: "evento-em-curso", nome: "Evento fictício em andamento", inicio: dia(-1), fim: dia(1), inscricoes: "encerradas" };

const cenarios = {
  varios: { agenda, eventos: [longo, aberto, passado, encerrado, emCurso] },
  um: { agenda, eventos: [aberto, passado] },
  vazio: { agenda: [], eventos: [] },
  passados: { agenda: [agenda[3]], eventos: [passado] },
  malformado: { agenda: "?" },
};
let atual = "varios";
http.createServer((q, r) => {
  const nome = q.url.match(/^\/cenario\/([a-z]+)$/)?.[1];
  if (nome) { atual = nome; return r.end("ok"); }
  if (atual === "falha") { r.statusCode = 500; return r.end(); }
  r.setHeader("content-type", "application/json");
  r.end(JSON.stringify(cenarios[atual]));
}).listen(4999);
