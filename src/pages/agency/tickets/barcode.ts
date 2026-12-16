// the BarcodeDetector of the browser (Chrome, Edge, Android), not in the DOM
// types of TypeScript yet
export interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<DetectedBarcode[]>;
}
type BarcodeDetectorClass = new (options: { formats: string[] }) => BarcodeDetectorLike;

export const detectorClass = () =>
  (window as unknown as { BarcodeDetector?: BarcodeDetectorClass }).BarcodeDetector;

// whether the browser can read QR codes with the camera
export const canScan = () =>
  !!detectorClass() && !!navigator.mediaDevices?.getUserMedia;
