module.exports = {
  apps: [{
    name: 'muttle-backend',
    script: 'dist/main.js',
    cwd: '/root/Muttle/muttle-backend',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3030,
      IP: '127.0.0.1'
    },
    max_memory_restart: '300M',
    autorestart: true,
    watch: false,
    error_file: '/root/.pm2/logs/muttle-backend-error.log',
    out_file: '/root/.pm2/logs/muttle-backend-out.log',
    time: true
  }]
};
