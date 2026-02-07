# Economiza SBO

Monitor de preços de cesta básica com scraping em tempo real dos mercados S. Vicente e Pague Menos.

## Stack
- Frontend: React + Vite + Tailwind
- Backend: Node.js (Express)
- Scraping: Puppeteer (com stealth)

## Desenvolvimento
1. Copie `.env.example` para `.env` e ajuste:
   - `PORT=3001`
   - `CORS_ORIGIN=http://localhost:5173`
   - `VITE_API_URL=http://localhost:3001/api`
2. Instale dependências:
   - `npm install`
3. Rode em modo dev:
   - `npm run dev`
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:3001/api`

## Variáveis de Ambiente
- Backend:
  - `PORT`: porta da API
  - `JWT_SECRET`: segredo JWT
  - `CORS_ORIGIN`: origem permitida (domínio do Vercel)
  - `DATABASE_URL` (opcional)
- Frontend:
  - `VITE_API_URL`: URL pública da API (`https://{seu-backend}/api`)

## Deploy

### GitHub
1. Crie um repositório e faça `git init`, `git remote add origin ...`, `git push`.
2. Verifique `.gitignore` e **não** versiona `.env`.

### Backend (Render/Railway)
- Crie um serviço Web:
  - Build: `npm install`
  - Start: `npm run start:server` (ou `node api/server.ts` se usar tsx)
- Configure variáveis:
  - `PORT`, `JWT_SECRET`, `CORS_ORIGIN` (ex.: `https://economiza-sbo.vercel.app`)
- Habilite keep-alive e logs.

### Frontend (Vercel)
1. Conecte o repositório GitHub no Vercel.
2. Configure `VITE_API_URL` com a URL do backend deployado (ex.: `https://economiza-sbo-backend.onrender.com/api`).
3. Deploy padrão do Vite (`npm run build`).

## Notas de Scraping
- O scraping usa Puppeteer com stealth e timeouts.
- Seletores robustos para cada site; se mudarem, ajuste em:
  - [`puppeteerScrapers.ts`](file:///c:/Projetos/economizasbo/api/services/scrapers/puppeteerScrapers.ts)
- Imagens externas são servidas via proxy:
  - Rota: `/api/proxy-image?url=...`

## Testes Manuais
- Acesse a home e verifique:
  - Cards com múltiplos mercados e preços
  - Imagens carregando via proxy
  - Busca por termos (ex.: `arroz`, `feijao`)

## Segurança
- Sem segredos no repositório
- CORS restrito ao domínio do Vercel
