// Painel FICTÍCIO para os testes da inscrição. Imita só as leituras e o envio que o site usa.
import http from "node:http";

const dia = (n) => new Date(Date.now() + n * 864e5).toISOString();
const base = { active: true, deleted_at: null, description: "Descrição de teste.", landing_description: "Informações de teste.", max_installments: 3, image_url: null, total_capacity: 50, filled_spots: 10, location: "Local de teste", registration_deadline: null, allow_public_registration: true, show_on_site: true, hide_capacity_on_site: false, show_on_agenda: false, agenda_order: null };
const uuid = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const eventos = [
  { ...base, id: uuid(1), slug: "retiro-pago", title: "Retiro fictício pago", event_date: dia(20), price: 300 },
  { ...base, id: uuid(2), slug: "encontro-gratis", title: "Encontro fictício grátis", event_date: dia(30), price: 0, show_on_agenda: true },
  { ...base, id: uuid(3), slug: "equipe-oculta", title: "Evento fictício oculto", event_date: dia(20), price: 0, show_on_site: false },
  { ...base, id: uuid(4), slug: "lotado", title: "Evento fictício lotado", event_date: dia(25), price: 0, filled_spots: 50 },
  { ...base, id: uuid(5), slug: "ja-passou", title: "Evento fictício que já passou", event_date: dia(-10), price: 0 },
  { ...base, id: uuid(6), slug: "recusado", title: "Evento fictício recusado", event_date: dia(35), price: 0 },
];
const tipos = ["short_text", "multiple_choice", "single_choice", "boolean", "number", "long_text"];
const perguntas = tipos.map((t, i) => ({ id: uuid(i + 1), question_text: `Pergunta ${t}`, question_type: t, help_text: null, placeholder: null, is_required: i < 3 }));
const opcoes = [2, 3].flatMap((q) => ["A", "B"].map((l) => ({ id: `op-${q}-${l}`, question_id: uuid(q), label: `Opção ${l}` })));
let recebidas = [];

http.createServer((q, r) => {
  const u = new URL(q.url, "http://x"), p = u.searchParams;
  const json = (v, s = 200) => { r.statusCode = s; r.setHeader("content-type", "application/json"); r.end(JSON.stringify(v)); };
  if (u.pathname === "/recebidas") { const v = recebidas; recebidas = []; return json(v); }
  if (u.pathname === "/rest/v1/events") {
    let l = eventos;
    if (p.get("or")) l = l.filter((e) => e.show_on_site || e.show_on_agenda);
    if (p.get("slug")) l = l.filter((e) => `eq.${e.slug}` === p.get("slug"));
    return json(l);
  }
  if (u.pathname === "/rest/v1/event_questionnaires") return json(p.get("event_id") === `eq.${uuid(1)}` ? [{ id: uuid(9) }] : []);
  if (u.pathname === "/rest/v1/event_questions") return json(perguntas);
  if (u.pathname === "/rest/v1/event_question_options") return json(opcoes);
  if (u.pathname === "/functions/v1/create-event-checkout" && q.method === "POST") {
    let corpo = "";
    q.on("data", (c) => (corpo += c));
    return q.on("end", () => {
      const b = JSON.parse(corpo);
      recebidas.push(b);
      if (b.eventId === uuid(6)) return json({ error: "Motivo de teste." }, 400);
      json(b.eventId === uuid(1) ? { requiresPayment: true, checkoutUrl: "https://pagamento.exemplo.test/cobranca", subscriptionId: "s" } : { requiresPayment: false, subscriptionId: "s" });
    });
  }
  json({}, u.pathname === "/" ? 200 : 404);
}).listen(4998);
