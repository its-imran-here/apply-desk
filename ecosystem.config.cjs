/**
 * PM2 process file. Run from the app directory after `pnpm build`.
 * Optional non-Docker process. Production on the VPS is Compose.
 * Caddy proxies https://jobs.imranwebstudio.me to localhost:3010.
 * AUTH_URL and NEXTAUTH_URL must be https://jobs.imranwebstudio.me
 */
module.exports = {
  apps: [
    {
      name: "apply-desk",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: "start -H 127.0.0.1 -p 3010",
      env: {
        NODE_ENV: "production",
        PORT: "3010",
      },
    },
  ],
};
