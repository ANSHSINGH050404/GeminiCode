import { execa } from "execa";

export async function runCommand(command: string): Promise<string> {
  try {
    // Using execa to cleanly execute shell commands
    const { stdout, stderr } = await execa(command, {
      shell: true,
      cwd: process.cwd(),
      reject: false,
    });

    let result = "";
    if (stdout && stdout.trim()) result += `[STDOUT]\n${stdout}\n`;
    if (stderr && stderr.trim()) result += `[STDERR]\n${stderr}\n`;

    return result.trim() || "Command executed successfully with no output.";
  } catch (error: any) {
    return `Command failed:\n${error.stderr || error.message}`;
  }
}
