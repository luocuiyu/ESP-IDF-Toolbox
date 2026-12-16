import { computed, nextTick, onBeforeUnmount, ref, shallowReactive, watch } from "vue";
import { LogBuffer, classifyLogLine } from "../electron/log-utils";

export function useConsole() {
  const buffers = shallowReactive(new Map<string, LogBuffer>());
  const activeLog = ref<"task" | "serial">("task");
  const activeMonitorPort = ref("");
  const key = computed(() => activeLog.value === "task" ? "" : activeMonitorPort.value);
  const timestamps = ref(true);
  const filters = ref({ task: "", serial: "" });
  const filter = computed({
    get: () => filters.value[activeLog.value],
    set: value => { filters.value[activeLog.value] = value; }
  });
  const logElement = ref<HTMLElement | null>(null);
  const autoFollowLog = ref(true);
  const start = ref<number | null>(null);
  const revision = ref(0);
  const clock = new Intl.DateTimeFormat("zh-CN", { timeStyle: "medium", hour12: false });
  let frame = 0;

  const current = computed(() => activeLog.value === "serial" && !key.value ? undefined : buffers.get(key.value));
  const page = computed(() => {
    void revision.value;
    return current.value?.page(filter.value, start.value) ?? { rows: [], count: 0, offset: 0 };
  });
  const lines = computed(() => page.value.rows.map(text => ({ text: text || " ", tone: classifyLogLine(text) })));

  function scrollLog() {
    void nextTick(() => {
      const el = logElement.value;
      if (el && autoFollowLog.value) el.scrollTop = el.scrollHeight;
    });
  }
  function resumeLogFollow() {
    start.value = null;
    autoFollowLog.value = true;
    scrollLog();
  }
  function handleLogScroll() {
    const el = logElement.value;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight > 24) {
      autoFollowLog.value = false;
      start.value ??= page.value.offset;
    } else if (page.value.offset + page.value.rows.length === page.value.count) resumeLogFollow();
  }
  function turnPage(direction: number) {
    start.value = Math.max(0, page.value.offset + direction * page.value.rows.length);
    autoFollowLog.value = false;
    if (logElement.value) logElement.value.scrollTop = 0;
  }
  function append(port: string, text: string, prefix = "") {
    if (!buffers.has(port)) buffers.set(port, new LogBuffer());
    buffers.get(port)!.append(text, prefix);
    if (key.value !== port || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      revision.value++;
      if (autoFollowLog.value) scrollLog();
    });
  }
  function appendSerial(port: string, text: string) {
    if (!port) return;
    if (!activeMonitorPort.value) activeMonitorPort.value = port;
    const prefix = timestamps.value ? `[${clock.format(new Date())}] ` : "";
    append(port, text, prefix);
    if (/Guru Meditation Error|panic'ed|Backtrace:|abort\(\)/i.test(text)) {
      append(port, "\n[警告] 检测到程序崩溃信息，请保留此段日志用于地址解析。\n");
    }
  }
  function clearCurrentLog() {
    if (current.value) buffers.set(key.value, new LogBuffer());
    resumeLogFollow();
  }
  function resetLogs() {
    buffers.clear();
    filters.value = { task: "", serial: "" };
    resumeLogFollow();
  }
  watch([key, activeLog, filter], resumeLogFollow);
  onBeforeUnmount(() => cancelAnimationFrame(frame));
  return {
    activeLog, activeMonitorPort, timestamps, filter, lines, page, logElement, autoFollowLog,
    historyPorts: computed(() => [...buffers.keys()].filter(Boolean)),
    appendTask: (text: string) => append("", text), appendSerial, clearCurrentLog, resetLogs,
    exportLog: () => current.value?.export(filter.value) ?? "",
    handleLogScroll, resumeLogFollow, turnPage
  };
}
