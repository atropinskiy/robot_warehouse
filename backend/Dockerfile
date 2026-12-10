FROM node:26-alpine AS base
RUN npm install --global pnpm@12.18.0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/.npmrc ./backend/
COPY frontend/package.json ./frontend/
COPY packages/common-types/package.json ./packages/common-types/
COPY packages/typeUtils/package.json ./packages/typeUtils/

RUN --mount=type=cache,id=pnpm-backend,target=/root/.local/share/pnpm/store \
    HUSKY=0 pnpm --filter backend... install --frozen-lockfile
COPY backend/ ./backend/
COPY packages/common-types/ ./packages/common-types/
COPY packages/typeUtils/ ./packages/typeUtils/
WORKDIR /app/backend
CMD ["pnpm", "start:dev"]
