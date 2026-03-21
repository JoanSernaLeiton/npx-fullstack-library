import * as p from "@clack/prompts";
import { printBanner } from "./utils.js";

export interface CliOptions {
  projectName: string;
  skipInstall: boolean;
}

export async function runCli(
  argProjectName: string | undefined,
  skipInstall: boolean
): Promise<CliOptions> {
  printBanner();

  p.intro("Let's scaffold your hackathon project");

  let projectName = argProjectName;

  if (!projectName) {
    const result = await p.text({
      message: "What is your project name?",
      placeholder: "my-app",
      validate(value) {
        if (!value || value.trim().length === 0) return "Project name is required";
        if (!/^[a-z0-9-]+$/.test(value))
          return "Use lowercase letters, numbers, and hyphens only";
      },
    });

    if (p.isCancel(result)) {
      p.cancel("Cancelled");
      process.exit(0);
    }

    projectName = result;
  }

  return { projectName, skipInstall };
}
