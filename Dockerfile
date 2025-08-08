# Dockerfile for local development only
FROM node:20-alpine

WORKDIR /app

# Install system dependencies
RUN apk add --no-cache \
    curl \
    git

# Copy package files
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy source code and configuration
COPY . .

# Build TypeScript
RUN yarn build

# Create non-root user for security
RUN addgroup -g 1000 scraper && \
    adduser -D -s /bin/sh -u 1000 -G scraper scraper && \
    chown -R scraper:scraper /app

USER scraper

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node --version || exit 1

CMD ["yarn", "start"]