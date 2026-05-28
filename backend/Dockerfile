FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

RUN mkdir -p uploads

ENV NODE_ENV=production
ENV RUNNING_IN_DOCKER=true
EXPOSE 4005

CMD ["sh", "-c", "npx prisma db push && node src/index.js"]
