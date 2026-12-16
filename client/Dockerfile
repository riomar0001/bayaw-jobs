# LAB ONLY: frontend for the insecure local test target.
FROM node:22-bookworm-slim

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

COPY package.json package-lock.json ./
# shortcut: package-lock.json is out of sync (diff@9.0.0 missing); switch back to npm ci once it is regenerated.
RUN npm install --no-audit --no-fund

COPY . .
# The browser calls the API directly, so this is the host-side address.
ARG NEXT_PUBLIC_API_URL=http://localhost:8787/api
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npx next build

EXPOSE 3000
CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]
