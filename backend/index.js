const express = require('express');
const { Client } = require('pg');
const redis = require('redis');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.disable("x-powered-by");
const port = process.env.PORT || 3000;

app.use(express.json());

const pgClient = new Client({ connectionString: process.env.DATABASE_URL });
pgClient.connect().then(()=> console.log("POSTGRES OK")).catch(err=> console.log("POSTGRES ERROR:", err.message));

const redisClient = redis.createClient({ url: process.env.REDIS_URL });
redisClient.connect().then(()=> console.log("REDIS OK")).catch(err=> console.log("REDIS ERROR:", err.message));

app.get('/', (req,res)=> res.send('<h1>Vagazzone API online</h1>'));
app.get('/health', (req,res)=> res.json({status:'ok'}));

/**
 * POST /auth/login
 * body: { email, password }
 * responde: { token } em caso de sucesso (JWT), ou 401 em credenciais inválidas
 */
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email e password obrigatórios' });

    const q = 'SELECT id, email, password_hash, role FROM users WHERE email=$1 LIMIT 1';
    const r = await pgClient.query(q, [email]);
    if (!r.rows || r.rows.length === 0) return res.status(401).json({ error: 'credenciais inválidas' });

    const user = r.rows[0];
    const match = await bcrypt.compare(password, user.password_hash || '');
    if (!match) return res.status(401).json({ error: 'credenciais inválidas' });

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '8h' });

    return res.json({ token });
  } catch (err) {
    console.error('login error', err && err.stack ? err.stack : err);
    return res.status(500).json({ error: 'erro interno' });
  }
});

// rota protegida simples: retorna payload do JWT
app.get('/auth/me', (req, res) => {
  const h = req.headers.authorization || '';
  const token = h.replace(/^Bearer\s+/i,'');
  if (!token) return res.status(401).json({ error: 'token required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    return res.json({ user: payload });
  } catch (err) {
    return res.status(401).json({ error: 'token inválido' });
  }
});

app.listen(port, ()=> console.log('API rodando na porta', port));
