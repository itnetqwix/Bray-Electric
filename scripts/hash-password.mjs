import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error("Usage: npm run hash-password -- '<password of at least 10 characters>'");
  process.exit(1);
}
const hash = bcrypt.hashSync(password, 12);
console.log("\nVercel dashboard / `vercel env add` value:\n" + hash);
console.log("\n.env.local value (dollar signs escaped for dotenv-expand):\n" + hash.replace(/\$/g, "\\$") + "\n");
