FROM node:18

WORKDIR /app

# copy only package files then install (cache-friendly)
COPY package.json package-lock.json* ./
RUN npm install --production

# copy app code
COPY . .

# expose port and start
EXPOSE 3000
CMD ["npm", "start"]
