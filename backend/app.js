const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { errors } = require("celebrate");
const { requestLogger, errorLogger } = require("./middlewares/logger");
const { handleErrors } = require("./middlewares/handleErrors");
require("dotenv").config();
const Router = require("./routes");
const { requestRateLimiter } = require("./utils/requestRateLimiter");

const { NODE_ENV, PORT, URI } = process.env;

const MONGO_URI = NODE_ENV !== "production" ? "mongodb://mongo:27017/mesto-listdb" : URI;
const MONGO_RETRY_DELAY_MS = 5000;

// Mongoose reconnects by itself after a lost connection, but a failed first
// connect is never retried: the process would stay alive, never connected.
// That happens when the backend starts before MongoDB is reachable (pod
// rescheduled to another node, DNS not ready yet, container start order).
// Keep trying until it works; requests in the meantime get 503 from the
// readiness check, so no traffic reaches a backend without a database
const connectToMongo = () => {
  mongoose
    .connect(MONGO_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => {
      console.error(
        `MongoDB connection error: ${err.message}; retrying in ${MONGO_RETRY_DELAY_MS / 1000} s`,
      );
      setTimeout(connectToMongo, MONGO_RETRY_DELAY_MS);
    });
};
connectToMongo();

const app = express();

// The app runs behind one reverse proxy (Traefik / nginx): take the client IP
// from X-Forwarded-For, otherwise the rate limiter sees only the proxy IP and
// all visitors share one limit
app.set("trust proxy", 1);

// Health check for readiness probes: 200 only while MongoDB is connected.
// Registered before the logger and the rate limiter, so probes neither
// flood the logs nor use up the limit
app.get("/mesto/api/health", (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res
    .status(isDbConnected ? 200 : 503)
    .send({ status: isDbConnected ? "ok" : "db-unavailable" });
});

// The frontend is served from the same origin, so CORS matters only for
// other origins. An Origin header never contains a path
app.use(cors({ origin: ["https://ststas.dev"], credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
app.use(requestLogger);
app.use(requestRateLimiter);
app.use("/mesto/api", Router);
app.use(errorLogger);
app.use(errors());
app.use(handleErrors);

const port = PORT || 4001;
const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

// Graceful shutdown. Kubernetes (and `docker stop`) sends SIGTERM; node runs
// as PID 1 in the container and would ignore it without a handler, so the
// pod would be killed with SIGKILL after the grace period (30 s).
// Stop accepting connections, finish in-flight requests, close MongoDB, exit
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close(() => {
    mongoose.connection.close(false).finally(() => process.exit(0));
  });
  // Do not hang forever on keep-alive connections
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
