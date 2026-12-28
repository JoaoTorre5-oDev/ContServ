# ContServ

Controle de comprovantes e serviços. Sistema simples (HTML, CSS e JavaScript puros, sem bibliotecas) para controlar comprovantes de pagamento por grupo, separando o que é **serviço** e o que é **material**.

- Adicionar, editar e excluir comprovantes (grupo, pagador, data, valor, parte de serviço, parte de material, descrição, observação).
- Cadastrar e excluir **pagadores** e **grupos** (cada grupo tem sua cor).
- Gráficos coloridos: total por grupo, serviço x material, quem pagou e total por mês.
- Comprovante repetido não entra nos totais. O que não foi dividido aparece como "a classificar".
- Exportar CSV (abre no Excel), backup e restauração em JSON.

## Estrutura

```
index.html      página
css/style.css   estilos (claro e escuro)
js/store.js     utilitários e armazenamento (local ou servidor)
js/charts.js    gráficos
js/app.js       telas, formulário e eventos
server.js       servidor opcional (Node, sem dependências)
```

## Usar no seu computador (local)

Abra o `index.html` no navegador. Os dados ficam salvos no próprio navegador (localStorage).
Para levar os dados a outro aparelho, use **Backup** e depois **Restaurar** no outro.

## Usar de qualquer lugar (remoto)

**Opção A, só o site (GitHub Pages, Netlify, Vercel):** publique a pasta como site estático.
Cada aparelho guarda seus próprios dados; sincronize com Backup e Restaurar.

**Opção B, com servidor (dados compartilhados entre aparelhos):**

```
node server.js
APP_USER=voce APP_PASS=umasenhaforte PORT=3000 node server.js
```

O servidor guarda tudo em `data/data.json`. Ao abrir o site por ele, o sistema entra sozinho no modo servidor.
Ao publicar na internet (Render, Railway, VPS), **defina sempre `APP_PASS`** e use HTTPS. Em hospedagens gratuitas o disco pode ser apagado a cada deploy: use um disco persistente ou faça Backup com frequência.

## Criar o repositório

```
git init
git add .
git commit -m "ContServ: primeira versão"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/contserv.git
git push -u origin main
```

## Rumo a um CRM

O ContServ foi organizado para crescer. Hoje ele guarda comprovantes, grupos e pagadores. Um caminho natural para virar CRM:

1. **Cadastro de pessoas e empresas:** transformar "pagadores" em contatos (clientes, fornecedores, prestadores), com telefone, e-mail e documento.
2. **Obras ou projetos:** ligar grupos e comprovantes a um cliente ou projeto, com orçamento e saldo.
3. **Histórico e tarefas:** notas, lembretes e status de cada serviço.
4. **Anexos:** guardar a imagem do comprovante junto do registro.
5. **Usuários e permissões:** quando mais de uma pessoa usar, trocar o arquivo `data/data.json` por um banco de dados (SQLite ou Postgres).

Os dados já saem do backup com `app` e `version`, para facilitar migrações futuras.
