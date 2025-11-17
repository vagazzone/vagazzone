const express = require('express');
const { Client } = require('pg');
const redis = require('redis');

const app = express();
app.disable("x-powered-by");
const port = process.env.PORT || 3000;

const pgClient = new Client({ connectionString: process.env.DATABASE_URL });
pgClient.connect().then(()=> console.log("POSTGRES OK")).catch(err=> console.log("POSTGRES ERROR:", err.message));

const redisClient = redis.createClient({ url: process.env.REDIS_URL });
redisClient.connect().then(()=> console.log("REDIS OK")).catch(err=> console.log("REDIS ERROR:", err.message));

app.get('/', (req,res)=> res.send('<h1>Vagazzone API online</h1>'));
app.get('/health', (req,res)=> res.json({status:'ok'}));

app.listen(port, ()=> console.log('API rodando na porta', port));
