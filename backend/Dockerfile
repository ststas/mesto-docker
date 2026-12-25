# Stage 1: install dependencies on the build machine's own CPU
# ($BUILDPLATFORM), not under slow emulation of the target one
FROM --platform=$BUILDPLATFORM node:24-alpine AS deps

WORKDIR /backend

# This layer is cached until package*.json changes. Production dependencies
# only. The same node_modules goes into the amd64 and arm64 images, which is
# correct only for pure JavaScript: stop if a package brings a native binary
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund \
  && if find node_modules -name '*.node' | grep .; then \
       echo "Native modules found: install dependencies per platform"; exit 1; \
     fi

# Stage 2: the application image for the target CPU
FROM node:24-alpine

WORKDIR /backend

COPY --from=deps /backend/node_modules ./node_modules
COPY . .

# Run as the unprivileged user of the node image, not as root
USER node

EXPOSE 4001
# node handles SIGTERM itself (graceful shutdown in app.js)
CMD ["node", "app.js"]
