import { spawn } from 'child_process';

console.log("Starting PHP Server on port 5000...");
// Use -t . to serve current directory
const php = spawn('php', ['-S', '0.0.0.0:5000', '-t', '.', '-c', 'php.ini']);

php.stdout.on('data', (data) => {
  console.log(`PHP: ${data.toString()}`);
});

php.stderr.on('data', (data) => {
  console.error(`PHP Error: ${data.toString()}`);
});

php.on('close', (code) => {
  console.log(`PHP process exited with code ${code}`);
  process.exit(code || 0);
});

// Handle termination signals
process.on('SIGTERM', () => {
    php.kill();
    process.exit();
});

process.on('SIGINT', () => {
    php.kill();
    process.exit();
});
