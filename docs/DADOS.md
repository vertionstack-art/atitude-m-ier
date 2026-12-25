# Dados da agenda e dos eventos

Sem `PROGRAMACAO_URL`, os botões levam às páginas oficiais do site atual. Com ela, o site lê um endereço que devolva este JSON:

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
- A inscrição continua em `NEXT_PUBLIC_SITE_ATUAL/eventos/:slug/inscricao`.
