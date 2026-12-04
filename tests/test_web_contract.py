import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APP_JS = (ROOT / "spacekeeper" / "web" / "app.js").read_text(encoding="utf-8")
INDEX_HTML = (ROOT / "spacekeeper" / "web" / "index.html").read_text(encoding="utf-8")


class WebContractTests(unittest.TestCase):
    def test_html_ids_are_unique_and_cover_javascript_references(self) -> None:
        html_ids = re.findall(r'\bid="([^"]+)"', INDEX_HTML)
        js_ids = set(re.findall(r'getElementById\("([^"]+)"\)', APP_JS))

        self.assertEqual(len(html_ids), len(set(html_ids)))
        self.assertEqual(js_ids - set(html_ids), set())

    def test_low_risk_helper_only_selects_items(self) -> None:
        section = APP_JS.split("function selectLowRisk()", 1)[1].split(
            "function renderFilteredResults()", 1
        )[0]

        self.assertIn("selDash.add", section)
        self.assertNotIn("reclaimIds(", section)
        self.assertNotIn("/api/reclaim", section)

    def test_quick_quarantine_only_submits_low_risk_scan_entries(self) -> None:
        import shutil
        import subprocess

        node = shutil.which("node")
        if node is None:
            self.skipTest("node가 없어 app.js를 실행할 수 없습니다.")
        script = r"""
const assert = require("node:assert/strict");
const fs = require("node:fs");
const run = new Function("document", "window", "assert", fs.readFileSync(process.argv[1], "utf8") + `
return async () => {
  const large = { action_id: "movie", risk: "high", allocated_bytes: 900 };
  const download = { action_id: "download", risk: "medium", allocated_bytes: 400 };
  const cache = { action_id: "cache", risk: "low", allocated_bytes: 42 };
  lastScan = { entries: [large, download, cache] };
  selDash.add(large.action_id);
  selDash.add(download.action_id);
  const confirmations = [];
  const requests = [];
  let confirmed = false;
  let refreshes = 0;
  confirmDialog = async ({ title, count }) => {
    confirmations.push({ title, count });
    return confirmed;
  };
  icloudNotice = async () => "";
  toast = () => {};
  renderFilteredResults = () => {};
  api = async (path, options) => {
    assert.equal(path, "/api/reclaim");
    requests.push(JSON.parse(options.body));
    return { moved_count: 1, quarantined_bytes: 42, skipped_count: 0 };
  };
  runScan = async () => { refreshes += 1; };

  await smartClean();
  assert.deepEqual(confirmations.pop(), { title: "낮은 위험 항목을 격리할까요?", count: "1개 항목 · 42 B" });
  assert.deepEqual(requests, []);
  assert.deepEqual([...selDash], ["movie", "download"]);
  assert.equal(refreshes, 0);

  confirmed = true;
  await smartClean();
  assert.deepEqual(requests.pop(), { action_ids: ["cache"], confirmed: true });
  assert.deepEqual([...selDash], ["movie", "download"]);
  assert.equal(refreshes, 1);

  confirmations.length = 0;
  lastScan = { entries: [large] };
  await smartClean();
  assert.deepEqual(requests, []);
  assert.deepEqual(confirmations, []);
  assert.equal(refreshes, 1);
};
`);
const document = { querySelector() {}, addEventListener() {}, getElementById() { return { scrollIntoView() {} }; } };
const window = { addEventListener() {}, matchMedia() { return { matches: true }; } };
run(document, window, assert)().catch((error) => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [node, "-e", script, str(ROOT / "spacekeeper" / "web" / "app.js")],
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_dashboard_explains_only_reported_scan_permission_limits(self) -> None:
        import shutil
        import subprocess

        self.assertIn('<section id="view-dashboard" class="view active">', INDEX_HTML)
        self.assertNotIn('id="onboarding"', INDEX_HTML)
        self.assertRegex(INDEX_HTML, r'<[^>]*\bid="scan-permission-note"[^>]*\bhidden\b')
        node = shutil.which("node")
        if node is None:
            self.skipTest("node가 없어 app.js를 실행할 수 없습니다.")
        script = r"""
const assert = require("node:assert/strict");
const fs = require("node:fs");
class Element {
  value = "";
  style = {};
  classList = { add() {}, remove() {}, toggle() {} };
  listeners = {};
  addEventListener(event, callback) { this.listeners[event] = callback; }
  click() { return this.listeners.click({ currentTarget: this }); }
  querySelector() {}
  removeAttribute() {}
}
const ids = fs.readFileSync(process.argv[2], "utf8").matchAll(/\bid="([^"]+)"/g);
const elements = new Map(Array.from(ids, ([, id]) => [id, new Element()]));
const listeners = {};
const document = {
  documentElement: { dataset: {} },
  getElementById(id) { return elements.get(id); },
  addEventListener(event, callback) { listeners[event] = callback; },
  querySelector() {},
  querySelectorAll() { return []; },
};
const window = { addEventListener() {}, matchMedia() { return { matches: true }; } };
const load = new Function("document", "window", "location", "HTMLElement", "assert",
  fs.readFileSync(process.argv[1], "utf8") + `
return async (ready) => {
  startSystemMonitor = () => {};
  loadFavorites = () => {};
  wireToolMenu = () => {};
  renderFilteredResults = () => {};
  renderDuplicates = () => {};
  const get = (id) => document.getElementById(id);
  const result = {
    roots: ["/Users/demo"],
    disk: { total: 100, used: 10, free: 90 }, review_bytes: 0,
    by_risk: { low: 0, medium: 0, high: 0 },
    entries: [], duplicates: [], scanned_files: 3, duration: 0.1,
    skipped: { permission_denied: 2, excluded_paths: 1, cloud_dirs: 1 },
  };
  let nextPath = "~";
  let completion = { status: "completed", result };
  const settingsRequests = [];
  api = async (path, options) => {
    if (path === "/api/scan/start") {
      assert.deepEqual(JSON.parse(options.body).paths, [nextPath]);
      return { job_id: "scan", status: "running" };
    }
    if (path === "/api/scan/status?job_id=scan") return completion;
    assert.equal(path, "/api/open-system-settings");
    settingsRequests.push(options.method);
    return { opened: true };
  };
  toast = () => {};
  get("preset").value = "home";
  ready();

  await get("scan-btn-2").click();
  assert.equal(get("scan-result-path").textContent, "/Users/demo");
  assert.equal(get("scan-permission-note").hidden, false);
  assert.match(get("scan-permission-status").textContent, /2/);
  assert.equal(get("hero-eyebrow").textContent, "확인한 범위에 정리 후보 없음");
  assert.equal(get("hero-clean").textContent, "접근할 수 있는 범위에서 정리할 만한 파일을 찾지 못했습니다.");
  assert.deepEqual(settingsRequests, []);
  await get("scan-open-settings").click();
  assert.deepEqual(settingsRequests, ["POST"]);

  get("preset").value = "downloads";
  nextPath = "~/Downloads";
  completion = { status: "failed", error: "분석할 경로가 없습니다." };
  await get("scan-btn").click();
  assert.equal(get("scan-failure").hidden, false);
  assert.equal(get("scan-failure-detail").textContent, "분석할 경로가 없습니다.");
  assert.equal(get("scan-previous-result").hidden, false);
  assert.equal(get("results").hidden, false);
  assert.equal(get("scan-result-path").textContent, "/Users/demo");

  result.roots = ["/Users/demo/Downloads"];
  result.skipped.permission_denied = 0;
  completion = { status: "completed", result };
  await get("scan-retry").click();
  assert.equal(get("scan-failure").hidden, true);
  assert.equal(get("scan-result-path").textContent, "/Users/demo/Downloads");
  assert.equal(get("scan-permission-note").hidden, true);
  assert.equal(get("hero-eyebrow").textContent, "정리 후보 없음");
};
`);
load(document, window, { hash: "" }, Element, assert)(listeners.DOMContentLoaded)
  .catch((error) => { console.error(error); process.exitCode = 1; });
"""
        web = ROOT / "spacekeeper" / "web"
        result = subprocess.run(
            [node, "-e", script, str(web / "app.js"), str(web / "index.html")],
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_duplicate_cleanup_is_opt_in_and_preserves_default_copy(self) -> None:
        section = APP_JS.split("function renderDuplicates()", 1)[1].split(
            "function updateDupSelection()", 1
        )[0]

        self.assertIn('class="dup-all"', section)
        self.assertIn('${f.keep ? "disabled" : ""}', section)
        self.assertNotIn('${f.keep ? "" : "checked"}', section)

    def test_interactive_controls_expose_accessible_state(self) -> None:
        self.assertIn('role="group" aria-label="결과 필터 및 작업"', INDEX_HTML)
        self.assertIn('aria-label="격리함 경로 검색"', INDEX_HTML)
        self.assertIn('aria-atomic="true"', INDEX_HTML)
        self.assertIn('aria-expanded="${risk === "low"}"', APP_JS)
        self.assertIn('aria-busy="true"', INDEX_HTML)

    def test_static_buttons_declare_button_type(self) -> None:
        tags = re.findall(r"<button\b[^>]*>", INDEX_HTML)
        missing = [tag for tag in tags if not re.search(r'\btype="button"', tag)]
        self.assertEqual(missing, [])

    def test_diagnostics_explains_bundled_runtime(self) -> None:
        self.assertIn('data.runtime.mode === "bundled"', APP_JS)
        self.assertIn("별도의 Python 설치가 필요하지 않습니다.", APP_JS)

    def test_api_requests_include_app_token(self) -> None:
        self.assertIn('name="spacekeeper-api-token"', INDEX_HTML)
        self.assertIn("__SPACEKEEPER_API_TOKEN__", INDEX_HTML)
        self.assertIn('"X-Spacekeeper-Token"', APP_JS)
        self.assertIn('credentials: "same-origin"', APP_JS)

    def test_auto_quarantine_is_visibly_off_by_default(self) -> None:
        match = re.search(
            r'<input type="checkbox" id="sched-auto-clean"([^>]*)>',
            INDEX_HTML,
        )
        self.assertIsNotNone(match)
        self.assertNotIn("checked", match.group(1))
        self.assertIn("기본은 꺼짐", INDEX_HTML)


if __name__ == "__main__":
    unittest.main()


class I18nNoRewriteLoopTests(unittest.TestCase):
    """영어 모드에서 번역이 원문과 같으면 아무것도 쓰지 않아야 한다.

    쓰면 MutationObserver가 다시 불려 페이지가 멈춘다(2026-11-20, 시스템 데이터의
    "Command Line Tools").
    """

    def test_identical_translation_does_not_rewrite_text(self) -> None:
        import shutil
        import subprocess

        node = shutil.which("node")
        if node is None:
            self.skipTest("node가 없어 i18n.js를 실행할 수 없습니다.")
        script = r"""
const fs = require("fs");
const src = fs.readFileSync(process.argv[1], "utf8");
const make = new Function("window","localStorage","navigator","document","Node","NodeFilter","MutationObserver",
  src + "; return { EN, translateText, translateNode };");
const api = make({}, { getItem: () => "en" }, { language: "en" },
  { addEventListener() {} }, { TEXT_NODE: 3, ELEMENT_NODE: 1 }, {}, function () {});
const same = Object.entries(api.EN).filter(([k, v]) => k === v).map(([k]) => k);
let writes = 0;
for (const key of same.concat(["Command Line Tools"])) {
  let value = key;
  const text = { nodeType: 3, get nodeValue() { return value; }, set nodeValue(v) { writes++; value = v; } };
  api.translateText(text);
}
const translated = { nodeType: 3, nodeValue: "취소" };
api.translateText(translated);
console.log(JSON.stringify({ writes, translated: translated.nodeValue }));
"""
        out = subprocess.run(
            [node, "-e", script, str(ROOT / "spacekeeper" / "web" / "i18n.js")],
            capture_output=True, text=True, timeout=30, check=True,
        )
        result = __import__("json").loads(out.stdout)
        self.assertEqual(result["writes"], 0)
        self.assertEqual(result["translated"], "Cancel")

    def test_english_covers_joined_reasons_and_excluded_paths(self) -> None:
        """영어 화면에 한국어가 남던 두 곳: 이어 붙은 이유 문장과 「제외 경로 N건」."""
        import shutil
        import subprocess

        node = shutil.which("node")
        if node is None:
            self.skipTest("node가 없어 i18n.js를 실행할 수 없습니다.")
        script = r"""
const fs = require("fs");
const src = fs.readFileSync(process.argv[1], "utf8");
const make = new Function("window","localStorage","navigator","document","Node","NodeFilter","MutationObserver",
  src + "; return { translateText };");
const api = make({}, { getItem: () => "en" }, { language: "en" },
  { addEventListener() {} }, { TEXT_NODE: 3, ELEMENT_NODE: 1 }, {}, function () {});
const say = (value) => { const node = { nodeType: 3, nodeValue: value }; api.translateText(node); return node.nodeValue; };
console.log(JSON.stringify([
  say("제외 경로 1건"),
  say("제외 경로 12건"),
  say("큰 파일 기준을 넘었습니다 (943718400 bytes). 다운로드 폴더에서 634일 동안 수정되지 않았습니다."),
  say("큰 파일 기준을 넘었습니다 (1 bytes). 사전에 없는 문장입니다."),
  say("전체 13개 중 4개 표시"),
]));
"""
        out = subprocess.run(
            [node, "-e", script, str(ROOT / "spacekeeper" / "web" / "i18n.js")],
            capture_output=True, text=True, timeout=30, check=True,
        )
        self.assertEqual(__import__("json").loads(out.stdout), [
            "1 excluded path",
            "12 excluded paths",
            "Exceeds the large-file threshold (943718400 bytes). "
            "Not modified in the Downloads folder for 634 days.",
            "큰 파일 기준을 넘었습니다 (1 bytes). 사전에 없는 문장입니다.",
            "4 of 13",
        ])

    def test_attribute_and_text_writes_go_through_change_checks(self) -> None:
        i18n = (ROOT / "spacekeeper" / "web" / "i18n.js").read_text(encoding="utf-8")
        self.assertNotIn("textNode.nodeValue = ", i18n.replace(
            "if (value !== textNode.nodeValue) textNode.nodeValue = value;", ""))
        self.assertNotIn("el.setAttribute(attr, EN[key])", i18n)
        self.assertNotIn("el.setAttribute(attr, patterned)", i18n)


class SpaceTreeRequestOrderTests(unittest.TestCase):
    def test_only_the_latest_space_tree_request_renders(self) -> None:
        # 홈 전체는 수십 초 걸린다. 늦게 끝난 옛 요청이 새 화면을 덮으면 안 된다.
        body = APP_JS[APP_JS.index("async function loadSpaceTree"):]
        body = body[: body.index("\n}\n")]
        self.assertIn("const request = ++spaceTreeRequest;", body)
        after_fetch = body[body.index("await api(url);"):]
        self.assertLess(
            after_fetch.index("if (request !== spaceTreeRequest) return;"),
            after_fetch.index("renderTreemap(data);"),
        )
        catch_block = body[body.index("} catch (e) {"):]
        self.assertIn("if (request !== spaceTreeRequest) return;", catch_block)


class StaticTextIsTranslatedTests(unittest.TestCase):
    """화면에 고정으로 박힌 한국어 문구는 영어 사전(또는 패턴)에 있어야 한다.

    2026-11-29: 격리함의 "원래 위치로" 버튼 등 8개가 영어 모드에서 한국어로 남아 있었다.
    """

    # 언어 선택 스위치의 "한국어"는 번역하지 않는 것이 맞다.
    ALLOWED = {"한국어"}

    def test_fixed_korean_text_in_the_page_has_an_english_entry(self) -> None:
        import json
        import shutil
        import subprocess

        node = shutil.which("node")
        if node is None:
            self.skipTest("node가 없어 i18n.js를 실행할 수 없습니다.")
        web = ROOT / "spacekeeper" / "web"
        script = r"""
const fs = require("fs");
const [i18n, ...files] = process.argv.slice(1);
const make = new Function("window","localStorage","navigator","document","Node","NodeFilter","MutationObserver",
  fs.readFileSync(i18n, "utf8") + "; return { EN, applyPatterns };");
const { EN, applyPatterns } = make({}, { getItem: () => "en" }, { language: "en" },
  { addEventListener() {} }, {}, {}, function () {});
const seen = new Set(); const missing = [];
const check = (raw) => {
  const text = raw.replace(/\s+/g, " ").trim();
  // 템플릿 값이 끼거나 코드 조각이 잡힌 것은 건너뛴다.
  if (!text || /[;{}=]|\$\{/.test(text) || seen.has(text)) return;
  seen.add(text);
  if (EN[text] === undefined && applyPatterns(text) === null) missing.push(text);
};
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  for (const m of source.matchAll(/>([^<>`]*[가-힣][^<>`]*)</g)) check(m[1]);
  for (const m of source.matchAll(/(?:placeholder|title|aria-label)="([^"]*[가-힣][^"]*)"/g)) check(m[1]);
}
console.log(JSON.stringify(missing));
"""
        out = subprocess.run(
            [node, "-e", script, str(web / "i18n.js"), str(web / "index.html"), str(web / "app.js")],
            capture_output=True, text=True, timeout=30, check=True,
        )
        missing = [text for text in json.loads(out.stdout) if text not in self.ALLOWED]
        self.assertEqual(missing, [], "영어 번역이 없는 화면 문구")
