export class ScreenshotService {
  captureCanvas(canvas: HTMLCanvasElement): string {
    return canvas.toDataURL('image/png')
  }
}
