# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ARG VITE_SITE_URL=https://labunity.be
ARG VITE_GOOGLE_SITE_VERIFICATION=
ARG VITE_API_BASE_URL=
ARG SEO_API_BASE_URL=
ENV VITE_SITE_URL=$VITE_SITE_URL
ENV VITE_GOOGLE_SITE_VERIFICATION=$VITE_GOOGLE_SITE_VERIFICATION
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV SEO_API_BASE_URL=$SEO_API_BASE_URL
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app

COPY --from=build /app/dist ./dist
COPY --from=build /app/scripts/serve-dist.mjs ./scripts/serve-dist.mjs

ENV PORT=3000
EXPOSE 3000

CMD ["node", "scripts/serve-dist.mjs"]
