# Stage 1: Build
FROM node:20-slim as builder

WORKDIR /app

# Add package.json and lock first to cache layer
COPY package*.json ./

# Install deps including markdown-related ones
RUN npm install

# Copy the rest of the source
COPY . .

# Build the frontend
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine

# Copy build output to nginx folder
COPY --from=builder /app/dist /usr/share/nginx/html

# Use your custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
