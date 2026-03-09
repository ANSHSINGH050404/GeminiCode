import * as fs from "fs-extra";
import * as path from "path";

export async function getProjectContext(): Promise<string> {
  const cwd = process.cwd();
  let context = `Directory: ${cwd}\n\n`;

  try {
    // Optional: read package.json to understand project dependencies
    const packageJsonPath = path.join(cwd, "package.json");
    if (await fs.pathExists(packageJsonPath)) {
      const pkg = await fs.readJson(packageJsonPath);
      const deps = Object.keys(pkg.dependencies || {}).concat(
        Object.keys(pkg.devDependencies || {}),
      );
      context += `Project Name: ${pkg.name || "unnamed"}\nDependencies: ${deps.join(", ") || "none"}\n\n`;
    }

    // List root directory contents, excluding irrelevant things
    const items = await fs.readdir(cwd);
    const visibleItems = items.filter(
      (i) => !i.startsWith(".") && i !== "node_modules",
    );
    context += `Root Contents:\n- ${visibleItems.join("\n- ")}\n`;
  } catch (err) {
    // Failing context gathering should not fail the agent
  }

  return context;
}
