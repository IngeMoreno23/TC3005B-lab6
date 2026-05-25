FROM node:22

WORKDIR /app

ENV CI=true

RUN corepack enable
RUN corepack prepare pnpm@10.12.4 --activate

COPY . .

RUN pnpm install

WORKDIR /app/apps/api

EXPOSE 3000

CMD ["pnpm", "dev"]