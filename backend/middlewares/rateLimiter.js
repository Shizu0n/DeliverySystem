const rateLimit = require('express-rate-limit');

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const handler = (req, res, next, options) => {
  res.status(options.statusCode).json({
    error: 'Muitas requisições. Tente novamente em alguns instantes.',
    code: 'RATE_LIMIT_EXCEEDED'
  });
};

const createLimiter = ({ windowMs, limit }) => rateLimit({
  windowMs,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler
});

const windowMs = toInt(process.env.RATE_LIMIT_WINDOW_MS, 60 * 1000);

// Login, cadastro e logout: alvo de força bruta, limite baixo (padrão 10 req/min por IP).
const authLimiter = createLimiter({
  windowMs,
  limit: toInt(process.env.RATE_LIMIT_AUTH_MAX, 10)
});

// Restante da API: limite mais alto para não travar a navegação do SPA (padrão 100 req/min por IP).
const apiLimiter = createLimiter({
  windowMs,
  limit: toInt(process.env.RATE_LIMIT_API_MAX, 100)
});

module.exports = { authLimiter, apiLimiter, createLimiter };
