# 1. Node.js ka halka (Alpine) Linux image use karein
FROM node:20-alpine

# 2. Container ke andar working directory banayein
WORKDIR /app

# 3. Pehle package files copy karein (fast caching ke liye)
COPY package*.json ./

# 4. Dependencies install karein
RUN npm install --production

# 5. Baqi saara code copy karein
COPY . .

# 6. App ka port batayein
EXPOSE 3000

# 7. Container start hone par server chalayein
CMD ["node", "index.js"]
