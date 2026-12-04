"use strict";

/* 선 아이콘 한 벌 — 사이드바 아이콘과 같은 24칸·같은 굵기. 이모지는 쓰지 않는다
   (시스템마다 모양이 다르고, 선 아이콘과 섞이면 화면이 어수선해진다). */
const SK_ICON = {
  folder: `<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>`,
  file: `<path d="M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V8h4.5"/>`,
  doc: `<path d="M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 15.5h6"/>`,
  stack: `<rect x="4" y="5" width="16" height="4" rx="1.2"/><rect x="4" y="10.5" width="16" height="4" rx="1.2"/><rect x="4" y="16" width="16" height="3.5" rx="1.2"/>`,
  cloud: `<path d="M7.5 18.5a4 4 0 0 1-.6-7.95 5.5 5.5 0 0 1 10.6 1.2 3.4 3.4 0 0 1-.5 6.75z"/>`,
  box: `<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7z"/><path d="M4.5 7.7L12 12l7.5-4.3M12 12v8.5"/>`,
  database: `<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v11c0 1.7 3.1 3 7 3s7-1.3 7-3v-11M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>`,
  wrench: `<path d="M14.6 6.4a4 4 0 0 0-5.3 5.3L4 17v3h3l5.3-5.3a4 4 0 0 0 5.3-5.3l-2.7 2.7-2.4-.6-.6-2.4z"/>`,
  phone: `<rect x="6.5" y="3.5" width="11" height="17" rx="2"/><path d="M11 17.5h2"/>`,
  archive: `<rect x="4" y="5.5" width="16" height="4" rx="1"/><path d="M5.5 9.5v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9M10 13h4"/>`,
  layers: `<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>`,
  code: `<path d="M9 8l-4.5 4L9 16M15 8l4.5 4L15 16"/>`,
  chip: `<rect x="7.5" y="7.5" width="9" height="9" rx="1.5"/><path d="M10 4v3.5M14 4v3.5M10 16.5V20M14 16.5V20M4 10h3.5M4 14h3.5M16.5 10H20M16.5 14H20"/>`,
  flask: `<path d="M9.5 3.5h5M10.5 3.5v5.5l-5 9a1.6 1.6 0 0 0 1.4 2.5h10.2a1.6 1.6 0 0 0 1.4-2.5l-5-9V3.5M8 14.5h8"/>`,
  download: `<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14"/>`,
  window: `<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M4 9h16"/>`,
  film: `<rect x="4.5" y="5.5" width="15" height="13" rx="1.5"/><path d="M8 5.5v13M16 5.5v13M4.5 9.8H8M4.5 14.2H8M16 9.8h3.5M16 14.2h3.5"/>`,
  image: `<rect x="4.5" y="5.5" width="15" height="13" rx="1.5"/><circle cx="9" cy="10" r="1.2"/><path d="M5 16.5l4.5-4 3.5 3 2.5-2 3.5 3"/>`,
  disk: `<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.8"/>`,
  globe: `<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.6 2.3 2.6 13.7 0 16M12 4c-2.6 2.3-2.6 13.7 0 16"/>`,
  mail: `<rect x="4" y="6.5" width="16" height="11" rx="1.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>`,
  search: `<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>`,
  restore: `<path d="M8.5 6.5L4 11l4.5 4.5"/><path d="M4 11h10.5a5 5 0 0 1 0 10H11"/>`,
  trash: `<path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12a1.5 1.5 0 0 0 1.5 1.5h5.4a1.5 1.5 0 0 0 1.5-1.5L17 7M10 11v6M14 11v6"/>`,
  eye: `<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  power: `<path d="M12 4v8"/><path d="M7.5 6.8a7 7 0 1 0 9 0"/>`,
  lock: `<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>`,
  copy: `<rect x="8.5" y="8.5" width="11" height="11" rx="1.8"/><path d="M5.5 15.5h-1v-10a1 1 0 0 1 1-1h10v1"/>`,
};
const LF_KIND_ICON = {
  video: "film", image: "image", archive: "archive", disk_image: "disk",
  document: "doc", code: "code", other: "file",
};
function skIcon(name) {
  return `<svg class="sk-ic" viewBox="0 0 24 24" aria-hidden="true">${SK_ICON[name] || SK_ICON.file}</svg>`;
}

const CATEGORY_META = {
  project_dependency: { icon: "box", label: "프로젝트 의존성" },
  package_cache: { icon: "database", label: "패키지 캐시" },
  build_cache: { icon: "wrench", label: "빌드 캐시" },
  rust_build: { icon: "wrench", label: "Rust 빌드 산출물" },
  xcode_derived_data: { icon: "wrench", label: "Xcode 파생 데이터" },
  xcode_simulator: { icon: "phone", label: "Xcode 시뮬레이터" },
  xcode_device_support: { icon: "phone", label: "iOS/watchOS 기기 기호" },
  xcode_archives: { icon: "archive", label: "Xcode 아카이브" },
  docker_data: { icon: "layers", label: "Docker 캐시/데이터" },
  homebrew_cache: { icon: "database", label: "Homebrew 캐시" },
  cocoapods_cache: { icon: "database", label: "CocoaPods 캐시" },
  pip_cache: { icon: "database", label: "pip 캐시" },
  go_cache: { icon: "wrench", label: "Go 빌드 캐시" },
  maven_cache: { icon: "database", label: "Maven 라이브러리 캐시" },
  android_emulator: { icon: "phone", label: "Android 에뮬레이터" },
  app_cache: { icon: "window", label: "앱 캐시" },
  user_cache: { icon: "folder", label: "사용자 캐시" },
  local_ai_model: { icon: "chip", label: "로컬 AI 모델" },
  test_cache: { icon: "flask", label: "테스트 캐시" },
  tool_cache: { icon: "wrench", label: "도구 캐시" },
  python_cache: { icon: "code", label: "Python 캐시" },
  large_file: { icon: "file", label: "큰 파일" },
  old_download: { icon: "download", label: "오래된 다운로드" },
  installer_or_archive: { icon: "archive", label: "설치·압축 파일" },
};
const RISK_LABEL = { low: "낮은 위험", medium: "확인 필요", high: "높은 주의" };
const DIAGNOSTIC_STATUS = {
  ready: { label: "준비됨" },
  attention: { label: "확인 필요" },
  blocked: { label: "조치 필요" },
};
const DIAGNOSTIC_GROUPS = [
  ["protected", "보호 폴더 접근", "macOS가 관리하는 주요 사용자 폴더"],
  ["safety", "안전한 이동 경로", "격리와 휴지통 이동에 필요한 쓰기 권한"],
  ["environment", "앱 실행 환경", "런타임·Finder·로컬 서버 상태"],
];
const API_TOKEN =
  document.querySelector('meta[name="spacekeeper-api-token"]')?.content || "";

let lastScan = null;
let lastApps = null;
let lastQuarantine = [];
let activeScanJobId = null;
let visibleDashboardIds = new Set();
const selDash = new Set();
const selDup = new Set();
const selApps = new Set();
const selQ = new Set();

/* ---------- helpers ---------- */
function fmtBytes(v) {
  if (v == null) return "–";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let n = v;
  for (let i = 0; i < units.length; i++) {
    if (n < 1024 || i === units.length - 1) {
      return i === 0 ? `${n} B` : `${n.toFixed(1)} ${units[i]}`;
    }
    n /= 1024;
  }
}
function catMeta(cat) { return CATEGORY_META[cat] || { icon: "file", label: cat }; }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, kind, ms = 3600) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast" + (kind ? " " + kind : "");
  el.setAttribute("role", kind === "err" ? "alert" : "status");
  el.setAttribute("aria-live", kind === "err" ? "assertive" : "polite");
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (el.hidden = true), ms);
}

function syncGroupCheckbox(root, allSelector, itemSelector = "input[data-id]") {
  const all = root.querySelector(allSelector);
  const boxes = [...root.querySelectorAll(itemSelector)].filter((box) => !box.disabled);
  if (!all || !boxes.length) return;
  const checked = boxes.filter((box) => box.checked).length;
  all.checked = checked === boxes.length;
  all.indeterminate = checked > 0 && checked < boxes.length;
}

function wireDisclosure(card, selector) {
  const trigger = card.querySelector(selector);
  if (!trigger) return;
  trigger.addEventListener("click", () => {
    card.classList.toggle("open");
    trigger.setAttribute("aria-expanded", String(card.classList.contains("open")));
  });
}
async function api(path, opts = {}) {
  const headers = new Headers(opts.headers || {});
  headers.set("X-Spacekeeper-Token", API_TOKEN);
  const res = await fetch(path, {
    ...opts,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "요청을 처리하지 못했습니다");
  return data;
}
function finderRevealButton(
  actionId,
  label,
  scope = "visible",
  instanceToken = "",
) {
  const tokenAttribute = instanceToken
    ? ` data-reveal-token="${escapeHtml(instanceToken)}"`
    : "";
  return `
    <button class="entry-reveal" type="button"
      data-reveal="${escapeHtml(actionId)}"
      data-reveal-scope="${scope}"${tokenAttribute}
      title="Finder에서 보기: ${escapeHtml(label)}"
      aria-label="Finder에서 보기: ${escapeHtml(label)}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h6l1.5 2H20v9.5H4z" /><path d="M4 7.5V5h6l1.5 2H20v2.5" /></svg>
      <span>Finder에서 보기</span>
    </button>`;
}
function wireRevealButtons(root) {
  root.querySelectorAll("[data-reveal]").forEach((button) => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      button.classList.add("busy");
      try {
        const body = {
          action_id: button.dataset.reveal,
          scope: button.dataset.revealScope,
        };
        if (button.dataset.revealToken) {
          body.instance_token = button.dataset.revealToken;
        }
        await api("/api/reveal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        toast("Finder에서 항목 위치를 표시했습니다.", "ok");
      } catch (e) {
        toast(e.message, "err");
      } finally {
        button.disabled = false;
        button.classList.remove("busy");
      }
    });
  });
}
function closeToolMenu() {
  const pop = document.getElementById("tool-more-pop");
  const btn = document.getElementById("tool-more");
  if (pop) pop.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function wireToolMenu() {
  const btn = document.getElementById("tool-more");
  const pop = document.getElementById("tool-more-pop");
  if (!btn || !pop) return;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = pop.hidden;
    pop.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", (e) => {
    if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) closeToolMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeToolMenu();
  });
}

function exportLastScan() {
  if (!lastScan) return;
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    "-",
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
    String(now.getSeconds()).padStart(2, "0"),
  ].join("");
  const payload = {
    ...lastScan,
    schema_version: 1,
    exported_at: now.toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2) + "\n"], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `spacekeeper-scan-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast("분석 결과를 JSON 파일로 저장했습니다.", "ok");
}
const TR = (ko) => (window.t ? window.t(ko) : ko);
const isEn = () => Boolean(window.SKI18N && window.SKI18N.currentLang() === "en");
/** 일부만 잰 크기는 "이상", 아예 못 쟀으면 "측정 못 함". 0을 '없음'처럼 보이지 않게. */
function sizeLabel(human, bytes, partial) {
  if (!partial) return human;
  if (!Number(bytes)) return isEn() ? "Couldn't measure" : "측정 못 함";
  return isEn() ? `${human} or more` : `${human} 이상`;
}

function countLine(n, bytes) {
  return isEn() ? `${n} items · ${fmtBytes(bytes)}` : `${n}개 항목 · ${fmtBytes(bytes)}`;
}

/** OS confirm() 대신 앱 스타일의 확인 모달. boolean으로 resolve. */
function confirmDialog({ title, body, count, confirmLabel, danger }) {
  return new Promise((resolve) => {
    const modal = document.getElementById("confirm-modal");
    if (!modal || typeof modal.showModal !== "function") {
      resolve(confirm(`${TR(title)}\n\n${count ? count + "\n\n" : ""}${TR(body)}`));
      return;
    }
    modal.querySelector(".confirm-title").textContent = TR(title);
    const countEl = modal.querySelector(".confirm-count");
    countEl.textContent = count || "";
    countEl.hidden = !count;
    modal.querySelector(".confirm-body").textContent = TR(body);
    const ok = modal.querySelector(".confirm-ok");
    ok.textContent = TR(confirmLabel);
    ok.classList.toggle("danger", Boolean(danger));
    ok.classList.toggle("primary", !danger);
    const cancel = modal.querySelector(".confirm-cancel");
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      ok.onclick = cancel.onclick = modal.onclose = null;
      if (modal.open) modal.close();
      resolve(val);
    };
    ok.onclick = () => finish(true);
    cancel.onclick = () => finish(false);
    modal.onclose = () => finish(false);
    modal.showModal();
    cancel.focus();
  });
}

/** 확인 창에 덧붙일 iCloud 안내. 알아보지 못하면 안내 없이 진행한다. */
async function icloudNotice(ids) {
  try {
    const out = await api("/api/reclaim/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action_ids: ids }),
    });
    const n = out.icloud_synced || 0;
    if (!n) return "";
    return isEn()
      ? ` ${n} of them are in folders iCloud syncs (such as Desktop or Documents). Quarantining takes them out of iCloud Drive, so your other devices won't see them until you restore. If iCloud is busy, they're left where they are.`
      : ` 그중 ${n}개는 iCloud가 동기화하는 폴더(바탕화면·문서 등)에 있어요. 격리하면 iCloud Drive에서 빠져 다른 기기에서는 보이지 않고, 복원하면 다시 올라갑니다. iCloud가 바쁘면 옮기지 않고 그대로 둡니다.`;
  } catch {
    return "";
  }
}

/** 건너뛴 이유를 겹치지 않게 모은다. */
function skippedReasons(out) {
  const reasons = [...new Set((out.skipped || []).map((s) => TR(s.reason)).filter(Boolean))];
  return reasons.slice(0, 2).join(" ");
}

async function reclaimIds(ids, btn, label, selectedBytes = 0, title = "선택 항목을 격리할까요?") {
  if (!ids.length) return null;
  const base = TR("원래 위치에서 Spacekeeper 격리함으로 옮겨집니다. 저장 공간은 아직 늘지 않으며 언제든 복원할 수 있어요.");
  if (!(await confirmDialog({
    title,
    count: countLine(ids.length, selectedBytes),
    body: base + (await icloudNotice(ids)),
    confirmLabel: "격리하기",
  }))) return null;
  if (btn) { btn.disabled = true; btn.textContent = "안전하게 격리하는 중…"; }
  try {
    const out = await api("/api/reclaim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action_ids: ids, confirmed: true }),
    });
    let msg = isEn()
      ? `Quarantined ${out.moved_count} items · ${fmtBytes(out.quarantined_bytes)} held`
      : `${out.moved_count}개 항목을 격리했습니다 · ${fmtBytes(out.quarantined_bytes)} 보관 중`;
    if (out.skipped_count) {
      msg += isEn()
        ? ` · skipped ${out.skipped_count}`
        : ` · ${out.skipped_count}개는 제외했습니다`;
      const why = skippedReasons(out);
      if (why) msg += ` — ${why}`;
    }
    toast(msg, out.moved_count ? "ok" : "err", out.skipped_count ? 9000 : 3600);
    return out;
  } catch (e) {
    toast(e.message, "err");
    return null;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = label; }
  }
}

/* ---------- dashboard scan ---------- */
function resolvePath() {
  const preset = document.getElementById("preset").value;
  if (preset === "downloads") return "~/Downloads";
  if (preset === "home") return "~";
  if (preset === "desktop") return "~/Desktop";
  return document.getElementById("path-input").value.trim() || "~";
}

function scanTargetLabel() {
  const preset = document.getElementById("preset").value;
  if (preset === "downloads") return "다운로드 폴더";
  if (preset === "home") return "홈 폴더";
  if (preset === "desktop") return "데스크탑";
  return document.getElementById("path-input").value.trim() || "선택한 경로";
}

function updateScanCta() {
  document.getElementById("scan-btn-2").textContent = `${scanTargetLabel()} 분석하기`;
}

/* ---------- 즐겨찾는 위치 ---------- */
function currentScanPath() {
  const preset = document.getElementById("preset").value;
  if (preset === "downloads") return "~/Downloads";
  if (preset === "home") return "~";
  if (preset === "desktop") return "~/Desktop";
  return document.getElementById("path-input").value.trim();
}

function favLabel(path) {
  const clean = path.replace(/\/+$/, "");
  const name = clean.split("/").pop() || clean;
  return name === "" ? clean : name;
}

async function loadFavorites() {
  try {
    const data = await api("/api/favorites");
    renderFavorites(data.favorites || []);
  } catch (_) {
    renderFavorites([]);
  }
}

function renderFavorites(paths) {
  const list = document.getElementById("fav-list");
  if (!list) return;
  list.innerHTML = "";
  list.hidden = paths.length === 0;
  for (const path of paths) {
    const chip = document.createElement("span");
    chip.className = "fav-chip";
    chip.title = path;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "fav-chip-open";
    open.innerHTML =
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 17.9l-5.1 2.4 1-5.7-4.1-4 5.7-.8z"/></svg>` +
      `<span>${escapeHtml(favLabel(path))}</span>`;
    open.addEventListener("click", () => {
      const preset = document.getElementById("preset");
      preset.value = "custom";
      preset.dispatchEvent(new Event("change"));
      const input = document.getElementById("path-input");
      input.value = path;
      input.dispatchEvent(new Event("input"));
      runScan();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "fav-chip-remove";
    remove.setAttribute("aria-label", "즐겨찾기에서 제거");
    remove.textContent = "✕";
    remove.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        const data = await api("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "remove", path }),
        });
        renderFavorites(data.favorites || []);
      } catch (err) {
        toast(err.message, "err");
      }
    });
    chip.appendChild(open);
    chip.appendChild(remove);
    list.appendChild(chip);
  }
}

async function addCurrentFavorite() {
  const path = currentScanPath();
  if (!path) {
    toast("먼저 분석할 경로를 골라주세요.", "err");
    return;
  }
  try {
    const data = await api("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add", path }),
    });
    renderFavorites(data.favorites || []);
    toast("즐겨찾기에 추가했습니다.", "ok");
  } catch (err) {
    toast(err.message, "err");
  }
}

function setScanControlsBusy(busy) {
  document.getElementById("scan-btn").disabled = busy;
  document.getElementById("scan-btn-2").disabled = busy;
  document.getElementById("preset").disabled = busy;
  document.getElementById("opt-duplicates").disabled = busy;
  document.getElementById("exclude-input").disabled = busy;
  document.getElementById("path-input").disabled = busy ||
    document.getElementById("preset").value !== "custom";
}

function resetScanProgress(targetLabel) {
  document.getElementById("scanning-text").textContent =
    `${targetLabel} 저장 공간을 분석하는 중…`;
  document.getElementById("scan-progress-meta").textContent =
    "파일을 살펴보는 중이에요.";
  document.getElementById("scan-current-path").textContent =
    "분석할 경로를 준비하고 있어요.";
  document.getElementById("scan-phase-note").textContent =
    "분석은 파일을 변경하지 않아요.";
  const track = document.getElementById("scan-progress-track");
  track.classList.add("indeterminate");
  track.removeAttribute("aria-valuenow");
  document.getElementById("scan-progress-fill").style.width = "";
  const cancel = document.getElementById("cancel-scan");
  cancel.disabled = true;
  cancel.textContent = "분석 준비 중…";
}

function updateScanProgress(job, targetLabel) {
  const progress = job.progress || {};
  const phase = progress.phase || "scanning";
  const files = Number(progress.scanned_files || 0);
  const bytes = Number(progress.scanned_bytes || 0);
  const candidates = Number(progress.candidates_found || 0);
  const track = document.getElementById("scan-progress-track");
  const fill = document.getElementById("scan-progress-fill");
  const title = document.getElementById("scanning-text");
  const meta = document.getElementById("scan-progress-meta");
  const note = document.getElementById("scan-phase-note");

  if (job.status === "canceling") {
    title.textContent = "분석을 안전하게 멈추는 중…";
    note.textContent = "현재 파일 확인을 마치면 바로 중단합니다.";
  } else if (phase === "duplicates") {
    title.textContent = "파일 내용을 비교하는 중…";
    note.textContent = "크기가 같은 파일만 안전하게 비교하고 있어요.";
  } else if (phase === "finalizing") {
    title.textContent = "분석 결과를 정리하는 중…";
    note.textContent = "정리 후보와 주의도를 마지막으로 확인하고 있어요.";
  } else {
    title.textContent = `${targetLabel} 저장 공간을 분석하는 중…`;
    note.textContent = "분석은 파일을 변경하지 않아요.";
  }

  if (phase === "duplicates" && progress.duplicate_files_total) {
    const done = Number(progress.duplicate_files_done || 0);
    const total = Number(progress.duplicate_files_total);
    const percent = Math.min(100, Math.round(done / total * 100));
    track.classList.remove("indeterminate");
    track.setAttribute("aria-valuenow", String(percent));
    fill.style.width = `${percent}%`;
    meta.textContent = `중복 후보 ${done.toLocaleString()} / ${total.toLocaleString()}개 비교 · ` +
      `전체 ${files.toLocaleString()}개 파일`;
  } else if (phase === "finalizing") {
    track.classList.remove("indeterminate");
    track.setAttribute("aria-valuenow", "100");
    fill.style.width = "100%";
    meta.textContent = `${files.toLocaleString()}개 파일 · ${fmtBytes(bytes)} 확인 · ` +
      `후보 ${candidates.toLocaleString()}개`;
  } else {
    track.classList.add("indeterminate");
    track.removeAttribute("aria-valuenow");
    fill.style.width = "";
    meta.textContent = `${files.toLocaleString()}개 파일 · ${fmtBytes(bytes)} 확인 · ` +
      `후보 ${candidates.toLocaleString()}개`;
  }
  document.getElementById("scan-current-path").textContent =
    progress.current_path || "분석 경로를 확인하고 있어요.";
}

async function waitForScan(jobId, targetLabel) {
  while (activeScanJobId === jobId) {
    const job = await api(`/api/scan/status?job_id=${encodeURIComponent(jobId)}`);
    updateScanProgress(job, targetLabel);
    if (!["running", "canceling"].includes(job.status)) return job;
    await new Promise((resolve) => setTimeout(resolve, 180));
  }
  return null;
}

async function cancelScan() {
  if (!activeScanJobId) return;
  const button = document.getElementById("cancel-scan");
  button.disabled = true;
  button.textContent = "취소 요청 중…";
  try {
    const job = await api("/api/scan/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: activeScanJobId }),
    });
    updateScanProgress(job, scanTargetLabel());
  } catch (e) {
    button.disabled = false;
    button.textContent = "분석 취소";
    toast(e.message, "err");
  }
}

async function runScan() {
  if (activeScanJobId || document.getElementById("scan-btn").disabled) return;
  const path = resolvePath();
  const duplicates = document.getElementById("opt-duplicates").checked;
  const excluded = document.getElementById("exclude-input").value
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter(Boolean);
  const targetLabel = scanTargetLabel();
  const failure = document.getElementById("scan-failure");
  failure.hidden = true;
  document.getElementById("empty-state").hidden = true;
  document.getElementById("results").hidden = true;
  document.getElementById("scanning").hidden = false;
  resetScanProgress(targetLabel);
  setScanControlsBusy(true);

  try {
    const started = await api("/api/scan/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths: [path], duplicates, exclude: excluded }),
    });
    activeScanJobId = started.job_id;
    document.getElementById("cancel-scan").disabled = false;
    document.getElementById("cancel-scan").textContent = "분석 취소";
    updateScanProgress(started, targetLabel);
    const finished = await waitForScan(started.job_id, targetLabel);
    if (!finished) return;
    if (finished.status === "cancelled") {
      toast("분석을 취소했습니다. 파일은 변경되지 않았습니다.", "ok");
      return;
    }
    if (finished.status === "failed") {
      throw new Error(finished.error || "분석을 완료하지 못했습니다.");
    }
    const data = finished.result;
    lastScan = data;
    selDash.clear();
    selDup.clear();
    document.getElementById("result-search").value = "";
    document.getElementById("risk-filter").value = "all";
    renderResults(data);
    renderDuplicates();
  } catch (e) {
    const detail = e.message === "분석을 완료하지 못했습니다."
      ? "분석할 위치를 확인한 뒤 다시 시도하세요."
      : e.message;
    document.getElementById("scan-failure-detail").textContent = detail;
    document.getElementById("scan-previous-result").hidden = !lastScan;
    failure.hidden = false;
  } finally {
    activeScanJobId = null;
    setScanControlsBusy(false);
    document.getElementById("scanning").hidden = true;
    document.getElementById("results").hidden = !lastScan;
    document.getElementById("empty-state").hidden = Boolean(lastScan);
  }
}

function sumBytes(entries) { return entries.reduce((s, e) => s + e.allocated_bytes, 0); }

/* 큰 용량 숫자를 도넛 애니메이션과 함께 0→목표로 카운트업 */
function animateBytes(el, target) {
  if (!el) return;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !(target > 0)) { el.textContent = fmtBytes(target || 0); return; }
  const dur = 850;
  const start = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const token = (el.__animToken = (el.__animToken || 0) + 1);
  function frame(now) {
    if (el.__animToken !== token) return; // 새 스캔이 시작되면 이전 애니메이션 취소
    const t = Math.min(1, (now - start) / dur);
    el.textContent = fmtBytes(target * ease(t));
    if (t < 1) requestAnimationFrame(frame);
    else el.textContent = fmtBytes(target);
  }
  requestAnimationFrame(frame);
  // rAF가 스로틀·중단돼도(백그라운드 탭 등) 최종값은 반드시 찍히게 보증
  setTimeout(() => {
    if (el.__animToken === token) el.textContent = fmtBytes(target);
  }, dur + 150);
}

function renderResults(data) {
  const results = document.getElementById("results");
  results.hidden = false;
  const scope = (data.roots || []).join(" · ");
  const scopePath = document.getElementById("scan-result-path");
  scopePath.textContent = scope;
  scopePath.title = scope;
  document.getElementById("scan-result-scope").hidden = !scope;
  document.getElementById("hero-quarantine-note").hidden = !data.entries?.length;
  const permissionDenied = data.skipped?.permission_denied || 0;
  const partial = permissionDenied > 0;
  document.getElementById("scan-permission-status").textContent = partial
    ? `파일이나 폴더 ${permissionDenied.toLocaleString("ko-KR")}건을 확인하지 못했습니다.`
    : "";
  document.getElementById("scan-permission-note").hidden = !partial;

  // 후보도 중복도 없으면 "0 B"를 크게 띄우는 대신 그렇게 말한다.
  const clean = !(data.entries || []).length && !(data.duplicates || []).length;
  results.classList.toggle("is-clean", clean);
  const emptyTitle = partial ? "확인한 범위에 정리 후보 없음" : "정리 후보 없음";
  document.getElementById("hero-eyebrow").textContent = clean ? emptyTitle : "정리 후보 용량";
  const heroClean = document.getElementById("hero-clean");
  heroClean.hidden = !clean;
  heroClean.textContent = partial
    ? "접근할 수 있는 범위에서 정리할 만한 파일을 찾지 못했습니다."
    : "이 위치에서 정리할 만한 것을 찾지 못했습니다.";

  const usedRatio = data.disk.total ? data.disk.used / data.disk.total : 0;
  const circ = 2 * Math.PI * 52;
  const used = document.getElementById("donut-used");
  used.style.strokeDasharray = circ;
  used.style.strokeDashoffset = circ * (1 - usedRatio);
  document.getElementById("donut-free").textContent = fmtBytes(data.disk.free);
  animateBytes(document.getElementById("reclaimable-total"), data.review_bytes);

  const risk = data.by_risk;
  const total = (risk.low + risk.medium + risk.high) || 1;
  const bars = document.getElementById("risk-bars");
  bars.innerHTML = "";
  for (const r of ["low", "medium", "high"]) {
    if (!risk[r]) continue;
    const seg = document.createElement("div");
    seg.className = "risk-seg " + r;
    seg.style.width = (risk[r] / total * 100) + "%";
    bars.appendChild(seg);
  }
  // 구분점을 따로 두면 줄이 바뀔 때 점만 줄 끝에 남는다. 간격으로만 나눈다.
  const excludedMeta = data.skipped?.excluded_paths
    ? `<span>제외 경로 ${data.skipped.excluded_paths}건</span>`
    : "";
  const heroMeta = document.getElementById("hero-meta");
  heroMeta.innerHTML =
    (clean ? "" : ["low", "medium", "high"].map((r) =>
      `<span><span class="dot ${r}"></span>${RISK_LABEL[r]} ${fmtBytes(risk[r])}</span>`).join("")) +
    `<span class="meta-scan">파일 ${data.scanned_files.toLocaleString()}개 · ${data.duration.toFixed(1)}초</span>` +
    excludedMeta;

  renderFilteredResults();
}

function selectLowRisk() {
  if (!lastScan) return;
  const low = lastScan.entries.filter((e) => e.risk === "low");
  if (!low.length) {
    toast("선택할 낮은 위험 항목이 없습니다.", "err");
    return;
  }
  const added = low.filter((entry) => !selDash.has(entry.action_id));
  for (const entry of low) selDash.add(entry.action_id);
  renderFilteredResults();
  const actions = document.getElementById("actions-bar");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  actions.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  toast(
    added.length
      ? `낮은 위험 ${added.length}개를 선택했습니다. 목록을 확인한 뒤 격리하세요.`
      : "낮은 위험 항목이 이미 모두 선택되어 있습니다.",
    "ok",
  );
}

function renderFilteredResults() {
  if (!lastScan) return;
  const query = document.getElementById("result-search").value.trim().toLocaleLowerCase("ko-KR");
  const riskFilter = document.getElementById("risk-filter").value;
  const filtered = lastScan.entries.filter((entry) => {
    if (riskFilter !== "all" && entry.risk !== riskFilter) return false;
    if (!query) return true;
    return `${entry.path}\n${entry.reason}\n${catMeta(entry.category).label}`
      .toLocaleLowerCase("ko-KR")
      .includes(query);
  });

  const groups = {};
  for (const entry of filtered) (groups[entry.category] ||= []).push(entry);
  const sortMode = document.getElementById("result-sort")?.value || "size";
  const riskRank = { high: 0, medium: 1, low: 2 };
  const order = Object.keys(groups);
  if (sortMode === "name") {
    order.sort((a, b) => catMeta(a).label.localeCompare(catMeta(b).label, "ko-KR"));
  } else if (sortMode === "risk") {
    order.sort((a, b) =>
      (riskRank[groups[a][0].risk] - riskRank[groups[b][0].risk]) ||
      (sumBytes(groups[b]) - sumBytes(groups[a])));
  } else {
    order.sort((a, b) => sumBytes(groups[b]) - sumBytes(groups[a]));
  }

  const list = document.getElementById("category-list");
  list.innerHTML = "";
  visibleDashboardIds = new Set(filtered.map((entry) => entry.action_id));
  const hiddenSelected = [...selDash].filter(
    (actionId) => !visibleDashboardIds.has(actionId),
  ).length;
  let filterSummary = `전체 ${lastScan.entries.length}개 중 ${filtered.length}개 표시`;
  if (lastScan.omitted_entries) {
    filterSummary += ` · 분석 한도 밖 ${lastScan.omitted_entries}개`;
  }
  if (hiddenSelected) filterSummary += ` · 숨겨진 선택 ${hiddenSelected}개`;
  document.getElementById("result-filter-summary").textContent = filterSummary;
  if (!filtered.length) {
    if (!lastScan.entries.length) {
      // 걸러서 없는 게 아니라 처음부터 후보가 없는 경우
      const isHome = resolvePath() === "~";
      list.innerHTML = `
        <div class="clean-card">
          <p>공간이 어디에 쓰였는지는 디스크 지도나 시스템 데이터에서 더 살펴볼 수 있습니다.</p>
          <div class="clean-actions">
            ${isHome ? "" : `<button class="btn primary" type="button" data-clean="home">홈 폴더 전체 분석하기</button>`}
            <button class="btn ghost" type="button" data-clean="systemdata">시스템 데이터 살펴보기</button>
            <button class="btn ghost" type="button" data-clean="spacetree">디스크 지도 보기</button>
          </div>
        </div>`;
      list.querySelector('[data-clean="home"]')?.addEventListener("click", () => {
        const preset = document.getElementById("preset");
        preset.value = "home";
        preset.dispatchEvent(new Event("change"));
        document.getElementById("scan-btn").click();
      });
      list.querySelector('[data-clean="systemdata"]').addEventListener("click", () => switchView("systemdata"));
      list.querySelector('[data-clean="spacetree"]').addEventListener("click", () => switchView("spacetree"));
    } else {
      list.innerHTML = `<div class="q-empty">현재 검색과 필터 조건에 맞는 항목이 없습니다.</div>`;
    }
  }
  const maxCat = Math.max(1, ...order.map((cat) => sumBytes(groups[cat])));
  for (const cat of order) list.appendChild(renderCategory(cat, groups[cat], maxCat));
  updateDashSelection();
}

function renderCategory(cat, entries, maxCat = 1) {
  const meta = catMeta(cat);
  const risk = entries[0].risk;
  const catBytes = sumBytes(entries);
  const pct = Math.max(7, Math.round((catBytes / maxCat) * 100));
  const bodyId = `cat-body-${cat.replace(/[^a-z0-9_-]/gi, "-")}`;
  const el = document.createElement("div");
  el.className = "card";
  el.dataset.cat = cat;
  const rows = entries.map((e) => `
    <div class="entry">
      <label class="entry-select">
        <input type="checkbox" data-id="${e.action_id}" ${selDash.has(e.action_id) ? "checked" : ""} />
        <span class="entry-main">
          <span class="entry-path" title="${escapeHtml(e.path)}">${escapeHtml(e.path)}</span>
          <span class="entry-reason">${escapeHtml(e.reason)}</span>
        </span>
      </label>
      ${finderRevealButton(e.action_id, e.name || e.path)}
      <span class="entry-size">${e.allocated_human}</span>
    </div>`).join("");
  el.innerHTML = `
    <button type="button" class="cat-head" aria-expanded="${risk === "low"}" aria-controls="${bodyId}"
      aria-label="${escapeHtml(meta.label)} · ${entries.length}개 · ${fmtBytes(catBytes)} · ${RISK_LABEL[risk]}">
      <span class="cat-icon" aria-hidden="true">${skIcon(meta.icon)}</span>
      <span class="cat-labels"><span class="cat-title">${meta.label}</span><span class="cat-sub">${entries.length}개 항목을 확인하세요</span></span>
      <span class="cat-track" aria-hidden="true"><span style="width:${pct}%"></span></span>
      <span class="cat-size"><b>${fmtBytes(catBytes)}</b><span class="badge ${risk}">${RISK_LABEL[risk]}</span><span class="cat-caret">›</span></span>
    </button>
    <div class="cat-body" id="${bodyId}">
      <div class="cat-selectall"><label class="chk"><input type="checkbox" class="cat-all" /> 이 그룹 모두 선택</label></div>
      ${rows}
    </div>`;
  if (risk === "low") el.classList.add("open");
  wireDisclosure(el, ".cat-head");
  el.querySelectorAll("input[data-id]").forEach((cb) => {
    if (cb.checked) selDash.add(cb.dataset.id);
    cb.addEventListener("change", () => {
      cb.checked ? selDash.add(cb.dataset.id) : selDash.delete(cb.dataset.id);
      updateDashSelection();
    });
  });
  const all = el.querySelector(".cat-all");
  syncGroupCheckbox(el, ".cat-all");
  all.addEventListener("change", () => {
    all.indeterminate = false;
    el.querySelectorAll("input[data-id]").forEach((cb) => {
      cb.checked = all.checked;
      cb.checked ? selDash.add(cb.dataset.id) : selDash.delete(cb.dataset.id);
    });
    updateDashSelection();
  });
  wireRevealButtons(el);
  return el;
}

function updateDashSelection() {
  if (!lastScan) return;
  const chosen = lastScan.entries.filter((e) => selDash.has(e.action_id));
  const hidden = chosen.filter((entry) => !visibleDashboardIds.has(entry.action_id));
  document.getElementById("actions-bar").hidden = chosen.length === 0;
  document.getElementById("selection-summary").textContent =
    `${chosen.length}개 · ${fmtBytes(sumBytes(chosen))} 선택` +
    (hidden.length ? ` · 현재 숨겨진 항목 ${hidden.length}개 포함` : "");
  document.querySelectorAll("#category-list .card").forEach((card) => {
    syncGroupCheckbox(card, ".cat-all");
  });
}

/* ---------- duplicates ---------- */
function renderDuplicates() {
  const list = document.getElementById("dup-list");
  const summary = document.getElementById("dup-summary");
  list.innerHTML = "";
  selDup.clear();
  document.getElementById("dup-share-note").hidden = true;
  document.getElementById("dup-share-all").hidden = true;
  if (!lastScan) {
    list.innerHTML = `<div class="q-empty">먼저 ‘공간 요약’에서 분석을 시작하세요.</div>`;
    summary.textContent = "";
    document.getElementById("dup-actions").hidden = true;
    return;
  }
  const dups = lastScan.duplicates || [];
  if (!dups.length) {
    const hint = document.getElementById("opt-duplicates").checked
      ? "내용이 완전히 같은 파일을 찾지 못했습니다."
      : "‘공간 요약’에서 ‘중복 파일도 찾기’를 켜고 다시 분석하세요.";
    list.innerHTML = `<div class="q-empty">${hint}</div>`;
    summary.textContent = "";
    document.getElementById("dup-actions").hidden = true;
    return;
  }
  const reclaimable = dups.reduce((sum, g) => sum + Number(g.reclaimable_bytes || 0), 0);
  summary.textContent = `${dups.length}개 그룹 · 최대 ${reclaimable ? fmtBytes(reclaimable) : "0 B"} 정리 가능`;
  const shareable = dups.filter((g) => !g.shared_already);
  const shareAll = document.getElementById("dup-share-all");
  shareAll.hidden = shareable.length < 2;
  shareAll.onclick = () => shareGroups(shareable, shareAll);
  document.getElementById("dup-share-note").hidden = false;
  for (const group of dups) {
    const el = document.createElement("div");
    el.className = "card dup-group";
    const rows = group.files.map((f) => `
      <div class="entry">
        <label class="entry-select">
          <input type="checkbox" data-id="${f.action_id}" ${f.keep ? "disabled" : ""} />
          <span class="entry-main">
            <span class="entry-path" title="${escapeHtml(f.path)}">${escapeHtml(f.path)}</span>
            ${f.keep ? `<span class="entry-reason dup-keep">기본 보관 · 이 화면에서는 선택할 수 없어요</span>` : `<span class="entry-reason">내용이 같은 중복본</span>`}
          </span>
        </label>
        ${finderRevealButton(f.action_id, f.name || f.path)}
      </div>`).join("");
    const en = isEn();
    const headline = group.shared_already
      ? (en ? `${group.files.length} files of ${group.each_human}` : `${group.each_human} 파일 ${group.files.length}개`)
      : (en ? `${group.files.length} files of ${group.each_human} · ${group.reclaimable_human} reclaimable`
            : `${group.each_human} 파일 ${group.files.length}개 · ${group.reclaimable_human} 정리 가능`);
    el.classList.toggle("is-shared", Boolean(group.shared_already));
    el.innerHTML = `
      <div class="dup-group-head">
        <span>${escapeHtml(headline)}</span>
        ${group.shared_already
          ? `<span class="badge low dup-shared-badge">${escapeHtml(en ? "Already sharing space" : "이미 공간을 함께 씁니다")}</span>`
          : `<button class="btn ghost small dup-share" type="button">${escapeHtml(en ? "Share space" : "공간만 합치기")}</button>`}
        <label class="chk"><input type="checkbox" class="dup-all" /> 보관본 제외 모두 선택</label>
      </div>
      ${rows}`;
    el.querySelector(".dup-share")?.addEventListener("click", (event) =>
      shareGroups([group], event.currentTarget));
    el.querySelectorAll("input[data-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        cb.checked ? selDup.add(cb.dataset.id) : selDup.delete(cb.dataset.id);
        syncGroupCheckbox(el, ".dup-all");
        updateDupSelection();
      });
    });
    const dupAll = el.querySelector(".dup-all");
    dupAll.addEventListener("change", () => {
      el.querySelectorAll("input[data-id]:not(:disabled)").forEach((cb) => {
        cb.checked = dupAll.checked;
        cb.checked ? selDup.add(cb.dataset.id) : selDup.delete(cb.dataset.id);
      });
      dupAll.indeterminate = false;
      updateDupSelection();
    });
    wireRevealButtons(el);
    list.appendChild(el);
  }
  updateDupSelection();
}

/** 내용이 같은 파일들이 공간을 함께 쓰게 한다. 파일은 제자리에 남는다. */
async function shareGroups(groups, button) {
  if (!groups.length) return;
  const en = isEn();
  const files = groups.reduce((n, g) => n + g.files.length, 0);
  const bytes = groups.reduce((n, g) => n + Number(g.reclaimable_bytes || 0), 0);
  if (!(await confirmDialog({
    title: en ? "Share space between these files?" : "이 파일들의 공간을 합칠까요?",
    count: en ? `${files} files · about ${fmtBytes(bytes)}` : `파일 ${files}개 · 약 ${fmtBytes(bytes)}`,
    body: en
      ? "Every file stays where it is, with the same name and contents. They will share one copy on disk, so the space is freed right away. If you later change one of them, only the changed part is stored separately. Nothing is moved to Quarantine, so there is nothing to restore."
      : "파일은 모두 제자리에 같은 이름·같은 내용으로 남습니다. 디스크에서 한 벌을 함께 쓰게 되어 공간이 바로 생깁니다. 나중에 어느 하나를 고치면 고친 부분만 따로 저장됩니다. 격리함으로 옮기는 것이 없으므로 복원할 것도 없습니다.",
    confirmLabel: en ? "Share space" : "공간 합치기",
  }))) return;
  const label = button.textContent;
  button.disabled = true;
  button.textContent = en ? "Sharing…" : "합치는 중…";
  try {
    const out = await api("/api/share-space", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        confirmed: true,
        groups: groups.map((g) => ({
          keep: g.files.find((f) => f.keep)?.action_id || g.files[0].action_id,
          others: g.files.filter((f) => !f.keep).map((f) => f.action_id),
        })),
      }),
    });
    // 다 합쳐진 그룹은 '이미 함께 씀'으로 바꿔 다시 그린다.
    const skippedPaths = new Set((out.skipped || []).map((item) => item.path));
    for (const g of groups) {
      if (g.files.every((f) => f.keep || !skippedPaths.has(f.path))) {
        g.shared_already = true;
        g.unique_copies = 1;
        g.reclaimable_bytes = 0;
        g.reclaimable_human = fmtBytes(0);
      }
    }
    let msg = en
      ? `${out.shared_count} files now share space · ${out.freed_human} freed`
      : `파일 ${out.shared_count}개가 공간을 함께 씁니다 · ${out.freed_human} 확보`;
    if (out.skipped_count) {
      msg += en ? ` · skipped ${out.skipped_count}` : ` · ${out.skipped_count}개는 건너뜀`;
      const why = skippedReasons(out);
      if (why) msg += ` — ${why}`;
    }
    toast(msg, out.shared_count || !out.skipped_count ? "ok" : "err", out.skipped_count ? 9000 : 4200);
    renderDuplicates();
  } catch (e) {
    toast(e.message, "err");
    button.disabled = false;
    button.textContent = label;
  }
}

function updateDupSelection() {
  document.getElementById("dup-actions").hidden = selDup.size === 0;
  document.getElementById("dup-selection").textContent = selDup.size
    ? `${selDup.size}개 · ${fmtBytes(bytesForIds([...selDup]))} 선택`
    : "선택한 항목 없음";
}

/* ---------- apps ---------- */
async function loadApps() {
  const list = document.getElementById("apps-list");
  list.innerHTML = `<div class="q-empty is-loading">설치된 앱과 관련 파일을 분석하는 중…</div>`;
  try {
    const data = await api("/api/apps");
    lastApps = data;
    selApps.clear();
    renderApps(data);
  } catch (e) {
    selApps.clear();
    updateAppsSelection();
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

function renderApps(data) {
  const list = document.getElementById("apps-list");
  list.innerHTML = "";
  if (!data.apps.length) {
    updateAppsSelection();
    list.innerHTML = `<div class="q-empty">표시할 앱이 없습니다.</div>`;
    return;
  }
  for (const app of data.apps) {
    const el = document.createElement("div");
    el.className = "card";
    const initial = escapeHtml(app.name.slice(0, 1).toUpperCase());
    const appBodyId = `app-body-${String(app.app_action_id).replace(/[^a-z0-9_-]/gi, "-")}`;
    const appSize = sizeLabel(app.app_human, app.app_bytes, app.app_partial);
    const leftoverSize = app.leftovers.length
      ? sizeLabel(app.leftover_human, app.leftover_bytes, app.leftover_partial)
      : app.leftover_human;
    // 합계는 일부라도 못 잰 곳이 있으면 "이상". 앱 본체는 재었으니 "측정 못 함"은 아니다.
    const totalSize = app.total_partial
      ? (isEn() ? `${app.total_human} or more` : `${app.total_human} 이상`)
      : app.total_human;
    const leftoverRows = app.leftovers.map((f) => `
      <div class="entry">
        <label class="entry-select">
          <input type="checkbox" data-id="${f.action_id}" data-app="${app.app_action_id}" />
          <span class="entry-main"><span class="entry-path" title="${escapeHtml(f.path)}">${escapeHtml(f.path)}</span>
            <span class="entry-reason">잔여 파일</span></span>
        </label>
        ${finderRevealButton(f.action_id, f.name || f.path)}
        <span class="entry-size">${escapeHtml(sizeLabel(f.allocated_human, f.allocated_bytes, f.partial))}</span>
      </div>`).join("");
    el.innerHTML = `
      <button type="button" class="app-head" aria-expanded="false" aria-controls="${appBodyId}"
        aria-label="${escapeHtml(app.name)} · ${isEn() ? "total" : "전체"} ${escapeHtml(totalSize)} · ${isEn() ? `${app.leftovers.length} related files` : `관련 파일 ${app.leftovers.length}개`}">
        <span class="app-icon" aria-hidden="true" data-app-path="${escapeHtml(app.path)}">${initial}</span>
        <span><span class="app-name">${escapeHtml(app.name)}</span>
          <span class="app-sub">${escapeHtml(isEn()
            ? `App ${appSize} · leftovers ${leftoverSize} · ${app.leftovers.length} files`
            : `앱 ${appSize} · 잔여 ${leftoverSize} · ${app.leftovers.length}개 파일`)}</span></span>
        <span class="cat-size"><b>${escapeHtml(totalSize)}</b><span class="cat-caret">›</span></span>
      </button>
      <div class="cat-body" id="${appBodyId}">
        <div class="cat-selectall"><label class="chk"><input type="checkbox" class="app-all" data-app="${app.app_action_id}" /> 앱과 잔여 파일 모두 선택</label></div>
        <div class="entry">
          <label class="entry-select">
            <input type="checkbox" data-id="${app.app_action_id}" data-app="${app.app_action_id}" />
            <span class="entry-main"><span class="entry-path">${escapeHtml(app.path)}</span>
              <span class="entry-reason">응용 프로그램 본체</span></span>
          </label>
          ${finderRevealButton(app.app_action_id, app.name)}
          <span class="entry-size">${escapeHtml(appSize)}</span>
        </div>
        ${leftoverRows}
      </div>`;
    wireDisclosure(el, ".app-head");
    el.querySelectorAll("input[data-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        cb.checked ? selApps.add(cb.dataset.id) : selApps.delete(cb.dataset.id);
        syncAppAll(el);
        updateAppsSelection();
      });
    });
    const appAll = el.querySelector(".app-all");
    appAll.addEventListener("change", () => {
      appAll.indeterminate = false;
      el.querySelectorAll("input[data-id]").forEach((cb) => {
        cb.checked = appAll.checked;
        cb.checked ? selApps.add(cb.dataset.id) : selApps.delete(cb.dataset.id);
      });
      updateAppsSelection();
    });
    wireRevealButtons(el);
    list.appendChild(el);
  }
  updateAppsSelection();
  loadAppIcons(list);
}

/** 앱의 진짜 아이콘을 받아 첫 글자 자리에 넣는다. 못 받으면 첫 글자가 그대로 남는다.
    img 태그는 인증 헤더를 못 보내므로 fetch로 받아 data: 주소로 바꾼다(CSP가 허용). */
const appIconCache = new Map();
async function loadAppIcons(root) {
  for (const slot of root.querySelectorAll(".app-icon[data-app-path]")) {
    const path = slot.dataset.appPath;
    try {
      if (!appIconCache.has(path)) {
        const res = await fetch(`/api/app-icon?path=${encodeURIComponent(path)}`, {
          headers: { "X-Spacekeeper-Token": API_TOKEN },
          credentials: "same-origin",
        });
        if (!res.ok) { appIconCache.set(path, null); continue; }
        const blob = await res.blob();
        appIconCache.set(path, await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        }));
      }
      const url = appIconCache.get(path);
      if (!url || !slot.isConnected) continue;
      const img = document.createElement("img");
      img.alt = "";
      img.src = url;
      slot.textContent = "";
      slot.classList.add("has-img");
      slot.appendChild(img);
    } catch {
      /* 첫 글자를 그대로 둔다 */
    }
  }
}

function syncAppAll(card) {
  syncGroupCheckbox(card, ".app-all");
}

function updateAppsSelection() {
  document.getElementById("apps-actions").hidden = selApps.size === 0;
  document.getElementById("apps-selection").textContent = selApps.size
    ? `${selApps.size}개 · ${fmtBytes(bytesForIds([...selApps]))} 선택`
    : "선택한 항목 없음";
}

function bytesForIds(ids) {
  const wanted = new Set(ids);
  const sizes = new Map();
  for (const entry of lastScan?.entries || []) {
    sizes.set(entry.action_id, entry.allocated_bytes || 0);
  }
  for (const group of lastScan?.duplicates || []) {
    for (const file of group.files) sizes.set(file.action_id, group.each_bytes || 0);
  }
  for (const app of lastApps?.apps || []) {
    sizes.set(app.app_action_id, app.app_bytes || 0);
    for (const file of app.leftovers) {
      sizes.set(file.action_id, file.allocated_bytes || 0);
    }
  }
  return [...wanted].reduce((total, id) => total + (sizes.get(id) || 0), 0);
}

/* ---------- quarantine ---------- */
function formatQuarantinedAt(timestamp) {
  if (!timestamp) return "시각 정보 없음";
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp * 1000));
}

function filteredQuarantineItems() {
  const query = document.getElementById("q-search").value.trim().toLocaleLowerCase("ko-KR");
  if (!query) return lastQuarantine;
  return lastQuarantine.filter((item) =>
    item.original_path.toLocaleLowerCase("ko-KR").includes(query));
}

/** 격리 항목의 아이콘: 폴더인지, 파일이면 어떤 종류인지. */
const Q_EXT_ICON = {
  mov: "film", mp4: "film", mkv: "film", avi: "film", m4v: "film",
  png: "image", jpg: "image", jpeg: "image", heic: "image", gif: "image", psd: "image",
  zip: "archive", tar: "archive", gz: "archive", tgz: "archive", "7z": "archive", rar: "archive", xip: "archive",
  dmg: "disk", iso: "disk", img: "disk", pkg: "box",
  pdf: "doc", docx: "doc", pages: "doc", xlsx: "doc", pptx: "doc", key: "doc", hwp: "doc",
  plist: "wrench", app: "window",
};
function quarantineIcon(item) {
  const name = (item.original_path || "").split("/").pop() || "";
  const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  if (Q_EXT_ICON[ext]) return Q_EXT_ICON[ext];
  return /director|cache|folder/.test(item.kind || "") ? "folder" : "file";
}

/** 홈 폴더를 ~로 줄인 상위 경로. 홈 경로는 서버가 알려준 값만 쓴다. */
let quarantineHome = "";
function shortParent(path) {
  const parts = path.split("/");
  parts.pop();
  const parent = parts.join("/") || "/";
  if (quarantineHome && (parent === quarantineHome || parent.startsWith(quarantineHome + "/"))) {
    return "~" + parent.slice(quarantineHome.length);
  }
  return parent;
}

/** "3일 전" 같은 상대 시각. 정확한 시각은 title로 준다. */
function relativeTime(timestamp) {
  if (!timestamp) return isEn() ? "time unknown" : "시각 정보 없음";
  const diff = timestamp - Date.now() / 1000;
  const rtf = new Intl.RelativeTimeFormat(isEn() ? "en" : "ko", { numeric: "auto" });
  const abs = Math.abs(diff);
  if (abs < 60) return isEn() ? "just now" : "방금";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
  if (abs < 86400 * 365) return rtf.format(Math.round(diff / (86400 * 30)), "month");
  return rtf.format(Math.round(diff / (86400 * 365)), "year");
}

/** 최근순으로 볼 때 묶는 날짜 구간. */
function quarantineBucket(timestamp) {
  const en = isEn();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000;
  if (timestamp >= startOfToday) return en ? "Today" : "오늘";
  if (timestamp >= startOfToday - 86400) return en ? "Yesterday" : "어제";
  if (timestamp >= startOfToday - 86400 * 6) return en ? "This week" : "이번 주";
  if (timestamp >= startOfToday - 86400 * 30) return en ? "This month" : "이번 달";
  return en ? "Earlier" : "그 전";
}

function renderQuarantine() {
  const list = document.getElementById("quarantine-list");
  const tools = document.getElementById("q-tools");
  const overview = document.getElementById("q-overview");
  const en = isEn();
  const totalBytes = lastQuarantine.reduce(
    (total, item) => total + item.allocated_bytes,
    0,
  );
  document.getElementById("q-summary").textContent = "";
  document.getElementById("q-summary").hidden = true;
  tools.hidden = lastQuarantine.length === 0;
  overview.hidden = lastQuarantine.length === 0;

  if (!lastQuarantine.length) {
    list.innerHTML = `
      <div class="q-empty q-empty-rich">
        <span class="q-empty-icon" aria-hidden="true">${skIcon("archive")}</span>
        <b>격리함이 비어 있습니다</b>
        <span>정리할 항목을 격리하면 여기에 보관됩니다. 언제든 원래 자리로 되돌릴 수 있습니다.</span>
        <button class="btn primary" type="button" data-go-dashboard>공간 요약으로 가기</button>
      </div>`;
    list.querySelector("[data-go-dashboard]").addEventListener("click", () => switchView("dashboard"));
    updateQSelection();
    return;
  }

  // 맨 위: 지금 얼마를 보관 중인지, 공간이 생기려면 무엇이 남았는지
  overview.innerHTML = `
    <div class="q-overview-main">
      <span class="q-overview-num">${escapeHtml(fmtBytes(totalBytes))}</span>
      <span class="q-overview-sub">${escapeHtml(en
        ? `held in ${lastQuarantine.length} item${lastQuarantine.length === 1 ? "" : "s"}`
        : `보관 중 · 항목 ${lastQuarantine.length}개`)}</span>
    </div>
    <ol class="q-steps" aria-label="${escapeHtml(en ? "How space gets freed" : "공간이 생기는 순서")}">
      <li class="is-here"><b>${escapeHtml(en ? "Quarantine" : "격리함")}</b><span>${escapeHtml(en ? "Here now. Disk space hasn't changed." : "지금 여기. 디스크 공간은 그대로입니다.")}</span></li>
      <li><b>${escapeHtml(en ? "Trash" : "휴지통")}</b><span>${escapeHtml(en ? "Send what you're sure about." : "확신하는 것만 보냅니다.")}</span></li>
      <li><b>${escapeHtml(en ? "Empty the Trash" : "휴지통 비우기")}</b><span>${escapeHtml(en ? "Only then is the space free." : "그때 공간이 생깁니다.")}</span></li>
    </ol>`;

  const sortMode = document.getElementById("q-sort")?.value || "recent";
  const filtered = filteredQuarantineItems().slice().sort((x, y) =>
    sortMode === "size"
      ? y.allocated_bytes - x.allocated_bytes
      : (y.quarantined_at || 0) - (x.quarantined_at || 0));
  if (!filtered.length) {
    list.innerHTML = `<div class="q-empty">검색한 경로와 일치하는 항목이 없습니다.</div>`;
    updateQSelection();
    return;
  }

  const biggest = Math.max(1, ...lastQuarantine.map((item) => item.allocated_bytes));
  list.innerHTML = "";
  let bucket = null;
  for (const item of filtered) {
    if (sortMode === "recent") {
      const next = quarantineBucket(item.quarantined_at || 0);
      if (next !== bucket) {
        bucket = next;
        const head = document.createElement("h2");
        head.className = "q-group";
        head.textContent = bucket;
        list.appendChild(head);
      }
    }
    const el = document.createElement("div");
    el.className = "q-item";
    const actionId = escapeHtml(item.action_id);
    const name = item.original_path.split("/").pop() || item.original_path;
    const barPct = Math.max(1.5, (item.allocated_bytes / biggest) * 100);
    el.innerHTML = `
      <input class="q-check" type="checkbox" data-q-id="${actionId}"
        aria-label="격리 항목 선택: ${escapeHtml(item.original_path)}"
        ${selQ.has(item.action_id) ? "checked" : ""} />
      <span class="q-icon" aria-hidden="true">${skIcon(quarantineIcon(item))}</span>
      <span class="q-main">
        <span class="q-name" title="${escapeHtml(item.original_path)}">${escapeHtml(name)}</span>
        <span class="q-from" title="${escapeHtml(item.original_path)}">${escapeHtml(shortParent(item.original_path))}</span>
        <span class="q-bar" aria-hidden="true"><span style="width:${barPct}%"></span></span>
      </span>
      <span class="q-num">
        <b>${escapeHtml(fmtBytes(item.allocated_bytes))}</b>
        <span title="${escapeHtml(formatQuarantinedAt(item.quarantined_at))}">${escapeHtml(relativeTime(item.quarantined_at))}</span>
      </span>
      ${finderRevealButton(
        item.action_id,
        item.original_path,
        "quarantine",
        item.instance_token,
      )}
      <button class="btn ghost small" type="button" data-restore="${actionId}"
        aria-label="원래 위치로 복원: ${escapeHtml(item.original_path)}">원래 위치로</button>`;
    el.querySelector("[data-q-id]").addEventListener("change", (event) => {
      event.currentTarget.checked ? selQ.add(item.action_id) : selQ.delete(item.action_id);
      el.classList.toggle("is-selected", event.currentTarget.checked);
      updateQSelection();
    });
    el.classList.toggle("is-selected", selQ.has(item.action_id));
    el.querySelector("[data-restore]").addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await api("/api/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action_id: item.action_id,
            instance_token: item.instance_token,
          }),
        });
        toast("원래 위치로 복원했습니다.", "ok");
        await loadQuarantine();
      } catch (e) {
        toast(e.message, "err");
        button.disabled = false;
      }
    });
    wireRevealButtons(el);
    list.appendChild(el);
  }
  updateQSelection();
}

function updateQSelection() {
  const selected = lastQuarantine.filter((item) => selQ.has(item.action_id));
  const selectedBytes = selected.reduce(
    (total, item) => total + item.allocated_bytes,
    0,
  );
  const visibleIds = new Set(
    filteredQuarantineItems().map((item) => item.action_id),
  );
  const hiddenSelected = selected.filter(
    (item) => !visibleIds.has(item.action_id),
  ).length;
  document.getElementById("q-selection").textContent = selected.length
    ? `${selected.length}개 · ${fmtBytes(selectedBytes)} 선택` +
      (hiddenSelected ? ` · 현재 숨겨진 항목 ${hiddenSelected}개 포함` : "")
    : "선택한 항목 없음";
  document.getElementById("empty-q").disabled = selected.length === 0;

  const visible = filteredQuarantineItems();
  const selectAll = document.getElementById("q-select-all");
  const selectedVisible = visible.filter((item) => selQ.has(item.action_id)).length;
  selectAll.checked = visible.length > 0 && selectedVisible === visible.length;
  selectAll.indeterminate = selectedVisible > 0 && selectedVisible < visible.length;
}

async function loadQuarantine() {
  const list = document.getElementById("quarantine-list");
  list.innerHTML = `<div class="q-empty is-loading">불러오는 중…</div>`;
  try {
    const data = await api("/api/quarantine");
    lastQuarantine = data.items;
    quarantineHome = data.home || "";
    selQ.clear();
    renderQuarantine();
  } catch (e) {
    lastQuarantine = [];
    selQ.clear();
    document.getElementById("q-summary").textContent = "";
    document.getElementById("q-tools").hidden = true;
    updateQSelection();
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

async function emptyQuarantine() {
  const selected = lastQuarantine.filter((item) => selQ.has(item.action_id));
  if (!selected.length) return;
  const selectedBytes = selected.reduce(
    (total, item) => total + item.allocated_bytes,
    0,
  );
  if (!(await confirmDialog({
    title: "휴지통으로 보낼까요?",
    count: countLine(selected.length, selectedBytes),
    body: "Finder에서 휴지통을 비우기 전까지는 복구할 수 있으며, 비운 뒤에야 실제 여유 공간이 늘어납니다.",
    confirmLabel: "휴지통으로 보내기",
    danger: true,
  }))) return;
  const button = document.getElementById("empty-q");
  button.disabled = true;
  button.textContent = "휴지통으로 보내는 중…";
  try {
    const out = await api("/api/empty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: selected.map((item) => ({
          action_id: item.action_id,
          instance_token: item.instance_token,
        })),
        confirmed: true,
      }),
    });
    toast(`${out.count}개 항목을 휴지통으로 보냈습니다. Finder에서 비우면 공간이 확보됩니다.`, "ok");
    await loadQuarantine();
  } catch (e) {
    toast(e.message, "err");
    await loadQuarantine();
  } finally {
    button.textContent = "선택 항목 휴지통으로";
    updateQSelection();
  }
}

/* ---------- environment diagnostics ---------- */
function diagnosticCard(check) {
  const status = DIAGNOSTIC_STATUS[check.status] || DIAGNOSTIC_STATUS.attention;
  const path = check.path
    ? `<div class="diag-path" title="${escapeHtml(check.path)}">${escapeHtml(check.path)}</div>`
    : "";
  return `
    <article class="diag-card ${escapeHtml(check.status)}">
      <div class="diag-card-title">
        <i aria-hidden="true"></i>
        <b>${escapeHtml(check.label)}</b>
        <span class="diag-status">${status.label}</span>
      </div>
      <p class="diag-detail">${escapeHtml(check.detail)}</p>
      ${path}
    </article>`;
}

function renderDiagnostics(data) {
  const overview = document.getElementById("diagnostics-overview");
  const overviewCopy = {
    ready: ["현재 실행 환경이 준비됐습니다.", "주요 폴더와 안전 기능을 사용할 수 있습니다."],
    attention: ["확인할 항목이 있습니다.", "폴더 생성 여부나 실행 환경 안내를 확인해주세요."],
    blocked: ["권한 또는 환경 조치가 필요해요.", "조치 필요 항목을 확인한 뒤 다시 점검해주세요."],
  }[data.overall_status];
  const checkedAt = new Date(data.checked_at).toLocaleString("ko-KR", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  overview.className = `diagnostics-overview ${data.overall_status}`;
  overview.setAttribute("aria-busy", "false");
  overview.innerHTML = `
    <div class="diag-overview-icon" aria-hidden="true"></div>
    <div>
      <div class="diag-overview-kicker">현재 실행 환경 · ${escapeHtml(checkedAt)} 점검</div>
      <h2>${overviewCopy[0]}</h2>
      <p>${overviewCopy[1]}</p>
      <div class="diag-counts">
        <span class="diag-count ready"><i></i>준비됨 ${data.counts.ready}개</span>
        <span class="diag-count attention"><i></i>확인 ${data.counts.attention}개</span>
        <span class="diag-count blocked"><i></i>조치 ${data.counts.blocked}개</span>
      </div>
    </div>`;

  document.getElementById("diagnostics-groups").innerHTML =
    DIAGNOSTIC_GROUPS.map(([groupId, title, description]) => {
      const checks = data.checks.filter((check) => check.group === groupId);
      return `
        <section class="diag-section">
          <div class="diag-section-head">
            <h2>${title}</h2>
            <p>${description}</p>
          </div>
          <div class="diag-grid">${checks.map(diagnosticCard).join("")}</div>
        </section>`;
    }).join("");

  document.getElementById("diagnostics-runtime-note").textContent =
    data.runtime.mode === "bundled"
      ? "현재 앱에 포함된 독립 실행 런타임을 점검한 결과입니다. 별도의 Python 설치가 필요하지 않습니다."
      : data.runtime.mode === "staged"
      ? "현재 데스크톱 앱용 런타임을 점검한 결과입니다."
      : "개발 서버에서는 터미널·Python 권한이 반영될 수 있어 데스크톱 앱 결과와 다를 수 있습니다.";
}

async function loadDiagnostics() {
  const refresh = document.getElementById("diagnostics-refresh");
  refresh.disabled = true;
  refresh.textContent = "점검하는 중…";
  const overview = document.getElementById("diagnostics-overview");
  overview.className = "diagnostics-overview loading";
  overview.setAttribute("aria-busy", "true");
  overview.innerHTML = `
    <div class="diag-overview-icon" aria-hidden="true"></div>
    <div>
      <div class="diag-overview-kicker">현재 실행 환경</div>
      <h2>권한과 앱 상태를 점검하고 있어요.</h2>
      <p>임시 검사 파일은 즉시 정리합니다.</p>
    </div>`;
  document.getElementById("diagnostics-groups").innerHTML =
    `<div class="diag-loading">보호 폴더와 안전 기능을 하나씩 확인하고 있어요.</div>`;
  try {
    renderDiagnostics(await api("/api/diagnostics"));
  } catch (e) {
    overview.className = "diagnostics-overview blocked";
    overview.setAttribute("aria-busy", "false");
    overview.innerHTML = `
      <div class="diag-overview-icon" aria-hidden="true"></div>
      <div><div class="diag-overview-kicker">점검 실패</div>
      <h2>환경 상태를 불러오지 못했어요.</h2>
      <p>${escapeHtml(e.message)}</p></div>`;
    document.getElementById("diagnostics-groups").innerHTML = "";
  } finally {
    refresh.disabled = false;
    refresh.textContent = "다시 점검";
  }
}

async function openSystemSettings(trigger) {
  const button = trigger instanceof HTMLElement
    ? trigger
    : document.getElementById("open-privacy-settings");
  const label = button.textContent;
  button.disabled = true;
  button.textContent = "여는 중…";
  try {
    await api("/api/open-system-settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    toast("시스템 설정을 열었습니다. 개인정보 보호 및 보안을 확인하세요.", "ok");
  } catch (e) {
    toast(e.message, "err");
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

async function smartClean() {
  const entries = lastScan?.entries.filter((entry) => entry.risk === "low") || [];
  if (!entries.length) {
    toast("격리할 낮은 위험 항목이 없습니다.", "ok");
    return;
  }
  const ids = entries.map((entry) => entry.action_id);
  const button = document.getElementById("smart-clean-btn");
  const out = await reclaimIds(
    ids, button, "낮은 위험 항목 격리", sumBytes(entries), "낮은 위험 항목을 격리할까요?",
  );
  if (out) await runScan();
}

/* ---------- wiring ---------- */
/* ---------- Live System Monitor ---------- */
async function updateSystemMonitor() {
  try {
    const sys = await api("/api/system-status");
    if (sys.cpu_load && document.getElementById("sys-cpu")) {
      document.getElementById("sys-cpu").textContent = `${sys.cpu_load["1m"]}`;
    }
    if (sys.memory && document.getElementById("sys-ram")) {
      document.getElementById("sys-ram").textContent = sys.memory.used_percent ? `${sys.memory.used_percent}%` : sys.memory.used_human;
    }
    if (sys.disk && document.getElementById("sys-disk")) {
      document.getElementById("sys-disk").textContent = sys.disk.free_human;
    }
  } catch (_) {}
}

function startSystemMonitor() {
  updateSystemMonitor();
  setInterval(updateSystemMonitor, 8000);
}

/* ---------- Space Treemap Visualizer ---------- */
let currentTreePath = "";

// 홈 전체처럼 큰 폴더는 수십 초 걸린다. 그사이 다른 폴더를 누르면 늦게 끝난
// 옛 요청이 새 화면을 덮어쓰지 않도록, 마지막 요청의 결과만 그린다.
let spaceTreeRequest = 0;

async function loadSpaceTree(targetPath) {
  const container = document.getElementById("tree-view-container");
  const bc = document.getElementById("tree-breadcrumb");
  if (!container || !bc) return;
  const request = ++spaceTreeRequest;
  container.innerHTML = `<div class="q-empty is-loading">폴더 구조와 용량 비중을 분석하는 중… 큰 폴더는 안쪽까지 모두 재느라 시간이 걸립니다.</div>`;
  bc.innerHTML = "";
  try {
    const url = targetPath ? `/api/space-tree?path=${encodeURIComponent(targetPath)}` : "/api/space-tree";
    const data = await api(url);
    if (request !== spaceTreeRequest) return;
    currentTreePath = data.path;
    document.getElementById("tree-path-input").value = data.path;
    renderBreadcrumb(data.path);
    renderTreemap(data);
  } catch (e) {
    if (request !== spaceTreeRequest) return;
    container.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

function renderBreadcrumb(fullPath) {
  const bc = document.getElementById("tree-breadcrumb");
  if (!bc) return;
  const parts = fullPath.split("/").filter(Boolean);
  let accumulated = "";
  let html = `<button type="button" class="tree-bc-item" data-path="/">${isEn() ? "Disk" : "디스크"}</button>`;
  for (let i = 0; i < parts.length; i++) {
    accumulated += "/" + parts[i];
    const isLast = i === parts.length - 1;
    if (isLast) {
      html += ` <span class="tree-bc-sep" aria-hidden="true">›</span> <span class="tree-bc-curr" aria-current="page">${escapeHtml(parts[i])}</span>`;
    } else {
      const p = accumulated;
      html += ` <span class="tree-bc-sep" aria-hidden="true">›</span> <button type="button" class="tree-bc-item" data-path="${escapeHtml(p)}">${escapeHtml(parts[i])}</button>`;
    }
  }
  bc.innerHTML = html;
  bc.querySelectorAll(".tree-bc-item").forEach((el) => {
    el.addEventListener("click", () => loadSpaceTree(el.dataset.path));
  });
}

/* Squarified treemap layout (Bruls et al.): block area ∝ size. */
function squarify(areas, x, y, w, h) {
  const out = [];
  const vals = areas.slice();
  let cx = x, cy = y, cw = w, ch = h;
  let row = [];
  const side = () => Math.min(cw, ch);
  const worst = (r, len) => {
    const s = r.reduce((a, b) => a + b, 0);
    if (s <= 0) return Infinity;
    const mx = Math.max(...r), mn = Math.min(...r);
    return Math.max((len * len * mx) / (s * s), (s * s) / (len * len * mn));
  };
  const flush = (r) => {
    const s = r.reduce((a, b) => a + b, 0);
    if (cw >= ch) {
      const colW = s / ch;
      let yy = cy;
      for (const a of r) { const hh = a / colW; out.push({ x: cx, y: yy, w: colW, h: hh }); yy += hh; }
      cx += colW; cw -= colW;
    } else {
      const rowH = s / cw;
      let xx = cx;
      for (const a of r) { const ww = a / rowH; out.push({ x: xx, y: cy, w: ww, h: rowH }); xx += ww; }
      cy += rowH; ch -= rowH;
    }
  };
  while (vals.length) {
    if (!row.length) { row.push(vals.shift()); continue; }
    if (worst(row, side()) >= worst(row.concat(vals[0]), side())) row.push(vals.shift());
    else { flush(row); row = []; }
  }
  if (row.length) flush(row);
  return out;
}

const TM_KIND_ICON = { dir: "folder", file: "file", other: "stack", cloud: "cloud" };
const tmIcon = (kind) => skIcon(TM_KIND_ICON[kind] || "file");

/** 일부만 잰 크기에는 "이상"을 붙인다. */
function tmSize(node) {
  return node.partial
    ? (isEn() ? `${node.allocated_human} or more` : `${node.allocated_human} 이상`)
    : node.allocated_human;
}

let lastTreeNode = null;

function renderTreemap(treeNode) {
  const container = document.getElementById("tree-view-container");
  if (!container) return;
  lastTreeNode = treeNode;
  const en = isEn();
  const children = (treeNode.children || []).filter((c) => Number(c.allocated_bytes) > 0);
  if (!children.length) {
    container.innerHTML = `<div class="q-empty">폴더에 포함된 항목이 없거나 접근할 수 없습니다.</div>`;
    return;
  }
  const total = children.reduce((a, c) => a + Number(c.allocated_bytes || 0), 0) || 1;
  const share = (c) => Number(c.allocated_bytes || 0) / total;
  const pctText = (c) => {
    const p = share(c) * 100;
    return p < 1 ? "<1%" : `${Math.round(p)}%`;
  };
  const fileCount = Number(treeNode.file_count || 0).toLocaleString();

  container.innerHTML = `
    <div class="tm-summary">
      <div class="tm-total">
        <span class="tm-total-num">${escapeHtml(tmSize(treeNode))}</span>
        <span class="tm-total-sub">${escapeHtml(en
          ? `${children.length} items here · ${fileCount} files inside`
          : `여기 항목 ${children.length}개 · 안쪽 파일 ${fileCount}개`)}</span>
      </div>
      <span class="tm-hint">${escapeHtml(en
        ? "Area and depth of color both show size. Click a folder to go inside."
        : "넓이와 색의 진하기가 모두 크기입니다. 폴더를 누르면 안으로 들어갑니다.")}</span>
    </div>
    <div class="tm-layout">
      <div class="treemap-canvas" role="group" aria-label="${escapeHtml(en ? "Disk map" : "디스크 지도")}"></div>
      <div class="tm-rank">
        <h2 class="tm-rank-title">${escapeHtml(en ? "Largest here" : "여기서 큰 순서")}</h2>
        <ol class="tm-rank-list"></ol>
      </div>
    </div>
    <div class="tm-tip" role="status" hidden></div>`;

  const canvas = container.querySelector(".treemap-canvas");
  const rankList = container.querySelector(".tm-rank-list");
  const tip = container.querySelector(".tm-tip");

  const setActive = (index) => {
    container.querySelectorAll("[data-tm]").forEach((el) => {
      el.classList.toggle("is-active", index !== null && Number(el.dataset.tm) === index);
    });
    canvas.classList.toggle("has-active", index !== null);
  };
  const showTip = (child, event) => {
    const kindNote = child.kind === "dir"
      ? (en ? "Click to go inside" : "누르면 안으로 들어갑니다")
      : child.kind === "cloud"
        ? (en ? "Cloud folder — not measured" : "클라우드 폴더 — 재지 않았습니다")
        : "";
    tip.innerHTML =
      `<b>${escapeHtml(child.name)}</b>` +
      `<span>${escapeHtml(tmSize(child))} · ${pctText(child)}` +
      `${child.kind !== "file" ? ` · ${en ? `${Number(child.file_count || 0).toLocaleString()} files` : `파일 ${Number(child.file_count || 0).toLocaleString()}개`}` : ""}</span>` +
      (kindNote ? `<span class="tm-tip-note">${escapeHtml(kindNote)}</span>` : "");
    tip.hidden = false;
    const box = container.getBoundingClientRect();
    const x = Math.min(event.clientX - box.left + 14, box.width - tip.offsetWidth - 8);
    const y = Math.max(8, event.clientY - box.top - tip.offsetHeight - 12);
    tip.style.transform = `translate(${Math.max(8, x)}px, ${y}px)`;
  };
  const hideTip = () => { tip.hidden = true; };

  // 순위 목록: 정확한 비교는 여기서. 한 가지 색 막대, 가장 큰 항목이 기준.
  const biggest = Number(children[0].allocated_bytes || 0) || 1;
  children.slice(0, 12).forEach((child, i) => {
    const isDir = child.kind === "dir";
    const li = document.createElement("li");
    const row = document.createElement(isDir ? "button" : "div");
    if (isDir) row.type = "button";
    row.className = "tm-row";
    row.dataset.tm = String(i);
    const barPct = Math.max(1.5, (Number(child.allocated_bytes || 0) / biggest) * 100);
    row.innerHTML =
      `<span class="tm-row-icon">${tmIcon(child.kind)}</span>` +
      `<span class="tm-row-main"><span class="tm-row-name" title="${escapeHtml(child.name)}">${escapeHtml(child.name)}</span>` +
      `<span class="tm-row-bar"><span style="width:${barPct}%"></span></span></span>` +
      `<span class="tm-row-num"><b>${escapeHtml(child.allocated_human)}${child.partial ? `<span class="tm-partial"> ${en ? "or more" : "이상"}</span>` : ""}</b><span>${pctText(child)}</span></span>`;
    row.addEventListener("pointerenter", () => setActive(i));
    row.addEventListener("pointerleave", () => setActive(null));
    if (isDir) {
      row.addEventListener("focus", () => setActive(i));
      row.addEventListener("blur", () => setActive(null));
      row.addEventListener("click", () => loadSpaceTree(child.path));
    }
    li.appendChild(row);
    rankList.appendChild(li);
  });
  if (children.length > 12) {
    const more = document.createElement("li");
    more.className = "tm-rank-more";
    more.textContent = en
      ? `and ${children.length - 12} smaller items`
      : `그 밖에 작은 항목 ${children.length - 12}개`;
    rankList.appendChild(more);
  }
  // 순위 목록과 나란히 있을 때는 지도 높이를 목록에 맞춘다.
  const rankBox = container.querySelector(".tm-rank");
  const sideBySide = rankBox.offsetTop < canvas.offsetTop + 40;
  const W = Math.max(320, canvas.clientWidth || 640);
  const H = sideBySide ? Math.min(640, Math.max(440, rankBox.offsetHeight)) : 460;
  canvas.style.height = `${H}px`;
  const scale = (W * H) / total;
  const rects = squarify(children.map((c) => Math.max(1, Number(c.allocated_bytes || 0) * scale)), 0, 0, W, H);
  const GAP = 2; // 타일 사이로 바탕이 보이는 틈
  const topShare = share(children[0]) || 1; // 가장 큰 항목이 가장 진하다

  children.forEach((child, i) => {
    const r = rects[i];
    if (!r) return;
    const w = Math.max(0, r.w - GAP);
    const h = Math.max(0, r.h - GAP);
    const isDir = child.kind === "dir";
    const block = document.createElement(isDir ? "button" : "div");
    if (isDir) block.type = "button";
    block.className = `tm-block kind-${escapeHtml(child.kind)}`;
    block.dataset.tm = String(i);
    block.style.cssText = `left:${r.x + GAP / 2}px;top:${r.y + GAP / 2}px;width:${w}px;height:${h}px;`;
    // 한 가지 색의 농담: 차지하는 몫이 클수록 진하게 (제곱근으로 작은 것도 구분되게)
    block.style.setProperty("--tm-depth", String(Math.round(9 + 37 * Math.sqrt(share(child) / topShare))));
    block.setAttribute("aria-label",
      `${child.name} · ${tmSize(child)} · ${pctText(child)}`);
    const roomy = w > 76 && h > 44;
    if (roomy) {
      block.innerHTML =
        `<span class="tm-label"><span class="tm-name">${tmIcon(child.kind)}<span>${escapeHtml(child.name)}</span></span>` +
        `<span class="tm-size">${escapeHtml(child.allocated_human)}` +
        `${child.partial ? ` <span class="tm-partial">이상</span>` : ""} · ${pctText(child)}</span></span>`;
    } else if (w > 30 && h > 18) {
      block.innerHTML = `<span class="tm-size tm-mini">${pctText(child)}</span>`;
    }

    // 큰 폴더 타일 안에는 그 안의 구성을 한 단계 더 그린다.
    const subs = (child.children || []).filter((c) => Number(c.allocated_bytes) > 0);
    const innerW = w - 12, innerH = h - 52;
    if (isDir && subs.length > 1 && innerW > 110 && innerH > 56) {
      const inner = document.createElement("span");
      inner.className = "tm-inner";
      inner.style.cssText = `width:${innerW}px;height:${innerH}px;`;
      const subTotal = subs.reduce((a, c) => a + Number(c.allocated_bytes || 0), 0) || 1;
      const subScale = (innerW * innerH) / subTotal;
      const subRects = squarify(subs.map((c) => Math.max(1, Number(c.allocated_bytes || 0) * subScale)), 0, 0, innerW, innerH);
      subs.forEach((sub, j) => {
        const sr = subRects[j];
        if (!sr || sr.w < 5 || sr.h < 5) return;
        const cell = document.createElement("span");
        cell.className = `tm-sub kind-${escapeHtml(sub.kind)}`;
        cell.style.cssText = `left:${sr.x + 1}px;top:${sr.y + 1}px;width:${Math.max(0, sr.w - 2)}px;height:${Math.max(0, sr.h - 2)}px;`;
        if (sr.w > 64 && sr.h > 22) cell.textContent = sub.name;
        inner.appendChild(cell);
      });
      block.appendChild(inner);
    }

    block.addEventListener("pointermove", (e) => { setActive(i); showTip(child, e); });
    block.addEventListener("pointerleave", () => { setActive(null); hideTip(); });
    if (isDir) {
      block.addEventListener("focus", () => setActive(i));
      block.addEventListener("blur", () => setActive(null));
      block.addEventListener("click", () => loadSpaceTree(child.path));
    }
    canvas.appendChild(block);
  });

}

// 사이드바: 아래에 가려진 항목이 있을 때만 끝을 흐린다.
(function watchSidebarOverflow() {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;
  const update = () => {
    const more = sidebar.scrollHeight - sidebar.clientHeight - sidebar.scrollTop > 6;
    sidebar.classList.toggle("has-more", more);
  };
  sidebar.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// 창 너비가 바뀌면 지도를 다시 배치한다.
let treeResizeTimer = null;
window.addEventListener("resize", () => {
  if (!lastTreeNode || !document.getElementById("view-spacetree")?.classList.contains("active")) return;
  clearTimeout(treeResizeTimer);
  treeResizeTimer = setTimeout(() => renderTreemap(lastTreeNode), 160);
});

/* ---------- 시스템 데이터 해부 ---------- */
const SD_ACTION = {
  quarantine: { label: "앱에서 정리 가능", cls: "low" },
  command: { label: "직접 정리", cls: "medium" },
  system: { label: "macOS가 관리", cls: "high" },
};

// 증감: 늘면 +, 줄면 −. 시스템 데이터에서는 '늘었다'가 나쁜 쪽이다.
const SD_DELTA_MIN = 100 * 1024 * 1024;   // 이보다 작은 변화는 잡음으로 본다
function fmtDelta(bytes) {
  return `${bytes > 0 ? "+" : "−"}${fmtBytes(Math.abs(bytes))}`;
}

async function loadSystemData() {
  const list = document.getElementById("sd-list");
  const summary = document.getElementById("sd-summary");
  const button = document.getElementById("sd-scan");
  if (!list) return;
  list.innerHTML = `<div class="q-empty is-loading">시스템 데이터를 살펴보는 중… 홈 폴더 밖까지 훑기 때문에 시간이 걸립니다.</div>`;
  summary.hidden = true;
  if (button) button.disabled = true;
  try {
    const data = await api("/api/system-data");
    renderSystemData(data);
  } catch (e) {
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  } finally {
    if (button) button.disabled = false;
  }
}

function renderSystemDataChange(data) {
  const prev = data.previous;
  if (!prev) return "";
  const deltas = prev.areas || {};
  const names = Object.fromEntries((data.items || []).map((i) => [i.key, i.name]));
  const grown = Object.entries(deltas)
    .filter(([, d]) => d >= SD_DELTA_MIN)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const free = prev.disk_free_delta || 0;
  const freeCls = Math.abs(free) < SD_DELTA_MIN ? "" : free < 0 ? "is-worse" : "is-better";
  return `
    <div class="sd-change">
      <div class="sd-change-head"><span>지난 분석 이후</span><span class="sd-change-when">${historyTimeLabel(prev.at || 0)}</span></div>
      <div class="sd-change-row"><span>디스크 여유</span><b class="${freeCls}">${Math.abs(free) < SD_DELTA_MIN ? "거의 그대로" : fmtDelta(free)}</b></div>
      ${grown.length
        ? `<div class="sd-change-row sd-change-top"><span>가장 많이 늘어난 곳</span>
             <ol>${grown.map(([k, d]) => `<li><span>${escapeHtml(names[k] || k)}</span><b class="is-worse">${fmtDelta(d)}</b></li>`).join("")}</ol></div>`
        : `<p class="sd-change-none">눈에 띄게 늘어난 곳은 없습니다.</p>`}
    </div>`;
}

function renderSystemData(data) {
  const summary = document.getElementById("sd-summary");
  const list = document.getElementById("sd-list");
  const total = data.total_bytes || 0;

  summary.hidden = false;
  summary.innerHTML = `
    <div class="sd-total">
      <div class="sd-total-label">시스템 데이터로 잡히는 용량</div>
      <div class="sd-total-value">${fmtBytes(total)}${data.total_is_lower_bound ? '<span class="sd-lower">이상</span>' : ""}</div>
      <div class="sd-total-meta">
        <span>홈 폴더 밖 <b>${fmtBytes(data.outside_home_bytes || 0)}</b></span>
        <span class="sep">·</span>
        <span>이 앱에서 정리 가능 <b>${fmtBytes(data.quarantinable_bytes || 0)}</b></span>
        <span class="sep">·</span>
        <span>디스크 여유 <b>${fmtBytes(data.disk?.free || 0)}</b></span>
      </div>
    </div>
    ${renderSystemDataChange(data)}
    ${data.total_is_lower_bound ? `<p class="sd-partial-note">권한이 없어 ${data.incomplete_count}개 영역은 일부만 쟀습니다. 실제 합계는 이보다 큽니다. 시스템 설정 → 개인정보 보호 및 보안 → 전체 디스크 접근 권한에서 Spacekeeper를 켜면 전부 잴 수 있습니다.</p>` : ""}
    <p class="sd-note">측정은 실제 할당 블록 기준입니다. macOS 저장공간 설정이 보여주는 '시스템 데이터' 숫자와는 분류 기준이 달라 정확히 일치하지 않을 수 있습니다.</p>`;

  list.innerHTML = "";
  if (!data.items || !data.items.length) {
    list.innerHTML = `<div class="q-empty">측정된 시스템 데이터 영역이 없습니다.</div>`;
    return;
  }
  const max = data.items[0].size || 1;
  for (const item of data.items) {
    const meta = SD_ACTION[item.action] || SD_ACTION.system;
    const pct = Math.max(2, Math.round((item.size / max) * 100));
    const el = document.createElement("div");
    el.className = "card sd-item";
    const bodyId = `sd-body-${item.key}`;
    el.innerHTML = `
      <button type="button" class="sd-head" aria-expanded="false" aria-controls="${bodyId}">
        <span class="sd-main">
          <span class="sd-name">
            ${escapeHtml(item.name)}
            ${item.outside_home ? '<span class="sd-tag">홈 폴더 밖</span>' : ""}
            ${item.complete === false ? '<span class="sd-tag sd-tag-partial">일부만 측정</span>' : ""}
          </span>
          <span class="sd-path">${escapeHtml(item.display_path)}</span>
          <span class="sd-bar"><i style="width:${pct}%"></i></span>
        </span>
        <span class="sd-size">${
          item.complete === false && item.size <= 0
            ? "측정 못 함"
            : fmtBytes(item.size) + (item.complete === false ? '<span class="sd-lower">이상</span>' : "")
        }</span>
        ${(() => {
          const d = data.previous?.areas?.[item.key];
          return d != null && Math.abs(d) >= SD_DELTA_MIN
            ? `<span class="sd-delta ${d > 0 ? "is-worse" : "is-better"}">${fmtDelta(d)}</span>`
            : "";
        })()}
        <span class="badge ${meta.cls}">${meta.label}</span>
        <span class="lf-caret" aria-hidden="true">›</span>
      </button>
      <div class="sd-body" id="${bodyId}" hidden>
        ${item.complete === false ? `<p class="sd-partial-note">권한이 없어 폴더 ${item.denied_dirs}곳을 열지 못했습니다. 실제 크기는 이보다 클 수 있습니다.</p>` : ""}
        <p class="sd-what">${escapeHtml(item.what)}</p>
        <p class="sd-why"><b>왜 쌓이나</b> ${escapeHtml(item.why)}</p>
        ${item.hint ? `<p class="sd-hint">${escapeHtml(item.hint)}</p>` : ""}
        ${
          item.command
            ? `<div class="sd-cmd"><code>${escapeHtml(item.command)}</code>
                 <button type="button" class="btn ghost small sd-copy">명령 복사</button></div>`
            : ""
        }
      </div>`;
    const head = el.querySelector(".sd-head");
    const body = el.querySelector(".sd-body");
    head.addEventListener("click", () => {
      const open = body.hidden;
      body.hidden = !open;
      el.classList.toggle("signals-open", open);
      head.setAttribute("aria-expanded", String(open));
    });
    const copy = el.querySelector(".sd-copy");
    if (copy) {
      copy.addEventListener("click", async (e) => {
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(item.command);
          toast("명령을 복사했습니다. 터미널에 붙여넣어 실행하세요.", "ok");
        } catch (_) {
          toast("복사하지 못했습니다. 명령을 직접 선택해 복사하세요.", "err");
        }
      });
    }
    list.appendChild(el);
  }
}

/* ---------- 디스크 전체 맞춰보기 ---------- */
async function loadDiskAccounting() {
  const box = document.getElementById("sd-acc-result");
  const button = document.getElementById("sd-acc-run");
  if (!box) return;
  box.innerHTML = `<div class="q-empty is-loading">디스크 전체를 훑는 중… 30초쯤 걸립니다.</div>`;
  if (button) button.disabled = true;
  try {
    renderDiskAccounting(await api("/api/disk-accounting"));
  } catch (e) {
    box.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  } finally {
    if (button) button.disabled = false;
  }
}

function renderDiskAccounting(a) {
  const box = document.getElementById("sd-acc-result");
  if (!a || !a.available) {
    box.innerHTML = `<div class="q-empty">디스크 정보를 읽지 못했습니다.</div>`;
    return;
  }
  const used = a.data_used;
  const gap = a.unexplained;
  const known = used != null;
  const measuredPct = known && used > 0 ? Math.min(100, (a.measured / used) * 100) : 100;
  const folders = (a.folders || []).map((f) => `
      <li><span class="sd-acc-name">${escapeHtml(f.name)}${f.denied_dirs ? '<span class="sd-tag sd-tag-partial">일부만 측정</span>' : ""}</span>
          <span class="sd-acc-num">${fmtBytes(f.size)}</span></li>`).join("");
  const volumes = (a.other_volumes || []).map((v) => `
      <li><span class="sd-acc-name">${escapeHtml(v.name)}<small>${escapeHtml(v.what)}</small></span>
          <span class="sd-acc-num">${fmtBytes(v.used)}</span></li>`).join("");
  box.innerHTML = `
    <div class="sd-acc-total">
      <span>데이터 볼륨이 쓰는 공간</span>
      <b>${known ? fmtBytes(used) : "알 수 없음"}</b>
    </div>
    <div class="sd-acc-bar" aria-hidden="true">
      <i class="is-measured" style="width:${measuredPct}%"></i><i class="is-gap" style="width:${100 - measuredPct}%"></i>
    </div>
    <ul class="sd-acc-legend">
      <li><span class="dot is-measured"></span><span>확인한 공간</span><b>${fmtBytes(a.measured)}</b></li>
      <li><span class="dot is-gap"></span><span>확인 못 한 공간</span><b>${known ? fmtBytes(gap) : "알 수 없음"}</b></li>
    </ul>
    ${known ? "" : `<p class="sd-note">볼륨 정보를 읽지 못해 차이를 계산하지 않았습니다.</p>`}
    ${gap > 0 ? `<p class="sd-partial-note">확인 못 한 공간에는 보통 이런 것이 있습니다. 권한이 없어 열지 못한 폴더, macOS가 필요할 때 알아서 비우는 '삭제 가능' 공간, 파일 시스템 관리 정보입니다. 전체 디스크 접근 권한을 켜면 이 숫자가 줄어듭니다.</p>` : ""}
    <ul class="sd-acc-facts">
      <li><span>권한이 없어 열지 못한 폴더 수</span><b>${(a.denied_dirs || 0).toLocaleString()}</b></li>
      <li><span>로컬 스냅샷 수</span><b>${(a.snapshot_count || 0).toLocaleString()}</b></li>
    </ul>
    <h3 class="sd-acc-sub">데이터 볼륨의 맨 위 폴더</h3>
    <ul class="sd-acc-list">${folders}</ul>
    ${volumes ? `
    <h3 class="sd-acc-sub">같은 디스크의 다른 볼륨</h3>
    <p class="sd-note">이 볼륨들은 폴더로 보이지 않아서 위 목록과 맞춰보기에 잡히지 않습니다. 전부 macOS가 관리합니다.</p>
    <ul class="sd-acc-list">${volumes}</ul>` : ""}`;
}

/* ---------- Large Files ---------- */
let lastLargeFiles = null;

async function loadLargeFiles() {
  const list = document.getElementById("lf-list");
  const summary = document.getElementById("lf-summary");
  if (!list) return;
  list.innerHTML = `<div class="q-empty is-loading">대용량 파일을 검색하는 중…</div>`;
  summary.textContent = "";
  try {
    const minMb = document.getElementById("lf-min-mb")?.value || "50";
    const data = await api(`/api/large-files?min_mb=${minMb}`);
    lastLargeFiles = data;
    renderLargeFiles(data);
  } catch (e) {
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

function renderLargeFiles(data) {
  const list = document.getElementById("lf-list");
  const summary = document.getElementById("lf-summary");
  if (!list) return;
  summary.textContent = `${data.count}개 파일 · 총 ${data.total_human} (최소 크기 ${data.min_human})`;
  // 열지 못한 폴더 안의 큰 파일은 목록에 없다. "없다"로 읽히지 않게 알린다.
  const unreadable = Number(data.unreadable_dirs || 0);
  const unreadableNote = unreadable
    ? `<div class="sd-partial-note">권한이 없어 폴더 ${unreadable}곳은 살펴보지 못했습니다. 그 안의 큰 파일은 이 목록에 없습니다.</div>`
    : "";
  if (!data.files.length) {
    list.innerHTML = `<div class="q-empty">${data.min_human} 이상의 대용량 파일을 찾지 못했습니다.</div>${unreadableNote}`;
    return;
  }
  list.innerHTML = unreadableNote;
  for (const f of data.files) {
    const el = document.createElement("div");
    el.className = "lf-item has-signals";
    el.innerHTML = `
      <button type="button" class="lf-head" aria-expanded="false">
        <span class="lf-icon" aria-hidden="true">${skIcon(LF_KIND_ICON[f.kind] || "file")}</span>
        <span class="entry-main">
          <span class="entry-path" title="${escapeHtml(f.path)}">${escapeHtml(f.name)}</span>
          <span class="entry-reason">${escapeHtml(f.path)}</span>
        </span>
        <span class="entry-size">${f.allocated_human}</span>
        <span class="lf-caret" aria-hidden="true">›</span>
      </button>
      <div class="signal-slot" hidden></div>`;
    wireSignalDisclosure(el, f.path);
    list.appendChild(el);
  }
}

/* ---------- 결정 도우미 (전용 탭) ---------- */
let lastDecide = null;

async function loadDecide() {
  const list = document.getElementById("decide-list");
  const summary = document.getElementById("decide-summary");
  const button = document.getElementById("decide-scan");
  const minMb = document.getElementById("decide-min-mb").value;
  list.innerHTML = `<div class="q-empty is-loading">파일을 모으는 중…</div>`;
  summary.textContent = "";
  button.disabled = true;
  try {
    const data = await api(`/api/large-files?min_mb=${minMb}`);
    lastDecide = data;
    renderDecide(data);
  } catch (e) {
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  } finally {
    button.disabled = false;
  }
}

function renderDecide(data) {
  const list = document.getElementById("decide-list");
  const summary = document.getElementById("decide-summary");
  summary.textContent =
    `${data.count}개 파일 · 총 ${data.total_human} · 항목을 펼쳐 단서를 확인하세요`;
  list.innerHTML = "";
  if (!data.files.length) {
    list.innerHTML = `<div class="q-empty">${data.min_human} 이상의 파일이 없습니다.</div>`;
    return;
  }
  for (const f of data.files) {
    const el = document.createElement("div");
    el.className = "lf-item has-signals";
    el.innerHTML = `
      <button type="button" class="lf-head" aria-expanded="false">
        <span class="lf-icon" aria-hidden="true">${skIcon(LF_KIND_ICON[f.kind] || "file")}</span>
        <span class="entry-main">
          <span class="entry-path" title="${escapeHtml(f.path)}">${escapeHtml(f.name)}</span>
          <span class="entry-reason">${escapeHtml(f.path)}</span>
        </span>
        <span class="entry-size">${f.allocated_human}</span>
        <span class="lf-caret" aria-hidden="true">›</span>
      </button>
      <div class="signal-slot" hidden></div>`;
    wireSignalDisclosure(el, f.path);
    list.appendChild(el);
  }
}

/* ---------- 결정 단서 카드 (재사용) ---------- */
const signalCache = new Map();

function wireSignalDisclosure(container, path) {
  const head = container.querySelector(".lf-head, .cat-head, .signal-trigger");
  const slot = container.querySelector(".signal-slot");
  if (!head || !slot) return;
  head.addEventListener("click", async () => {
    const open = container.classList.toggle("signals-open");
    head.setAttribute("aria-expanded", String(open));
    slot.hidden = !open;
    if (!open || slot.dataset.loaded) return;
    slot.innerHTML = `<div class="signal-loading">단서를 모으는 중…</div>`;
    try {
      const data = signalCache.get(path)
        || await api(`/api/file-signals?path=${encodeURIComponent(path)}`);
      signalCache.set(path, data);
      slot.innerHTML = renderSignalCard(data);
      slot.dataset.loaded = "1";
    } catch (e) {
      slot.innerHTML = `<div class="signal-loading">${escapeHtml(e.message)}</div>`;
    }
  });
}

function signalHost(url) {
  try {
    if (url.startsWith("blob:")) url = url.slice(5);
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}

function renderSignalCard(s) {
  const rows = [];
  // 출처
  if (s.sources && s.sources.length) {
    const hosts = [...new Set(s.sources.map(signalHost))].join(", ");
    rows.push(sigRow("download", "받은 곳", escapeHtml(hosts), "이 위치에서 다시 받을 수 있습니다"));
  } else {
    rows.push(sigRow("download", "받은 곳", "기록 없음", "다운로드 출처 정보가 없습니다"));
  }
  // 마지막 사용
  if (s.has_open_record) {
    rows.push(sigRow("eye", "마지막으로 연 날짜", escapeHtml(s.last_used_label), ""));
  } else {
    rows.push(sigRow("eye", "마지막으로 연 날짜", "열람 기록 없음", "macOS에 이 파일의 열람 기록이 남아 있지 않습니다"));
  }
  // 추가/수정
  rows.push(sigRow("plus", "이 Mac에 추가", escapeHtml(s.added_label || "알 수 없음"),
    s.modified_label ? `수정: ${escapeHtml(s.modified_label)}` : ""));
  // 로컬 복사본
  if (s.local_copy_count > 0) {
    const list = s.local_copies.map((p) => `<div class="sig-path">${escapeHtml(p)}</div>`).join("");
    rows.push(sigRow("copy", "다른 곳의 복사본", `${s.local_copy_count}개 (내용 동일)`, list));
  } else {
    rows.push(sigRow("copy", "다른 곳의 복사본", "찾지 못함",
      "같은 이름의 복사본을 찾지 못했습니다 (이름이 다른 복사본은 확인하지 못합니다)"));
  }
  // 클라우드
  if (s.cloud_match_count > 0) {
    rows.push(sigRow("cloud", "클라우드", `이름·크기가 같은 파일 ${s.cloud_match_count}개`,
      "내용까지 대조하지는 않았습니다"));
  }
  return `
    <div class="signal-card">
      <div class="signal-card-note">Spacekeeper는 판단하지 않습니다. 아래 사실만 보고 직접 결정하세요.</div>
      ${rows.join("")}
    </div>`;
}

function sigRow(icon, label, value, detail) {
  return `
    <div class="sig-row">
      <span class="sig-icon" aria-hidden="true">${skIcon(icon)}</span>
      <span class="sig-label">${label}</span>
      <span class="sig-value">${value}</span>
      ${detail ? `<span class="sig-detail">${detail}</span>` : ""}
    </div>`;
}

/* ---------- Browser & Mail Caches ---------- */
let lastBrowserCaches = null;

async function loadBrowserCaches() {
  const list = document.getElementById("bc-list");
  const summary = document.getElementById("bc-summary");
  if (!list) return;
  list.innerHTML = `<div class="q-empty is-loading">브라우저 및 메일 캐시를 분석하는 중…</div>`;
  summary.textContent = "";
  try {
    const data = await api("/api/browser-caches");
    lastBrowserCaches = data;
    renderBrowserCaches(data);
  } catch (e) {
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

function renderBrowserCaches(data) {
  const list = document.getElementById("bc-list");
  const summary = document.getElementById("bc-summary");
  if (!list) return;
  const allItems = [...(data.browsers || []), ...(data.mail || [])];
  const total = data.total_partial
    ? (isEn() ? `${data.total_human || "0 B"} or more` : `${data.total_human || "0 B"} 이상`)
    : (data.total_human || "0 B");
  summary.textContent = isEn()
    ? `${allItems.length} items · ${total} reclaimable`
    : `${allItems.length}개 항목 · 총 ${total} 정리 가능`;
  if (!allItems.length) {
    list.innerHTML = `<div class="q-empty">정리할 브라우저 또는 메일 캐시가 없습니다.</div>`;
    return;
  }
  list.innerHTML = "";
  for (const item of allItems) {
    const el = document.createElement("div");
    el.className = "bc-item";
    const icon = skIcon(item.browser === "Apple Mail" ? "mail" : "globe");
    el.innerHTML = `
      <span class="bc-icon" aria-hidden="true">${icon}</span>
      <span class="entry-main">
        <span class="entry-path" title="${escapeHtml(item.path)}">${escapeHtml(item.browser || item.category)} - ${escapeHtml(item.category)}</span>
        <span class="entry-reason">${escapeHtml(item.path)}</span>
      </span>
      <span class="entry-size">${escapeHtml(sizeLabel(item.allocated_human, item.allocated_bytes, item.partial))}</span>`;
    list.appendChild(el);
  }
}

/* ---------- Automated Schedule ---------- */
async function loadSchedule() {
  try {
    const data = await api("/api/schedule");
    document.getElementById("sched-enabled").checked = !!data.enabled;
    document.getElementById("sched-interval").value = String(data.interval_hours || 168);
    document.getElementById("sched-auto-clean").checked = !!data.auto_quarantine_low_risk;
    document.getElementById("sched-notify").checked = !!data.notify;
    const status = document.getElementById("sched-status");
    if (status) {
      status.textContent = data.enabled
        ? data.agent_installed
          ? `자동 정리가 켜져 있어요 · ${data.interval_hours}시간마다 실행됩니다.`
          : "설정은 켜져 있지만 백그라운드 실행이 등록되지 않았어요. 다시 저장해주세요."
        : "자동 정리가 꺼져 있어요.";
    }
  } catch (_) {}
}

async function saveSchedule() {
  const btn = document.getElementById("save-schedule-btn");
  if (btn) btn.disabled = true;
  try {
    const payload = {
      enabled: document.getElementById("sched-enabled").checked,
      interval_hours: parseInt(document.getElementById("sched-interval").value, 10),
      auto_quarantine_low_risk: document.getElementById("sched-auto-clean").checked,
      notify: document.getElementById("sched-notify").checked,
    };
    if (
      payload.enabled &&
      payload.auto_quarantine_low_risk &&
      !(await confirmDialog({
        title: "자동 격리를 켤까요?",
        body: "패키지 다운로드와 도구 캐시만 자동으로 격리합니다. 파일은 삭제되지 않으며 격리함에서 복원할 수 있어요.",
        confirmLabel: "자동 격리 켜기",
      }))
    ) return;
    const res = await api("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    toast(res.enabled ? "자동 정리를 켰어요. 정해진 주기에 백그라운드에서 실행됩니다." : "자동 정리를 껐어요.", "ok");
    await loadSchedule();
  } catch (e) {
    toast(e.message, "err");
  } finally {
    if (btn) btn.disabled = false;
  }
}

function switchView(view) {
  document.querySelectorAll(".nav-item").forEach((b) => {
    const active = b.dataset.view === view;
    b.classList.toggle("active", active);
    active ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  });
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById("view-" + view).classList.add("active");
  if (location.hash.slice(1) !== view) history.replaceState(null, "", "#" + view);
  if (view === "spacetree" && !currentTreePath) loadSpaceTree();
  if (view === "largefiles" && !lastLargeFiles) loadLargeFiles();
  if (view === "browsercache" && !lastBrowserCaches) loadBrowserCaches();
  if (view === "schedule") loadSchedule();
  if (view === "quarantine") loadQuarantine();
  if (view === "duplicates") renderDuplicates();
  if (view === "apps" && !lastApps) loadApps();
  if (view === "diagnostics") loadDiagnostics();
  if (view === "startup") loadStartup();
  if (view === "photos" && !lastPhotos) loadPhotos();
  if (view === "decide" && !lastDecide) loadDecide();
  if (view === "history") loadHistory();
}

/* ---------- 기록 (추이 + 활동 로그) ---------- */
async function loadHistory() {
  const trend = document.getElementById("history-trend");
  const log = document.getElementById("history-log");
  trend.innerHTML = `<div class="q-empty is-loading">기록을 불러오는 중…</div>`;
  log.innerHTML = "";
  try {
    const data = await api("/api/history");
    renderHistory(data.records || []);
  } catch (e) {
    trend.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

function historyTimeLabel(ts) {
  const d = new Date(ts * 1000);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (sameDay) return isEn() ? `Today ${hm}` : `오늘 ${hm}`;
  const md = isEn()
    ? `${d.getMonth() + 1}/${d.getDate()}`
    : `${d.getMonth() + 1}월 ${d.getDate()}일`;
  return `${md} ${hm}`;
}

function renderTrendChart(scans) {
  if (scans.length < 2) {
    const only = scans.length === 1 ? fmtBytes(scans[0].reclaimable_bytes || 0) : "–";
    return `<div class="trend-empty">${
      isEn()
        ? "Run a couple of scans to see the trend."
        : "스캔을 몇 번 하면 추이가 보여요."
    }${scans.length === 1 ? ` (${TR("정리 후보 용량")}: ${only})` : ""}</div>`;
  }
  const pts = scans.slice(-20);
  const vals = pts.map((s) => s.reclaimable_bytes || 0);
  const max = Math.max(...vals, 1);
  const W = 640, H = 120, pad = 6;
  const step = (W - pad * 2) / (pts.length - 1);
  const y = (v) => H - pad - (v / max) * (H - pad * 2);
  const coords = pts.map((s, i) => [pad + i * step, y(s.reclaimable_bytes || 0)]);
  const line = coords.map(([x, yy], i) => `${i ? "L" : "M"}${x.toFixed(1)},${yy.toFixed(1)}`).join(" ");
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${H - pad} L${pad},${H - pad} Z`;
  const dots = coords
    .map(([x, yy]) => `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="2.5" />`)
    .join("");
  const first = fmtBytes(vals[0]);
  const last = fmtBytes(vals[vals.length - 1]);
  return `
    <div class="trend-head">
      <span class="trend-label">${TR("정리 후보 용량")} ${isEn() ? "trend" : "추이"}</span>
      <span class="trend-range">${first} → <b>${last}</b> · ${isEn() ? `${pts.length} scans` : `${pts.length}회 스캔`}</span>
    </div>
    <svg class="trend-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img">
      <path class="trend-area" d="${area}" />
      <path class="trend-line" d="${line}" />
      ${dots}
    </svg>`;
}

const HISTORY_META = {
  scan: { icon: "search", cls: "scan", label: "스캔" },
  quarantine: { icon: "archive", cls: "quarantine", label: "격리" },
  restore: { icon: "restore", cls: "restore", label: "복원" },
  empty: { icon: "trash", cls: "empty", label: "휴지통으로" },
  share: { icon: "layers", cls: "restore", label: "공간 합치기" },
  systemdata: { icon: "database", cls: "scan", label: "시스템 데이터 측정" },
};

function renderHistory(records) {
  const trend = document.getElementById("history-trend");
  const log = document.getElementById("history-log");
  if (!records.length) {
    trend.innerHTML = `<div class="q-empty">${
      isEn() ? "No activity yet. Run a scan to get started." : "아직 활동 기록이 없어요. 스캔부터 해보세요."
    }</div>`;
    log.innerHTML = "";
    return;
  }
  const scans = records.filter((r) => r.type === "scan");
  trend.innerHTML = `<div class="trend-card">${renderTrendChart(scans)}</div>`;

  log.innerHTML = "";
  for (const r of records.slice().reverse()) {
    const meta = HISTORY_META[r.type] || { icon: "•", cls: "scan", label: r.type };
    const row = document.createElement("div");
    row.className = `hist-row hist-${meta.cls}`;
    let detail;
    if (r.type === "scan") {
      detail = isEn()
        ? `${fmtBytes(r.reclaimable_bytes || 0)} reclaimable · ${(r.scanned_files || 0).toLocaleString()} files`
        : `정리 후보 ${fmtBytes(r.reclaimable_bytes || 0)} · 파일 ${(r.scanned_files || 0).toLocaleString()}개`;
    } else if (r.type === "systemdata") {
      const more = r.lower_bound ? (isEn() ? " or more" : " 이상") : "";
      detail = isEn()
        ? `System Data ${fmtBytes(r.total || 0)}${more} · ${fmtBytes(r.disk_free || 0)} free`
        : `시스템 데이터 ${fmtBytes(r.total || 0)}${more} · 여유 ${fmtBytes(r.disk_free || 0)}`;
    } else {
      detail = isEn()
        ? `${r.count || 0} items · ${fmtBytes(r.bytes || 0)}`
        : `${r.count || 0}개 · ${fmtBytes(r.bytes || 0)}`;
    }
    row.innerHTML = `
      <span class="hist-icon" aria-hidden="true">${skIcon(meta.icon)}</span>
      <span class="hist-main">
        <span class="hist-kind">${TR(meta.label)}</span>
        <span class="hist-detail">${detail}</span>
      </span>
      <span class="hist-time">${historyTimeLabel(r.ts || 0)}</span>`;
    log.appendChild(row);
  }
}

/* ---------- 비슷한 사진 ---------- */
const selPhotos = new Set();
let lastPhotos = null;

async function loadPhotos() {
  const list = document.getElementById("photos-list");
  const button = document.getElementById("photos-scan");
  list.innerHTML = `<div class="q-empty is-loading">사진을 비교하는 중… 장수가 많으면 시간이 걸립니다.</div>`;
  button.disabled = true;
  try {
    const data = await api("/api/similar-photos");
    lastPhotos = data;
    selPhotos.clear();
    renderPhotos(data);
  } catch (e) {
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  } finally {
    button.disabled = false;
  }
}

function renderPhotos(data) {
  const list = document.getElementById("photos-list");
  const en = isEn();
  const cappedNote = data.capped
    ? (en ? ` · only the first ${data.max_images.toLocaleString()} checked`
          : ` · 상한 ${data.max_images.toLocaleString()}장까지만 검사`)
    : "";
  document.getElementById("photos-summary").textContent = en
    ? `${data.scanned_images.toLocaleString()} checked · ${data.group_count} groups · `
      + `${data.reclaimable_human} reclaimable${cappedNote}`
    : `${data.scanned_images.toLocaleString()}장 검사 · ${data.group_count}개 그룹 · `
      + `${data.reclaimable_human} 정리 가능${cappedNote}`;
  // 열지 못한 폴더의 사진은 검사하지 못했다. "비슷한 사진 없음"으로 읽히지 않게.
  const unreadable = Number(data.unreadable_dirs || 0);
  const unreadableNote = unreadable
    ? `<div class="sd-partial-note">${en
        ? `Couldn't look inside ${unreadable} folders without permission. Photos in them weren't checked.`
        : `권한이 없어 폴더 ${unreadable}곳은 살펴보지 못했습니다. 그 안의 사진은 검사하지 않았습니다.`}</div>`
    : "";
  list.innerHTML = unreadableNote;
  if (!data.group_count) {
    list.innerHTML = `<div class="q-empty">비슷한 사진을 찾지 못했습니다.</div>${unreadableNote}`;
    updatePhotosSelection();
    return;
  }
  for (const group of data.groups) {
    const card = document.createElement("div");
    card.className = "card dup-group";
    card.innerHTML = `
      <div class="dup-group-head"><b>${group.count}장</b> · ${group.reclaimable_human} 정리 가능</div>
      ${group.files.map((f) => `
        <div class="entry">
          <label class="entry-select">
            <input type="checkbox" data-id="${f.action_id}" ${f.keep ? "disabled" : ""} />
            <span class="entry-main">
              <span class="entry-path" title="${escapeHtml(f.path)}">${escapeHtml(f.path)}</span>
              ${f.keep ? `<span class="entry-reason dup-keep">기본 보관</span>` : ""}
            </span>
          </label>
          <span class="entry-size">${f.allocated_human}</span>
        </div>`).join("")}`;
    card.querySelectorAll("input[data-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        cb.checked ? selPhotos.add(cb.dataset.id) : selPhotos.delete(cb.dataset.id);
        updatePhotosSelection();
      });
    });
    list.appendChild(card);
  }
  updatePhotosSelection();
}

function updatePhotosSelection() {
  document.getElementById("photos-actions").hidden = selPhotos.size === 0;
  document.getElementById("photos-selection").textContent = `${selPhotos.size}개 선택`;
}

/* ---------- 시작 프로그램 ---------- */
const selStartup = new Set();

async function loadStartup() {
  const list = document.getElementById("startup-list");
  list.innerHTML = `<div class="q-empty is-loading">자동 실행 항목을 확인하는 중…</div>`;
  try {
    const data = await api("/api/startup-items");
    selStartup.clear();
    renderStartup(data);
  } catch (e) {
    list.innerHTML = `<div class="q-empty">${escapeHtml(e.message)}</div>`;
  }
}

function renderStartup(data) {
  const list = document.getElementById("startup-list");
  const en = isEn();
  document.getElementById("startup-summary").textContent =
    `사용자 ${data.user_count}개 · 시스템 ${data.system_count}개`;
  list.innerHTML = "";
  if (!data.items.length) {
    list.innerHTML = `<div class="q-empty">자동 실행 항목이 없습니다.</div>`;
    updateStartupSelection();
    return;
  }
  const home = data.home || "";
  const short = (text) => (home ? String(text).split(home).join("~") : String(text));
  const makeRow = (item) => {
    const row = document.createElement("div");
    row.className = "q-item su-item" + (item.manageable ? "" : " is-locked");
    const program = short(item.program || item.path);
    row.innerHTML = `
      <label class="entry-select">
        <input class="q-check" type="checkbox" data-id="${item.action_id || ""}" ${item.manageable ? "" : "disabled"}
          aria-label="${escapeHtml(item.label)}" />
        <span class="q-icon" aria-hidden="true">${skIcon(item.manageable ? "power" : "lock")}</span>
        <span class="q-main">
          <span class="q-name" title="${escapeHtml(item.path)}">${escapeHtml(item.label)}</span>
          <span class="q-from" title="${escapeHtml(item.program || item.path)}">${escapeHtml(program)}</span>
        </span>
      </label>
      <span class="badge ${item.manageable ? "low" : "medium"}">${item.manageable ? "사용자" : "시스템 · 잠김"}</span>`;
    const cb = row.querySelector("input[data-id]");
    if (item.manageable) {
      cb.addEventListener("change", () => {
        cb.checked ? selStartup.add(cb.dataset.id) : selStartup.delete(cb.dataset.id);
        row.classList.toggle("is-selected", cb.checked);
        updateStartupSelection();
      });
      if (selStartup.has(cb.dataset.id)) { cb.checked = true; row.classList.add("is-selected"); }
    }
    return row;
  };

  // 내가 끌 수 있는 것을 먼저, 보기만 하는 시스템 항목은 접어 둔다.
  const mine = data.items.filter((item) => item.manageable);
  const system = data.items.filter((item) => !item.manageable);
  if (mine.length) {
    const head = document.createElement("h2");
    head.className = "q-group";
    head.textContent = en ? `You can turn these off (${mine.length})` : `끌 수 있는 항목 ${mine.length}개`;
    list.appendChild(head);
    for (const item of mine) list.appendChild(makeRow(item));
  }
  if (system.length) {
    const box = document.createElement("details");
    box.className = "su-system";
    box.innerHTML = `
      <summary>${escapeHtml(en ? `System items, view only (${system.length})` : `시스템 항목 ${system.length}개 — 보기만 가능`)}</summary>
      <p class="su-note">${escapeHtml(en
        ? "These live in system folders. Spacekeeper shows them but never changes them."
        : "시스템 폴더에 있는 항목입니다. Spacekeeper는 보여주기만 하고 바꾸지 않습니다.")}</p>
      <div class="su-system-list"></div>`;
    const inner = box.querySelector(".su-system-list");
    for (const item of system) inner.appendChild(makeRow(item));
    list.appendChild(box);
  }
  updateStartupSelection();
}

function updateStartupSelection() {
  document.getElementById("startup-actions").hidden = selStartup.size === 0;
  document.getElementById("startup-selection").textContent = `${selStartup.size}개 선택`;
}

function initLangSwitch() {
  const current = window.SKI18N ? window.SKI18N.currentLang() : "ko";
  document.querySelectorAll(".lang-btn").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.lang === current);
    button.addEventListener("click", () => {
      if (button.dataset.lang === current) return;
      window.SKI18N.setLang(button.dataset.lang);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initLangSwitch();
  document.getElementById("decide-scan").addEventListener("click", loadDecide);
  document.getElementById("photos-scan").addEventListener("click", loadPhotos);
  document.getElementById("startup-scan").addEventListener("click", loadStartup);
  document.getElementById("photos-reclaim").addEventListener("click", async (e) => {
    const ids = [...selPhotos];
    const out = await reclaimIds(ids, e.currentTarget, "선택 항목 격리", bytesForIds(ids));
    if (out) await loadPhotos();
  });
  document.getElementById("startup-reclaim").addEventListener("click", async (e) => {
    const ids = [...selStartup];
    const out = await reclaimIds(ids, e.currentTarget, "선택 항목 끄기", 0);
    if (out) await loadStartup();
  });
  startSystemMonitor();
  document.getElementById("preset").addEventListener("change", (e) => {
    document.getElementById("path-input").disabled = e.currentTarget.value !== "custom";
    updateScanCta();
  });
  document.getElementById("path-input").addEventListener("input", updateScanCta);
  document.getElementById("path-input").disabled = true;
  updateScanCta();
  document.getElementById("scan-btn").addEventListener("click", runScan);
  document.getElementById("scan-btn-2").addEventListener("click", runScan);
  document.getElementById("scan-retry").addEventListener("click", runScan);
  document.querySelectorAll("[data-start-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.startView));
  });
  document.getElementById("scan-open-settings").addEventListener("click", (event) =>
    openSystemSettings(event.currentTarget),
  );
  document.getElementById("fav-add")?.addEventListener("click", addCurrentFavorite);
  document.getElementById("sd-scan")?.addEventListener("click", loadSystemData);
  document.getElementById("sd-acc-run")?.addEventListener("click", loadDiskAccounting);
  loadFavorites();
  document.getElementById("cancel-scan").addEventListener("click", cancelScan);
  document.getElementById("result-search").addEventListener("input", renderFilteredResults);
  document.getElementById("risk-filter").addEventListener("change", renderFilteredResults);
  document.getElementById("result-sort").addEventListener("change", renderFilteredResults);
  document.getElementById("select-low-risk").addEventListener("click", selectLowRisk);
  document.getElementById("smart-clean-btn")?.addEventListener("click", smartClean);

  document.getElementById("tree-load-btn")?.addEventListener("click", () => {
    const p = document.getElementById("tree-path-input").value.trim();
    loadSpaceTree(p);
  });
  document.getElementById("lf-scan-btn")?.addEventListener("click", loadLargeFiles);
  document.getElementById("bc-scan-btn")?.addEventListener("click", loadBrowserCaches);
  document.getElementById("save-schedule-btn")?.addEventListener("click", saveSchedule);

  const shortcutModal = document.getElementById("shortcut-modal");
  document.getElementById("close-shortcut-modal")?.addEventListener("click", () => shortcutModal?.close());

  // 데스크탑 앱 안에서는 웹뷰 기본 우클릭 메뉴(새로 고침 등)를 띄우지 않는다.
  // 맥 앱에서 우클릭에 "새로 고침"이 뜨면 웹페이지라는 티가 난다.
  // 글자를 복사할 이유가 있는 곳(입력칸·경로·명령)은 그대로 둔다.
  // 브라우저로 개발할 때(--serve)는 요소 검사를 써야 하니 막지 않는다.
  if (document.documentElement.dataset.shell === "desktop") {
    const COPYABLE = "input, textarea, [contenteditable='true'], code, pre, .sd-path, .sd-cmd, .diag-path, .entry-path, .scan-current-path, .sig-path";
    document.addEventListener("contextmenu", (e) => {
      if (!e.target.closest?.(COPYABLE)) e.preventDefault();
    });
  }

  const navOrder = ["dashboard", "spacetree", "systemdata", "largefiles", "duplicates", "photos", "decide", "apps", "browsercache", "startup", "quarantine", "history", "schedule", "diagnostics"];
  const fromHash = location.hash.slice(1);
  if (navOrder.includes(fromHash)) switchView(fromHash);

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (e.key === "?" || (e.key === "/" && (e.metaKey || e.ctrlKey))) {
      if (tag !== "INPUT" && tag !== "SELECT") {
        e.preventDefault();
        shortcutModal?.showModal();
        return;
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
      const activeView = document.querySelector(".view.active")?.id;
      const search = activeView === "view-quarantine"
        ? document.getElementById("q-search")
        : activeView === "view-dashboard" && !document.getElementById("results").hidden
          ? document.getElementById("result-search")
          : null;
      if (search && !search.closest("[hidden]")) {
        e.preventDefault();
        search.focus();
        search.select();
      }
    } else if ((e.metaKey || e.ctrlKey) && navOrder[Number(e.key) - 1]) {
      e.preventDefault();
      switchView(navOrder[Number(e.key) - 1]);
    } else if (e.key === "Escape") {
      if (shortcutModal?.open) {
        shortcutModal.close();
      } else if (tag === "INPUT" || tag === "SELECT") {
        document.activeElement.blur();
      }
    }
  });
  document.getElementById("export-scan").addEventListener("click", (e) => {
    closeToolMenu();
    exportLastScan(e);
  });
  wireToolMenu();
  document.getElementById("history-refresh")?.addEventListener("click", loadHistory);

  document.getElementById("reclaim-btn").addEventListener("click", async (e) => {
    const ids = [...selDash];
    const out = await reclaimIds(ids, e.currentTarget, "선택 항목 격리", bytesForIds(ids));
    if (out) { selDash.clear(); await runScan(); }
  });
  document.getElementById("clear-sel").addEventListener("click", () => {
    selDash.clear();
    renderFilteredResults();
  });

  document.getElementById("dup-reclaim").addEventListener("click", async (e) => {
    const ids = [...selDup];
    const out = await reclaimIds(ids, e.currentTarget, "선택 파일 격리", bytesForIds(ids));
    if (out) await runScan();
  });

  document.getElementById("apps-scan").addEventListener("click", loadApps);
  document.getElementById("apps-reclaim").addEventListener("click", async (e) => {
    const ids = [...selApps];
    const out = await reclaimIds(ids, e.currentTarget, "선택 항목 격리", bytesForIds(ids));
    if (out) await loadApps();
  });

  document.getElementById("refresh-q").addEventListener("click", loadQuarantine);
  document.getElementById("empty-q").addEventListener("click", emptyQuarantine);
  document.getElementById("q-search").addEventListener("input", renderQuarantine);
  document.getElementById("q-sort").addEventListener("change", renderQuarantine);
  document.getElementById("q-select-all").addEventListener("change", (event) => {
    for (const item of filteredQuarantineItems()) {
      event.currentTarget.checked ? selQ.add(item.action_id) : selQ.delete(item.action_id);
    }
    renderQuarantine();
  });
  document.getElementById("diagnostics-refresh").addEventListener("click", loadDiagnostics);
  document.getElementById("open-privacy-settings").addEventListener("click", openSystemSettings);
  document.querySelectorAll(".nav-item").forEach((b) =>
    b.addEventListener("click", () => switchView(b.dataset.view)));
});
