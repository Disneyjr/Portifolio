# Guia de Ativação — Reações e Comentários

A estrutura no Hugo já está pronta (`layouts/_partials/post-reactions.html`, `layouts/_partials/comments.html` e `layouts/blog/single.html`). Falta apenas conectar os dois serviços externos gratuitos:

---

## 1. Ativar Reações sem Login (via `blog-telegram-bot` + `BOT_KV`)

A rota `/reactions` (`GET` e `POST`) já foi adicionada ao Worker `blog-telegram-bot` reutilizando o `BOT_KV` existente:

1. No projeto `C:\Users\diney\Projects\blog-telegram-bot`, faça o deploy atualizado na Cloudflare:
   ```bash
   npx wrangler deploy
   ```
2. Copie a URL do Worker exibida no deploy (ex: `https://blog-telegram-bot.seu-subdominio.workers.dev`) e cole com `/reactions` em `hugo.yaml`:
   ```yaml
   params:
     reactionsApiUrl: "https://blog-telegram-bot.seu-subdominio.workers.dev/reactions"
   ```

> Enquanto `reactionsApiUrl` estiver vazio, os botões funcionam em modo de pré-visualização local no navegador.

---

## 2. Ativar Comentários (Giscus + GitHub Discussions)

1. No repositório do blog no GitHub (`Disneyjr/Disneyjr.github.io`), vá em **Settings → Features** e marque **Discussions**.
2. Instale o app do Giscus no repositório: https://github.com/apps/giscus.
3. Acesse https://giscus.app/pt, informe `Disneyjr/Disneyjr.github.io`, escolha a categoria (ex: `General`) e copie o `data-repo-id` e `data-category-id`.
4. Cole os dois IDs em `hugo.yaml`:
   ```yaml
   params:
     giscus:
       repoId: "SEU_REPO_ID"
       categoryId: "SEU_CATEGORY_ID"
   ```
