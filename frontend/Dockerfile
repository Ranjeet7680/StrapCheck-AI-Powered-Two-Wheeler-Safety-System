FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine

LABEL org.opencontainers.image.source="https://github.com/Ranjeet7680/StrapCheck-AI-Powered-Two-Wheeler-Safety-System"
LABEL org.opencontainers.image.description="StrapCheck AI React + TypeScript + Vite Web Frontend"
LABEL org.opencontainers.image.licenses="MIT"

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
