import { execFile } from "node:child_process";
import type { PowerAction } from "@pocketdesk/shared";

const COMMANDS: Record<PowerAction, { file: string; args: string[] }> = {
  lock: { file: "rundll32.exe", args: ["user32.dll,LockWorkStation"] },
  sleep: {
    file: "rundll32.exe",
    args: ["powrprof.dll,SetSuspendState", "0,1,0"],
  },
  restart: { file: "shutdown.exe", args: ["/r", "/t", "10"] },
  shutdown: { file: "shutdown.exe", args: ["/s", "/t", "10"] },
};

export function runPowerAction(action: PowerAction): void {
  const { file, args } = COMMANDS[action];

  execFile(file, args, (error) => {
    if (error) {
      console.error(`Power action "${action}" failed:`, error.message);
    }
  });
}
