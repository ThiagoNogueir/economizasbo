import { type Request, type Response } from 'express';
import { query } from '../config/db.js';
import { scrapeProduct, scrapeMultipleProducts, getDefaultSearchTerms } from '../services/scrapingService.js';

import { normalizeForGrouping, calculateSimilarity, extractUnit } from '../services/scrapers/utils.js';

// Helper to get market styling
const getMarketStyle = (marketName: string) => {
    const styles: Record<string, { logo: string; color: string }> = {
        'S. Vicente': {
            logo: 'https://www.svicente.com.br/on/demandware.static/-/Sites-SaoVicente-Library/pt_BR/-/dw5c6e5a44/images/logo-svicente.png',
            color: '#e30613'
        },
        'Pague Menos': {
            logo: 'https://www.superpaguemenos.com.br/arquivos/logo-superpaguemenos.png',
            color: '#ff6b00'
        }
    };

    return styles[marketName] || { logo: '', color: '#666' };
};

// Determine category from product name
const determineCategory = (name: string): string => {
    const lower = name.toLowerCase();

    if (lower.includes('arroz')) return 'Arroz';
    if (lower.includes('feij')) return 'Feijão';
    if (lower.includes('óleo') || lower.includes('oleo')) return 'Óleo';
    if (lower.includes('açúcar') || lower.includes('acucar')) return 'Açúcar';
    if (lower.includes('café') || lower.includes('cafe')) return 'Café';
    if (lower.includes('leite')) return 'Leite';
    if (lower.includes('farinha')) return 'Farinha';
    if (lower.includes('macarrão') || lower.includes('macarrao') || lower.includes('massa')) return 'Macarrão';
    if (lower.includes('sal ') || lower.endsWith(' sal')) return 'Sal';
    if (lower.includes('creme')) return 'Creme';
    if (lower.includes('manteiga') || lower.includes('margarina')) return 'Manteiga';

    return 'Outros';
};

interface GroupedProduct {
    id: string;
    name: string;
    category: string;
    unit: string;
    image: string | null;
    prices: {
        price: number;
        market_name: string;
        market_logo: string;
        market_color: string;
        product_url: string | null;
        scraped_at: string;
    }[];
    lowest_price: number;
    savings: number | null;
}

export const getProducts = async (req: Request, res: Response) => {
    const startTime = Date.now();

    try {
        const { q, page = '1', limit = '20' } = req.query;
        const pageNum = Math.max(1, parseInt(page as string) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit as string) || 20));

        console.log(`[ProductController] Request: query="${q || 'homepage'}", page=${pageNum}, limit=${limitNum}`);

        let scrapeResults;

        if (q && typeof q === 'string' && q.trim()) {
            // Specific search query
            console.log(`[ProductController] Single product search: "${q}"`);
            scrapeResults = await scrapeProduct(q.trim());
        } else {
            // Homepage - search multiple default products
            console.log(`[ProductController] Homepage - searching: ${getDefaultSearchTerms().join(', ')}`);
            scrapeResults = await scrapeMultipleProducts();
        }

        console.log(`[ProductController] Received ${scrapeResults.length} raw results`);

        // Filter out invalid results
        const validResults = scrapeResults.filter(item =>
            item.name &&
            item.name.trim().length > 3 &&
            item.price > 0 &&
            item.price < 10000 // Filter out unreasonable prices
        );

        if (validResults.length === 0) {
            return res.json({
                success: true,
                data: [],
                message: 'Nenhum produto encontrado nos supermercados.',
                pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 0 },
                meta: {
                    scrapeTime: new Date().toISOString(),
                    duration: Date.now() - startTime,
                    totalResults: 0
                }
            });
        }

        // Group similar products from different markets
        const groups: GroupedProduct[] = [];
        const usedIndices = new Set<number>();

        validResults.forEach((item, i) => {
            if (usedIndices.has(i)) return;

            const { logo, color } = getMarketStyle(item.market_name);
            const unit = extractUnit(item.name);
            const category = determineCategory(item.name);

            // Find similar products from other markets
            const similarProducts = validResults
                .map((other, j) => ({ item: other, index: j }))
                .filter(({ item: other, index: j }) => {
                    if (j === i || usedIndices.has(j)) return false;
                    if (other.market_name === item.market_name) return false; // Different market

                    const similarity = calculateSimilarity(item.name, other.name);
                    return similarity >= 0.6; // 60% similarity threshold
                });

            // Create the group
            const prices = [
                {
                    price: item.price,
                    market_name: item.market_name,
                    market_logo: logo,
                    market_color: color,
                    product_url: item.product_url || null,
                    scraped_at: new Date().toISOString()
                }
            ];

            // Add similar products from other markets
            similarProducts.forEach(({ item: similar, index }) => {
                usedIndices.add(index);
                const { logo: simLogo, color: simColor } = getMarketStyle(similar.market_name);
                prices.push({
                    price: similar.price,
                    market_name: similar.market_name,
                    market_logo: simLogo,
                    market_color: simColor,
                    product_url: similar.product_url || null,
                    scraped_at: new Date().toISOString()
                });
            });

            // Sort prices (cheapest first)
            prices.sort((a, b) => a.price - b.price);

            // Calculate savings
            const lowestPrice = prices[0].price;
            const highestPrice = prices[prices.length - 1].price;
            const savings = prices.length > 1 ? (highestPrice - lowestPrice) : null;

            // Find best image (prioritize the one with actual URL)
            let bestImage = item.image_url || null;
            if (!bestImage || bestImage.includes('placeholder')) {
                for (const sim of similarProducts) {
                    if (sim.item.image_url && !sim.item.image_url.includes('placeholder')) {
                        bestImage = sim.item.image_url;
                        break;
                    }
                }
            }

            usedIndices.add(i);

            groups.push({
                id: `prod-${Date.now()}-${groups.length}`,
                name: item.name,
                category,
                unit,
                image: bestImage,
                prices,
                lowest_price: lowestPrice,
                savings
            });
        });

        // Sort groups: by number of markets (more = better), then by lowest price
        groups.sort((a, b) => {
            // Prioritize products with multiple prices (comparison available)
            if (b.prices.length !== a.prices.length) {
                return b.prices.length - a.prices.length;
            }
            // Then by category
            if (a.category !== b.category) {
                return a.category.localeCompare(b.category);
            }
            // Then by lowest price
            return a.lowest_price - b.lowest_price;
        });

        // Pagination
        const total = groups.length;
        const totalPages = Math.ceil(total / limitNum);
        const startIndex = (pageNum - 1) * limitNum;
        const paginatedResults = groups.slice(startIndex, startIndex + limitNum);

        const duration = Date.now() - startTime;
        console.log(`[ProductController] Returning ${paginatedResults.length}/${total} grouped products (took ${duration}ms)`);

        res.json({
            success: true,
            data: paginatedResults,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages,
                hasNext: pageNum < totalPages,
                hasPrev: pageNum > 1
            },
            meta: {
                scrapeTime: new Date().toISOString(),
                duration,
                totalRawResults: scrapeResults.length,
                groupedProducts: total,
                searchTerms: q ? [q] : getDefaultSearchTerms()
            }
        });
    } catch (err: any) {
        console.error('[ProductController] Error:', err);
        res.status(500).json({
            success: false,
            error: 'Erro ao buscar produtos. Por favor, tente novamente.',
            details: err.message
        });
    }
};

export const getBestMarket = async (req: Request, res: Response) => {
    try {
        const marketsRes = await query('SELECT * FROM markets');
        const markets = marketsRes.rows || [];

        const scoredMarkets = markets.map((m: any) => ({
            ...m,
            score: Math.floor(Math.random() * 20) + 80
        }));

        res.json({
            success: true,
            data: scoredMarkets
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Error calculating best market' });
    }
}
