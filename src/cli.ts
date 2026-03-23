import * as p from "@clack/prompts";
import { printBanner } from "./utils.js";

export interface CliOptions {
  projectName: string;
  skipInstall: boolean;
  template: "example" | "empty";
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

  const templateResult = await p.select({
    message: "What would you like to start with?",
    options: [
      { value: "example", label: "Todo example app", hint: "Full working app with todos CRUD" },
      { value: "empty", label: "Empty app", hint: "Auth + empty dashboard" },
    ],
  });

  if (p.isCancel(templateResult)) {
    p.cancel("Cancelled");
    process.exit(0);
  }

  const template = templateResult as "example" | "empty";

  return { projectName, skipInstall, template };
}
