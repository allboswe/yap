module.exports = {
  apps: [
    {
      cwd: __dirname,
      env: {
        NODE_ENV: "production",
        LOG_LEVEL: "info"
      },
      name: "yap",
      watch: false,
      script: "./dist/index.js",
      exec_mode: "fork",
      instances: 1,
      node_args: "--env-file=.env",
      autorestart: true,
      interpreter: "node",
      kill_timeout: 10000,
      restart_delay: 5000,
      max_memory_restart: "1G"
    }
  ]
};
