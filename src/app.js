// Builds the Express app. Does NOT start listening - server.js does that.
const path = require('path');
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();

// Middleware runs in this order for every request.
// Security middleware comes FIRST, so every answer carries its headers, even the
// answer to a broken JSON body or to a picture download.
if (env.nodeEnv !== 'test') app.use(morgan('dev'));   // 1. one log line per request

// Trust the Render proxy so the real client IP is seen.
app.set('trust proxy', 1);

// Helmet sets safe defaults; allow cross-origin images/covers.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS: only origins listed in CORS_ORIGINS may call the API.
// Requests with no origin (e.g. curl, Postman, same-origin) are allowed.
app.use(
  cors({
    origin: (origin, done) => done(null, !origin || env.corsOrigins.includes(origin)),
  })
);

app.use(express.json());                              // 2. turn the JSON body into req.body

// Uploaded pictures (set covers) are public files, served as they are.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);                           // 3. the routes

app.use(notFound);                                    // 4. no route matched
app.use(errorHandler);                                // 5. something was thrown

module.exports = app;