import { describe, expect, it } from "vitest";
import { demoWallet, formatCountdown, getDemoFiles, isValidPasskey } from "@/lib/simulation";
describe("visual-only simulation", () => {
  it("uses a deliberately non-payable demonstration address", () => {
    expect(demoWallet).toBe("DEMO-BTC-7F2A-9C41-NOT-A-REAL-ADDRESS");
  });
  it("accepts the configured passkey case-insensitively and rejects incorrect input", () => {
    expect(isValidPasskey(" omega-900 ", "OMEGA-900")).toBe(true);
    expect(isValidPasskey("wrong", "OMEGA-900")).toBe(false);
    expect(isValidPasskey("", "")).toBe(false);
  });
  it("shows a 72-hour timer and never displays negative time", () => {
    expect(formatCountdown(72 * 3600)).toBe("72:00:00");
    expect(formatCountdown(-5)).toBe("00:00:00");
  });
  it("uses operating-system-specific fictional paths", () => {
    expect(getDemoFiles("Windows")[0]?.path).toBe("C:\\Users\\Alex\\Documents\\");
    expect(getDemoFiles("macOS")[0]?.path).toBe("/Users/alex/Documents/");
    expect(getDemoFiles("Linux")[0]?.path).toBe("/home/alex/Documents/");
  });
});
