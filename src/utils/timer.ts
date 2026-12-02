export class StopwatchTimer {
  private startTime = 0;
  private elapsedMs = 0;
  private intervalId: number | null = null;
  private onTick: (elapsedMs: number) => void;
  private tickMs: number;

  constructor(onTick: (elapsedMs: number) => void, tickMs = 200) {
    this.onTick = onTick;
    this.tickMs = tickMs;
  }

  public start(reset = true): void {
    this.stop();
    if (reset) {
      this.elapsedMs = 0;
      this.startTime = Date.now();
    } else {
      this.startTime = Date.now() - this.elapsedMs;
    }
    this.onTick(this.elapsedMs);
    this.intervalId = window.setInterval(() => {
      this.elapsedMs = Date.now() - this.startTime;
      this.onTick(this.elapsedMs);
    }, this.tickMs);
  }

  public stop(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
      if (this.startTime > 0) {
        this.elapsedMs = Date.now() - this.startTime;
      }
    }
  }

  public reset(): void {
    this.stop();
    this.elapsedMs = 0;
    this.startTime = 0;
    this.onTick(0);
  }

  public getElapsedMs(): number {
    if (this.intervalId !== null && this.startTime > 0) {
      return Date.now() - this.startTime;
    }
    return this.elapsedMs;
  }

  public isRunning(): boolean {
    return this.intervalId !== null;
  }

  public static formatTime(ms: number): string {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));
}

/**
 * Transitions smoothly from white (0-5s) -> amber (5-10s) -> red (10-15s+).
 */
export function getFlashcardTimerColor(elapsedMs: number): string {
  const sec = elapsedMs / 1000;
  const startRgb: [number, number, number] = [255, 255, 255];
  const amberRgb: [number, number, number] = [245, 158, 11];
  const redRgb: [number, number, number] = [239, 68, 68];

  if (sec <= 5) {
    return `rgb(${startRgb[0]}, ${startRgb[1]}, ${startRgb[2]})`;
  }
  if (sec <= 10) {
    const t = (sec - 5) / 5;
    return `rgb(${lerpChannel(startRgb[0], amberRgb[0], t)}, ${lerpChannel(startRgb[1], amberRgb[1], t)}, ${lerpChannel(startRgb[2], amberRgb[2], t)})`;
  }
  if (sec < 15) {
    const t = (sec - 10) / 5;
    return `rgb(${lerpChannel(amberRgb[0], redRgb[0], t)}, ${lerpChannel(amberRgb[1], redRgb[1], t)}, ${lerpChannel(amberRgb[2], redRgb[2], t)})`;
  }
  return `rgb(${redRgb[0]}, ${redRgb[1]}, ${redRgb[2]})`;
}
