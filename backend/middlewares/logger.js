const winston = require('winston');
const expressWinston = require('express-winston');

// Log to stdout/stderr: in Kubernetes the container runtime collects these
// streams (`kubectl logs`, Loki), while files inside the container are lost
// on restart and grow without limit.

// Kubernetes probes hit the API every few seconds; keep them out of the logs
const isProbe = (req) => (req.get('user-agent') || '').startsWith('kube-probe');

const requestLogger = expressWinston.logger({
  transports: [new winston.transports.Console()],
  format: winston.format.json(),
  ignoreRoute: isProbe,
});

const errorLogger = expressWinston.errorLogger({
  transports: [new winston.transports.Console()],
  format: winston.format.json(),
});

module.exports = { requestLogger, errorLogger };
