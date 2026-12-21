# SearchHub Product Search

Product search API and React UI built for the CodeWalnut Java Full Stack task in a fresh private repository (`searchhub-product-search`), scoped to the search requirements.

## Architecture & Scope
- **Backend (`backend/catalog`):** Java 21, Spring Boot, Spring Data MongoDB (`MongoTemplate`), Maven wrapper (`mvnw.cmd` / `mvnw`). Exposes `GET /api/products/search?q=&category=&page=0&size=20` and seeds fixture records into the `catalog.products` collection on startup when empty.
- **Frontend (`frontend`):** React, Vite, Axios, and Bootstrap 5 on `http://localhost:5173`, proxying `/api/*` requests to `http://localhost:8080`.
- **Intentionally excluded:** Authentication/JWT service, admin hide/unhide endpoints, Docker Compose multi-service orchestration, and cloud deployment.

## Prerequisites
- **Java 21** (with `JAVA_HOME` configured)
- **MongoDB Community Server** running locally on `mongodb://localhost:27017` (Windows service: `MongoDB`)
- **Node.js 18+** and `npm`

## Run & Verify

### 1. Verify MongoDB
```cmd
sc query MongoDB
