import chalk from "chalk";

export function logInfo(msg: string) {
  console.log(chalk.blue("ℹ ") + chalk.gray(msg));
}

export function logSuccess(msg: string) {
  console.log(chalk.green("✔ " + msg));
}

export function logError(msg: string) {
  console.log(chalk.red("✖ " + msg));
}

export function logAgentThinking(step: string) {
  console.log(chalk.magenta(`\n⚙ [${step}] Agent is thinking...`));
}

export function logToolExecution(tool: string, args: any) {
  console.log(chalk.yellow(`🛠 Executing Tool: `) + chalk.bold(tool));
  console.log(chalk.gray(JSON.stringify(args, null, 2)));
}
