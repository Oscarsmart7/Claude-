const express = require('express');
const authRoutes    = require('./routes/auth');
const userRoutes    = require('./routes/users');
const productRoutes = require('./routes/products');
const eventsRoutes  = require('./routes/events');
const betsRoutes    = require('./routes/bets');
const walletRoutes  = require('./routes/wallet');
const errorHandler  = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth',     authRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/events',   eventsRoutes);
app.use('/api/bets',     betsRoutes);
app.use('/api/wallet',   walletRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    process.stdout.write(`Server listening on port ${PORT}\n`);
  });
}

module.exports = app;
