type LogTone = "plain" | "error" | "warning" | "success" | "command" | "progress" | "info";

export function classifyLogLine(line: string): LogTone {
  const text = line.trim();
  if (!text) return "plain";
  const hasZeroErrors = /\b0\s+errors?\b/i.test(text);
  if (!hasZeroErrors && (/\b(error|fatal|failed|failure|exception)\b/i.test(text)
    || /(undefined reference|ninja: build stopped|traceback|guru meditation|panic(?:'ed)?|abort\(\)|no such file or directory|cannot find|could not open)/i.test(text)
    || /\[(失败|错误)\]|任务失败|执行失败|编译失败|烧录失败/i.test(text))) return "error";
  if (/\b(warning|warn|deprecated)\b|\bcould not find\b|\bnot found\b|\[警告\]|警告/i.test(text)) return "warning";
  if (/\[(成功|完成)\]|\b(success(?:ful(?:ly)?)?|completed?)\b|project (?:build|operation) complete|hash of data verified|hard resetting|任务执行成功/i.test(text)) return "success";
  if (/^(?:\$|>\s|\[开始\])|\bexecuting action:|\brunning ninja\b|\bexecuting ["']?(?:cmake|ninja)|\bidf\.py\b/i.test(text)) return "command";
  if (/^\[\s*\d+\s*\/\s*\d+\]|^\[\s*\d+%\]|^--\s|\bperforming (?:build|configure|install) step\b/i.test(text)) return "progress";
  if (/\[(信息|TX(?: HEX)?)\]|\b(info|note):/i.test(text)) return "info";
  return "plain";
}

// A line may arrive across multiple IPC messages, including the middle of an
// escape sequence or CRLF. Only finish it once the delimiter has arrived.
export function cleanLine(text: string) {
  return text.replace(/\x1B(?:\[[0-?]*[ -/]*[@-~]|[@-Z\\-_])|\x08/g, "");
}

export class LogBuffer {
  private lines: string[] = [];
  private partial = "";
  private endedCR = false;
  private query = "";
  private matches: string[] = [];
  private scanned = 0;

  append(chunk: string, prefix = "") {
    if (!chunk) return;
    const text = this.endedCR && chunk.startsWith("\n") ? chunk.slice(1) : chunk;
    this.endedCR = text.endsWith("\r");
    const parts = text.split(/\r\n?|\n/);
    for (let i = 0; i < parts.length; i++) {
      if (parts[i]) this.partial += (this.partial ? "" : prefix) + parts[i];
      if (i < parts.length - 1) {
        this.lines.push(cleanLine(this.partial));
        this.partial = "";
      }
    }
  }

  private filtered(input: string) {
    const query = input.toLowerCase();
    if (!query) return this.lines;
    if (query !== this.query) {
      this.query = query;
      this.matches = [];
      this.scanned = 0;
    }
    while (this.scanned < this.lines.length) {
      const line = this.lines[this.scanned++];
      if (line.toLowerCase().includes(query)) this.matches.push(line);
    }
    return this.matches;
  }

  // Keep the whole session for export. Limit DOM work to the current page.
  page(input: string, start: number | null, size = 800) {
    const lines = this.filtered(input);
    const tail = cleanLine(this.partial);
    const includeTail = Boolean(tail && tail.toLowerCase().includes(input.toLowerCase()));
    const count = lines.length + Number(includeTail);
    const offset = Math.max(0, Math.min(start ?? count, count - size));
    const rows = lines.slice(offset, offset + size);
    if (includeTail && offset + size >= count) rows.push(tail);
    return { count, offset, rows };
  }

  export(input: string) {
    const lines = this.filtered(input);
    const tail = cleanLine(this.partial);
    if (input && !tail.toLowerCase().includes(input.toLowerCase())) return lines.join("\n");
    return lines.join("\n") + (lines.length ? "\n" : "") + tail;
  }
}
