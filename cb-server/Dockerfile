# 云托管用它打包，目标目录填 cb-server，端口填 80。环境变量在控制台里配，见 src/config.ts
FROM node:26-slim
ENV NODE_ENV=production TZ=Asia/Shanghai
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund --registry=https://registry.npmmirror.com
COPY src ./src
CMD ["node", "src/main.ts"]
