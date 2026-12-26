// The sounds of vdo, and those that another app of the suite lends it. vdo has a source that it does not make itself, the microphone: it listens to it live, and
// records it for a film. The sound of another app comes in by that way, so the film, its ear and its export work as in the real app. No microphone is opened then.
import { listenTo, SIZE, Sounds } from '#vdo';
import type { Other } from '../../contract.ts';

type Lender = NonNullable<Other['sound']>;
/** How long the other app may take until its sound is there. */ const PATIENCE = 3000;
export class Lent extends Sounds {
  /** The app that lends its sound, or null: vdo has one of its own. */ lender: (() => Lender | undefined) | null = null;
  private tap: { ctx: AudioContext; ear: AnalyserNode; out: AudioNode; own: AudioContext | null } | null = null; private end: (() => void) | null = null; private piece = new Float32Array(SIZE); private turnOf = 0;
  /** Something of another app is heard. For the tests. */ get lent() { return !!this.tap; }

  override async start(of: Parameters<Sounds['start']>[0], pos: number): Promise<void> {
    if (of !== 'mic' || !this.lender) return super.start(of, pos);
    this.stop(); const turn = ++this.turnOf, q = this.lender(); this.note = ''; if (!q) return; if (!q.playing()) q.play(); this.on = 'mic';
    await new Promise<void>(ok => {
      const clock = setTimeout(ok, PATIENCE);
      this.end = q.listen((ctx, out) => {
        if (turn !== this.turnOf) return; this.free(); const ear = ctx.createAnalyser(); ear.fftSize = SIZE * 2; ear.smoothingTimeConstant = 0; out.connect(ear);
        // the recorder of an export reads these two; `out` belongs to the other app, so nothing here ever turns it down
        this.tap = { ctx, ear, out, own: this.ctx }; this.ctx = ctx; this.out = out as GainNode; clearTimeout(clock); ok();
      });
    });
  }
  override hear() { const t = this.tap; if (!t) return super.hear(); if (t.ctx.state !== 'running' || !this.lender?.()?.playing()) return null; t.ear.getFloatTimeDomainData(this.piece as Float32Array<ArrayBuffer>); return listenTo(this.piece, 0, t.ctx.sampleRate); }
  override stop() { this.turnOf++; this.end?.(); this.end = null; this.free(); super.stop(); }
  /** Takes only its own ear away again. */
  private free() { const t = this.tap; if (!t) return; this.tap = null; try { t.out.disconnect(t.ear); } catch { /* the app has closed it already */ } this.ctx = t.own; this.out = null; }
}
