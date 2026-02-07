import axios from 'axios';
import { IScraper, ScraperResult } from './types.js';

export class PagueMenosScraper implements IScraper {
  private baseUrl = 'https://www.superpaguemenos.com.br';

  // VTEX Intelligent Search API endpoint
  private searchApiUrl = 'https://www.superpaguemenos.com.br/api/io/_v/api/intelligent-search/product_search';

  async searchProduct(query: string): Promise<ScraperResult[]> {
    try {
      console.log(`[Pague Menos] Searching via VTEX API: ${query}`);

      // VTEX Intelligent Search API
      const response = await axios.get(this.searchApiUrl, {
        params: {
          query: query,
          count: 20,
          page: 0,
          sort: '',
          fuzzy: '0',
          operator: 'and',
          locale: 'pt-BR'
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
          'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
          'Referer': `${this.baseUrl}/busca?ft=${encodeURIComponent(query)}`
        },
        timeout: 15000
      });

      const results: ScraperResult[] = [];

      if (response.data && response.data.products) {
        for (const product of response.data.products) {
          try {
            const name = product.productName || product.productTitle || '';

            // Get the best price from items
            let price = 0;
            if (product.items && product.items.length > 0) {
              const item = product.items[0];
              if (item.sellers && item.sellers.length > 0) {
                const seller = item.sellers[0];
                price = seller.commertialOffer?.Price || seller.commertialOffer?.ListPrice || 0;
              }
            }
            // Fallback to priceRange
            if (price === 0 && product.priceRange) {
              price = product.priceRange.sellingPrice?.lowPrice || 0;
            }

            // Get image URL
            let imageUrl = '';
            if (product.items && product.items.length > 0) {
              const item = product.items[0];
              if (item.images && item.images.length > 0) {
                imageUrl = item.images[0].imageUrl || '';
              }
            }

            // Get product link
            const productUrl = product.link ? `${this.baseUrl}${product.link}` : '';

            if (name && price > 0) {
              results.push({
                name,
                price,
                market_name: 'Pague Menos',
                image_url: imageUrl,
                product_url: productUrl
              });
            }
          } catch (itemError) {
            console.error('[Pague Menos] Error processing product item:', itemError);
          }
        }
      }

      console.log(`[Pague Menos] Found ${results.length} products for "${query}"`);
      return results;
    } catch (error: any) {
      console.error('[Pague Menos] API Error:', error.message);

      // Try fallback scraping method
      return this.fallbackScrape(query);
    }
  }

  private async fallbackScrape(query: string): Promise<ScraperResult[]> {
    try {
      console.log(`[Pague Menos] Trying fallback HTML scrape...`);

      // Try the GraphQL/REST search endpoint directly
      const searchUrl = `${this.baseUrl}/_v/segment/graphql/v1`;

      const graphqlQuery = {
        query: `query productSearch($query: String!) {
          productSearch(query: $query, from: 0, to: 19) @context(provider: "vtex.search-graphql") {
            products {
              productName
              linkText
              priceRange {
                sellingPrice {
                  lowPrice
                }
              }
              items {
                images {
                  imageUrl
                }
              }
            }
          }
        }`,
        variables: { query }
      };

      const response = await axios.post(searchUrl, graphqlQuery, {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      const results: ScraperResult[] = [];
      const products = response.data?.data?.productSearch?.products || [];

      for (const product of products) {
        const name = product.productName || '';
        const price = product.priceRange?.sellingPrice?.lowPrice || 0;
        const imageUrl = product.items?.[0]?.images?.[0]?.imageUrl || '';
        const productUrl = product.linkText ? `${this.baseUrl}/${product.linkText}/p` : '';

        if (name && price > 0) {
          results.push({
            name,
            price,
            market_name: 'Pague Menos',
            image_url: imageUrl,
            product_url: productUrl
          });
        }
      }

      console.log(`[Pague Menos] Fallback found ${results.length} products`);
      return results;
    } catch (fallbackError: any) {
      console.error('[Pague Menos] Fallback also failed:', fallbackError.message);
      return [];
    }
  }
}
