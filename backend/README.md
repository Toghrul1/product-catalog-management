# SyntecxHub Catalog API

A production-grade, high-performance RESTful API for managing product catalogs, categories, and inventory. Built with Node.js 24, Fastify 5, TypeScript 6, and MongoDB 8.

## 🚀 Features

- **Blazing Fast**: Engineered with Fastify 5 for low-overhead routing and Ajv for high-speed I/O validation.
- **Strict Architecture**: Domain-driven design with clear separation between Routes, Controllers, Services, and Repositories.
- **Advanced Search**: Mongoose aggregation pipelines with facets for efficient filtering, text search, and pagination in a single query.
- **Enterprise Security**:
  - JWT Authentication using **RS256** (RSA-2048) signing.
  - Refresh Token Rotation with **Replay Attack Detection**.
  - Role-Based Access Control (RBAC).
  - Strict Security Headers (Helmet) and CORS.
  - Rate Limiting on sensitive endpoints.
- **Robust Error Handling**: Standardized RFC-compliant error responses with machine-readable error codes.
- **Developer Experience**: OpenAPI 3.1 Documentation (Swagger UI) at `/docs`.

---

## 🛠 Tech Stack

- **Runtime**: Node.js 24.x LTS ("Krypton")
- **Framework**: Fastify 5.x
- **Language**: TypeScript 6
- **Database**: MongoDB 8.x via Mongoose 9.x
- **Validation**: Zod + Ajv
- **Testing**: Vitest + MongoDB Memory Server

---

## 🚦 Getting Started

### 1. Prerequisites
- Node.js 24+
- MongoDB 8+ (or use the test suite with in-memory server)

### 2. Installation
```bash
npm install
```

### 3. Environment Setup
Copy `.env.example` to `.env` and fill in your configuration:
```bash
cp .env.example .env
```
*Note: Ensure you generate RSA-2048 keys for `JWT_PRIVATE_KEY` and `JWT_PUBLIC_KEY`.*

### 4. Running the App
```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

### 5. Running Tests
```bash
npm test
```

---

## 📖 API Documentation

The API automatically generates Swagger documentation available at:
`http://localhost:3000/docs`

### Key Modules:
- **Auth**: Enrollment, Login, and Refresh Token Rotation.
- **Categories**: Hierarchical category management with slug auto-generation.
- **Products**: Advanced catalog search, attribute filtering, and inventory tracking.

---

## 🏛 Architecture

```
src/
├── config/         # App configuration & DB initialization
├── modules/        # Domain-driven feature modules
│   ├── auth/       # User & Session management
│   ├── categories/ # Product groups & hierarchies
│   └── products/   # Catalog items & search
├── plugins/        # Fastify ecosystem registrations
├── shared/         # Cross-cutting utilities
│   ├── errors/     # Standardized error hierarchy
│   ├── middleware/ # Auth & validation hooks
│   └── utils/      # Logging, sanitization, response builders
└── tests/          # Global test configuration
```

---

## 🔒 Security Summary

- **Authentication**: Stateless JWT tokens (RS256).
- **Authorization**: RBAC (Admin vs User roles).
- **Sanitization**: XSS and NoSQL injection prevention layers on all inputs.
- **Infrastructure**: Helmet, CORS, and Rate Limiting enabled by default.

---

## 📜 License

MIT
