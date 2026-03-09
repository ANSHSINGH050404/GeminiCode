#!/usr/bin/env bun
import { Command } from "commander";
import { Agent } from "./agent.ts";
import chalk from "chalk";

const program = new Command();

program
  .name("gemini-code")
  .description(
    "Gemini-powered developer agent for terminal-based code generation and editing",
  )
  .version("1.0.0")
  .argument(
    "[prompt]",
    "The task or prompt you want the AI to perform (e.g., 'create an express server')",
  )
  .action(async (prompt: string) => {
    if (!prompt) {
      console.error(chalk.red("Error: Please provide a prompt."));
      console.log(chalk.gray("\nExample usage:"));
      console.log(chalk.white(`  gemini-code "create an express server"`));
      process.exit(1);
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error(
        chalk.red("Error: GEMINI_API_KEY environment variable is not set."),
      );
      console.log(chalk.gray("\nPlease set it using:"));
      console.log(chalk.white(`  export GEMINI_API_KEY="your-api-key"`));
      process.exit(1);
    }

    try {
      const agent = new Agent();
      await agent.run(prompt);
    } catch (error: any) {
      console.error(chalk.red("\nFatal Error:"), error.message);
      process.exit(1);
    }
  });

program.parse(process.argv);
