# Stage 1: Build
FROM node:20-alpine as build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production (Nginx)
FROM nginx:stable-alpine
# Copy hasil build dari stage 1 ke folder nginx
COPY --from=build-stage /app/dist /usr/share/nginx/html
# Copy config nginx jika ada (untuk handle React Router)
# COPY nginx.conf /etc/nginx/conf.d/default.conf 
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]