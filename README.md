# Publish snapshot — Backend

Esta pasta contém o backend.

Conteúdo:
- `index.js` — servidor Express com endpoints mínimos
- `package.json` — instale dependências com `npm install`
- `docker-compose.yml`, `Dockerfile`, `generate_data.py`, `database-schema.sql` — arquivos para subir Postgres e popular dados
- `docs/` — instruções e decisões

Como usar local:

1. Instalar dependências

```bash
cd backend
npm install
```

2. Subir Postgres e gerar dados via Docker Compose

```bash
docker compose up -d
```

3. Rodar backend

```bash
cp .env.example .env
npm run dev
```
