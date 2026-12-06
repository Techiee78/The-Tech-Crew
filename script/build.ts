import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile } from "fs/promises";

const allowlist = [
  "@google/generative-ai", "axios", "connect-pg-simple", "cors", "date-fns",
  "drizzle-orm", "drizzle-zod", "express", "express-rate-limit", "express-session",
  "jsonwebtoken", "memorystore", "multer", "nanoid", "nodemailer", "openai",
  "passport", "passport-local", "pg", "stripe", "uuid", "ws", "xlsx", "zod",
  "zod-validation-error",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });
  console.log("building client...");
  await viteBuild();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  const shared = {
    platform: "node" as const,
    bundle: true,
    format: "esm" as const,
    define: { "process.env.NODE_ENV": '"production"' },
    minify: true,
    external: externals,
    logLevel: "info" as const,
    banner: {
      js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
    },
  };

  await esbuild({ ...shared, entryPoints: ["server/index.ts"], outfile: "dist/index.js" });
  // A separate bundle for Vercel: no Vite dev-server imports or source-path imports.
  await esbuild({ ...shared, entryPoints: ["server/api.ts"], outfile: "dist/api.js" });
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
