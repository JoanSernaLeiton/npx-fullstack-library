import { execSync } from "child_process";
import { copyFileSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, symlinkSync, writeFileSync } from "fs";
import { join, dirname, resolve } from "path";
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

function createClaudeDir(targetDir: string): void {
  const cursorDir = join(targetDir, ".cursor");
  const claudeDir = join(targetDir, ".claude");

  if (!existsSync(cursorDir)) return;

  const mirrorDirs = ["agents", "rules", "skills"];
  for (const dir of mirrorDirs) {
    const srcDir = join(cursorDir, dir);
    if (!existsSync(srcDir)) continue;

    const destDir = join(claudeDir, dir);
    mkdirSync(destDir, { recursive: true });

    for (const entry of readdirSync(srcDir)) {
      const relTarget = `../../.cursor/${dir}/${entry}`;
      const destPath = join(destDir, entry);
      if (!existsSync(destPath)) {
        symlinkSync(relTarget, destPath);
      }
    }
  }
}

function createOpencodeDir(targetDir: string): void {
  const cursorDir = join(targetDir, ".cursor");
  const opencodeDir = join(targetDir, ".opencode");

  if (!existsSync(cursorDir)) return;

  const mirrorDirs = ["agents", "rules", "skills"];
  for (const dir of mirrorDirs) {
    const srcDir = join(cursorDir, dir);
    if (!existsSync(srcDir)) continue;

    const destDir = join(opencodeDir, dir);
    mkdirSync(destDir, { recursive: true });

    for (const entry of readdirSync(srcDir)) {
      const relTarget = `../../.cursor/${dir}/${entry}`;
      const destPath = join(destDir, entry);
      if (!existsSync(destPath)) {
        symlinkSync(relTarget, destPath);
      }
    }
  }

  const mcpSrc = join(cursorDir, "mcp.json");
  const mcpDest = join(opencodeDir, "mcp.json");
  if (existsSync(mcpSrc) && !existsSync(mcpDest)) {
    symlinkSync("../../.cursor/mcp.json", mcpDest);
  }
}

function copyDir(
  src: string,
  dest: string,
  vars: Record<string, string>,
  skip: Set<string> = new Set(),
  templateRoot: string = src,
): void {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    let destEntry = entry.endsWith(".tmpl") ? entry.slice(0, -5) : entry;
    if (entry === "_gitignore" || entry === "_env.example") {
      destEntry = "." + entry.slice(1);
    }
    const destPath = join(dest, destEntry);
    const stat = lstatSync(srcPath);

    // Compute relative path from template root to check skip set
    const relPath = srcPath.slice(templateRoot.length + 1).replace(/\\/g, "/");
    if (skip.has(relPath)) continue;

    if (stat.isSymbolicLink()) {
      const target = readlinkSync(srcPath);
      const resolvedTarget = resolve(dirname(srcPath), target);
      if (existsSync(resolvedTarget)) {
        const resolvedStat = lstatSync(resolvedTarget);
        if (resolvedStat.isFile()) {
          cpSync(resolvedTarget, destPath);
        } else if (resolvedStat.isDirectory()) {
          cpSync(resolvedTarget, destPath, { recursive: true });
        } else {
          symlinkSync(target, destPath);
        }
      } else {
        symlinkSync(target, destPath);
      }
    } else if (stat.isDirectory()) {
      copyDir(srcPath, destPath, vars, skip, templateRoot);
    } else if (entry.endsWith(".tmpl")) {
      const content = readFileSync(srcPath, "utf-8");
      writeFileSync(destPath, processTemplate(content, vars));
    } else {
      cpSync(srcPath, destPath);
    }
  }
}

const EMPTY_APP_PAGE = `import { redirect } from "next/navigation";
import { logoutAction } from "@/features/auth/actions/logout.action";
import { createClient } from "@/shared/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="container mx-auto max-w-2xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <form action={logoutAction}>
          <button type="submit" className="rounded bg-muted px-4 py-2 text-sm hover:bg-muted-foreground/10">
            Cerrar sesión
          </button>
        </form>
      </div>
      <p className="text-muted-foreground">¡Bienvenido! Empieza a construir tu aplicación.</p>
    </main>
  );
}
`;

const EMPTY_APP_BARREL = `export * from "./profiles.schema";\n`;

const EMPTY_APP_DB_INDEX = `import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as profiles from "./profiles.schema";

const schema = { ...profiles };

const client = postgres(process.env.DATABASE_URL ?? "");

export const db = drizzle(client, { schema });
`;

const EMPTY_APP_PAGE_TEST = `import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetUser = vi.fn();
const mockRedirect = vi.fn();

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: vi.fn(() =>
    Promise.resolve({ auth: { getUser: mockGetUser } })
  ),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string): unknown => mockRedirect(url),
}));

describe("HomePage (protected)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRedirect.mockImplementation(() => { throw new Error("NEXT_REDIRECT"); });
  });

  it("redirects to /login when user is not authenticated", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const { default: HomePage } = await import("../(protected)/page");

    // Act + Assert
    await expect(HomePage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mockRedirect).toHaveBeenCalledWith("/login");
  });

  it("renders dashboard when user is authenticated", async () => {
    // Arrange
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1", email: "user@example.com" } } });
    const { default: HomePage } = await import("../(protected)/page");

    // Act
    const result = await HomePage();

    // Assert
    expect(result).toBeTruthy();
  });
});
`;

function buildSkipSet(): Set<string> {
  return new Set([
    "src/features/todos",
    "src/e2e/todos.spec.ts",
    "src/shared/db/todos.schema.ts",
  ]);
}

export async function scaffold(
  projectName: string,
  skipInstall: boolean,
  skipMcp: boolean = false,
  template: "example" | "empty" = "example",
): Promise<void> {
  const targetDir = join(process.cwd(), projectName);

  if (existsSync(targetDir)) {
    p.cancel(`Directory "${projectName}" already exists`);
    process.exit(1);
  }

  const templateDir = getTemplateDir();
  const vars: Record<string, string> = { projectName };
  const skip = template === "empty" ? buildSkipSet() : new Set<string>();

  const spinner = p.spinner();

  spinner.start("Copying template files");
  copyDir(templateDir, targetDir, vars, skip, templateDir);
  createClaudeDir(targetDir);
  createOpencodeDir(targetDir);

  if (template === "empty") {
    // Override: empty dashboard page
    const pageDir = join(targetDir, "src/app/(protected)");
    mkdirSync(pageDir, { recursive: true });
    writeFileSync(join(pageDir, "page.tsx"), EMPTY_APP_PAGE);

    // Override: barrel re-export (profiles only)
    writeFileSync(join(targetDir, "src/shared/db/schema.ts"), EMPTY_APP_BARREL);

    // Override: db index (profiles only)
    writeFileSync(join(targetDir, "src/shared/db/index.ts"), EMPTY_APP_DB_INDEX);

    // Override: simplified page test
    const testDir = join(targetDir, "src/app/__tests__");
    mkdirSync(testDir, { recursive: true });
    writeFileSync(join(testDir, "protected-page.test.tsx"), EMPTY_APP_PAGE_TEST);
  }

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

    spinner.start("Installing shadcn/ui skill");
    try {
      execSync("pnpm dlx skills add shadcn/ui", {
        cwd: targetDir,
        stdio: "pipe",
      });
      spinner.stop("shadcn/ui skill installed");
    } catch {
      spinner.stop("shadcn/ui skill install failed — run manually: pnpm dlx skills add shadcn/ui");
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

  if (!skipMcp) {
    spinner.start("Installing mcp-memory-service");
    try {
      const pipCmd = (() => {
        try { execSync("pip3 --version", { stdio: "pipe" }); return "pip3"; }
        catch {
          try { execSync("pip --version", { stdio: "pipe" }); return "pip"; }
          catch { return null; }
        }
      })();

      if (pipCmd) {
        execSync(`${pipCmd} install mcp-memory-service`, { cwd: targetDir, stdio: "pipe" });
        spinner.stop("mcp-memory-service installed");
      } else {
        spinner.stop("pip not found — skipping mcp-memory-service");
        p.log.warn("Install Python and run: pip install mcp-memory-service");
      }
    } catch {
      spinner.stop("mcp-memory-service installation failed");
      p.log.warn("Install manually: pip install mcp-memory-service");
    }

    // Resolve memory binary absolute path for Cursor compatibility
    const mcpFiles = [
      join(targetDir, ".cursor", "mcp.json"),
      join(targetDir, ".mcp.json"),
    ];
    try {
      const memoryBinPath = execSync("which memory", { stdio: "pipe" }).toString().trim();
      for (const mcpFile of mcpFiles) {
        if (existsSync(mcpFile)) {
          const content = readFileSync(mcpFile, "utf-8");
          writeFileSync(mcpFile, content.replace('"command": "memory"', `"command": "${memoryBinPath}"`));
        }
      }
    } catch {
      // 'which memory' failed — leave bare "memory" command as fallback
    }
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
