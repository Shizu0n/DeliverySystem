require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const { authLimiter, apiLimiter } = require('./middlewares/rateLimiter');
const { sanitizeString } = require('./utils/logSanitizer');

const app = express();

// Atrás de proxy reverso (Render, Railway, Nginx), defina TRUST_PROXY=1 para o rate limit enxergar o IP real
if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number.parseInt(process.env.TRUST_PROXY, 10) || 1);
}

// Middlewares de segurança e configuração
app.use(helmet());

// Configuração CORS
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Logger (URL sanitizada: tokens, senhas e e-mails em query string não vão para o log)
morgan.token('safe-url', (req) => sanitizeString(req.originalUrl || req.url));
if (process.env.NODE_ENV === 'development') {
  app.use(morgan(':method :safe-url :status :response-time ms - :res[content-length]'));
} else if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(':remote-addr - :remote-user [:date[clf]] ":method :safe-url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"'));
}

// Rate limiting (padrões em middlewares/rateLimiter.js, configuráveis por env)
app.use(['/api/auth', '/api/restaurantes/login', '/api/restaurantes/register'], authLimiter);
app.use('/api', apiLimiter);

// Rotas
app.use('/api', routes);

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    message: 'Delivery System API',
    version: '1.0.0',
    status: 'running'
  });
});

// Middleware de erro (deve ser o último)
app.use(errorHandler);

// Iniciar servidor (só quando executado diretamente, para os testes importarem o app)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 API disponível em: http://localhost:${PORT}/api`);
  });
}

module.exports = app;
