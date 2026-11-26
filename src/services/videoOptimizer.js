import { MAX_TEASER_BYTES, isFastStartMp4 } from "../utils/videoLoop.js";

// Tried in order: 1080p first, 720p if the browser cannot encode it or the result is too big.
export const TEASER_PROFILES = Object.freeze([
  Object.freeze({ height: 1080, bitrate: 3_000_000 }),
  Object.freeze({ height: 720, bitrate: 2_000_000 }),
]);
const MAX_FRAME_RATE = 30;
const FASTSTART_PROBE_BYTES = 262144;

const MESSAGES = {
  UNSUPPORTED_BROWSER: "Trình duyệt này không tối ưu được video. Hãy mở Admin bằng Chrome hoặc Edge bản mới.",
  UNREADABLE: "Trình duyệt không đọc được video này. Hãy xuất lại sang MP4 (H.264) rồi thử lại.",
  FAILED: "Không tối ưu được video này. Hãy xuất lại sang MP4 (H.264) rồi thử lại.",
};

export class TeaserOptimizeError extends Error {
  constructor(code, options) {
    super(MESSAGES[code], options);
    this.name = "TeaserOptimizeError";
    this.code = code;
  }
}

const abortError = () => new DOMException("Cancelled", "AbortError");
const unreadableInput = cause => Object.assign(new Error("Video track cannot be read or decoded.", { cause }), { name: "UnreadableInput" });

async function isUsableTeaser(blob) {
  if (!blob?.size || blob.size > MAX_TEASER_BYTES) return false;
  return isFastStartMp4(new Uint8Array(await blob.slice(0, FASTSTART_PROBE_BYTES).arrayBuffer()));
}

export async function optimizeTeaser(file, { signal, onProgress } = {}, deps = defaultDeps) {
  if (signal?.aborted) throw abortError();
  const supported = await deps.canEncode().catch(() => false);
  if (signal?.aborted) throw abortError();
  if (!supported) throw new TeaserOptimizeError("UNSUPPORTED_BROWSER");
  let lastError;
  for (const profile of TEASER_PROFILES) {
    let blob;
    try {
      blob = await deps.convert(file, profile, { signal, onProgress });
    } catch (error) {
      if (signal?.aborted) throw abortError();
      if (error?.name === "AbortError") throw error;
      if (error?.name === "UnreadableInput") throw new TeaserOptimizeError("UNREADABLE", { cause: error });
      lastError = error;
      continue;
    }
    const usable = await isUsableTeaser(blob);
    if (signal?.aborted) throw abortError();
    if (usable) return new File([blob], "teaser.mp4", { type: "video/mp4" });
    lastError = new Error(`Output not usable (${blob?.size ?? 0} bytes or not faststart).`);
  }
  throw new TeaserOptimizeError("FAILED", { cause: lastError });
}

async function canEncodeWithMediabunny() {
  const { canEncodeVideo, Quality } = await import("mediabunny");
  // Gate on the smallest profile; a browser that only manages 720p still gets a usable teaser.
  const { height, bitrate } = TEASER_PROFILES.at(-1);
  return canEncodeVideo("avc", { width: Math.round(height * 16 / 9), height, frameRate: MAX_FRAME_RATE, quality: new Quality({ bitrate }) });
}

async function convertWithMediabunny(file, profile, { signal, onProgress } = {}) {
  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, Quality } = await import("mediabunny");
  if (signal?.aborted) throw abortError();
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  let conversion = null;
  const cancel = () => { void conversion?.cancel().catch(() => {}); };
  try {
    let track, sourceHeight, packetRate;
    try {
      track = await input.getPrimaryVideoTrack();
      if (!track || !(await track.canDecode())) throw new Error("No decodable video track.");
      sourceHeight = await track.getDisplayHeight();
      packetRate = (await track.computePacketStats(120)).averagePacketRate;
    } catch (error) {
      throw unreadableInput(error);
    }
    if (signal?.aborted) throw abortError();
    const target = new BufferTarget();
    conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }),
      tracks: "primary",
      video: {
        codec: "avc",
        height: Math.min(profile.height, sourceHeight), // never upscale; width follows the aspect ratio
        frameRate: packetRate > MAX_FRAME_RATE ? MAX_FRAME_RATE : undefined, // keep 24/25/30 fps sources as-is
        quality: new Quality({ bitrate: profile.bitrate }),
        forceTranscode: true,
      },
      audio: { discard: true },
      showWarnings: false,
    });
    if (!conversion.isValid) {
      const reasons = conversion.discardedTracks.filter(item => item.track.type === "video").map(item => item.reason);
      if (reasons.some(reason => reason === "unknown_source_codec" || reason === "undecodable_source_codec")) throw unreadableInput();
      throw new Error(`Conversion is not valid: ${reasons.join(", ") || "no video track"}.`);
    }
    conversion.onProgress = progress => onProgress?.(Math.min(100, Math.round(progress * 100)));
    signal?.addEventListener("abort", cancel, { once: true });
    if (signal?.aborted) throw abortError();
    await conversion.execute();
    if (!target.buffer) throw new Error("Conversion produced no output.");
    return new Blob([target.buffer], { type: "video/mp4" });
  } catch (error) {
    if (signal?.aborted) throw abortError();
    throw error;
  } finally {
    signal?.removeEventListener("abort", cancel);
    input.dispose();
  }
}

export const defaultDeps = Object.freeze({ canEncode: canEncodeWithMediabunny, convert: convertWithMediabunny });
