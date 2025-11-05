# build stage
FROM node:20-alpine AS build
WORKDIR /web
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

RUN npx tsc -p tsconfig.build.json && npx vite build

# runtime stage
FROM nginx:alpine
WORKDIR /usr/share/nginx/html

COPY --from=build /web/build ./

COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3333
CMD ["nginx", "-g", "daemon off;"]
