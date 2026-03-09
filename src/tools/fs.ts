import * as fs from "fs-extra";
import * as path from "path";

function resolvePath(filePath: string): string {
  // Resolve paths relative to the current working directory where the CLI was launched
  return path.resolve(process.cwd(), filePath);
}

export async function readFile(filePath: string): Promise<string> {
  try {
    const fullPath = resolvePath(filePath);
    return await fs.readFile(fullPath, "utf-8");
  } catch (error: any) {
    throw new Error(`Failed to read file ${filePath}: ${error.message}`);
  }
}

export async function writeFile(
  filePath: string,
  content: string,
): Promise<string> {
  try {
    const fullPath = resolvePath(filePath);
    await fs.ensureDir(path.dirname(fullPath)); // Create parent directories if they don't exist
    await fs.writeFile(fullPath, content, "utf-8");
    return `Successfully wrote to ${filePath}`;
  } catch (error: any) {
    throw new Error(`Failed to write file ${filePath}: ${error.message}`);
  }
}

export async function appendFile(
  filePath: string,
  content: string,
): Promise<string> {
  try {
    const fullPath = resolvePath(filePath);
    await fs.ensureDir(path.dirname(fullPath));
    await fs.appendFile(fullPath, content, "utf-8");
    return `Successfully appended to ${filePath}`;
  } catch (error: any) {
    throw new Error(`Failed to append file ${filePath}: ${error.message}`);
  }
}

export async function listFiles(directory: string): Promise<string> {
  try {
    const fullPath = resolvePath(directory);
    const files = await fs.readdir(fullPath);
    return files.join("\n");
  } catch (error: any) {
    throw new Error(`Failed to list files in ${directory}: ${error.message}`);
  }
}

async function walkDirectory(
  dir: string,
  callback: (filePath: string) => Promise<void>,
) {
  try {
    const files = await fs.readdir(dir);
    for (const file of files) {
      if (file === "node_modules" || file === ".git" || file === "dist")
        continue;

      const fullPath = path.join(dir, file);
      const stat = await fs.stat(fullPath);

      if (stat.isDirectory()) {
        await walkDirectory(fullPath, callback);
      } else {
        await callback(fullPath);
      }
    }
  } catch (e) {
    // Ignore permissions errors or unreadable dirs
  }
}

export async function searchFiles(query: string): Promise<string> {
  try {
    const results: string[] = [];
    await walkDirectory(process.cwd(), async (filePath) => {
      try {
        const content = await fs.readFile(filePath, "utf-8");
        if (content.includes(query)) {
          results.push(path.relative(process.cwd(), filePath));
        }
      } catch (err) {
        // Skip binary or unreadable files
      }
    });

    if (results.length === 0) return `No matches found for "${query}"`;
    return `Found matches in:\n` + results.join("\n");
  } catch (error: any) {
    throw new Error(`Failed searching files: ${error.message}`);
  }
}
