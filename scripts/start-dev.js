const { spawn } = require('child_process');
const path = require('path');

function run(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    shell: true,
    stdio: 'inherit',
  });

  child.on('exit', (code) => {
    if (code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

const root = process.cwd();
const backendDir = path.join(root, 'backend');

const frontend = run('frontend', 'npm', ['start'], root);
const backend = run('backend', 'npm', ['run', 'start:dev'], backendDir);

function shutdown() {
  frontend.kill();
  backend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
