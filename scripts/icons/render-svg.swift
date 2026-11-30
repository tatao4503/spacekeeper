// SVG 한 장을 투명 배경 PNG로 그린다. PIL 같은 외부 도구 없이 AppKit만 쓴다.
//   render-svg <in.svg> <out.png> <픽셀 크기> [shadow]
// shadow를 주면 macOS 앱 아이콘 규격의 그림자(1024 기준 아래로 10, 흐림 10, 검정 30%)를 넣는다.
import AppKit

let args = CommandLine.arguments
guard args.count >= 4, let size = Int(args[3]), size > 0 else {
    FileHandle.standardError.write("사용법: render-svg <in.svg> <out.png> <픽셀 크기> [shadow]\n".data(using: .utf8)!)
    exit(2)
}
guard let image = NSImage(contentsOf: URL(fileURLWithPath: args[1])) else {
    FileHandle.standardError.write("SVG를 읽지 못했습니다: \(args[1])\n".data(using: .utf8)!)
    exit(1)
}
guard let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: 4,
    hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
) else { exit(1) }
rep.size = NSSize(width: size, height: size)
NSGraphicsContext.saveGraphicsState()
let context = NSGraphicsContext(bitmapImageRep: rep)!
context.imageInterpolation = .high
NSGraphicsContext.current = context
if args.count > 4, args[4] == "shadow" {
    let scale = CGFloat(size) / 1024
    let shadow = NSShadow()
    shadow.shadowOffset = NSSize(width: 0, height: -10 * scale)
    shadow.shadowBlurRadius = 10 * scale
    shadow.shadowColor = NSColor.black.withAlphaComponent(0.3)
    shadow.set()
}
image.draw(in: NSRect(x: 0, y: 0, width: size, height: size), from: .zero, operation: .sourceOver, fraction: 1)
NSGraphicsContext.restoreGraphicsState()
guard let png = rep.representation(using: .png, properties: [:]) else { exit(1) }
try png.write(to: URL(fileURLWithPath: args[2]))
