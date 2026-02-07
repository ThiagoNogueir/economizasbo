import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { motion } from 'framer-motion';
import { Search, ShoppingBasket, TrendingDown, LogOut, ExternalLink, ChevronLeft, ChevronRight, BadgePercent } from 'lucide-react';

interface Price {
  price: number;
  market_name: string;
  market_logo: string;
  market_color: string;
  product_url: string | null;
  scraped_at: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
  image: string | null;
  prices: Price[];
  lowest_price: number;
  savings: number | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) {
      navigate('/login');
      return;
    }
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchProducts();
  }, []);

  import { API_URL } from '@/config';

  const fetchProducts = async (query = '', page = 1) => {
    setLoading(true);
    try {
      const url = query
        ? `${API_URL}/products/search?q=${encodeURIComponent(query)}&page=${page}&limit=16`
        : `${API_URL}/products/search?page=${page}&limit=16`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
        setPagination(data.pagination);
        setCurrentPage(data.pagination?.page || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ... (unchanged code)

  // Get the image URL with fallback
  const getImageUrl = (product: Product) => {
    if (!product.image) {
      return `https://via.placeholder.com/200x200/f5f5f5/999999?text=${encodeURIComponent(product.category)}`;
    }
    // Use proxy for external images to avoid CORS issues
    return `${API_URL}/proxy-image?url=${encodeURIComponent(product.image)}`;
  };

  // Products with savings
  const productsWithSavings = products.filter(p => p.savings && p.savings > 0);
  const totalPotentialSavings = productsWithSavings.reduce((acc, p) => acc + (p.savings || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <ShoppingBasket className="h-8 w-8 text-blue-600 mr-2" />
              <span className="text-xl font-bold text-gray-900">Economiza SBO</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600 hidden sm:block">Olá, {user?.name}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-5 w-5 mr-1" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden"
          >
            <div className="relative z-10">
              <h1 className="text-3xl font-bold mb-2">Compare e Economize</h1>
              <p className="text-blue-100 mb-6 max-w-xl">
                Encontre o melhor preço entre os supermercados de Santa Bárbara d'Oeste.
              </p>
              <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
                <Input
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus-visible:ring-white"
                  placeholder="Buscar produto (ex: Arroz, Leite, Café)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Button type="submit" variant="default" className="bg-white text-blue-600 hover:bg-blue-50">
                  <Search className="h-5 w-5" />
                </Button>
              </form>
            </div>
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-indigo-500/30 rounded-full blur-2xl"></div>
          </motion.div>
        </div>

        {/* Stats Cards */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {bestMarket && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="border-l-4 border-l-green-500 bg-green-50/50">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-lg text-green-800 flex items-center gap-2">
                        <TrendingDown className="h-5 w-5" />
                        Melhor Mercado
                      </CardTitle>
                      <p className="text-green-700 mt-1 text-sm">
                        <strong>{bestMarket.name}</strong> tem os melhores preços médios
                      </p>
                    </div>
                    <div
                      className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold shadow-md"
                      style={{ backgroundColor: bestMarket.color }}
                    >
                      {bestMarket.name.substring(0, 2).toUpperCase()}
                    </div>
                  </CardHeader>
                </Card>
              </motion.div>
            )}

            {totalPotentialSavings > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-l-4 border-l-amber-500 bg-amber-50/50">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-lg text-amber-800 flex items-center gap-2">
                        <BadgePercent className="h-5 w-5" />
                        Economia Potencial
                      </CardTitle>
                      <p className="text-amber-700 mt-1 text-sm">
                        Economize até <strong>R$ {totalPotentialSavings.toFixed(2)}</strong> escolhendo os melhores preços
                      </p>
                    </div>
                  </CardHeader>
                </Card>
              </motion.div>
            )}
          </div>
        )}

        {/* Category Filter */}
        {products.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveCategory(category)}
                className={activeCategory === category ? 'bg-blue-600 text-white' : ''}
              >
                {category}
              </Button>
            ))}
          </div>
        )}

        {/* Product Grid Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {activeCategory === 'Todos' ? 'Comparação de Preços' : activeCategory}
          </h2>
          {pagination && (
            <span className="text-gray-500 text-sm">
              {pagination.total} produto{pagination.total !== 1 ? 's' : ''} |
              Página {pagination.page} de {pagination.totalPages}
            </span>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-500">Buscando preços nos supermercados...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <ShoppingBasket className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-xl">Nenhum produto encontrado</p>
            <p className="mt-2">Tente buscar por outro termo</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.03, 0.3) }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300 overflow-hidden group">
                  {/* Savings Badge */}
                  {product.savings && product.savings > 0 && (
                    <div className="absolute top-2 left-2 z-10 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium shadow-md">
                      Economize R$ {product.savings.toFixed(2)}
                    </div>
                  )}

                  {/* Multiple Markets Badge */}
                  {product.prices.length > 1 && (
                    <div className="absolute top-2 right-2 z-10 bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium shadow-md">
                      {product.prices.length} mercados
                    </div>
                  )}

                  {/* Product Image */}
                  <div className="h-36 overflow-hidden bg-gray-100 relative">
                    <img
                      src={getImageUrl(product)}
                      alt={product.name}
                      className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://via.placeholder.com/200x200/f5f5f5/999999?text=${encodeURIComponent(product.category)}`;
                      }}
                    />
                  </div>

                  {/* Product Info */}
                  <CardHeader className="pb-2 pt-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-sm font-medium line-clamp-2 flex-1 pr-2">
                        {product.name}
                      </CardTitle>
                      {product.unit && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {product.unit}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{product.category}</p>
                  </CardHeader>

                  <CardContent className="pt-0">
                    {/* Price Comparison List */}
                    <div className="space-y-2">
                      {product.prices.map((price, idx) => (
                        <div
                          key={idx}
                          className={`flex justify-between items-center p-2 rounded-lg transition-colors ${idx === 0 ? 'bg-green-50 border border-green-200' : 'bg-gray-50 hover:bg-gray-100'
                            }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: price.market_color }}
                            />
                            <span className={`text-xs font-medium ${idx === 0 ? 'text-green-800' : 'text-gray-700'}`}>
                              {price.market_name}
                            </span>
                            {idx === 0 && product.prices.length > 1 && (
                              <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded text-[10px]">
                                MENOR
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${idx === 0 ? 'text-green-700 text-base' : 'text-gray-900 text-sm'}`}>
                              R$ {price.price.toFixed(2)}
                            </span>
                            {price.product_url && (
                              <a
                                href={price.product_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-blue-600"
                                title="Ver no site"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrev}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Anterior
            </Button>

            <div className="flex items-center gap-2">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === currentPage ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className={pageNum === currentPage ? 'bg-blue-600' : ''}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Próxima
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
