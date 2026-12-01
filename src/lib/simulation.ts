export const operatingSystems = ["Windows", "macOS", "Linux"] as const;
export type OperatingSystem = (typeof operatingSystems)[number];
export const demoPasskey = "OMEGA-900";
export const demoWallet = "DEMO-BTC-7F2A-9C41-NOT-A-REAL-ADDRESS";
export function isValidPasskey(value: string, expected: string) {
  return value.trim().toUpperCase() === expected.trim().toUpperCase() && expected.trim().length > 0;
}
export function formatCountdown(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return [Math.floor(safe / 3600), Math.floor((safe % 3600) / 60), safe % 60]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}
export function getDemoFiles(os: OperatingSystem) {
  const base =
    os === "Windows" ? "C:\\Users\\Alex\\" : os === "macOS" ? "/Users/alex/" : "/home/alex/";
  return [
    ["Documents", "Q4_Financial_Report.xlsx", "2.4 MB"],
    ["Documents", "Client_Agreement_2026.pdf", "840 KB"],
    ["Pictures", "Team_Offsite_2026.jpg", "5.1 MB"],
    ["Desktop", "Project_Atlas.zip", "128 MB"],
    ["Documents", "Employee_Records.csv", "320 KB"],
    ["Documents", "Strategic_Plan.docx", "1.8 MB"],
  ].map(([folder, name, size]) => ({
    name: name ?? "",
    size: size ?? "",
    path: `${base}${folder ?? ""}${os === "Windows" ? "\\" : "/"}`,
  }));
}
