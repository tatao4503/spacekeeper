// DMG 창 배경(660×440pt)을 그린다. 첫 실행 안내가 바뀌면 여기 문구를 고치고
// scripts/dmg/build.sh를 돌린다.
//   render-background <out.png> <배율 1|2>
//
// 문구는 실제 macOS 화면에서 확인한 이름을 쓴다 (2026-11, macOS 27):
//   경고창 버튼 "완료", 시스템 설정 → 개인정보 보호 및 보안 → 보안 → "그래도 열기"
import AppKit

let args = CommandLine.arguments
guard args.count >= 3, let scale = Int(args[2]), scale == 1 || scale == 2 else {
    FileHandle.standardError.write("사용법: render-background <out.png> <1|2>\n".data(using: .utf8)!)
    exit(2)
}
// 창 크기·아이콘 위치는 desktop/finalize-macos-release.sh와 맞춘다 (창 660×440, 아이콘 y=150).
// Finder가 제목 막대(32pt)와 경로 막대(29pt)를 창 안에 그리므로, 글자는 위에서 360pt 안에 둔다.
let W = 660, H = 440
guard let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: W * scale, pixelsHigh: H * scale, bitsPerSample: 8,
    samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
    bytesPerRow: 0, bitsPerPixel: 0
) else { exit(1) }
rep.size = NSSize(width: W, height: H)  // 포인트 크기를 정해 두면 2배 그림이 144dpi로 저장된다
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)

// 위에서부터의 y로 쓰기 위한 변환
func y(_ top: CGFloat) -> CGFloat { CGFloat(H) - top }
func rgb(_ hex: Int, _ alpha: CGFloat = 1) -> NSColor {
    NSColor(srgbRed: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255,
            blue: CGFloat(hex & 0xff) / 255, alpha: alpha)
}

// 바탕: 밝은 회색, 오른쪽 위에만 옅은 파랑
NSGradient(starting: rgb(0xf7f7f9), ending: rgb(0xf2f2f5))!
    .draw(in: NSRect(x: 0, y: 0, width: W, height: H), angle: -90)
NSGradient(starting: rgb(0x4a90ff, 0.13), ending: rgb(0x4a90ff, 0))!
    .draw(fromCenter: NSPoint(x: 560, y: y(40)), radius: 0,
          toCenter: NSPoint(x: 560, y: y(40)), radius: 330, options: [])

// 앱 아이콘(170,150)에서 Applications(490,150)로 가는 점선 화살표
rgb(0x3b82f6).setFill()
var x: CGFloat = 262
while x <= 372 {
    NSBezierPath(ovalIn: NSRect(x: x - 1.7, y: y(150) - 1.7, width: 3.4, height: 3.4)).fill()
    x += 11
}
let head = NSBezierPath()
head.move(to: NSPoint(x: 381, y: y(141)))
head.line(to: NSPoint(x: 397, y: y(150)))
head.line(to: NSPoint(x: 381, y: y(159)))
head.close()
head.fill()

func line(_ text: String, top: CGFloat, size: CGFloat, weight: NSFont.Weight, color: NSColor) {
    let style = NSMutableParagraphStyle()
    style.alignment = .center
    let attrs: [NSAttributedString.Key: Any] = [
        .font: NSFont.systemFont(ofSize: size, weight: weight), .foregroundColor: color,
        .paragraphStyle: style,
    ]
    let height = size * 1.5
    (text as NSString).draw(in: NSRect(x: 20, y: y(top) - height, width: CGFloat(W) - 40, height: height),
                            withAttributes: attrs)
}
line("Applications 폴더로 끌어다 놓으세요", top: 270, size: 15, weight: .semibold, color: rgb(0x1d1d1f))
line("처음 열 때 macOS가 막으면 ‘완료’를 누른 뒤", top: 298, size: 12, weight: .regular, color: rgb(0x6e6e73))
line("시스템 설정 → 개인정보 보호 및 보안 → 맨 아래 ‘그래도 열기’", top: 315, size: 12, weight: .medium, color: rgb(0x48484a))
line("First launch: System Settings → Privacy & Security → Open Anyway", top: 337, size: 10.5, weight: .regular, color: rgb(0x8e8e93))

NSGraphicsContext.restoreGraphicsState()
guard let png = rep.representation(using: .png, properties: [:]) else { exit(1) }
try png.write(to: URL(fileURLWithPath: args[1]))
