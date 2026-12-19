// PM2 config. On the server:  SESSION_SECRET="..." pm2 start ecosystem.config.cjs
// Run `npm run build` first. Keep a single instance: SQLite and uploads live on local disk.
module.exports = {
  apps: [
    {
      name: "rohit-portfolio-3009",
      cwd: __dirname, // the database path is resolved from the working directory
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3009",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        SESSION_SECRET: process.env.SESSION_SECRET,
      },
    },
  ],
};
