
# Stage 1: Build frontend

FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

# Use same-origin API requests in production.
ENV VITE_API_URL=""

RUN npm run test
RUN npm run build

# Stage 2: Serve frontend

FROM nginx:stable-alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
