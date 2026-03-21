import pc from "picocolors";
import * as p from "@clack/prompts";

export function printBanner(): void {
  console.log(
    pc.bold(pc.cyan("\n  nextjs-hackathon-stack\n")) +
      pc.dim("  Full-stack Next.js 15 hackathon starter\n")
  );
}

export function success(msg: string): void {
  p.log.success(msg);
}

export function info(msg: string): void {
  p.log.info(msg);
}

export function warn(msg: string): void {
  p.log.warn(msg);
}

export function outro(msg: string): void {
  p.outro(pc.green(msg));
}
