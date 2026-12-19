# Clube do Crime
Jogo original de investigação em português, com 50 casos, 360 capítulos, 1.710 pistas e salas cooperativas para até seis investigadores.

## Versão 0.7
Perfis de investigadores com 50 avatares originais, foto própria, codinomes e 6 especialidades com ferramentas durante o caso. O ZIP de perfis contém a atualização aplicada sobre a versão 0.6. O perfil individual é persistido no navegador e a identidade ativa nas salas é persistida no Neon.

## Hospedagem independente
- Node.js 22+, Render (web service) e Neon PostgreSQL.
- O ZIP é o código-fonte completo da versão 0.6, incluindo as 50 capas.
- Configure o banco usando `postgres.sql`. Defina `DATABASE_URL` como segredo do ambiente (nunca no Git).
- Build: `npm ci && npm run build`
- Start: `npm start`
- Testes: `npm ci && npm test`
- Health check: `/healthz`
- O progresso local e as salas da hospedagem anterior não são transferidos automaticamente.
- Atenção: este repositório público contém soluções dos mistérios.
