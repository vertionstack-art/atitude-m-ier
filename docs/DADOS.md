# Dados da agenda e dos eventos

## Fonte principal: o Painel da igreja

Com `SUPABASE_URL` e `SUPABASE_ANON_KEY`, o site lê os eventos do mesmo banco do site atual. O que for cadastrado no Painel aparece aqui em até 5 minutos.

- Este projeto não cria tabelas nem altera eventos. Só lê e envia inscrições para a função `create-event-checkout`, a mesma do site atual.
- "Mostrar no site" desligado: o evento sai da lista, mas abre pelo link direto. "Mostrar na agenda" controla a página Agenda.
- `INSCRICOES_ATIVAS=true` libera inscrições reais, com cobrança pelo Asaas. Sem isso, o formulário confere os dados e não envia nada.
- As três variáveis ficam na Vercel e, no computador, em `.env.local`. Nunca envie esse arquivo ao GitHub nem use a chave `service_role`.
- Depois de mudar uma variável na Vercel, publique de novo.

## Fonte alternativa: um endereço JSON

Se `PROGRAMACAO_URL` estiver preenchida, ela vale no lugar do Painel. Sem nenhuma das duas, os botões levam às páginas oficiais do site atual. Com ela, o site lê um endereço que devolva este JSON:

```json
{
  "agenda": [
    { "id": "1", "titulo": "...", "inicio": "2027-01-10T19:00:00-03:00", "fim": null, "local": null, "eventoSlug": null }
  ],
  "eventos": [
    {
      "slug": "nome-do-evento", "nome": "...", "inicio": "2027-01-10", "fim": "2027-01-13", "local": null,
      "descricao": null, "capa": "https://...", "preco": 0, "gratuito": true, "vagas": null,
      "inscricoes": "abertas", "inscricoesAte": null, "parcelamento": null, "condicoes": null
    }
  ]
}
```

- `inscricoes`: `abertas`, `encerradas` ou `esgotadas`. Sem esse campo, o botão de inscrição não aparece.
- Data sem hora é um dia local. Hora sem fuso é horário de São Paulo.
- Evento de vários dias continua visível até o fim do último dia.
- Falha de leitura mostra erro com nova tentativa. Lista vazia mostra "Agenda em atualização".
- `PROGRAMACAO_URL` precisa existir na Vercel antes do build. Depois de incluir ou remover, publique de novo.
- Com essa fonte, a inscrição continua em `NEXT_PUBLIC_SITE_ATUAL/eventos/:slug/inscricao`.
