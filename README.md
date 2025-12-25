# BeyondChats Monorepo Assignment

A full-stack solution for scraping, enhancing, and managing blog articles with AI-powered content optimization.

## 🏗️ Architecture

```
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│   BeyondChats Blog  │────▶│   Laravel Backend   │◀────│  React Frontend     │
│   (Source)          │     │   (CRUD API)        │     │  (UI)               │
└─────────────────────┘     └──────────┬──────────┘     └─────────────────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │   Node.js Service   │
                            │   (LLM Processing)  │
                            └──────────┬──────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │   Google Search     │
                            │   + LLM API         │
                            └─────────────────────┘
```

## 📁 Project Structure

```
beyondchats-monorepo/
├── laravel-backend/          # Laravel API for scraping & CRUD
│   ├── app/
│   │   ├── Http/Controllers/
│   │   ├── Models/
│   │   └── Services/
│   ├── database/migrations/
│   └── routes/api.php
│
├── node-llm-service/         # Node.js LLM processing service
│   ├── src/
│   │   ├── services/
│   │   └── index.ts
│   └── package.json
│
└── react-frontend/           # React UI (this Lovable project)
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   └── lib/
    └── package.json
```

## 🚀 Quick Start

### Prerequisites

- PHP 8.1+ with Composer
- Node.js 18+ with npm/yarn
- MySQL 8.0+
- API keys for Google Custom Search & LLM (OpenAI/Anthropic)

### 1. Laravel Backend Setup

```bash
cd laravel-backend
cp .env.example .env

# Configure database & API keys in .env
composer install
php artisan key:generate
php artisan migrate
php artisan serve --port=8000
```

### 2. Node.js Service Setup

```bash
cd node-llm-service
cp .env.example .env

# Configure API keys in .env
npm install
npm run dev
```

### 3. React Frontend Setup

```bash
cd react-frontend
cp .env.example .env

# Configure API URL in .env
npm install
npm run dev
```

## 🔧 Environment Variables

### Laravel Backend (.env)
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=beyondchats
DB_USERNAME=root
DB_PASSWORD=

BEYONDCHATS_BLOG_URL=https://beyondchats.com/blogs/
```

### Node.js Service (.env)
```env
LARAVEL_API_URL=http://localhost:8000/api
GOOGLE_API_KEY=your_google_api_key
GOOGLE_CX=your_custom_search_engine_id
LLM_API_KEY=your_openai_or_anthropic_key
LLM_PROVIDER=openai  # or anthropic
```

### React Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/articles | List all articles |
| GET | /api/articles/{id} | Get single article |
| POST | /api/articles | Create article |
| PUT | /api/articles/{id} | Update article |
| DELETE | /api/articles/{id} | Delete article |
| POST | /api/scrape | Trigger blog scraping |
| POST | /api/articles/{id}/llm-update | Trigger LLM enhancement |
| GET | /api/articles/{id}/comparison | Get original vs updated |

## 🔄 Data Flow

1. **Scrape**: Laravel scrapes 5 oldest blog posts from BeyondChats
2. **Store**: Articles saved to MySQL database
3. **Fetch**: Node.js fetches latest article via Laravel API
4. **Search**: Google Custom Search finds related articles
5. **Scrape Results**: Node.js scrapes content from top 2 results
6. **LLM Process**: All 3 articles sent to LLM for rewriting
7. **Update**: Enhanced article with references published via API
8. **Display**: React frontend shows original and updated articles

## 🛠️ Technologies

- **Backend**: Laravel 10, MySQL, Guzzle HTTP
- **LLM Service**: Node.js, TypeScript, Puppeteer, Google APIs
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **AI**: OpenAI GPT-4 / Anthropic Claude

## 📊 Features

- [x] Blog scraping with content extraction
- [x] Full CRUD API for articles
- [x] Google search integration
- [x] LLM-powered content enhancement
- [x] Reference appending
- [x] Responsive article viewer
- [x] Original vs Updated comparison
- [x] Status tracking (original/processing/updated)

## 🌐 Live Demo

- **Frontend**: Deployed on Lovable
- **API Docs**: Available at `/api/documentation` (Swagger)

## 📝 License

MIT License - feel free to use this for learning and development.
