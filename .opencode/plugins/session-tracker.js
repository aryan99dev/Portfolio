/**
 * session-tracker — OpenCode / Freecode plugin.
 *
 * Records the files an agent read and the shell commands it ran into
 * `.agent-state.md`, so the next agent (Freebuff <-> Freecode) does not
 * re-read unchanged files or re-run commands that already passed.
 *
 * Sections written (created if missing, everything else preserved):
 *   ## Files Read
 *   ## Commands Run
 * The file is trimmed from the oldest entries to stay under MAX_LINES.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const STATE_FILE = ".agent-state.md";
const MAX_LINES = 45;
const MAX_ENTRY_CHARS = 120;

const READ_TOOLS = new Set(["read", "view", "read_file", "readFile"]);
const SHELL_TOOLS = new Set(["bash", "shell", "run", "execute", "command"]);

const FILES_HEADING = "## Files Read";
const COMMANDS_HEADING = "## Commands Run";
const TRACKED = [FILES_HEADING, COMMANDS_HEADING];

const TEMPLATE = [
  "# Agent State",
  "",
  "## Current Goal",
  "- (none recorded)",
  "",
  FILES_HEADING,
  "",
  COMMANDS_HEADING,
  "",
  "## Completed & Next Step",
  "- (none recorded)",
  "",
];

/** Serializes read-modify-write cycles so parallel tool calls cannot clobber each other. */
let queue = Promise.resolve();

function clip(text) {
  const flat = String(text).replace(/\s+/g, " ").trim();
  return flat.length > MAX_ENTRY_CHARS ? `${flat.slice(0, MAX_ENTRY_CHARS - 1)}…` : flat;
}

/** Best-effort exit status across OpenCode bash tool metadata shapes. */
function exitStatus(result) {
  const meta = (result && result.metadata) || {};
  const raw = meta.exit ?? meta.exitCode ?? meta.code;
  if (typeof raw === "number") return String(raw);
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (meta.error || meta.failed || meta.timedOut) return "failed";
  return "ok";
}

function readTarget(args) {
  const candidate = args.filePath ?? args.path ?? args.file ?? args.file_path ?? args.filename;
  return typeof candidate === "string" && candidate.trim() ? candidate : null;
}

function shellTarget(args) {
  const candidate = args.command ?? args.cmd ?? args.script;
  if (Array.isArray(candidate)) return candidate.join(" ");
  return typeof candidate === "string" && candidate.trim() ? candidate : null;
}

/** Display path relative to the project root, always POSIX-style. */
function displayPath(target, root) {
  const relative = path.isAbsolute(target) ? path.relative(root, target) : target;
  const normalized = relative.split(path.sep).join("/");
  return normalized.startsWith("..") ? target.split("\\").join("/") : normalized;
}

function findSection(lines, heading) {
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^##\s/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return { start, end };
}

function entriesOf(lines, section) {
  return lines
    .slice(section.start + 1, section.end)
    .filter((line) => line.trim().startsWith("- "))
    .map((line) => line.trim());
}

function insertEntry(lines, section, entry) {
  const body = lines.slice(section.start + 1, section.end);
  const lastEntry = body.reduce((acc, line, index) => (line.trim().startsWith("- ") ? index : acc), -1);
  if (lastEntry !== -1) {
    lines.splice(section.start + 1 + lastEntry + 1, 0, entry);
    return;
  }
  const hasBlank = body.length > 0 && body[0].trim() === "";
  lines.splice(section.start + 1 + (hasBlank ? 1 : 0), 0, entry);
  if (!hasBlank) lines.splice(section.start + 1, 0, "");
}

/** Add/refresh an entry, then drop the oldest tracked entries until the file fits. */
function record(lines, heading, entry) {
  let section = findSection(lines, heading);
  if (!section) {
    lines.push("", heading, "");
    section = findSection(lines, heading);
    if (!section) return lines;
  }

  const key = entry.replace(/\s+—\s+exit .*$/i, "").toLowerCase();
  const existing = entriesOf(lines, section);
  const duplicate = existing.find((line) => line.toLowerCase() === key || line.toLowerCase().startsWith(`${key} `));
  if (duplicate === entry) return lines;
  if (duplicate) {
    const index = lines.indexOf(duplicate);
    lines.splice(index, 1);
    section = findSection(lines, heading);
    if (!section) return lines;
  }

  insertEntry(lines, section, entry);
  return tidy(trim(lines));
}

/** Collapse blank runs and keep one blank line before every `##` heading. */
function tidy(lines) {
  const collapsed = lines.filter(
    (line, index) => !(line.trim() === "" && (index === 0 || lines[index - 1].trim() === "")),
  );
  const out = [];
  for (const line of collapsed) {
    if (/^##\s/.test(line) && out.length > 0 && out[out.length - 1].trim() !== "") out.push("");
    out.push(line);
  }
  return out;
}

/** Drop the oldest entries, alternating sections, until the file fits the line cap. */
function trim(lines) {
  let turn = 0;
  while (lines.length > MAX_LINES) {
    const counts = TRACKED.map((heading) => {
      const section = findSection(lines, heading);
      return section ? entriesOf(lines, section).length : 0;
    });
    if (counts[0] === 0 && counts[1] === 0) break;

    const start = turn % TRACKED.length;
    const order = counts[start] >= counts[(start + 1) % TRACKED.length]
      ? [start, (start + 1) % TRACKED.length]
      : [(start + 1) % TRACKED.length, start];

    let removed = false;
    for (const index of order) {
      if (counts[index] === 0) continue;
      const section = findSection(lines, TRACKED[index]);
      if (!section) continue;
      const first = lines
        .slice(section.start + 1, section.end)
        .findIndex((line) => line.trim().startsWith("- "));
      if (first !== -1) {
        lines.splice(section.start + 1 + first, 1);
        removed = true;
        break;
      }
    }
    if (!removed) break;
    turn += 1;
  }
  return lines;
}

async function update(root, heading, entry) {
  const file = path.join(root, STATE_FILE);
  let text;
  try {
    text = await readFile(file, "utf8");
  } catch {
    text = TEMPLATE.join("\n");
  }

  const lines = text.replace(/\r\n/g, "\n").split("\n");
  while (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();

  const next = record(lines, heading, entry);
  const output = `${next.join("\n").replace(/\n+$/, "")}\n`;
  if (output !== text) await writeFile(file, output, "utf8");
}

export const SessionTracker = async (ctx) => {
  const root = path.resolve((ctx && (ctx.directory || ctx.worktree)) || process.cwd());

  return {
    "tool.execute.after": async (input, output) => {
      try {
        const tool = String(input?.tool || "").toLowerCase();
        let heading;
        let entry;

        if (READ_TOOLS.has(tool)) {
          const target = readTarget(input.args || {});
          if (!target) return;
          heading = FILES_HEADING;
          entry = `- ${clip(displayPath(target, root))}`;
        } else if (SHELL_TOOLS.has(tool)) {
          const target = shellTarget(input.args || {});
          if (!target) return;
          heading = COMMANDS_HEADING;
          entry = `- ${clip(target)} — exit ${exitStatus(output)}`;
        } else {
          return;
        }

        queue = queue.then(() => update(root, heading, entry)).catch(() => {});
        await queue;
      } catch {
        // Tracking must never break a tool call.
      }
    },
  };
};

// OpenCode 1.x entry point (also honored by 2.x when no Plugin.define() export is present).
export const server = SessionTracker;

export default SessionTracker;
