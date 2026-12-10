FROM node:26-alpine AS base
RUN npm install --global pnpm@12.18.0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
COPY packages/common-types/package.json ./packages/common-types/
COPY packages/typeUtils/package.json ./packages/typeUtils/

RUN --mount=type=cache,id=pnpm-frontend,target=/root/.local/share/pnpm/store \
    HUSKY=0 pnpm --filter frontend... install --frozen-lockfile
COPY frontend/ ./frontend/
COPY packages/common-types/ ./packages/common-types/
COPY packages/typeUtils/ ./packages/typeUtils/
WORKDIR /app/frontend
CMD ["pnpm", "dev"]
