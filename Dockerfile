FROM nginx:alpine
ENV PORT=10000
COPY index.html styles.css app.js /usr/share/nginx/html/
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 80 10000
