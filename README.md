# Portal Escola

Site estático (HTML, CSS e JavaScript). Não precisa de servidor nem de internet.

## Como abrir
- **Offline:** dê dois cliques em `index.html`.
- **GitHub Pages:** envie a pasta para um repositório, depois Settings > Pages > Deploy from a branch > `main` / `(root)`.

## Estrutura
- `index.html`: página inicial (notícias com miniatura, mural de recados e avisos, agenda e banners)
- `noticia.html?id=...`: página de cada notícia ou artigo
- `admin.html`: painel administrativo (abre em nova janela pelo botão "+ Publicar")
- `imagens/`: imagens das publicações e banners
- `js/dados.js`: conteúdo do site (notícias, avisos, agenda, banners)

## Como publicar conteúdo de forma permanente
1. Abra o painel pelo botão **+ Publicar** e cadastre notícias, avisos, agenda e banners.
2. Na aba **Gerenciar e exportar**, clique em **Exportar para o site (.zip)**.
3. Extraia o ZIP por cima da pasta do site (ele atualiza `js/dados.js` e adiciona as fotos em `imagens/`).
4. Envie a pasta ao GitHub (commit e push). Todos os visitantes passam a ver o conteúdo.

Sem o passo 2 a 4, o que você publica fica visível só no seu navegador.

## Acesso ao painel
Login padrão: `admin` / Senha: `admin2026`. Dá para trocar na aba "Contatos e rodapé".

Atenção: o login é uma barreira simples feita no navegador (o site não tem servidor). Ele impede o acesso casual, mas não é segurança de verdade: quem sabe mexer no código consegue abrir o painel. O que ele publica só chega ao público depois de exportar e enviar ao GitHub. Alterar a senha vale só para o navegador onde foi feito.

## Contatos e rodapé
Na aba "Contatos e rodapé" do painel: telefone, e-mail, WhatsApp, Instagram, Facebook, YouTube, texto do rodapé, endereço e horário. Eles entram no ZIP exportado junto com o resto.
