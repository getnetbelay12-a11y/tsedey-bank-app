import AppKit
import Foundation

struct OutputImage {
  let relativePath: String
  let size: Int
}

let repoRoot = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let sourceLogoURL = repoRoot.appendingPathComponent("assets/tsedey-bank-logo.png")
let masterIconURL = repoRoot.appendingPathComponent("assets/tsedey-bank-icon.png")

guard let sourceLogo = NSImage(contentsOf: sourceLogoURL) else {
  fputs("Unable to load source logo at \(sourceLogoURL.path)\n", stderr)
  exit(1)
}

let brandPrimary = NSColor(calibratedRed: 2.0 / 255.0, green: 69.0 / 255.0, blue: 97.0 / 255.0, alpha: 1)
let white = NSColor.white
let canvasSize = CGSize(width: 1024, height: 1024)
let cardInset: CGFloat = 118
let cardCornerRadius: CGFloat = 148
let shadowColor = NSColor(calibratedRed: 2.0 / 255.0, green: 69.0 / 255.0, blue: 97.0 / 255.0, alpha: 0.18)

func makeMasterIcon() -> NSImage {
  let image = NSImage(size: canvasSize)
  image.lockFocus()

  let canvasRect = NSRect(origin: .zero, size: canvasSize)
  brandPrimary.setFill()
  canvasRect.fill()

  let cardRect = canvasRect.insetBy(dx: cardInset, dy: cardInset)
  let shadow = NSShadow()
  shadow.shadowColor = shadowColor
  shadow.shadowBlurRadius = 42
  shadow.shadowOffset = NSSize(width: 0, height: -18)
  shadow.set()

  let cardPath = NSBezierPath(roundedRect: cardRect, xRadius: cardCornerRadius, yRadius: cardCornerRadius)
  white.setFill()
  cardPath.fill()

  NSGraphicsContext.current?.saveGraphicsState()
  let clipPath = NSBezierPath(roundedRect: cardRect, xRadius: cardCornerRadius, yRadius: cardCornerRadius)
  clipPath.addClip()

  let availableWidth = cardRect.width * 0.84
  let availableHeight = cardRect.height * 0.54
  let sourceSize = sourceLogo.size
  let scale = min(availableWidth / sourceSize.width, availableHeight / sourceSize.height)
  let drawnSize = CGSize(width: sourceSize.width * scale, height: sourceSize.height * scale)
  let drawnRect = NSRect(
    x: cardRect.midX - drawnSize.width / 2,
    y: cardRect.midY - drawnSize.height / 2,
    width: drawnSize.width,
    height: drawnSize.height
  )
  sourceLogo.draw(in: drawnRect)
  NSGraphicsContext.current?.restoreGraphicsState()

  image.unlockFocus()
  return image
}

func pngData(for image: NSImage, size: Int) -> Data? {
  let targetSize = NSSize(width: size, height: size)
  let scaledImage = NSImage(size: targetSize)
  scaledImage.lockFocus()
  image.draw(in: NSRect(origin: .zero, size: targetSize), from: .zero, operation: .copy, fraction: 1)
  scaledImage.unlockFocus()
  guard
    let tiff = scaledImage.tiffRepresentation,
    let rep = NSBitmapImageRep(data: tiff)
  else {
    return nil
  }
  return rep.representation(using: .png, properties: [:])
}

func icoData(from pngData: Data) -> Data {
  var data = Data()

  func appendUInt16(_ value: UInt16) {
    var littleEndian = value.littleEndian
    data.append(Data(bytes: &littleEndian, count: MemoryLayout<UInt16>.size))
  }

  func appendUInt32(_ value: UInt32) {
    var littleEndian = value.littleEndian
    data.append(Data(bytes: &littleEndian, count: MemoryLayout<UInt32>.size))
  }

  appendUInt16(0)
  appendUInt16(1)
  appendUInt16(1)

  data.append(0)
  data.append(0)
  data.append(0)
  data.append(0)
  appendUInt16(1)
  appendUInt16(32)
  appendUInt32(UInt32(pngData.count))
  appendUInt32(22)
  data.append(pngData)

  return data
}

let outputs: [OutputImage] = [
  OutputImage(relativePath: "assets/tsedey-bank-icon.png", size: 1024),
  OutputImage(relativePath: "mobile/assets/images/tsedey-bank-icon.png", size: 1024),
  OutputImage(relativePath: "web/public/tsedey-favicon.png", size: 256),
  OutputImage(relativePath: "mobile/web/tsedey-favicon.png", size: 256),
  OutputImage(relativePath: "mobile/web/icons/tsedey-icon-192.png", size: 192),
  OutputImage(relativePath: "mobile/web/icons/tsedey-icon-512.png", size: 512),
  OutputImage(relativePath: "mobile/web/icons/tsedey-icon-maskable-192.png", size: 192),
  OutputImage(relativePath: "mobile/web/icons/tsedey-icon-maskable-512.png", size: 512),
  OutputImage(relativePath: "mobile/android/app/src/main/res/mipmap-mdpi/ic_launcher.png", size: 48),
  OutputImage(relativePath: "mobile/android/app/src/main/res/mipmap-hdpi/ic_launcher.png", size: 72),
  OutputImage(relativePath: "mobile/android/app/src/main/res/mipmap-xhdpi/ic_launcher.png", size: 96),
  OutputImage(relativePath: "mobile/android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png", size: 144),
  OutputImage(relativePath: "mobile/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png", size: 192),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-20x20@1x.png", size: 20),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-20x20@2x.png", size: 40),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-20x20@3x.png", size: 60),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-29x29@1x.png", size: 29),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-29x29@2x.png", size: 58),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-29x29@3x.png", size: 87),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-40x40@1x.png", size: 40),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-40x40@2x.png", size: 80),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-40x40@3x.png", size: 120),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-60x60@2x.png", size: 120),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-60x60@3x.png", size: 180),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-76x76@1x.png", size: 76),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-76x76@2x.png", size: 152),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-83.5x83.5@2x.png", size: 167),
  OutputImage(relativePath: "mobile/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-1024x1024@1x.png", size: 1024),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_16.png", size: 16),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_32.png", size: 32),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_64.png", size: 64),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_128.png", size: 128),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_256.png", size: 256),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_512.png", size: 512),
  OutputImage(relativePath: "mobile/macos/Runner/Assets.xcassets/AppIcon.appiconset/app_icon_1024.png", size: 1024),
]

let masterIcon = makeMasterIcon()

for output in outputs {
  let url = repoRoot.appendingPathComponent(output.relativePath)
  try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
  guard let data = pngData(for: masterIcon, size: output.size) else {
    fputs("Unable to render \(output.relativePath)\n", stderr)
    exit(1)
  }
  do {
    try data.write(to: url)
  } catch {
    fputs("Unable to write \(url.path): \(error)\n", stderr)
    exit(1)
  }
}

if let windowsPngData = pngData(for: masterIcon, size: 256) {
  let windowsIconURL = repoRoot.appendingPathComponent("mobile/windows/runner/resources/app_icon.ico")
  do {
    try icoData(from: windowsPngData).write(to: windowsIconURL)
  } catch {
    fputs("Unable to write Windows icon: \(error)\n", stderr)
    exit(1)
  }
}

print("Generated Tsedey icon assets.")
