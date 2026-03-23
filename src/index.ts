import { Command } from "commander";
import * as p from "@clack/prompts";
import { runCli } from "./cli.js";
import { scaffold } from "./scaffold.js";
import { outro } from "./utils.js";

const program = new Command();

program
  .name("nextjs-hackathon-stack")
  .description("Scaffold a full-stack Next.js 15 hackathon starter")
  .version("0.1.0")
  .argument("[project-name]", "Name of the project to create")
  .option("--skip-install", "Skip pnpm install and shadcn/ui init", false)
  .option("--skip-mcp", "Skip mcp-memory-service installation", false)
  .action(async (projectName: string | undefined, opts: { skipInstall: boolean; skipMcp: boolean }) => {
    try {
      const options = await runCli(projectName, opts.skipInstall);
      await scaffold(options.projectName, options.skipInstall, opts.skipMcp, options.template);
      outro("Happy hacking! 🚀");
    } catch (err) {
      p.cancel(err instanceof Error ? err.message : "Something went wrong");
      process.exit(1);
    }
  });

program.parse();
