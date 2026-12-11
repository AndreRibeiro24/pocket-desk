import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { execFile } from "node:child_process";
import { app } from "./app.js";

vi.mock("node:child_process", () => ({ execFile: vi.fn() }));

const JWT_SECRET = "test-secret-0123456789abcdef0123456789abcdef";

beforeEach(() => {
  vi.mocked(execFile).mockClear();
});

describe("power actions", () => {
  it("runs the lock command with a valid token", async () => {
    const token = jwt.sign({}, JWT_SECRET, { expiresIn: "1h" });

    const response = await request(app)
      .post("/api/power/lock")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(execFile).toHaveBeenCalledWith(
      "rundll32.exe",
      ["user32.dll,LockWorkStation"],
      expect.any(Function),
    );
  });

  it("returns 401 without a token and runs nothing", async () => {
    const response = await request(app).post("/api/power/lock");
    expect(response.status).toBe(401);
    expect(execFile).not.toHaveBeenCalled();
  });

  it("returns 400 for an unknown action and runs nothing", async () => {
    const token = jwt.sign({}, JWT_SECRET, { expiresIn: "1h" });
    const response = await request(app)
      .post("/api/power/format")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(execFile).not.toHaveBeenCalled();
  });

  it("runs the shutdown command (mocked, nothing really shuts down)", async () => {
    const token = jwt.sign({}, JWT_SECRET, { expiresIn: "1h" });
    const response = await request(app)
      .post("/api/power/shutdown")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(execFile).toHaveBeenCalledWith(
      "shutdown.exe",
      ["/s", "/t", "10"],
      expect.any(Function),
    );
  });
});
