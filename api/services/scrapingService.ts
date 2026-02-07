import { PagueMenosPuppeteerScraper, SVicentePuppeteerScraper, closeBrowser } from './scrapers/puppeteerScrapers.js';
import { ScraperResult } from './scrapers/types.js';
import { getAllProducts, searchProducts as searchStaticProducts } from './scrapers/staticData.js';

// Puppeteer scrapers (for real-time data)
const pagueMenosScraper = new PagueMenosPuppeteerScraper();
const svicenteScraper = new SVicentePuppeteerScraper();

// Default product categories to search on homepage
const DEFAULT_SEARCH_TERMS = ['arroz', 'feijão', 'óleo', 'açúcar'];

// Flag to enable/disable live scraping
const ENABLE_LIVE_SCRAPING = true;

// Timeout for scraping operations (ms)
const SCRAPE_TIMEOUT = 30000;

/**
 * Wrap scraper call with timeout
 */
async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      setTimeout(() => {
        console.log(`[ScrapingService] Scrape timeout after ${ms}ms, using fallback`);
        resolve(fallback);
      }, ms);
    })
  ]);
}

// Cache for scraper results: query -> { data, expiry }
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const scraperCache = new Map<string, { data: ScraperResult[], expiry: number }>();

/**
 * Scrape a single product query from all markets
 * Uses live Puppeteer scraping with static data fallback
 * Implements caching first
 */
export const scrapeProduct = async (query: string): Promise<ScraperResult[]> => {
  const cacheKey = query.toLowerCase().trim();
  const cached = scraperCache.get(cacheKey);

  if (cached && Date.now() < cached.expiry) {
    console.log(`[ScrapingService] Returning cached results for: "${query}"`);
    return cached.data;
  }

  console.log(`[ScrapingService] Searching for: "${query}" (Live: ${ENABLE_LIVE_SCRAPING})`);

  if (ENABLE_LIVE_SCRAPING) {
    try {
      // Execute scraping on both markets in parallel with timeout
      const [pagueMenosResults, svicenteResults] = await Promise.all([
        withTimeout(
          pagueMenosScraper.searchProduct(query),
          SCRAPE_TIMEOUT,
          []
        ),
        withTimeout(
          svicenteScraper.searchProduct(query),
          SCRAPE_TIMEOUT,
          []
        )
      ]);

      const liveResults = [...pagueMenosResults, ...svicenteResults];

      if (liveResults.length > 0) {
        console.log(`[ScrapingService] Live scrape returned ${liveResults.length} products`);
        // Save to cache
        scraperCache.set(cacheKey, {
          data: liveResults,
          expiry: Date.now() + CACHE_TTL
        });
        return liveResults;
      }

      console.log('[ScrapingService] Live scrape returned no results, falling back to static data');
    } catch (error: any) {
      console.error('[ScrapingService] Live scraping error:', error.message);
    }
  }

  // Fallback to static data
  console.log(`[ScrapingService] Using static data for: "${query}"`);
  const staticResults = searchStaticProducts(query);
  console.log(`[ScrapingService] Static data returned ${staticResults.length} products`);

  // Cache static results too (to avoid repeated static lookups if live is down)
  scraperCache.set(cacheKey, {
    data: staticResults,
    expiry: Date.now() + CACHE_TTL
  });

  return staticResults;
};

/**
 * Scrape multiple product categories from all markets
 * Used for homepage to get a variety of products
 */
export const scrapeMultipleProducts = async (queries?: string[]): Promise<ScraperResult[]> => {
  const searchTerms = queries || DEFAULT_SEARCH_TERMS;

  console.log(`[ScrapingService] Bulk search for: ${searchTerms.join(', ')}`);

  // Use scrapeProduct for each term to benefit from caching and parallel execution
  const results = await Promise.all(
    searchTerms.map(term => scrapeProduct(term))
  );

  const allResults = results.flat();

  if (allResults.length > 0) {
    return allResults;
  }

  // Final fallback if EVERYTHING fails
  console.log('[ScrapingService] All searches failed, using full static backup');
  return getAllProducts();
};

/**
 * Get the default search terms for the homepage
 */
export const getDefaultSearchTerms = (): string[] => {
  return [...DEFAULT_SEARCH_TERMS];
};

/**
 * Shutdown function - close browser on server stop
 */
export const shutdown = async () => {
  console.log('[ScrapingService] Shutting down, closing browser...');
  await closeBrowser();
};

// Handle process termination
process.on('SIGINT', async () => {
  await shutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await shutdown();
  process.exit(0);
});
