import axios from 'axios';
import * as cheerio from 'cheerio';
import { IScraper, ScraperResult } from './types.js';

export class SVicenteScraper implements IScraper {
  private baseUrl = 'https://www.svicente.com.br';

  async searchProduct(query: string): Promise<ScraperResult[]> {
    try {
      console.log(`[S. Vicente] Searching for: ${query}`);

      // Try Salesforce Commerce Cloud Search API endpoint
      const searchUrl = `${this.baseUrl}/on/demandware.store/Sites-SaoVicente-Site/pt_BR/Search-UpdateGrid`;

      const response = await axios.get(searchUrl, {
        params: {
          q: query,
          start: 0,
          sz: 24
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
          'Referer': `${this.baseUrl}/pesquisa?q=${encodeURIComponent(query)}`
        },
        timeout: 15000
      });

      const $ = cheerio.load(response.data);
      const results: ScraperResult[] = [];

      // Common Salesforce Commerce Cloud selectors
      const productSelectors = [
        '.product-tile',
        '.product-grid-tile',
        '.grid-tile',
        '[data-pid]',
        '.product',
        '.product-item'
      ];

      let productElements: cheerio.Cheerio<cheerio.Element> | null = null;

      for (const selector of productSelectors) {
        const elements = $(selector);
        if (elements.length > 0) {
          productElements = elements;
          console.log(`[S. Vicente] Found ${elements.length} products with selector: ${selector}`);
          break;
        }
      }

      if (productElements && productElements.length > 0) {
        productElements.each((_, element) => {
          try {
            // Try multiple name selectors
            let name = '';
            const nameSelectors = [
              '.product-name', '.pdp-link', '.tile-body .name',
              '.product-title', 'a.link', '.tile-name', 'h3', 'h4',
              '[class*="product-name"]', '[class*="title"]'
            ];
            for (const sel of nameSelectors) {
              const el = $(element).find(sel);
              if (el.length > 0) {
                name = el.text().trim();
                if (name) break;
              }
            }

            // Try multiple price selectors
            let priceText = '';
            const priceSelectors = [
              '.price .sales .value', '.price-sales', '.price .value',
              '.product-price', '.tile-price', '[class*="price"]',
              '.sales-price', '.final-price'
            ];
            for (const sel of priceSelectors) {
              const el = $(element).find(sel);
              if (el.length > 0) {
                priceText = el.attr('content') || el.text().trim();
                if (priceText) break;
              }
            }

            // Try to get image
            let imageUrl = '';
            const img = $(element).find('img').first();
            imageUrl = img.attr('data-src') || img.attr('src') || img.attr('data-lazy') || '';

            // Make sure image URL is absolute
            if (imageUrl && !imageUrl.startsWith('http')) {
              imageUrl = imageUrl.startsWith('//') ? `https:${imageUrl}` : `${this.baseUrl}${imageUrl}`;
            }

            // Get product link
            let productUrl = '';
            const link = $(element).find('a').first();
            productUrl = link.attr('href') || '';
            if (productUrl && !productUrl.startsWith('http')) {
              productUrl = `${this.baseUrl}${productUrl}`;
            }

            // Clean and parse price
            const price = this.parsePrice(priceText);

            if (name && price > 0) {
              results.push({
                name,
                price,
                market_name: 'S. Vicente',
                image_url: imageUrl,
                product_url: productUrl
              });
            }
          } catch (itemError) {
            console.error('[S. Vicente] Error parsing product item:', itemError);
          }
        });
      }

      // If no results from grid, try alternative approach
      if (results.length === 0) {
        return await this.alternativeScrape(query);
      }

      console.log(`[S. Vicente] Found ${results.length} products for "${query}"`);
      return results;
    } catch (error: any) {
      console.error('[S. Vicente] Error:', error.message);
      return await this.alternativeScrape(query);
    }
  }

  private async alternativeScrape(query: string): Promise<ScraperResult[]> {
    try {
      console.log(`[S. Vicente] Trying alternative scrape method...`);

      // Try the standard search page
      const searchUrl = `${this.baseUrl}/pesquisa?q=${encodeURIComponent(query)}`;

      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'pt-BR,pt;q=0.9'
        },
        timeout: 15000
      });

      const $ = cheerio.load(response.data);
      const results: ScraperResult[] = [];

      // Look for JSON-LD structured data
      $('script[type="application/ld+json"]').each((_, element) => {
        try {
          const jsonText = $(element).html();
          if (jsonText) {
            const data = JSON.parse(jsonText);
            if (data['@type'] === 'Product' || (Array.isArray(data) && data[0]?.['@type'] === 'Product')) {
              const products = Array.isArray(data) ? data : [data];
              for (const product of products) {
                if (product['@type'] === 'Product') {
                  results.push({
                    name: product.name || '',
                    price: parseFloat(product.offers?.price || product.offers?.lowPrice || '0'),
                    market_name: 'S. Vicente',
                    image_url: product.image || '',
                    product_url: product.url || searchUrl
                  });
                }
              }
            }
          }
        } catch (jsonError) {
          // JSON parse error, skip
        }
      });

      // Also look for inline product data in scripts
      const scriptContent = $('script').map((_, el) => $(el).html()).get().join('');

      // Try to extract product data from JavaScript variables
      const productDataMatch = scriptContent.match(/window\.__INITIAL_STATE__\s*=\s*({[\s\S]*?});/);
      if (productDataMatch) {
        try {
          const initialState = JSON.parse(productDataMatch[1]);
          // Process initial state if it contains product data
          if (initialState.products) {
            for (const product of Object.values(initialState.products) as any[]) {
              if (product.name && product.price) {
                results.push({
                  name: product.name,
                  price: parseFloat(product.price),
                  market_name: 'S. Vicente',
                  image_url: product.image || '',
                  product_url: product.url || ''
                });
              }
            }
          }
        } catch (stateError) {
          // State parse error, skip
        }
      }

      console.log(`[S. Vicente] Alternative method found ${results.length} products`);
      return results;
    } catch (altError: any) {
      console.error('[S. Vicente] Alternative scrape also failed:', altError.message);
      return [];
    }
  }

  private parsePrice(priceText: string): number {
    if (!priceText) return 0;

    // Remove currency symbols and clean up
    const cleaned = priceText
      .replace(/R\$\s*/gi, '')
      .replace(/[^\d,\.]/g, '')
      .replace(/\./g, '') // Remove thousand separators
      .replace(',', '.') // Convert decimal separator
      .trim();

    const price = parseFloat(cleaned);
    return isNaN(price) ? 0 : price;
  }
}
