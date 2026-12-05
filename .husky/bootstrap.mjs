import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

const isHuskyInstallationEnabled = process.env.HUSKY !== "0";

if (isHuskyInstallationEnabled) {
  const repoRoot = new URL("../", import.meta.url);
  const hasGitMetadata = existsSync(new URL(".git", repoRoot));

  if (hasGitMetadata) {
    execSync("pnpm install --frozen-lockfile --no-prod", {
      cwd: repoRoot,
      stdio: "inherit",
    });
  }
}
