"use client"

import { Camera, CameraOff } from "lucide-react"
import { useEffect, useRef, useState, type JSX } from "react"

import { useHydrated } from "../lib/media-query"
import { Alert } from "./alert"
import { Button } from "./button"

/*
 * CodeScanner reads codes from the back camera a few times a second with the browser's own `BarcodeDetector`, or with
 * the reader the app passes. A label held in view counts once. A reader that fails on every picture for five seconds
 * stops the camera and says so. From SuprOS (stock-scan/camera-reader), where the app keeps its WebAssembly reader.
 */

export type CodeFormat =
  | "qr_code"
  | "ean_13"
  | "ean_8"
  | "upc_a"
  | "upc_e"
  | "code_128"
  | "code_39"
  | "itf"
export interface CodeDetector {
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>
}
export interface CodeDetectorClass {
  new (options?: { formats?: CodeFormat[] }): CodeDetector
  /** The formats this reader can read; empty where the device has none behind the name. */
  getSupportedFormats?(): Promise<readonly string[]>
}

const FORMATS: CodeFormat[] = [
  "qr_code",
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "code_128",
  "code_39",
  "itf",
]

/** How often a picture is read, and how many reads in a row may fail before the camera is stopped (5 seconds). */
const READ_EVERY_MS = 250
const FAILED_READS_LIMIT = 20
/** A reader that has not loaded by then is treated as one that cannot load. */
const LOAD_LIMIT_MS = 15_000

const COULD_NOT_LOAD =
  "The camera reader could not be loaded. Check the connection and try again, or use a handheld scanner."
const CANNOT_READ =
  "The camera cannot read codes in this browser. Use a handheld scanner, or type the code."

/** The browser's own barcode reader, or null where it has none. */
export function barcodeDetectorClass(): CodeDetectorClass | null {
  if (typeof window === "undefined") return null
  const found = (window as unknown as { BarcodeDetector?: CodeDetectorClass })
    .BarcodeDetector
  return typeof found === "function" ? found : null
}

/** Hands a code on once while it stays in view, and again once it has been out of view for `cooldownMs`. */
export function createDetectionGate(cooldownMs: number) {
  const last = new Map<string, number>()
  return {
    accept(value: string, nowMs: number): boolean {
      const at = last.get(value)
      last.set(value, nowMs)
      return at === undefined || nowMs - at >= cooldownMs
    },
  }
}

/** Of our formats, those the browser's own reader says it can read; none where it cannot say. */
async function formatsReadBy(own: CodeDetectorClass): Promise<CodeFormat[]> {
  try {
    const supported = (await own.getSupportedFormats?.()) ?? []
    return FORMATS.filter((f) => supported.includes(f))
  } catch {
    return []
  }
}

/** The app's own reader, or a refusal when it takes too long to load. */
function loadInTime(
  load: () => Promise<CodeDetectorClass>
): Promise<CodeDetectorClass> {
  return new Promise((resolve, reject) => {
    const limit = setTimeout(
      () => reject(new Error("The barcode reader took too long to load.")),
      LOAD_LIMIT_MS
    )
    load()
      .then(resolve, reject)
      .finally(() => clearTimeout(limit))
  })
}

/** A reader for our formats: the browser's own where it reads any of them, else the app's, loaded now. */
async function makeReader(
  loadReader?: () => Promise<CodeDetectorClass>
): Promise<CodeDetector> {
  const own = barcodeDetectorClass()
  const formats = own ? await formatsReadBy(own) : []
  if (own && formats.length > 0) return new own({ formats })
  if (!loadReader) throw new Error("This browser has no barcode reader.")
  const Reader = await loadInTime(loadReader)
  return new Reader({ formats: FORMATS })
}

export interface CodeScannerProps {
  /** Called once for each code that comes into view. */
  onCode: (text: string) => void
  /** Stops the camera, not only its button: no code is handed on while it is true. */
  disabled?: boolean
  /**
   * The reader for browsers without one of their own (iPhone Safari, Firefox), loaded when the camera is turned on.
   * Give the same function on every render. Without it those browsers are told to use a handheld scanner.
   */
  loadReader?: () => Promise<CodeDetectorClass>
}

/** The phone's back camera as a scanner of QR codes and barcodes. */
export function CodeScanner({
  onCode,
  disabled,
  loadReader,
}: CodeScannerProps): JSX.Element {
  // false on the server and while hydrating, so the first render matches
  const hydrated = useHydrated()
  const supported =
    !hydrated || barcodeDetectorClass() !== null || loadReader !== undefined
  const [on, setOn] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const running = on && !disabled
  const video = useRef<HTMLVideoElement>(null)
  const latest = useRef(onCode)
  const load = useRef(loadReader)
  useEffect(() => {
    latest.current = onCode
    load.current = loadReader
  }, [onCode, loadReader])

  useEffect(() => {
    if (!running) return
    let stream: MediaStream | null = null
    let timer: ReturnType<typeof setInterval> | null = null
    let stopped = false
    const gate = createDetectionGate(1500)
    void (async () => {
      let detector: CodeDetector
      try {
        detector = await makeReader(load.current)
      } catch {
        if (stopped) return
        setProblem(COULD_NOT_LOAD)
        setOn(false)
        return
      }
      if (stopped) return
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        })
        // stopped while the camera was opening: the clean-up has run already, so this stream is closed here
        if (stopped) stream.getTracks().forEach((t) => t.stop())
        if (stopped || !video.current) return
        video.current.srcObject = stream
        await video.current.play()
        let busy = false
        let failed = 0
        timer = setInterval(() => {
          if (busy || !video.current) return
          busy = true
          detector
            .detect(video.current)
            .then((codes) => {
              if (stopped) return
              failed = 0
              const now = Date.now()
              for (const c of codes)
                if (c.rawValue && gate.accept(c.rawValue, now))
                  latest.current(c.rawValue)
            })
            .catch(() => {
              failed += 1
              if (stopped || failed < FAILED_READS_LIMIT) return
              setProblem(CANNOT_READ)
              setOn(false)
            })
            .finally(() => {
              busy = false
            })
        }, READ_EVERY_MS)
      } catch {
        if (stopped) return
        setProblem(
          "The camera could not be opened. Allow camera use for this site, or use a handheld scanner."
        )
        setOn(false)
      }
    })()
    return () => {
      stopped = true
      if (timer) clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [running])

  if (!supported)
    return (
      <Alert
        tone="info"
        size="compact"
        title="No camera reader in this browser"
      >
        This browser cannot read barcodes from the camera. Use a handheld
        scanner, or type the code.
      </Alert>
    )
  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button
          variant="outline"
          onClick={() => {
            setProblem(null)
            setOn((v) => !v)
          }}
          disabled={disabled}
        >
          {on ? (
            <CameraOff aria-hidden className="size-4" />
          ) : (
            <Camera aria-hidden className="size-4" />
          )}
          {on ? "Stop the camera" : "Scan with the camera"}
        </Button>
      </div>
      {problem ? (
        <Alert tone="warning" size="compact">
          {problem}
        </Alert>
      ) : null}
      {running ? (
        <video
          ref={video}
          className="rounded-surface bg-surface-3 aspect-video w-full max-w-md border border-border"
          muted
          playsInline
          aria-label="Camera view"
        />
      ) : null}
    </div>
  )
}
