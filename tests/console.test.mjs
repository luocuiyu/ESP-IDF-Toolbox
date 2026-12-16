import assert from "node:assert/strict";
import test from "node:test";
import { LogBuffer, classifyLogLine } from "../dist-electron/log-utils.js";
import { parseHexBytes } from "../dist-electron/serial-utils.js";

test("packet boundaries do not repeat timestamps, break ANSI sequences or duplicate CRLF", () => {
  const log = new LogBuffer();
  log.append("\x1b[3", "[1] ");
  log.append("1m错误\x1b[0m\r", "[2] ");
  log.append("\n下一行\r\n末尾", "[3] ");
  assert.equal(log.export(""), "[1] 错误\n[3] 下一行\n[3] 末尾");
  assert.equal(log.export("错误"), "[1] 错误");
  assert.deepEqual(log.page("", null).rows, ["[1] 错误", "[3] 下一行", "[3] 末尾"]);
});

test("paging limits rendering without truncating export and preserves a paused page", () => {
  const log = new LogBuffer();
  const text = Array.from({ length: 10000 }, (_, i) => String(i) + "\n").join("");
  log.append(text);
  const page = log.page("", null);
  assert.equal(page.rows.length, 800);
  assert.equal(page.offset, 9200);
  assert.equal(log.export(""), text);
  log.append("10000");
  assert.deepEqual(log.page("", page.offset).rows, page.rows);
  assert.equal(log.page("", null).rows.at(-1), "10000");
  assert.equal(log.page("", 0).rows[0], "0");
});

test("filter stays current as an unfinished line is extended or completed", () => {
  const log = new LogBuffer();
  log.append("warn\nINFO a\nIn");
  assert.equal(log.page("info", null).count, 1);
  log.append("fo b");
  assert.equal(log.page("INFO", null).count, 2);
  log.append("\nInfo c\n");
  assert.equal(log.export("info"), "INFO a\nInfo b\nInfo c");
  assert.equal(log.export("Warn"), "warn");
  assert.equal(log.page("absent", null).count, 0);
});

test("classifies task and monitor messages", () => {
  assert.equal(classifyLogLine("Guru Meditation Error"), "error");
  assert.equal(classifyLogLine("warning: deprecated"), "warning");
  assert.equal(classifyLogLine("[成功] 任务结束"), "success");
  assert.equal(classifyLogLine("[25/500] cc"), "progress");
  assert.notEqual(classifyLogLine("0 errors"), "error");
});

test("HEX rejects malformed or out-of-range bytes instead of silently coercing them", () => {
  assert.deepEqual([...parseHexBytes(" 0x1 00 2A\nfF ")], [1, 0, 42, 255]);
  for (const input of ["", " ", "-1", "100", "gg", "aa 0x", "00 41zz", "1.2"]) {
    assert.throws(() => parseHexBytes(input), /HEX/);
  }
});
