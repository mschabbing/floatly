// Draws all icons. Usage: swift tools/make-icons.swift <images dir> [<AppIcon.appiconset dir>]
import AppKit

func png(_ size: Int, _ path: String, _ draw: (CGFloat) -> Void) {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    draw(CGFloat(size))
    NSGraphicsContext.restoreGraphicsState()
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}

// Two overlapping screens in a unit square placed in `r`.
func glyph(in r: NSRect, color: NSColor) {
    func rect(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> NSRect {
        NSRect(x: r.minX + x * r.width, y: r.minY + y * r.height, width: w * r.width, height: h * r.height)
    }
    let line = r.width * 0.085
    color.set()
    let big = NSBezierPath(roundedRect: rect(0.05, 0.3, 0.76, 0.56), xRadius: r.width * 0.1, yRadius: r.width * 0.1)
    big.lineWidth = line
    big.stroke()
    let small = rect(0.46, 0.12, 0.5, 0.38)
    let context = NSGraphicsContext.current!
    context.compositingOperation = .clear
    NSBezierPath(roundedRect: small.insetBy(dx: -line, dy: -line), xRadius: r.width * 0.12, yRadius: r.width * 0.12).fill()
    context.compositingOperation = .sourceOver
    NSBezierPath(roundedRect: small, xRadius: r.width * 0.07, yRadius: r.width * 0.07).fill()
}

func appIcon(_ s: CGFloat) {
    let tile = NSRect(x: 0, y: 0, width: s, height: s).insetBy(dx: s * 0.1, dy: s * 0.1)
    let mark = NSImage(size: NSSize(width: s, height: s), flipped: false) { _ in
        glyph(in: tile.insetBy(dx: s * 0.13, dy: s * 0.13), color: .white); return true
    }
    let shape = NSBezierPath(roundedRect: tile, xRadius: s * 0.18, yRadius: s * 0.18)
    NSGradient(starting: NSColor(srgbRed: 1, green: 0.66, blue: 0.1, alpha: 1),
               ending: NSColor(srgbRed: 0.95, green: 0.42, blue: 0, alpha: 1))!.draw(in: shape, angle: -90)
    mark.draw(in: NSRect(x: 0, y: 0, width: s, height: s))
}

let args = CommandLine.arguments
for s in [16, 19, 32, 38, 48, 72] {
    png(s, "\(args[1])/toolbar-\(s).png") { glyph(in: NSRect(x: 0, y: 0, width: $0, height: $0), color: .black) }
}
for s in [48, 96, 128, 256, 512] { png(s, "\(args[1])/icon-\(s).png", appIcon) }
if args.count > 2 {
    var images: [[String: String]] = []
    for s in [16, 32, 128, 256, 512] {
        for scale in [1, 2] {
            let name = "icon-\(s)@\(scale)x.png"
            png(s * scale, "\(args[2])/\(name)", appIcon)
            images.append(["idiom": "mac", "size": "\(s)x\(s)", "scale": "\(scale)x", "filename": name])
        }
    }
    let json: [String: Any] = ["images": images, "info": ["author": "xcode", "version": 1]]
    try! JSONSerialization.data(withJSONObject: json, options: [.prettyPrinted, .sortedKeys])
        .write(to: URL(fileURLWithPath: "\(args[2])/Contents.json"))
}
