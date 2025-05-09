# Use official Node.js image
FROM node:20-slim

# Set working directory
WORKDIR /usr/src/app

# Copy dependencies first for caching
COPY package*.json ./

# Install only prod dependencies
RUN npm install --production

# Add this to install the Google SDK
RUN npm install @google/generative-ai


# Copy all backend source
COPY . .

# Expose port
EXPOSE 3000

# Start the backend
CMD ["node", "server.js"]
