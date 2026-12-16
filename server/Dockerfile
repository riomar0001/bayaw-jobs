# LAB ONLY: insecure local test target. Never deploy this image.
# workerd (used by wrangler dev) needs glibc, so no Alpine.
FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
ENV CI=true WRANGLER_SEND_METRICS=false
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Bake the migrated, seeded D1 state into the image: recreate the container to reset the lab.
RUN npm run db:generate \
 && npx wrangler d1 migrations apply bayaw-jobs-db --local \
 && npm run db:seed:local

EXPOSE 8787
# Intentionally weak: development mode leaks OTP codes, verification tokens and error
# messages in responses; cookies lose the Secure flag; JWT secrets are public and guessable.
# LAB_HOST is the address testers browse to; the API trusts http://$LAB_HOST:3000 as its only CORS origin.
ENV LAB_HOST=localhost
CMD exec npx wrangler dev --ip 0.0.0.0 --port 8787 \
    --var NODE_ENV:development \
    --var DEBUG:true \
    --var LOG_LEVEL:debug \
    --var DEMO_MODE:true \
    --var "APP_URL:http://${LAB_HOST}:8787" \
    --var "FRONTEND_URL:http://${LAB_HOST}:3000" \
    --var "CORS_ORIGIN:http://${LAB_HOST}:3000" \
    --var JWT_ACCESS_TOKEN_SECRET:secret \
    --var JWT_REFRESH_TOKEN_SECRET:secret \
    --var JWT_VERIFICATION_SECRET:secret
