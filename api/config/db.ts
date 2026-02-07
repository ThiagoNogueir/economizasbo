import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Default to a mock configuration if no env vars are present
const isMock = !process.env.DATABASE_URL;

let pool: pg.Pool | null = null;

if (!isMock) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
}

export const query = async (text: string, params?: any[]) => {
  if (isMock || !pool) {
    console.log('⚠️ Using Mock DB for query:', text);
    return mockQuery(text, params);
  }
  try {
    return await pool.query(text, params);
  } catch (err) {
    console.error('Database query error', err);
    throw err;
  }
};

// Mock Data Store
const users: any[] = [];
// Real Product Images from Open Food Facts
const products: any[] = [
  { 
      id: '1', 
      name: 'Arroz Tio João 5kg', 
      category: 'Cesta Básica', 
      unit: '5kg', 
      image: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15371/small/arroz-tio-joao-tipo-1-2kg_75383.jpg'
  },
  { 
      id: '2', 
      name: 'Feijão Camil 1kg', 
      category: 'Cesta Básica', 
      unit: '1kg', 
      image: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15357/medium/feijao-carioca-camil-tipo-1-1kg_94008.jpg'
  },
  { 
      id: '3', 
      name: 'Óleo de Soja Liza 900ml', 
      category: 'Cesta Básica', 
      unit: '900ml', 
      image: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/4256/medium/oleo-de-soja-liza-900ml_8231.jpg'
  },
  { 
      id: '4', 
      name: 'Açúcar União 1kg', 
      category: 'Cesta Básica', 
      unit: '1kg', 
      image: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15367/medium/acucar-refinado-uniao-1kg_8055.jpg'
  },
  { 
      id: '5', 
      name: 'Café Pilão 500g', 
      category: 'Cesta Básica', 
      unit: '500g', 
      image: 'https://io.convertiez.com.br/m/superpaguemenos/shop/products/images/15353/medium/cafe-pilao-torrado-e-moido-tradicional-vacuo-500g_7909.jpg'
  },
];

const markets: any[] = [
  { id: 'm1', name: 'S. Vicente', logo_url: 'https://placehold.co/100x100/e30613/white?text=SV', color: '#e30613' },
  { id: 'm2', name: 'Pague Menos', logo_url: 'https://placehold.co/100x100/ff6b00/white?text=PM', color: '#ff6b00' },
  { id: 'm3', name: 'Supcrema', logo_url: 'https://placehold.co/100x100/004d40/white?text=SC', color: '#004d40' },
];

// Removed random prices generation. Prices will be empty initially.
const prices: any[] = [];

const mockQuery = async (text: string, params: any[] = []) => {
  const normalizedText = text.toLowerCase();
  
  if (normalizedText.includes('select') && normalizedText.includes('from users') && normalizedText.includes('email')) {
    const email = params[0];
    const user = users.find(u => u.email === email);
    return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
  }
  
  if (normalizedText.includes('insert into users')) {
    const newUser = {
      id: `user-${Date.now()}`,
      name: params[0],
      email: params[1],
      password_hash: params[2],
      plan: 'free',
      daily_searches: 0
    };
    users.push(newUser);
    return { rows: [newUser], rowCount: 1 };
  }

  if (normalizedText.includes('select') && normalizedText.includes('from products')) {
    // Search logic
    if (normalizedText.includes('where')) {
       // Mock search
       const searchTerm = params[0]?.toString().toLowerCase() || '';
       const filtered = products.filter(p => p.name.toLowerCase().includes(searchTerm));
       return { rows: filtered, rowCount: filtered.length };
    }
    return { rows: products, rowCount: products.length };
  }
  
  if (normalizedText.includes('select') && normalizedText.includes('from prices')) {
     if (normalizedText.includes('product_id = $1')) {
         const pid = params[0];
         // Return empty if no prices scraped yet
         const productPrices = prices.filter(p => p.product_id === pid);
         const result = productPrices.map(p => ({
             ...p,
             market_name: markets.find(m => m.id === p.market_id)?.name,
             market_logo: markets.find(m => m.id === p.market_id)?.logo_url,
             market_color: markets.find(m => m.id === p.market_id)?.color
         }));
         return { rows: result, rowCount: result.length };
     }
  }

  if (normalizedText.includes('select') && normalizedText.includes('from markets')) {
      return { rows: markets, rowCount: markets.length };
  }

  return { rows: [], rowCount: 0 };
};
