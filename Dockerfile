FROM node:18.17-alpine
WORKDIR /usr/src/app
RUN npm install -g npm@10.0.0
COPY ["package.json", "package-lock.json*", "npm-shrinkwrap.json*", "./"]
RUN npm install -g nodemon
RUN npm install -g ts-node
RUN npm install --silent && mv node_modules ../
COPY . .
EXPOSE 3001
RUN chown -R node /usr/src/app
USER node
CMD ["npm", "start"]