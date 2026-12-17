/**
 * Films and stills are VP9. They are decoded on the processor: on small graphics chips the video
 * unit shares its queue with everything that is drawn, and the page would wait for it.
 */
const CODEC: VideoDecoderConfig = {
  codec: "vp09.00.40.08",
  colorSpace: { primaries: "bt709", transfer: "bt709", matrix: "bt709", fullRange: false },
  optimizeForLatency: true,
};
const ON_PROCESSOR: VideoDecoderConfig = { ...CODEC, hardwareAcceleration: "prefer-software" };

const plays = (config: VideoDecoderConfig) =>
  VideoDecoder.isConfigSupported(config).then(
    ({ supported }) => supported === true,
    () => false,
  );

/** The way in which this browser can decode the films, or null. */
export async function findDecoder(): Promise<VideoDecoderConfig | null> {
  if (!("VideoDecoder" in self)) return null;
  if (await plays(ON_PROCESSOR)) return ON_PROCESSOR;
  return (await plays(CODEC)) ? CODEC : null;
}

type Receiver = (frame: VideoFrame, index: number) => void;

/**
 * The one decoder for everything. Opening a decoder stops a small graphics chip for a moment, so it
 * is opened once, before the journey begins, and then takes frames of all films in turn. A frame
 * builds on the one before; after a change of film the next one has to be a complete picture.
 */
export class Projector {
  private decoder: VideoDecoder | null = null;
  private readonly waiting = new Map<number, { to: Receiver; index: number; lost: () => void }>();
  private ticket = 0;
  private last: { to: Receiver; index: number } | null = null;
  private failures = 0;

  constructor(private readonly config: VideoDecoderConfig) {
    this.open();
  }

  get busy() {
    return this.decoder?.decodeQueueSize ?? 0;
  }

  /** Whether `index` can be decoded without going back to a complete picture. */
  follows(to: Receiver, index: number) {
    return this.last?.to === to && this.last.index === index - 1;
  }

  show(data: Uint8Array<ArrayBuffer>, key: boolean, index: number, to: Receiver, lost: () => void) {
    const decoder = this.open();
    if (!decoder || (!key && !this.follows(to, index))) return lost();
    this.ticket += 1;
    this.waiting.set(this.ticket, { to, index, lost });
    this.last = { to, index };
    decoder.decode(
      new EncodedVideoChunk({ type: key ? "key" : "delta", timestamp: this.ticket, data }),
    );
  }

  close() {
    if (this.decoder && this.decoder.state !== "closed") this.decoder.close();
    this.decoder = null;
  }

  private open(): VideoDecoder | null {
    if (this.decoder && this.decoder.state !== "closed") return this.decoder;
    if (this.failures > 5) return null;
    this.last = null;
    this.decoder = new VideoDecoder({
      output: (frame) => {
        const entry = this.waiting.get(frame.timestamp);
        this.waiting.delete(frame.timestamp);
        if (entry) entry.to(frame, entry.index);
        else frame.close();
      },
      error: () => {
        this.failures += 1;
        this.decoder = null;
        const lost = [...this.waiting.values()];
        this.waiting.clear();
        for (const entry of lost) entry.lost();
      },
    });
    this.decoder.configure(this.config);
    return this.decoder;
  }
}
