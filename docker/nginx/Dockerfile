# Static SPA + Laravel front controller served by Nginx.
# Build the SPA first (`npm ci && npm run build`) so frontend/dist exists.
FROM nginx:1.27-alpine

COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY docker/nginx/headers.conf /etc/nginx/snippets/headers.conf
COPY backend/public /var/www/laravel-public
COPY frontend/dist /usr/share/nginx/html

EXPOSE 80
