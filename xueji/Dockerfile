FROM node:20-alpine
WORKDIR /app
COPY server.mjs .
COPY qr.mjs .
COPY public ./public
COPY data/bank.json data/forms.json data/default-form.json ./data/
RUN mkdir -p /app/data
ENV PORT=8920
ENV ADMIN_USER=admin
ENV ADMIN_PASS=change-me-please
EXPOSE 8920
VOLUME ["/app/data"]
CMD ["node", "server.mjs"]
