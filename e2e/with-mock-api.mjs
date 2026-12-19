// Runs a command (e.g. `next build`) with the mock catalogue API up and CATALOG_API_URL pointing at it,
// so the build fetches products exactly as it will from the real backend.
//   node e2e/with-mock-api.mjs next build
import { spawn } from "node:child_process";

const port = process.env.MOCK_API_PORT ?? "4100";
const url = `http://localhost:${port}`;
const mock = spawn(process.execPath, ["e2e/mock-api.ts"], { stdio: "inherit", env: { ...process.env, MOCK_API_PORT: port } });

for (let i = 0; ; i++) {
  try {
    if ((await fetch(`${url}/products`)).ok) break;
  } catch {}
  if (i === 50) {
    mock.kill();
    throw new Error("The mock catalogue API didn't start");
  }
  await new Promise((resolve) => setTimeout(resolve, 100));
}

const [command, ...args] = process.argv.slice(2);
const child = spawn(command, args, { stdio: "inherit", shell: true, env: { ...process.env, CATALOG_API_URL: url } });
child.on("exit", (code) => {
  mock.kill();
  process.exit(code ?? 1);
});
