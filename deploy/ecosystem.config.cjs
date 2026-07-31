module.exports = {
  apps: [
    {
      name: 'xunzhongbiao-api',
      script: 'npx',
      args: 'tsx src/index.ts',
      cwd: '/app/server',
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
  ],
};
