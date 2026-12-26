import { hashPassword } from "../utils/crypto.js";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error("Usage: npm run hash-password -- \"YourStrongPassword\" (min 8 chars)");
  process.exit(1);
}

console.log(hashPassword(password));
