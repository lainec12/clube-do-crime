# Clube do Crime
Jogo original de investigação em português, com 50 casos, 360 capítulos, 1.710 pistas e salas cooperativas para até seis investigadores.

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
