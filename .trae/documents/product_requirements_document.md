## 1. Product Overview
O Economiza SBO é um monitor inteligente de preços de produtos de cesta básica que compara valores entre diferentes supermercados da região de São Bento do Sul (SBO). O produto ajuda os consumidores a economizar nas compras mensais através de comparações de preço em tempo real e alertas personalizados.

O serviço oferece 5 pesquisas gratuitas por dia para usuários não pagantes, com opção de assinatura mensal para pesquisas ilimitadas e recursos premium como alertas via WhatsApp.

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Usuário Gratuito | Email ou WhatsApp | 5 pesquisas por dia, visualizar histórico de 7 dias |
| Usuário Premium | Assinatura mensal R$1,19 | Pesquisas ilimitadas, alertas WhatsApp, histórico completo |

### 2.2 Feature Module
O Economiza SBO consiste nas seguintes páginas principais:
1. **Home page**: busca de produtos, cards de supermercados, demonstração de economia.
2. **Resultados de Busca**: comparação de preços entre mercados, histórico de preços do produto.
3. **Perfil do Usuário**: informações pessoais, histórico de pesquisas, gerenciamento de alertas.
4. **Planos e Assinatura**: apresentação dos benefícios premium, pagamento mensal.

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Home page | Busca de Produtos | Campo de busca com autocomplete, sugestões de produtos da cesta básica, contador de pesquisas restantes do dia. |
| Home page | Cards de Supermercados | Exibição dos 3 mercados monitorados (S. Vicente, Pague Menos, Supcrema) com status de atualização dos preços. |
| Home page | Demonstração de Economia | Gráfico simples mostrando economia média mensal dos usuários premium. |
| Resultados de Busca | Comparação de Preços | Tabela comparativa com preços dos 3 mercados, destaque para o menor preço, variação percentual. |
| Resultados de Busca | Histórico de Preços | Gráfico de linha mostrando variação de preço nos últimos 30 dias para o produto selecionado. |
| Perfil do Usuário | Informações Pessoais | Nome, email/telefone, data de cadastro, tipo de plano. |
| Perfil do Usuário | Histórico de Pesquisas | Lista das últimas 20 pesquisas com data e produtos buscados. |
| Perfil do Usuário | Gerenciamento de Alertas | Configurar produtos para receber alertas quando preço estiver baixo, escolher frequência de alertas. |
| Planos e Assinatura | Benefícios Premium | Cards comparativos entre plano gratuito e premium com lista de benefícios. |
| Planos e Assinatura | Pagamento Mensal | Integração com pagamento (PicPay, PIX ou cartão), valor fixo de R$1,19/mês. |

## 3. Core Process
**Fluxo do Usuário Gratuito:**
1. Usuário acessa a home page e digite o nome de um produto na busca
2. Sistema valida se usuário ainda tem pesquisas disponíveis no dia
3. Sistema busca preços nos 3 supermercados (S. Vicente via URL query, Pague Menos via crawl de categorias, Supcrema via OCR de encarte)
4. Resultados são exibidos em tabela comparativa com destaque para menor preço
5. Usuário pode visualizar histórico de preços do produto
6. Sistema decrementa contador de pesquisas do usuário

**Fluxo do Usuário Premium:**
1. Usuário autenticado tem acesso ilimitado às pesquisas
2. Pode configurar alertas de preço baixo para produtos específicos
3. Recebe notificações via WhatsApp quando preços estiverem abaixo do valor configurado
4. Acesso completo ao histórico de pesquisas e variações de preço

```mermaid
graph TD
  A[Home Page] --> B{Tem pesquisas disponíveis?}
  B -->|Sim| C[Resultados de Busca]
  B -->|Não| D[Planos e Assinatura]
  C --> E[Perfil do Usuário]
  D --> E
  E --> F[Gerenciamento de Alertas]
  F --> G[Notificações WhatsApp]
```

## 4. User Interface Design

### 4.1 Design Style
- **Cores Primárias**: Verde #28a745 (economia/sucesso), Azul #007bff (confiança)
- **Cores Secundárias**: Cinza #6c757d, Branco #ffffff, Amarelo #ffc107 (destaques)
- **Botões**: Estilo arredondado com sombra suave, hover effects
- **Fontes**: Inter para textos, Poppins para títulos
- **Layout**: Card-based com grid responsivo, navegação superior fixa
- **Ícones**: Bootstrap Icons, estilo outline para consistência

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Home page | Busca de Produtos | Barra de busca centralizada com ícone de lupa, placeholder "Busque produtos da cesta básica...", contador de pesquisas em badge vermelho. |
| Home page | Cards de Supermercados | Cards horizontais com logo do mercado, última atualização de preços, status online/offline com indicador visual. |
| Resultados de Busca | Comparação de Preços | Tabela com 3 colunas (Mercado, Preço, Economia), linha destacada em verde para menor preço, tags de variação percentual. |
| Resultados de Busca | Histórico de Preços | Gráfico de linha minimalista, eixo X com datas, eixo Y com valores R$, tooltip interativo ao passar mouse. |
| Perfil do Usuário | Gerenciamento de Alertas | Toggle switches para ativar/desativar alertas, campo numérico para definir preço de alerta, botão de salvar. |

### 4.3 Responsiveness
Produto desenvolvido com abordagem desktop-first, adaptável para mobile. Layout em grid de 12 colunas, breakpoints padrão do Tailwind CSS (sm, md, lg, xl). Otimização para touch em dispositivos móveis com botões maiores e espaçamento adequado.

### 4.4 Integrações e Notificações
- **WhatsApp**: Mensagens automáticas via Evolution API com template padrão: "🛒 Economiza SBO: O produto [PRODUTO] está em oferta por R$[PREÇO] no [SUPERMERCADO]!"
- **OCR**: Processamento de imagens de encartes do Supcrema via Google Vision API ou GPT-4o-mini
- **Frequência de Alertas**: Configurável (diário, semanal ou mensal) para usuários premium