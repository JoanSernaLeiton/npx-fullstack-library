import { execSync } from "child_process";
import { copyFileSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, readdirSync, symlinkSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import * as p from "@clack/prompts";
import pc from "picocolors";
import { success } from "./utils.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function getTemplateDir(): string {
  return join(__dirname, "..", "template");
}

function processTemplate(content: string, vars: Record<string, string>): string {
  return content.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? `{{${key}}}`);
}

function copyDir(src: string, dest: string, vars: Record<string, string>): void {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    let destEntry = entry.endsWith(".tmpl") ? entry.slice(0, -5) : entry;
    if (entry === "_gitignore" || entry === "_env.example") {
      destEntry = "." + entry.slice(1);
    }
    const destPath = join(dest, destEntry);
    const stat = lstatSync(srcPath);
    if (stat.isSymbolicLink()) {
      const target = readlinkSync(srcPath);
      symlinkSync(target, destPath);
    } else if (stat.isDirectory()) {
      copyDir(srcPath, destPath, vars);
    } else if (entry.endsWith(".tmpl")) {
      const content = readFileSync(srcPath, "utf-8");
      writeFileSync(destPath, processTemplate(content, vars));
    } else {
      cpSync(srcPath, destPath);
    }
  }
}

export async function scaffold(projectName: string, skipInstall: boolean): Promise<void> {
  const targetDir = join(process.cwd(), projectName);

  if (existsSync(targetDir)) {
    p.cancel(`Directory "${projectName}" already exists`);
    process.exit(1);
  }

  const templateDir = getTemplateDir();
  const vars: Record<string, string> = { projectName };

  const spinner = p.spinner();

  spinner.start("Copying template files");
  copyDir(templateDir, targetDir, vars);
  spinner.stop("Template files copied");

  const envExamplePath = join(targetDir, ".env.example");
  const envLocalPath = join(targetDir, ".env.local");
  if (existsSync(envExamplePath)) {
    copyFileSync(envExamplePath, envLocalPath);
    success(".env.local created from .env.example — add your API keys");
  }

  spinner.start("Initializing git repository");
  execSync("git init", { cwd: targetDir, stdio: "ignore" });
  spinner.stop("Git initialized");

  if (!skipInstall) {
    spinner.start("Installing dependencies (this may take a minute)");
    try {
      execSync("pnpm install", { cwd: targetDir, stdio: "pipe", env: { ...process.env, HUSKY: "0" } });
      spinner.stop("Dependencies installed");
    } catch (err) {
      spinner.stop("Failed to install dependencies");
      const stderr = err instanceof Error && "stderr" in err
        ? (err as { stderr: Buffer }).stderr?.toString()
        : String(err);
      p.log.error(stderr || "pnpm install failed");
      p.log.info("You can install manually: cd " + projectName + " && pnpm install");
    }

    spinner.start("Initializing shadcn/ui");
    try {
      execSync("npx shadcn@latest init --yes --defaults --force --silent", {
        cwd: targetDir,
        stdio: "pipe",
      });
      spinner.stop("shadcn/ui initialized");
    } catch {
      spinner.stop("shadcn/ui init failed — run manually: npx shadcn@latest init");
    }

    const components = ["button", "input", "card", "form", "label", "sonner"];
    for (const component of components) {
      spinner.start(`Adding shadcn/ui component: ${component}`);
      try {
        execSync(`npx shadcn@latest add ${component} --yes --silent`, {
          cwd: targetDir,
          stdio: "pipe",
        });
        spinner.stop(`Added shadcn/ui component: ${component}`);
      } catch {
        spinner.stop(`Failed to add component: ${component}`);
      }
    }

  }

  spinner.start("Creating initial commit");
  try {
    execSync("git add -A", { cwd: targetDir, stdio: "ignore" });
    execSync('git commit -m "chore: initial scaffold"', { cwd: targetDir, stdio: "ignore" });
    spinner.stop("Initial commit created");
  } catch {
    spinner.stop("Could not create initial commit");
  }

  spinner.start("Setting up husky pre-commit hooks");
  try {
    execSync("pnpm exec husky", { cwd: targetDir, stdio: "pipe" });
    spinner.stop("Husky pre-commit hooks set up");
  } catch {
    spinner.stop("Husky setup failed — run manually: pnpm exec husky");
  }

  success(pc.bold(`¡Proyecto "${projectName}" creado!`));
  console.log(`\n  ${pc.dim("Siguientes pasos:")}`);
  console.log(`  ${pc.cyan(`cd ${projectName}`)}`);
  console.log(`  ${pc.yellow("Edita .env.local y completa tus credenciales:")}`);
  console.log(`    ${pc.dim("NEXT_PUBLIC_SUPABASE_URL")}       — supabase.com > Project Settings > API`);
  console.log(`    ${pc.dim("NEXT_PUBLIC_SUPABASE_ANON_KEY")}  — supabase.com > Project Settings > API`);
  console.log(`    ${pc.dim("DATABASE_URL")}                   — supabase.com > Project Settings > Database > Connection string (Session mode)`);
  console.log(`  ${pc.cyan("pnpm db:generate")}   ${pc.dim("— genera las migraciones de la base de datos")}`);
  console.log(`  ${pc.cyan("pnpm db:migrate")}    ${pc.dim("— aplica las migraciones a la base de datos")}`);
  console.log(`  ${pc.cyan("pnpm dev")}\n`);
}
