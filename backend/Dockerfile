# Build Stage
FROM node:20-alpine AS builder
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci --only=production

# Run Stage
FROM node:20-alpine
WORKDIR /usr/src/app

# Copy production dependencies
COPY --from=builder /usr/src/app/node_modules ./node_modules
# Copy application code
COPY . .

# Set production environment
ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

# Use non-root node user for enterprise security
USER node

CMD ["node", "server.js"]
