FROM node:20-alpine
WORKDIR /workspace

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared-types/package.json ./packages/shared-types/
COPY apps/web/package.json ./apps/web/

RUN npm ci --workspace=@labodc/shared-types --workspace=@labodc/web --include-workspace-root

COPY packages/shared-types ./packages/shared-types
COPY apps/web ./apps/web

EXPOSE 5173
CMD ["npm", "run", "dev", "--workspace=@labodc/web"]
