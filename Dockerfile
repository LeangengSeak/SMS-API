FROM node:20-alpine
WORKDIR /app

COPY package*.json ./ 

COPY tsconfig.json ./

RUN npm install --include=dev

COPY . ./

RUN npm run build

EXPOSE 4000
CMD ["node", "dist/app.js"]