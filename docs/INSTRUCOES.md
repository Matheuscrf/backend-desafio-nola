# Instruções para rodar a solução local

Estas instruções mostram o caminho para rodar o banco Docker, popular os dados e iniciar backend e frontend localmente.

1) Subir somente o Postgres

```bash
docker compose up -d postgres
```

2) Gerar os dados

```bash
# constrói a imagem do gerador
docker compose build --no-cache data-generator

# roda o gerador com 500k vendas
docker compose run --rm data-generator
```


```bash
docker compose exec postgres psql -U challenge -d challenge_db -c "SELECT COUNT(*) FROM sales;"
```

3) Rodar o backend local

```bash
cd backend
npm install
cp .env.example .env
npm start
```

O backend roda por padrão em http://localhost:3333

Endpoints:
- GET /api/saude
- GET /api/resumo
- GET /api/produtos-mais-vendidos-delivery
- GET /api/comparar-lojas?lojaA=1&lojaB=2
