# Stage 1: build the React app (homepage "/mesto" in package.json)
# The result is static files, the same for every CPU, so build once on the
# build machine's own platform
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /frontend

# Dependencies first: this layer is cached until package*.json changes
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Stage 2: only the static files, served by nginx as a non-root user.
# The /mesto prefix is stripped by the proxy in front (Traefik StripPrefix,
# or `rewrite` in the host nginx on Lightsail)
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /frontend/build /usr/share/nginx/html
EXPOSE 3000
