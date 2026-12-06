// Prints an argon2 hash for ADMIN_PASSWORD_HASH. Usage: pnpm --filter @wishbox/api hash-password
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { hash } from 'argon2';

const rl = createInterface({ input: stdin, output: stdout });
const password = await rl.question('Admin password: ');
rl.close();

if (password.length < 8) {
  console.error('Use at least 8 characters.');
  process.exit(1);
}

console.log(`\nADMIN_PASSWORD_HASH='${await hash(password)}'`);
