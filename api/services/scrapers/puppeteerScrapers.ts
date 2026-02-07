import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { ScraperResult } from './types.js';
import * as fs from 'fs';
import * as path from 'path';

// Add stealth plugin to avoid detection
puppeteer.use(StealthPlugin());

// Browser instance singleton for reuse
let browserInstance: any = null;
let browserLaunchPromise: Promise<any> | null = null;

// Debug mode - saves screenshots and HTML (disable in production)
const DEBUG_MODE = false;
const DEBUG_DIR = './api/debug';

// Ensure debug directory exists
if (DEBUG_MODE && !fs.existsSync(DEBUG_DIR)) {
    fs.mkdirSync(DEBUG_DIR, { recursive: true });
}

/**
 * Get or create a shared browser instance (with mutex to prevent multiple launches)
 */
async function getBrowser() {
    // If browser exists and is connected, return it
    if (browserInstance && browserInstance.isConnected()) {
        return browserInstance;
    }

    // If browser is currently being launched, wait for it
    if (browserLaunchPromise) {
        return browserLaunchPromise;
    }

    // Launch new browser with mutex
    console.log('[PuppeteerScraper] Launching new browser instance...');
    browserLaunchPromise = puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu',
            '--window-size=1920,1080'
        ]
    });

    browserInstance = await browserLaunchPromise;
    browserLaunchPromise = null;

    return browserInstance;
}

/**
 * Close the browser instance (call on server shutdown)
 */
export async function closeBrowser() {
    if (browserInstance) {
        await browserInstance.close();
        browserInstance = null;
    }
}

export class PagueMenosPuppeteerScraper {
    private baseUrl = 'https://www.superpaguemenos.com.br';

    async searchProduct(query: string): Promise<ScraperResult[]> {
        const browser = await getBrowser();
        const page = await browser.newPage();

        try {
            console.log(`[Pague Menos Puppeteer] Searching for: ${query}`);

            // Set viewport and user agent
            await page.setViewport({ width: 1920, height: 1080 });
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

            // First, go to homepage
            console.log(`[Pague Menos Puppeteer] Loading homepage...`);
            await page.goto(this.baseUrl, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            });

            // Wait a bit for page to fully load
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Find and fill search input
            const searchInputSelector = 'input[name="q"], input[type="search"], input.search-input, input[placeholder*="busca"], input[placeholder*="Buscar"]';
            await page.waitForSelector(searchInputSelector, { timeout: 10000 });
            await page.type(searchInputSelector, query, { delay: 50 });

            // Press Enter or click search button
            await page.keyboard.press('Enter');

            console.log(`[Pague Menos Puppeteer] Submitted search for: ${query}`);

            // Wait for navigation/results
            await new Promise(resolve => setTimeout(resolve, 5000));

            // Debug: Save screenshot and HTML
            if (DEBUG_MODE) {
                const timestamp = Date.now();
                await page.screenshot({ path: `${DEBUG_DIR}/paguemenos_${timestamp}.png`, fullPage: true });
                const html = await page.content();
                fs.writeFileSync(`${DEBUG_DIR}/paguemenos_${timestamp}.html`, html);
                console.log(`[Pague Menos Puppeteer] Debug files saved with timestamp ${timestamp}`);
            }

            // Try to find products with various selectors
            const results = await page.evaluate((baseUrl: string) => {
                const products: any[] = [];

                // Pague Menos specific selectors (Convertiez platform)
                const selectors = [
                    '.item-product',          // Main product container
                    '.list-products .item-product',
                    '.results .item-product',
                    '[class*="item-product"]',
                    '.product-item',
                    '.shelf-item'
                ];

                let productElements: Element[] = [];
                for (const selector of selectors) {
                    const elements = document.querySelectorAll(selector);
                    if (elements.length > 0) {
                        productElements = Array.from(elements);
                        console.log(`Found ${elements.length} products with selector: ${selector}`);
                        break;
                    }
                }

                console.log(`Total product elements found: ${productElements.length}`);

                productElements.slice(0, 24).forEach((el, index) => {
                    try {
                        let name = '';
                        let productUrl = '';
                        let imageUrl = '';
                        let price = 0;

                        // 1. Extract URL and Name from URL
                        const linkEl = el.querySelector('a');
                        if (linkEl) {
                            const href = linkEl.getAttribute('href') || null;
                            if (href) {
                                productUrl = href;
                                // Try to extract name from URL: /feijao-carioca-1kg/p
                                const match = href.match(/\/([^\/]+)\/p$/);
                                if (match) {
                                    name = match[1]
                                        .replace(/-\d+$/, '')
                                        .replace(/-/g, ' ')
                                        .trim();
                                } else {
                                    // Fallback: /feijao-carioca-1kg
                                    const parts = href.split('/').filter(p => p && !p.startsWith('http') && !p.includes('.'));
                                    if (parts.length > 0) {
                                        const lastPart = parts[parts.length - 1];
                                        if (lastPart.length > 3 && !['busca', 'carrinho', 'login', 'checkout'].includes(lastPart)) {
                                            name = lastPart.replace(/-/g, ' ');
                                        }
                                    }
                                }
                            }

                            // Fallback to title attribute
                            if (!name) {
                                name = linkEl.getAttribute('title') || '';
                            }
                        }

                        // 2. Extract Name from text if URL failed
                        if (!name) {
                            const nameEl = el.querySelector('.item-name, .product-name, .name');
                            if (nameEl) {
                                name = nameEl.textContent?.trim() || '';
                            }
                        }

                        // Capitalize name
                        if (name) {
                            name = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
                        }

                        // Filter promotional text
                        const promoTerms = ['frete', 'grátis', 'gratis', 'desconto', 'off', 'cupom', 'entrega', 'leve mais'];
                        if (name && (promoTerms.some(term => name.toLowerCase().includes(term)) || name.length < 3)) {
                            // Only discard if it looks like a pure promo text, not a product name containing "grátis" (unlikely)
                            // But usually promo banners are separate.
                            if (name.length > 100 || promoTerms.includes(name.toLowerCase())) {
                                name = '';
                            }
                        }

                        // 3. Extract Price
                        const priceSelectors = ['.sale-price', '.selling-price', '.best-price', '.price', '[class*="sale-price"]', '[class*="price"]'];
                        for (const sel of priceSelectors) {
                            const priceEl = el.querySelector(sel);
                            if (priceEl) {
                                const priceText = priceEl.textContent?.trim() || '';
                                const priceMatch = priceText.match(/(\d+)[,.](\d{2})/);
                                if (priceMatch) {
                                    price = parseFloat(`${priceMatch[1]}.${priceMatch[2]}`);
                                    break;
                                }
                            }
                        }

                        // 4. Extract Image
                        const imgSelectors = ['.item-image img', '.product-image img', 'img'];
                        for (const sel of imgSelectors) {
                            const imgEl = el.querySelector(sel);
                            if (imgEl) {
                                imageUrl = imgEl.getAttribute('data-src') ||
                                    imgEl.getAttribute('src') || '';
                                if (imageUrl && !imageUrl.includes('placeholder')) {
                                    break;
                                }
                            }
                        }

                        if (name && price > 0) {
                            products.push({ name, price, image_url: imageUrl, product_url: productUrl });
                        }
                    } catch (err) {
                        // Silent error
                    }
                });

                return products;
            }, this.baseUrl);

            console.log(`[Pague Menos Puppeteer] Found ${results.length} products`);

            return results.map(r => {
                // Fix image URL
                let imageUrl = r.image_url || '';
                if (imageUrl.startsWith('//')) {
                    imageUrl = `https:${imageUrl}`;
                } else if (imageUrl.startsWith('/')) {
                    imageUrl = `${this.baseUrl}${imageUrl}`;
                }

                // Fix product URL
                let productUrl = r.product_url || '';
                if (productUrl.startsWith('/')) {
                    productUrl = `${this.baseUrl}${productUrl}`;
                }

                return {
                    ...r,
                    market_name: 'Pague Menos',
                    image_url: imageUrl,
                    product_url: productUrl
                };
            });

        } catch (error: any) {
            console.error('[Pague Menos Puppeteer] Error:', error.message);
            return [];
        } finally {
            await page.close();
        }
    }
}

export class SVicentePuppeteerScraper {
    private baseUrl = 'https://www.svicente.com.br';

    async searchProduct(query: string): Promise<ScraperResult[]> {
        const browser = await getBrowser();
        const page = await browser.newPage();

        try {
            console.log(`[S. Vicente Puppeteer] Searching for: ${query}`);

            // Set viewport and user agent
            await page.setViewport({ width: 1920, height: 1080 });
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

            // Navigate to search page
            const searchUrl = `${this.baseUrl}/pesquisa?q=${encodeURIComponent(query)}`;
            console.log(`[S. Vicente Puppeteer] Navigating to: ${searchUrl}`);

            await page.goto(searchUrl, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            });

            // Wait for content to load
            await new Promise(resolve => setTimeout(resolve, 5000));

            // Debug: Save screenshot and HTML
            if (DEBUG_MODE) {
                const timestamp = Date.now();
                await page.screenshot({ path: `${DEBUG_DIR}/svicente_${timestamp}.png`, fullPage: true });
                const html = await page.content();
                fs.writeFileSync(`${DEBUG_DIR}/svicente_${timestamp}.html`, html);
                console.log(`[S. Vicente Puppeteer] Debug files saved with timestamp ${timestamp}`);
            }

            // Extract products
            const results = await page.evaluate((baseUrl: string) => {
                const products: any[] = [];

                // S. Vicente specific selectors (found in debug HTML)
                const selectors = [
                    '.productCard',           // Main product card
                    '.grid-item',             // Grid item
                    '[class*="productCard"]', // Any element with productCard in class
                    '.product-tile',
                    '.product-item'
                ];

                let productElements: Element[] = [];
                for (const selector of selectors) {
                    const elements = document.querySelectorAll(selector);
                    if (elements.length > 0) {
                        productElements = Array.from(elements);
                        console.log(`Found ${elements.length} products with selector: ${selector}`);
                        break;
                    }
                }

                productElements.slice(0, 20).forEach((el, index) => {
                    try {
                        // Extract name - S. Vicente specific
                        const nameSelectors = [
                            '.productCard__title',
                            '.productCard__body .title',
                            '[class*="productCard__title"]',
                            'h2', 'h3', '.product-name', '.title'
                        ];
                        let name = '';
                        for (const sel of nameSelectors) {
                            const nameEl = el.querySelector(sel);
                            if (nameEl) {
                                name = nameEl.textContent?.trim() || '';
                                if (name) break;
                            }
                        }

                        // Extract price - S. Vicente specific
                        const priceSelectors = [
                            '.productPrice',
                            '.productList__item__price',
                            '[class*="productPrice"]',
                            '.price', '[class*="price"]'
                        ];
                        let price = 0;
                        for (const sel of priceSelectors) {
                            const priceEl = el.querySelector(sel);
                            if (priceEl) {
                                const priceText = priceEl.textContent?.trim() || '';
                                // Match prices like "R$ 12,99" or "12,99"
                                const priceMatch = priceText.match(/(\d+)[,.](\d{2})/);
                                if (priceMatch) {
                                    price = parseFloat(`${priceMatch[1]}.${priceMatch[2]}`);
                                    break;
                                }
                            }
                        }

                        // Extract image - S. Vicente specific
                        const imgSelectors = [
                            '.productCard__imageWrapper__img',
                            '.productCard__imageWrapper img',
                            'img'
                        ];
                        let imageUrl = '';
                        for (const sel of imgSelectors) {
                            const imgEl = el.querySelector(sel);
                            if (imgEl) {
                                imageUrl = imgEl.getAttribute('data-src') ||
                                    imgEl.getAttribute('src') ||
                                    imgEl.getAttribute('data-lazy') || '';
                                if (imageUrl) break;
                            }
                        }

                        // Extract link
                        const linkEl = el.querySelector('a');
                        const productUrl = linkEl?.getAttribute('href') || '';

                        if (name && price > 0) {
                            products.push({ name, price, image_url: imageUrl, product_url: productUrl });
                        }
                    } catch (err) {
                        console.error(`Error processing product ${index}:`, err);
                    }
                });

                return products;
            }, this.baseUrl);

            console.log(`[S. Vicente Puppeteer] Found ${results.length} products`);

            return results.map(r => ({
                ...r,
                market_name: 'S. Vicente',
                image_url: r.image_url?.startsWith('http') ? r.image_url :
                    (r.image_url?.startsWith('//') ? `https:${r.image_url}` :
                        (r.image_url ? `${this.baseUrl}${r.image_url}` : '')),
                product_url: r.product_url?.startsWith('http') ? r.product_url :
                    (r.product_url ? `${this.baseUrl}${r.product_url}` : '')
            }));

        } catch (error: any) {
            console.error('[S. Vicente Puppeteer] Error:', error.message);
            return [];
        } finally {
            await page.close();
        }
    }
}
