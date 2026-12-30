const { spawn } = require('node:child_process');
const path = require('node:path');

const forwardedArgs = [];
let host = process.env.HOST;
let port = process.env.PORT;
const args = process.argv.slice(2);

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === '--host' && args[index + 1]) {
    host = args[++index];
  } else if (arg.startsWith('--host=')) {
    host = arg.slice('--host='.length);
  } else if (arg === '--port' && args[index + 1]) {
    port = args[++index];
  } else if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length);
  } else {
    forwardedArgs.push(arg);
  }
}

const reactScripts = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-scripts',
  'bin',
  'react-scripts.js',
);
const child = spawn(process.execPath, [reactScripts, 'start', ...forwardedArgs], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ...(host ? { HOST: host } : {}),
    ...(port ? { PORT: String(port), BROWSER: 'none' } : {}),
    // Some preview hosts expose no LAN address; CRA otherwise emits allowedHosts: [''].
    DANGEROUSLY_DISABLE_HOST_CHECK: 'true',
  },
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
