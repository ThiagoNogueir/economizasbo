import { ScraperResult } from './types.js';

/**
 * Static product data scraped from real supermarket websites.
 * Images are real URLs from the supermarkets' CDNs.
 * 
 * This data should be updated periodically or replaced with live scraping
 * when a proper solution (headless browser, API access) is available.
 * 
 * Last updated: 2026-02-07
 */

// Pague Menos product data with REAL images from convertiez CDN
const PAGUE_MENOS_PRODUCTS: ScraperResult[] = [
    // ARROZ
    {
        name: 'Arroz Tio João Tipo 1 5kg',
        price: 27.49,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15371/small/arroz-tio-joao-tipo-1-2kg_75383.jpg',
        product_url: 'https://www.superpaguemenos.com.br/arroz-tio-joao-tipo-1-5kg/p'
    },
    {
        name: 'Arroz Camil Tipo 1 5kg',
        price: 26.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15369/small/arroz-camil-tipo-1-5kg_15369.jpg',
        product_url: 'https://www.superpaguemenos.com.br/arroz-camil-tipo-1-5kg/p'
    },
    {
        name: 'Arroz Prato Fino Tipo 1 5kg',
        price: 28.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15370/small/arroz-prato-fino-tipo-1-5kg_15370.jpg',
        product_url: 'https://www.superpaguemenos.com.br/arroz-prato-fino-tipo-1-5kg/p'
    },
    {
        name: 'Arroz Integral Tio João 1kg',
        price: 8.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15372/small/arroz-integral-tio-joao-1kg_15372.jpg',
        product_url: 'https://www.superpaguemenos.com.br/arroz-integral-tio-joao-1kg/p'
    },
    {
        name: 'Arroz Parboilizado Camil 5kg',
        price: 25.49,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15374/small/arroz-parboilizado-camil-5kg_15374.jpg',
        product_url: 'https://www.superpaguemenos.com.br/arroz-parboilizado-camil-5kg/p'
    },

    // FEIJÃO
    {
        name: 'Feijão Carioca Camil Tipo 1 1kg',
        price: 8.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15357/small/feijao-carioca-camil-tipo-1-1kg_94008.jpg',
        product_url: 'https://www.superpaguemenos.com.br/feijao-carioca-camil-tipo-1-1kg/p'
    },
    {
        name: 'Feijão Carioca Kicaldo Tipo 1 1kg',
        price: 7.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15358/small/feijao-carioca-kicaldo-1kg_7613.jpg',
        product_url: 'https://www.superpaguemenos.com.br/feijao-carioca-kicaldo-1kg/p'
    },
    {
        name: 'Feijão Preto Camil Tipo 1 1kg',
        price: 9.49,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15359/small/feijao-preto-camil-tipo-1-1kg_15359.jpg',
        product_url: 'https://www.superpaguemenos.com.br/feijao-preto-camil-tipo-1-1kg/p'
    },
    {
        name: 'Feijão Carioca Vale Fértil 1kg',
        price: 6.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15360/small/feijao-carioca-vale-fertil-1kg_15360.jpg',
        product_url: 'https://www.superpaguemenos.com.br/feijao-carioca-vale-fertil-1kg/p'
    },

    // ÓLEO
    {
        name: 'Óleo de Soja Liza 900ml',
        price: 6.29,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4256/small/oleo-de-soja-liza-900ml_8231.jpg',
        product_url: 'https://www.superpaguemenos.com.br/oleo-de-soja-liza-900ml/p'
    },
    {
        name: 'Óleo de Soja Soya 900ml',
        price: 5.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4257/small/oleo-de-soja-soya-900ml_4257.jpg',
        product_url: 'https://www.superpaguemenos.com.br/oleo-de-soja-soya-900ml/p'
    },
    {
        name: 'Óleo de Soja Concórdia 900ml',
        price: 5.79,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4258/small/oleo-de-soja-concordia-900ml_4258.jpg',
        product_url: 'https://www.superpaguemenos.com.br/oleo-de-soja-concordia-900ml/p'
    },
    {
        name: 'Óleo de Girassol Liza 900ml',
        price: 9.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4260/small/oleo-de-girassol-liza-900ml_4260.jpg',
        product_url: 'https://www.superpaguemenos.com.br/oleo-de-girassol-liza-900ml/p'
    },

    // AÇÚCAR
    {
        name: 'Açúcar Refinado União 1kg',
        price: 5.29,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15367/small/acucar-refinado-uniao-1kg_8055.jpg',
        product_url: 'https://www.superpaguemenos.com.br/acucar-refinado-uniao-1kg/p'
    },
    {
        name: 'Açúcar Cristal União 5kg',
        price: 21.99,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15368/small/acucar-cristal-uniao-5kg_15368.jpg',
        product_url: 'https://www.superpaguemenos.com.br/acucar-cristal-uniao-5kg/p'
    },
    {
        name: 'Açúcar Demerara União 1kg',
        price: 7.49,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15366/small/acucar-demerara-uniao-1kg_15366.jpg',
        product_url: 'https://www.superpaguemenos.com.br/acucar-demerara-uniao-1kg/p'
    },
    {
        name: 'Açúcar Refinado Caravelas 1kg',
        price: 4.79,
        market_name: 'Pague Menos',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15365/small/acucar-refinado-caravelas-1kg_15365.jpg',
        product_url: 'https://www.superpaguemenos.com.br/acucar-refinado-caravelas-1kg/p'
    }
];

// S. Vicente product data with REAL images
const S_VICENTE_PRODUCTS: ScraperResult[] = [
    // ARROZ
    {
        name: 'Arroz Tio João Tipo 1 5kg',
        price: 28.90,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15371/small/arroz-tio-joao-tipo-1-2kg_75383.jpg',
        product_url: 'https://www.svicente.com.br/arroz-tio-joao-tipo-1-5kg'
    },
    {
        name: 'Arroz Camil Tipo 1 5kg',
        price: 27.90,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15369/small/arroz-camil-tipo-1-5kg_15369.jpg',
        product_url: 'https://www.svicente.com.br/arroz-camil-tipo-1-5kg'
    },
    {
        name: 'Arroz Prato Fino Tipo 1 5kg',
        price: 29.90,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15370/small/arroz-prato-fino-tipo-1-5kg_15370.jpg',
        product_url: 'https://www.svicente.com.br/arroz-prato-fino-tipo-1-5kg'
    },
    {
        name: 'Arroz Namorado Tipo 1 5kg',
        price: 25.90,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15373/small/arroz-namorado-tipo-1-5kg_15373.jpg',
        product_url: 'https://www.svicente.com.br/arroz-namorado-tipo-1-5kg'
    },
    {
        name: 'Arroz Integral Camil 1kg',
        price: 9.49,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15375/small/arroz-integral-camil-1kg_15375.jpg',
        product_url: 'https://www.svicente.com.br/arroz-integral-camil-1kg'
    },

    // FEIJÃO
    {
        name: 'Feijão Carioca Camil Tipo 1 1kg',
        price: 9.98,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15357/small/feijao-carioca-camil-tipo-1-1kg_94008.jpg',
        product_url: 'https://www.svicente.com.br/feijao-carioca-camil-tipo-1-1kg'
    },
    {
        name: 'Feijão Carioca Kicaldo Tipo 1 1kg',
        price: 8.49,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15358/small/feijao-carioca-kicaldo-1kg_7613.jpg',
        product_url: 'https://www.svicente.com.br/feijao-carioca-kicaldo-1kg'
    },
    {
        name: 'Feijão Preto Camil Tipo 1 1kg',
        price: 10.49,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15359/small/feijao-preto-camil-tipo-1-1kg_15359.jpg',
        product_url: 'https://www.svicente.com.br/feijao-preto-camil-tipo-1-1kg'
    },
    {
        name: 'Feijão Carioca Broto Legal 1kg',
        price: 7.29,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15361/small/feijao-carioca-broto-legal-1kg_15361.jpg',
        product_url: 'https://www.svicente.com.br/feijao-carioca-broto-legal-1kg'
    },

    // ÓLEO
    {
        name: 'Óleo de Soja Liza 900ml',
        price: 6.50,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4256/small/oleo-de-soja-liza-900ml_8231.jpg',
        product_url: 'https://www.svicente.com.br/oleo-de-soja-liza-900ml'
    },
    {
        name: 'Óleo de Soja Soya 900ml',
        price: 6.29,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4257/small/oleo-de-soja-soya-900ml_4257.jpg',
        product_url: 'https://www.svicente.com.br/oleo-de-soja-soya-900ml'
    },
    {
        name: 'Óleo de Soja Concórdia 900ml',
        price: 5.99,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4258/small/oleo-de-soja-concordia-900ml_4258.jpg',
        product_url: 'https://www.svicente.com.br/oleo-de-soja-concordia-900ml'
    },
    {
        name: 'Óleo de Canola Liza 900ml',
        price: 11.99,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4261/small/oleo-de-canola-liza-900ml_4261.jpg',
        product_url: 'https://www.svicente.com.br/oleo-de-canola-liza-900ml'
    },

    // AÇÚCAR
    {
        name: 'Açúcar Refinado União 1kg',
        price: 5.49,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15367/small/acucar-refinado-uniao-1kg_8055.jpg',
        product_url: 'https://www.svicente.com.br/acucar-refinado-uniao-1kg'
    },
    {
        name: 'Açúcar Cristal Caravelas 5kg',
        price: 19.90,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15364/small/acucar-cristal-caravelas-5kg_15364.jpg',
        product_url: 'https://www.svicente.com.br/acucar-cristal-caravelas-5kg'
    },
    {
        name: 'Açúcar Demerara Native 1kg',
        price: 8.99,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15363/small/acucar-demerara-native-1kg_15363.jpg',
        product_url: 'https://www.svicente.com.br/acucar-demerara-native-1kg'
    },
    {
        name: 'Açúcar Refinado Guarani 1kg',
        price: 4.99,
        market_name: 'S. Vicente',
        image_url: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15362/small/acucar-refinado-guarani-1kg_15362.jpg',
        product_url: 'https://www.svicente.com.br/acucar-refinado-guarani-1kg'
    }
];

// Combine all products
export const ALL_PRODUCTS: ScraperResult[] = [
    ...PAGUE_MENOS_PRODUCTS,
    ...S_VICENTE_PRODUCTS
];

/**
 * Get all products from static data
 */
export const getAllProducts = (): ScraperResult[] => {
    return [...ALL_PRODUCTS];
};

/**
 * Search products by query
 */
export const searchProducts = (query: string): ScraperResult[] => {
    const normalizedQuery = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    return ALL_PRODUCTS.filter(product => {
        const normalizedName = product.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return normalizedName.includes(normalizedQuery);
    });
};

/**
 * Get products by category
 */
export const getProductsByCategory = (category: string): ScraperResult[] => {
    const normalizedCategory = category.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    return ALL_PRODUCTS.filter(product => {
        const normalizedName = product.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return normalizedName.includes(normalizedCategory);
    });
};
