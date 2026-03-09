import {
  readFile,
  writeFile,
  appendFile,
  listFiles,
  searchFiles,
} from "./fs.ts";
import { runCommand } from "./cmd.ts";

export async function executeTool(
  toolName: string,
  args: any,
): Promise<string> {
  switch (toolName) {
    case "read_file":
      if (!args.path) throw new Error("Missing 'path' argument");
      return await readFile(args.path);
    case "write_file":
      if (!args.path || args.content === undefined)
        throw new Error("Missing 'path' or 'content' argument");
      return await writeFile(args.path, args.content);
    case "append_file":
      if (!args.path || args.content === undefined)
        throw new Error("Missing 'path' or 'content' argument");
      return await appendFile(args.path, args.content);
    case "list_files":
      if (!args.directory) throw new Error("Missing 'directory' argument");
      return await listFiles(args.directory);
    case "search_files":
      if (!args.query) throw new Error("Missing 'query' argument");
      return await searchFiles(args.query);
    case "run_command":
      if (!args.command) throw new Error("Missing 'command' argument");
      return await runCommand(args.command);
    default:
      throw new Error(
        `Unknown tool: ${toolName}. Please check tool name and arguments.`,
      );
  }
}
