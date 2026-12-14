import AppKit
import Foundation

guard CommandLine.arguments.count == 3 else {
  fatalError("Usage: swift render-app-icon.swift <transparent-logo.png> <output-icon.png>")
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2])
guard let logo = NSImage(contentsOf: inputURL) else {
  fatalError("Could not read logo at \(inputURL.path)")
}

let size = 1024
let inset = 112
let logoSize = size - inset * 2
guard let bitmap = NSBitmapImageRep(
  bitmapDataPlanes: nil,
  pixelsWide: size,
  pixelsHigh: size,
  bitsPerSample: 8,
  samplesPerPixel: 4,
  hasAlpha: true,
  isPlanar: false,
  colorSpaceName: .deviceRGB,
  bytesPerRow: 0,
  bitsPerPixel: 0
) else {
  fatalError("Could not allocate the app icon canvas")
}

NSGraphicsContext.saveGraphicsState()
let context = NSGraphicsContext(bitmapImageRep: bitmap)!
NSGraphicsContext.current = context
context.imageInterpolation = .high
NSColor.white.setFill()
NSRect(x: 0, y: 0, width: size, height: size).fill()
logo.draw(
  in: NSRect(x: inset, y: inset, width: logoSize, height: logoSize),
  from: .zero,
  operation: .sourceOver,
  fraction: 1,
  respectFlipped: false,
  hints: [.interpolation: NSImageInterpolation.high]
)
context.flushGraphics()
NSGraphicsContext.restoreGraphicsState()

guard let png = bitmap.representation(using: .png, properties: [:]) else {
  fatalError("Could not encode the app icon PNG")
}
try png.write(to: outputURL, options: .atomic)
