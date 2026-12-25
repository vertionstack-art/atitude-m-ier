# Site da Igreja Batista Atitude Méier

Site novo em Next.js, TypeScript e CSS puro. Páginas prontas: Início, Quem Somos, Agenda, Eventos, detalhe do evento e inscrição.

## Abrir no computador

**Windows:** dê dois cliques em `ABRIR-SITE.bat`. Ele instala o necessário e abre o site. Para fechar, feche a janela preta.

Ou pelo terminal:

1. Instale o Node.js 22 ou mais novo (nodejs.org).
2. Na pasta do projeto, rode `npm install`.
3. Rode `npm run dev` e abra http://localhost:3000.

## GitHub e Vercel

1. Na Vercel, clique em **Add New > Project** e escolha este repositório do GitHub. Ela reconhece o Next.js sozinha.
2. Em **Settings > Environment Variables**, copie os itens de `.env.example`.
3. Cada envio ao GitHub gera uma prévia. Enquanto `NEXT_PUBLIC_PUBLICADO` não for `true`, o Google não indexa o site.

**Antes de trocar o domínio:** o Painel ainda mora no site atual (e também a agenda, os eventos e a inscrição, enquanto as variáveis do Supabase não estiverem na Vercel). Leve o site atual para outro endereço (exemplo: `app.atitudemeier.com.br`), atualize `NEXT_PUBLIC_SITE_ATUAL` e só então aponte o domínio principal para a Vercel. Se os dois endereços forem iguais com o site publicado, os links externos são desligados para não criar um círculo.

## Onde mudar cada coisa

Veja [docs/COMO-ATUALIZAR.md](docs/COMO-ATUALIZAR.md). O que ainda falta está em [docs/PENDENCIAS.md](docs/PENDENCIAS.md) e o formato dos dados da agenda em [docs/DADOS.md](docs/DADOS.md).

## Comandos

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | abre o site para editar |
| `npm run build` e `npm start` | gera e abre a versão final |
| `npm run lint` e `npm run tipos` | procura erros no código |
| `npx playwright install chromium` e `npm run teste` | testa o site com dados fictícios isolados (Mac ou Linux) |
| `npm run cenas` | redesenha as imagens provisórias |
