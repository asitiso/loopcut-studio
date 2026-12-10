// Bundle for the browser with esbuild, mediabunny 1.66.6 and @mediabunny/aac-encoder 1.66.6.
import {
  AudioBufferSource,
  BufferSource,
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedVideoPacketSource,
  EncodedPacketSink,
  Input,
  MP4,
  Mp4OutputFormat,
  Output,
} from "mediabunny";
import { registerAacEncoder } from "@mediabunny/aac-encoder";
registerAacEncoder();
window.encodeLoopcutAudio = async function (buffer) {
  const target = new BufferTarget(),
    output = new Output({ target, format: new Mp4OutputFormat({ fastStart: "in-memory" }) });
  const source = new AudioBufferSource({ codec: "aac", bitrate: 128000 });
  output.addAudioTrack(source);
  await output.start();
  try {
    await source.add(buffer);
    source.close();
    await output.finalize();
    return target.buffer;
  } catch (err) {
    await output.cancel().catch(() => {});
    throw err;
  }
};
window.LoopcutMux = async function (videoBytes, audioUri) {
  const audioBytes = Uint8Array.from(atob(audioUri.split(",")[1]), (c) => c.charCodeAt(0));
  const input = (bytes) => new Input({ formats: [MP4], source: new BufferSource(bytes) });
  const vi = input(videoBytes),
    ai = input(audioBytes);
  try {
    const video = await vi.getPrimaryVideoTrack(),
      audio = await ai.getPrimaryAudioTrack();
    const out = new Output({
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
      target: new BufferTarget(),
    });
    const vs = new EncodedVideoPacketSource("avc"),
      as = new EncodedAudioPacketSource("aac");
    out.addVideoTrack(vs, { frameRate: 30 });
    out.addAudioTrack(as);
    await out.start();
    async function copy(track, source) {
      const config = await track.getDecoderConfig();
      let first = true;
      for await (const packet of new EncodedPacketSink(track).packets()) {
        if (packet.timestamp < 0 || packet.timestamp >= 15) continue;
        const sample =
          packet.timestamp + packet.duration > 15
            ? packet.clone({ duration: 15 - packet.timestamp })
            : packet;
        await source.add(sample, first ? { decoderConfig: config } : undefined);
        first = false;
      }
      source.close();
    }
    await Promise.all([copy(video, vs), copy(audio, as)]);
    await out.finalize();
    return new Uint8Array(out.target.buffer);
  } finally {
    vi.dispose();
    ai.dispose();
  }
};
