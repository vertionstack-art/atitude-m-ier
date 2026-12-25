# Como atualizar o site

| O que mudar | Arquivo |
| --- | --- |
| Textos, telefone, e-mail, endereço, redes, links legais, vídeo | `src/conteudo/igreja.ts` |
| Fotos, descrição da foto e ponto focal | `src/conteudo/midias.ts` |
| Cores e tamanhos de letra | início de `src/app/estilo.css` (tema claro e os dois blocos do tema escuro) |
| Marca | `src/componentes/Marca.tsx` |
| Endereço do site atual e do domínio | variáveis de `.env.example` |

Itens com `null` ou lista vazia ficam escondidos no site até serem preenchidos.

## Trocar uma foto

1. Coloque o arquivo em `src/midia`.
2. Em `src/conteudo/midias.ts`, troque o nome no `import`, escreva um `alt` que descreva a foto e mude `provisoria` para `false`.
3. Ajuste `foco`. O primeiro número vai da esquerda (0%) à direita (100%), o segundo de cima para baixo.

## Fotos necessárias (todas horizontais, com autorização de imagem)

| Cena | Tamanho mínimo | Enquadramento |
| --- | --- | --- |
| Comunidade (cor) | 1760 × 800 (2,2:1) | Grupo reunido ou abraçado. Canto superior direito limpo, pois o título encosta ali. |
| Encontro (preto e branco) | 1760 × 800 (2,2:1) | Abraço ou conversa próxima. Pessoas à direita e lado esquerdo limpo. |
| Gerações (cor) | 2640 × 855 (3,1:1) | Crianças, adultos e idosos. Grupo principal à esquerda. |
| Recorte das gerações | 2640 × 1240, PNG ou WebP transparente | A mesma foto, só com a pessoa que ultrapassa a borda, alinhada pela base. Sem ele, use `recorteGeracoes = null`. |

## Marca oficial

A marca veio do site atual (PNG) e foi adaptada para fundo claro e escuro: `src/midia/marca-fundo-claro.png` e `marca-fundo-escuro.png`. Se houver o arquivo original em SVG, substitua os dois. O ícone da aba é `src/app/favicon.ico`.
