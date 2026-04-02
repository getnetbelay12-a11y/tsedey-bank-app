const { spawn } = require('child_process');
const path = require('path');

const root = __dirname;
const backendDir = path.join(root, 'backend');
const webDir = path.join(root, 'web');
const mobileDir = path.join(root, 'mobile');

const command = process.argv[2] ?? 'help';

const flows = {
  backend: {
    description: 'Start the backend in watch mode',
    cwd: backendDir,
    cmd: 'npm',
    args: ['run', 'start:dev'],
  },
  web: {
    description: 'Start the admin console on port 7010',
    cwd: webDir,
    cmd: 'npm',
    args: ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '7010'],
    env: {
      VITE_API_BASE_URL: 'http://127.0.0.1:7012',
    },
  },
  mobile: {
    description: 'Start the mobile app in Chrome on port 7011',
    cwd: mobileDir,
    cmd: 'flutter',
    args: [
      'run',
      '-d',
      'chrome',
      '--web-port',
      '7011',
      '--dart-define=API_BASE_URL=http://127.0.0.1:7012',
    ],
  },
  reminder: {
    description: 'Run backend reminder flow verification',
    cwd: backendDir,
    cmd: 'npm',
    args: ['run', 'verify:reminder'],
  },
  reminderWait: {
    description: 'Wait for backend health, then verify reminder flow',
    cwd: backendDir,
    cmd: 'npm',
    args: ['run', 'verify:reminder:wait'],
  },
  reminderStack: {
    description: 'Start backend and web admin if needed, then verify reminder flow',
    cwd: backendDir,
    cmd: 'npm',
    args: ['run', 'verify:reminder:stack'],
  },
  fullStack: {
    description: 'Start backend, web admin, and mobile web app, then verify reminder flow',
    cwd: backendDir,
    cmd: 'npm',
    args: ['run', 'verify:full-stack'],
  },
  doctor: {
    description: 'Check local env, ports, and backend health',
    run: runDoctor,
  },
};

if (command === 'help' || !flows[command]) {
  printHelp();
  process.exit(command === 'help' ? 0 : 1);
}

const flow = flows[command];
if (flow.run) {
  flow.run().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
  return;
}

const child = spawn(flow.cmd, flow.args, {
  cwd: flow.cwd,
  env: { ...process.env, ...(flow.env ?? {}) },
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.exitCode = 1;
    return;
  }

  process.exitCode = code ?? 0;
});

child.on('error', (error) => {
  console.error(`Failed to start "${command}": ${error.message}`);
  process.exitCode = 1;
});

function printHelp() {
  console.log('Tsedey Bank local runner');
  console.log('');
  console.log('Usage:');
  console.log('  node run-local.js <command>');
  console.log('');
  console.log('Commands:');

  for (const [name, flow] of Object.entries(flows)) {
    console.log(`  ${name.padEnd(14)} ${flow.description}`);
  }

  console.log('');
  console.log('Examples:');
  console.log('  node run-local.js backend');
  console.log('  node run-local.js web');
  console.log('  node run-local.js mobile');
  console.log('  node run-local.js reminder');
  console.log('  node run-local.js fullStack');
}

async function runDoctor() {
  const fs = require('fs');
  const backendEnvPath = path.join(backendDir, '.env');
  const webEnvPath = path.join(webDir, '.env.local');
  const backendEnv = fs.existsSync(backendEnvPath)
    ? parseEnvFile(fs.readFileSync(backendEnvPath, 'utf8'))
    : {};
  const webEnv = fs.existsSync(webEnvPath)
    ? parseEnvFile(fs.readFileSync(webEnvPath, 'utf8'))
    : {};

  const checks = [
    {
      label: 'backend/.env exists',
      ok: fs.existsSync(backendEnvPath),
      detail: backendEnvPath,
    },
    {
      label: 'web/.env.local exists',
      ok: fs.existsSync(webEnvPath),
      detail: webEnvPath,
    },
    {
      label: 'backend MONGODB_URI configured for Atlas',
      ok:
        typeof backendEnv.MONGODB_URI === 'string' &&
        backendEnv.MONGODB_URI.startsWith('mongodb+srv://'),
      detail: backendEnv.MONGODB_URI || 'missing',
    },
    {
      label: 'backend CLIENT_APP_ORIGIN includes local admin',
      ok:
        typeof backendEnv.CLIENT_APP_ORIGIN === 'string' &&
        backendEnv.CLIENT_APP_ORIGIN.includes('127.0.0.1:7010'),
      detail: backendEnv.CLIENT_APP_ORIGIN || 'missing',
    },
    {
      label: 'backend EMAIL_PROVIDER configured',
      ok: typeof backendEnv.EMAIL_PROVIDER === 'string' && backendEnv.EMAIL_PROVIDER.length > 0,
      detail: backendEnv.EMAIL_PROVIDER || 'missing',
    },
    {
      label: 'backend EMAIL_FORCE_TEST_RECIPIENT configured',
      ok:
        typeof backendEnv.EMAIL_FORCE_TEST_RECIPIENT === 'string' &&
        backendEnv.EMAIL_FORCE_TEST_RECIPIENT.length > 0,
      detail: backendEnv.EMAIL_FORCE_TEST_RECIPIENT || 'missing',
    },
    {
      label: 'web VITE_API_BASE_URL points to local backend',
      ok: webEnv.VITE_API_BASE_URL === 'http://127.0.0.1:7012',
      detail: webEnv.VITE_API_BASE_URL || 'missing',
    },
  ];

  for (const check of checks) {
    console.log(`${check.ok ? 'OK' : 'WARN'}  ${check.label} (${check.detail})`);
  }

  const backendHealth = await fetchWithStatus('http://127.0.0.1:7012/health');
  const backendPort = await checkPort(7012);
  const webPort = await checkPort(7010);
  const mobilePort = await checkPort(7011);

  console.log(
    `${backendHealth.ok ? 'OK' : 'WARN'}  backend health (${backendHealth.detail})`,
  );
  console.log(`${backendPort ? 'OK' : 'WARN'}  port 7012 listening`);
  console.log(`${webPort ? 'OK' : 'WARN'}  port 7010 listening`);
  console.log(`${mobilePort ? 'OK' : 'WARN'}  port 7011 listening`);

  const failed = [
    ...checks.filter((item) => !item.ok),
    ...(backendHealth.ok ? [] : [backendHealth]),
  ];

  if (failed.length === 0) {
    console.log('');
    console.log('Local stack looks ready.');
    return;
  }

  console.log('');
  console.log('Doctor found issues. Recommended next steps:');
  if (!checks[0].ok) {
    console.log('  cd backend && cp .env.example .env');
  }
  if (!checks[1].ok) {
    console.log("  cd web && printf 'VITE_API_BASE_URL=http://127.0.0.1:7012\n' > .env.local");
  }
  if (!checks[2].ok) {
    console.log('  set MONGODB_URI=mongodb+srv://... in backend/.env');
  }
  if (!checks[3].ok) {
    console.log(
      '  set CLIENT_APP_ORIGIN=http://127.0.0.1:7010,http://localhost:7010 in backend/.env',
    );
  }
  if (!checks[4].ok) {
    console.log('  set EMAIL_PROVIDER=log in backend/.env');
  }
  if (!checks[5].ok) {
    console.log('  set EMAIL_FORCE_TEST_RECIPIENT=write2get@gmail.com in backend/.env');
  }
  if (!checks[6].ok) {
    console.log("  cd web && printf 'VITE_API_BASE_URL=http://127.0.0.1:7012\n' > .env.local");
  }
  if (!backendPort) {
    console.log('  npm run local:backend');
  }
}

function fetchWithStatus(url) {
  return new Promise((resolve) => {
    const http = require('http');
    const request = http.get(url, (response) => {
      resolve({
        ok: response.statusCode && response.statusCode < 400,
        detail: `HTTP ${response.statusCode}`,
      });
      response.resume();
    });

    request.on('error', (error) => {
      resolve({
        ok: false,
        detail: error.message,
      });
    });
  });
}

function checkPort(port) {
  return new Promise((resolve) => {
    const net = require('net');
    const socket = net.createConnection({ host: '127.0.0.1', port });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      resolve(false);
    });
  });
}

function parseEnvFile(content) {
  const entries = {};

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    entries[key] = value;
  }

  return entries;
}
