export interface ScraperResult {
  name: string;
  price: number;
  market_name: string;
  image_url?: string;
  product_url?: string;
}

export interface IScraper {
  searchProduct(query: string): Promise<ScraperResult[]>;
}
