## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Node.js Express API]
    C --> D[PostgreSQL Database]
    C --> E[Evolution API WhatsApp]
    C --> F[Google Vision API]
    C --> G[S. Vicente Scraping Service]
    C --> H[Pague Menos Crawler Service]
    C --> I[Supcrema OCR Service]

    subgraph "Frontend Layer"
        B
    end

    subgraph "Backend Layer"
        C
        G
        H
        I
    end

    subgraph "Data Layer"
        D
    end

    subgraph "External Services"
        E
        F
    end
```

## 2. Technology Description
- Frontend: React@18 + tailwindcss@3 + vite
- Initialization Tool: vite-init
- Backend: Node.js with Express and TypeScript
- Database: PostgreSQL@15
- Cache: Redis (optional for optimization)
- Mensageria: Evolution API (WhatsApp Business)
- OCR: Google Vision API
- Deploy: Docker + Docker Compose

## 3. Route definitions
| Route | Purpose |
|-------|---------|
| / | Home page, busca de produtos e apresentação do serviço |
| /search | Resultados de comparação de preços entre mercados |
| /profile | Perfil do usuário com histórico e configurações |
| /subscription | Planos e pagamento de assinatura premium |
| /api/auth/login | Autenticação de usuário |
| /api/auth/register | Registro de novo usuário |
| /api/products/search | Busca de produtos nos mercados |
| /api/products/history | Histórico de preços de produto |
| /api/user/alerts | Gerenciamento de alertas de preço |
| /api/webhooks/whatsapp | Webhook para mensagens do WhatsApp |

## 4. API definitions

### 4.1 Authentication APIs

**Login User**
```
POST /api/auth/login
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| email     | string      | true        | User email address |
| password  | string      | true        | User password (min 6 chars) |

Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| token     | string      | JWT authentication token |
| user      | object      | User data (id, name, email, plan) |

Example:
```json
{
  "email": "usuario@example.com",
  "password": "senha123"
}
```

**Search Products**
```
GET /api/products/search?q={product_name}
```

Headers:
| Header Name| Value       | Description |
|------------|-------------|-------------|
| Authorization | Bearer {token} | Required for premium users |

Query Parameters:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| q         | string      | true        | Product name to search |

Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| results   | array       | Array of product comparisons |
| markets   | array       | Market data and prices |
| user_searches_left | number | Remaining searches for free users |

### 4.2 Alert APIs

**Create Price Alert**
```
POST /api/user/alerts
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| product_name | string   | true        | Product name to monitor |
| target_price | number   | true        | Price threshold for alert |
| frequency | string      | true        | Alert frequency (daily/weekly/monthly) |

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client / Frontend] --> B[API Gateway / Auth Middleware]
    B --> C[Product Controller]
    B --> D[User Controller]
    B --> E[Alert Controller]
    
    C --> F[Scraping Service]
    C --> G[OCR Service]
    C --> H[Price Comparison Service]
    
    D --> I[User Service]
    E --> J[Alert Service]
    
    F --> K[S. Vicente Adapter]
    F --> L[Pague Menos Adapter]
    G --> M[Supcrema OCR Adapter]
    
    I --> N[(PostgreSQL)]
    J --> N
    H --> N
    
    J --> O[WhatsApp Service]
    O --> P[Evolution API]

    subgraph "Go Backend Services"
        B
        C
        D
        E
        F
        G
        H
        I
        J
        O
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USERS ||--o{ SEARCH_HISTORY : makes
    USERS ||--o{ ALERTS : configures
    USERS ||--o{ SUBSCRIPTIONS : has
    PRODUCTS ||--o{ PRICES : has
    PRODUCTS ||--o{ SEARCH_HISTORY : searched_in
    MARKETS ||--o{ PRODUCTS : sells
    MARKETS ||--o{ PRICES : sets

    USERS {
        uuid id PK
        string email UK
        string phone UK
        string password_hash
        string name
        string plan
        integer daily_searches
        date last_search_date
        timestamp created_at
        timestamp updated_at
    }
    
    PRODUCTS {
        uuid id PK
        string name
        string category
        string unit
        timestamp created_at
    }
    
    MARKETS {
        uuid id PK
        string name
        string logo_url
        boolean is_active
        timestamp created_at
    }
    
    PRICES {
        uuid id PK
        uuid product_id FK
        uuid market_id FK
        decimal price
        date price_date
        timestamp scraped_at
    }
    
    SEARCH_HISTORY {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        string search_term
        timestamp searched_at
    }
    
    ALERTS {
        uuid id PK
        uuid user_id FK
        string product_name
        decimal target_price
        string frequency
        boolean is_active
        timestamp created_at
    }
    
    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        string status
        decimal amount
        date start_date
        date end_date
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    daily_searches INTEGER DEFAULT 0,
    last_search_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
```

**Products Table**
```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category);
```

**Markets Table**
```sql
CREATE TABLE markets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    logo_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Initial market data
INSERT INTO markets (name, logo_url) VALUES 
('S. Vicente', 'https://example.com/svicente-logo.png'),
('Pague Menos', 'https://example.com/paguemenos-logo.png'),
('Supcrema', 'https://example.com/supcrema-logo.png');
```

**Prices Table**
```sql
CREATE TABLE prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id),
    market_id UUID REFERENCES markets(id),
    price DECIMAL(10,2) NOT NULL,
    price_date DATE DEFAULT CURRENT_DATE,
    scraped_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_prices_product_market ON prices(product_id, market_id);
CREATE INDEX idx_prices_date ON prices(price_date);
CREATE INDEX idx_prices_product_date ON prices(product_id, price_date);
```

**Search History Table**
```sql
CREATE TABLE search_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    product_id UUID REFERENCES products(id),
    search_term VARCHAR(255) NOT NULL,
    searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_search_history_user ON search_history(user_id);
CREATE INDEX idx_search_history_user_date ON search_history(user_id, searched_at DESC);
```

**Alerts Table**
```sql
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    product_name VARCHAR(255) NOT NULL,
    target_price DECIMAL(10,2) NOT NULL,
    frequency VARCHAR(20) CHECK (frequency IN ('daily', 'weekly', 'monthly')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_alerts_user ON alerts(user_id);
CREATE INDEX idx_alerts_active ON alerts(is_active);
```

**Subscriptions Table**
```sql
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
    amount DECIMAL(10,2) DEFAULT 1.19,
    start_date DATE DEFAULT CURRENT_DATE,
    end_date DATE DEFAULT CURRENT_DATE + INTERVAL '1 month',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```