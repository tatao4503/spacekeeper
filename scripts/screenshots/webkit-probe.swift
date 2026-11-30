import AppKit
import WebKit

let url = URL(string: CommandLine.arguments[1])!
let out = CommandLine.arguments[2]
let appearanceName = CommandLine.arguments.count > 3 ? CommandLine.arguments[3] : "light"
let preJS = CommandLine.arguments.count > 4 ? CommandLine.arguments[4] : ""
let waitSeconds = CommandLine.arguments.count > 5 ? (Double(CommandLine.arguments[5]) ?? 3) : 3

final class Probe: NSObject, WKNavigationDelegate {
    let web: WKWebView
    let window: NSWindow
    override init() {
        let cfg = WKWebViewConfiguration()
        let js = """
        window.__errs = [];
        window.addEventListener('error', e => window.__errs.push(String(e.message) + ' @' + (e.filename||'').split('/').pop() + ':' + e.lineno));
        window.addEventListener('unhandledrejection', e => window.__errs.push('rejection: ' + String(e.reason)));
        """
        cfg.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1180, height: 820), configuration: cfg)
        window = NSWindow(contentRect: NSRect(x: -3000, y: -3000, width: 1180, height: 820), styleMask: [.titled], backing: .buffered, defer: false)
        super.init()
        window.appearance = NSAppearance(named: appearanceName == "dark" ? .darkAqua : .aqua)
        web.appearance = window.appearance
        window.contentView = web
        window.orderBack(nil)
        web.navigationDelegate = self
        web.load(URLRequest(url: url))
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) {
            let pre = "localStorage.setItem('sk_onboarded','1'); localStorage.setItem('sk_lang','ko'); var ob=document.getElementById('onboarding'); if(ob) ob.hidden=true; var st=document.createElement('style'); st.textContent='*{animation:none!important;transition:none!important}'; document.head.appendChild(st);" + preJS + "; true"
            self.web.evaluateJavaScript(pre) { _, e in
                if let e = e { print("preJS error:", e) }
                DispatchQueue.main.asyncAfter(deadline: .now() + waitSeconds) { self.report() }
            }
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { print("didFail", error); exit(2) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { print("provisional fail", error); exit(2) }
    func report() {
        let probe = """
        (() => {
          const cs = (sel) => { const el = document.querySelector(sel); if (!el) return null; const c = getComputedStyle(el); const r = el.getBoundingClientRect();
            return {display: c.display, opacity: c.opacity, visibility: c.visibility, w: Math.round(r.width), h: Math.round(r.height), bg: c.backgroundColor, color: c.color}; };
          return JSON.stringify({ errs: window.__errs, shell: document.documentElement.dataset.shell || null,
            textLen: document.body.innerText.length, sidebar: cs('.sidebar'), main: cs('.main'), nav: cs('.nav-item'), h1: cs('.page-header h1'),
            body: cs('body'), sheets: document.styleSheets.length, scripts: [typeof switchView, typeof skIcon, typeof window.SKI18N] });
        })()
        """
        web.evaluateJavaScript(probe) { result, error in
            if let r = result as? String, let d = r.data(using: .utf8), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] {
                print("errs:", o["errs"] ?? "?", "textLen:", o["textLen"] ?? "?")
            } else { print(result ?? "nil", error.map { "JS error: \($0)" } ?? "") }
            let conf = WKSnapshotConfiguration()
            self.web.takeSnapshot(with: conf) { image, err in
                if let image = image, let tiff = image.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
                   let png = rep.representation(using: .png, properties: [:]) {
                    try? png.write(to: URL(fileURLWithPath: out))
                    print("snapshot saved")
                } else { print("snapshot failed", err as Any) }
                exit(0)
            }
        }
    }
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let probe = Probe()
DispatchQueue.main.asyncAfter(deadline: .now() + 90) { print("timeout"); exit(3) }
app.run()
