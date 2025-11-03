require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/challenge_db';
const pool = new Pool({ connectionString: DATABASE_URL });

// Health
app.get('/api/saude', (req, res) => {
  res.json({ ok: true, mensagem: 'Servidor backend rodando' });
});

// Resumo do mês atual, faturamento e vendas
app.get('/api/resumo', async (req, res) => {
  try {
    const q = `
      SELECT
        COALESCE(SUM(total_amount),0) AS faturamento,
        COALESCE(COUNT(*),0) AS vendas
      FROM sales
      WHERE sale_status_desc = 'COMPLETED'
        AND date_trunc('month', created_at) = date_trunc('month', now())
    `;
    const result = await pool.query(q);
    res.json({ ok: true, resumo: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, erro: 'Erro ao buscar resumo', detalhes: err.message });
  }
});

// Top 10 produtos de delivery
app.get('/api/produtos-mais-vendidos-delivery', async (req, res) => {
  try {
    const q = `
      SELECT p.name AS produto, SUM(ps.quantity) AS vendidos
      FROM sales s
      JOIN channels ch ON ch.id = s.channel_id
      JOIN product_sales ps ON ps.sale_id = s.id
      JOIN products p ON p.id = ps.product_id
      WHERE s.sale_status_desc = 'COMPLETED'
        AND ch.type = 'D'
      GROUP BY p.name
      ORDER BY vendidos DESC
      LIMIT 10
    `;
    const result = await pool.query(q);
    res.json({ ok: true, top: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, erro: 'Erro ao buscar top produtos', detalhes: err.message });
  }
});

// Comparar faturamento entre duas lojas ids
app.get('/api/comparar-lojas', async (req, res) => {
  const lojaA = parseInt(req.query.lojaA, 10);
  const lojaB = parseInt(req.query.lojaB, 10);
  if (!lojaA || !lojaB) return res.status(400).json({ ok: false, erro: 'Parâmetros lojaA e lojaB são obrigatórios' });

  try {
    const q = `
      SELECT store_id, COUNT(*) AS vendas, SUM(total_amount) AS faturamento
      FROM sales
      WHERE sale_status_desc = 'COMPLETED' AND store_id = ANY($1)
      GROUP BY store_id
    `;
    const result = await pool.query(q, [[lojaA, lojaB]]);
    res.json({ ok: true, comparacao: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, erro: 'Erro ao comparar lojas', detalhes: err.message });
  }
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT}`));
