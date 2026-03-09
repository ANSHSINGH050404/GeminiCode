import { generateContent } from "./gemini.ts";
import { executeTool } from "./tools/index.ts";
import { getProjectContext } from "./context.ts";
import {
  logInfo,
  logSuccess,
  logError,
  logAgentThinking,
  logToolExecution,
} from "./utils/logger.ts";

export class Agent {
  private history: any[] = [];
  private maxIterations = 20;

  constructor() {
    this.history = [];
  }

  async run(prompt: string) {
    logInfo("Starting GeminiCode...");
    logInfo("Analyzing project context...");
    const context = await getProjectContext();

    const systemPrompt = `You are GeminiCode, a senior AI systems engineer and an expert autonomous developer tool that runs in the terminal (like Claude Code).
You analyze and modify developer codebases. You must execute your tasks methodically.

You have access to the following tools:
1. read_file
   - description: read file contents
   - arguments: { "path": "<file-path>" }
2. write_file
   - description: create or overwrite files
   - arguments: { "path": "<file-path>", "content": "<file-content>" }
3. append_file
   - description: append content to files
   - arguments: { "path": "<file-path>", "content": "<file-content>" }
4. list_files
   - description: list files in a directory
   - arguments: { "directory": "<dir-path>" }
5. search_files
   - description: search text in files
   - arguments: { "query": "<search-query>" }
6. run_command
   - description: execute shell commands
   - arguments: { "command": "<shell-cmd>" }

Project Context:
${context}

WORKFLOW:
1. Understand the user's prompt
2. Inspect project structure (via list_files or search_files if needed)
3. Read relevant files (via read_file)
4. Create a plan
5. Execute actions using tools
6. Apply code changes (via write_file, append_file)
7. Finalize and summarize the results

JSON TOOL EXECUTION FORMAT:
To execute a tool, your output MUST contain a JSON block (and only ONE per response) structured exactly like this:
\`\`\`json
{
  "tool": "tool_name",
  "arguments": {
    "arg1": "value1"
  }
}
\`\`\`
If you output a tool call, the system will run that tool and provide the results in the next turn. 
DO NOT output more than one json block per turn.

COMPLETION:
When the task is complete, summarize the results and DO NOT output a tool json block.
`;

    // Initialize with system instruction and user prompt
    this.history.push({
      role: "user",
      parts: [{ text: systemPrompt }, { text: "\n\nUser Task: " + prompt }],
    });

    let isComplete = false;
    let step = 0;

    logInfo("Task: " + prompt);

    while (!isComplete && step < this.maxIterations) {
      step++;
      logAgentThinking(`Step ${step}`);

      try {
        const responseText = await generateContent(this.history);
        this.history.push({ role: "model", parts: [{ text: responseText }] });

        // Print the agent's thought process
        const thoughts = responseText.replace(/```json[\s\S]*?```/, "").trim();
        if (thoughts) {
          console.log(`\n\x1b[36m[Thoughts]\x1b[0m\n${thoughts}\n`);
        }

        const toolCallMatch = responseText.match(
          /```json\s*(\{[\s\S]*?\})\s*```/,
        );

        if (toolCallMatch) {
          const toolData = JSON.parse(toolCallMatch[1]);
          logToolExecution(toolData.tool, toolData.arguments);

          let toolResult = "";
          try {
            toolResult = await executeTool(toolData.tool, toolData.arguments);
          } catch (e: any) {
            toolResult = `Tool Error: ${e.message}`;
          }

          // Truncate tool result if it's exceptionally long to prevent blowing up context
          const maxToolResultLength = 20000;
          if (toolResult.length > maxToolResultLength) {
            toolResult =
              toolResult.substring(0, maxToolResultLength) + "\n...[TRUNCATED]";
          }

          this.history.push({
            role: "user",
            parts: [
              {
                text: `System output for tool '${toolData.tool}':\n${toolResult}`,
              },
            ],
          });
        } else {
          logSuccess("\nTask completed!");
          console.log("\n[Final Summary]:\n" + responseText);
          isComplete = true;
        }
      } catch (err: any) {
        logError(`Execution error: ${err.message}`);
        this.history.push({
          role: "user",
          parts: [
            { text: `System Error: ${err.message}. Please adjust your plan.` },
          ],
        });
      }
    }

    if (step >= this.maxIterations) {
      logError(
        `Task aborted - reached maximum iterations (${this.maxIterations}).`,
      );
    }
  }
}
