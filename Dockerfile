# # Base image
# FROM node:18

# # Create app directory
# WORKDIR /app

# # Install dependencies
# COPY package*.json ./
# RUN npm install

# # Copy all project files
# COPY . .

# # Build the React app for production
# RUN npm run build

# # Install serve to serve static files
# RUN npm install -g serve

# # Expose the frontend port
# EXPOSE 3000

# # Serve the built app
# CMD ["serve", "-s", "build"]

# Stage 1 — Build React app
FROM node:18-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY . .
RUN npm run build

# Stage 2 — Serve with NGINX
FROM nginx:1.27-alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build files
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
