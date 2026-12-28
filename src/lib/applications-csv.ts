import Papa from "papaparse";

import { normalizeStatus } from "./status";

export const CSV_HEADERS = [
  "#",
  "Company",
  "Role",
  "Location/Type",
  "Status",
  "Date",
  "Job link",
  "Apply link",
  "Key requirements",
  "Answers/notes",
  "Cover letter",
] as const;

const REQUIRED_HEADERS = ["company", "role", "status"] as const;

export type ApplicationDraft = {
  rowNumber: number;
  externalId: number | null;
  company: string;
  role: string;
  locationType: string;
  status: string;
  statusGroup: string;
  appliedAt: Date | null;
  jobLink: string | null;
  applyLink: string | null;
  keyRequirements: string | null;
  answersNotes: string | null;
  coverLetter: string | null;
};

export type CsvRowError = {
  rowNumber: number;
  message: string;
};

export type ParseResult = {
  rows: ApplicationDraft[];
  errors: CsvRowError[];
  headerError: string | null;
};

function cleanText(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  if (/^(none|n\/a|na|-)$/i.test(trimmed)) return null;
  return trimmed;
}

function pick(row: Record<string, string>, key: string): string {
  return row[key] ?? "";
}

function parseExternalId(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed || /^(none|n\/a|-)$/i.test(trimmed)) return null;
  if (!/^\d+$/.test(trimmed) || Number(trimmed) <= 0) {
    throw new Error(`Row number "${trimmed}" is not a positive integer.`);
  }
  return Number(trimmed);
}

function parseDate(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed || /^(none|n\/a|-)$/i.test(trimmed)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new Error(`Date "${trimmed}" is not YYYY-MM-DD.`);
  }
  const date = new Date(`${trimmed}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Date "${trimmed}" is not a real calendar day.`);
  }
  return date;
}

export function parseApplicationsCsv(text: string): ParseResult {
  const cleaned = text.replace(/^\uFEFF/, "").trim();
  if (!cleaned) {
    return {
      rows: [],
      errors: [],
      headerError: "The file is empty.",
    };
  }

  const parsed = Papa.parse<Record<string, string>>(cleaned, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  const fields = parsed.meta.fields ?? [];
  const missing = REQUIRED_HEADERS.filter((header) => !fields.includes(header));
  if (missing.length > 0) {
    return {
      rows: [],
      errors: [],
      headerError: `Missing required columns: ${missing.join(", ")}. Expected the applications log headers.`,
    };
  }

  const rows: ApplicationDraft[] = [];
  const errors: CsvRowError[] = parsed.errors.map((error) => ({
    rowNumber: (error.row ?? 0) + 2,
    message: error.message,
  }));

  parsed.data.forEach((row, index) => {
    const rowNumber = index + 2;
    try {
      const company = cleanText(pick(row, "company"));
      const role = cleanText(pick(row, "role"));
      const status = cleanText(pick(row, "status"));
      if (!company || !role || !status) {
        throw new Error("Company, role, and status are required.");
      }
      const externalId = parseExternalId(pick(row, "#"));
      rows.push({
        rowNumber,
        externalId,
        company,
        role,
        locationType: cleanText(pick(row, "location/type")) ?? "",
        status,
        statusGroup: normalizeStatus(status),
        appliedAt: parseDate(pick(row, "date")),
        jobLink: cleanText(pick(row, "job link")),
        applyLink: cleanText(pick(row, "apply link")),
        keyRequirements: cleanText(pick(row, "key requirements")),
        answersNotes: cleanText(pick(row, "answers/notes")),
        coverLetter: cleanText(pick(row, "cover letter")),
      });
    } catch (error) {
      errors.push({
        rowNumber,
        message: error instanceof Error ? error.message : "Could not read this row.",
      });
    }
  });

  return { rows, errors, headerError: null };
}

export type CsvApplication = {
  externalId: number | null;
  company: string;
  role: string;
  locationType: string;
  status: string;
  appliedAt: Date | null;
  jobLink: string | null;
  applyLink: string | null;
  keyRequirements: string | null;
  answersNotes: string | null;
  coverLetter: string | null;
};

export function applicationsToCsv(applications: CsvApplication[]): string {
  const records = applications.map((application) => ({
    "#": application.externalId ?? "",
    Company: application.company,
    Role: application.role,
    "Location/Type": application.locationType,
    Status: application.status,
    Date: application.appliedAt
      ? application.appliedAt.toISOString().slice(0, 10)
      : "",
    "Job link": application.jobLink ?? "",
    "Apply link": application.applyLink ?? "",
    "Key requirements": application.keyRequirements ?? "",
    "Answers/notes": application.answersNotes ?? "",
    "Cover letter": application.coverLetter ?? "",
  }));

  const body = Papa.unparse(records, {
    columns: [...CSV_HEADERS],
  });
  return `\uFEFF${body}\n`;
}
