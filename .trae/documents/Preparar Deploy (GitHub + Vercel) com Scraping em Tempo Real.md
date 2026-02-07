## Objetivo
Corrigir o projeto para: (1) remover mocks, (2) habilitar scraping em tempo real dos mercados (S. Vicente e Pague Menos), (3) carregar imagens dos próprios sites via proxy, e (4) publicar frontend no Vercel e backend em um serviço compatível.

## Limpeza & Estrutura
- Remover completamente MOCKED_SCRAPE_RESULTS do controller e chamar sempre o serviço de scraping
- Manter diretórios: `/api` (Express) e `/src` (Vite/React)
- Adicionar `.env.example` com variáveis necessárias
- Atualizar `.gitignore` para ignorar `.env`, build e caches

## Scraping em Tempo Real
- S. Vicente: utilizar rota de busca `/pesquisa?q=`; ajustar seletores reais (`.search-card_product` → título, preço e imagem dentro de `.dropxodacCard_imageWrapper img`)
- Pague Menos (VTEX): usar `/busca?ft=`; seletores `.list-item-product .image img`, `.product-card .price` e nome dentro do card
- Padronizar saída do scraper: `{ name, price, market_name, image_url, product_url, unit }`
- Normalizar nomes/medidas para agrupar (remover acentos, pontuação e unidades)
- Mesclar resultados por chave normalizada; um card por produto com vários preços/mercados
- Rate limit e headers: `User-Agent` moderno e `Referer` do domínio correspondente

## Imagens (proxy)
- Usar rota `/api/proxy-image?url=...` para baixar e servir imagens, evitando CORS/ORB
- Headers no proxy: `Accept`, `Accept-Encoding`, `Referer` dinâmico
- Fallback: imagem local (`/assets/placeholder.png`) quando a URL externa falhar

## API & Frontend
- Controller `getProducts`: gerar lista com termos fixos ["arroz","feijao","oleo","acucar","cafe"] quando sem query; com query, usar apenas o termo pesquisado
- Remover parâmetro `live`; sempre tempo real
- CORS no backend: permitir origem do Vercel
- Frontend: consumir `VITE_API_URL` (variável de ambiente). Substituir URL fixa `http://localhost:3001` por `import.meta.env.VITE_API_URL`
- Home: continuar agrupamento e exibição; usar o proxy para todas imagens

## Deploy Backend
- Escolha prática: Render ou Railway (gratuitos), pois Vercel não hospeda servidores Express long-running
- Configurar serviço Web: start `node ./api/server.ts` (tsx ou build para `dist`)
- Variáveis: `JWT_SECRET`, `CORS_ORIGIN` (domínio do Vercel), opcional `DATABASE_URL`
- Habilitar keep-alive e timeout adequados

## Deploy Frontend (Vercel)
- Criar projeto apontando para raiz; build com `npm run build` do Vite
- `VITE_API_URL` configurada para a URL pública do backend (Render/Railway)
- `vercel.json` (opcional) para headers de cache estático

## GitHub
- Criar repositório
- Adicionar README com instruções de desenvolvimento, env e deploy
- Push do código
- Conectar Vercel ao repo para CI/CD

## Pós-deploy & Validação
- Testar busca sem query (carrega 5 categorias) e com query (ex: "arroz")
- Verificar imagens carregando via proxy
- Conferir agrupamento e preços por mercado
- Monitorar logs do backend para ajustar seletores caso mudem

## Entregáveis nesta correção
- Remoção dos mocks
- Scrapers ajustados e chamados sempre
- Proxy de imagens estável
- Frontend parametrizado com `VITE_API_URL`
- Docs/README + `.env.example`
- Instruções para deploy no Render (backend) e Vercel (frontend)

Confirma que posso executar essas mudanças e preparar o deploy?