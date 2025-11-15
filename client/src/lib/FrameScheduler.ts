/**
 * Global RequestAnimationFrame scheduler
 * Manages a single RAF loop for all charts to optimize performance
 */

type FrameCallback = (deltaTime: number, timestamp: number) => void;

class FrameScheduler {
  private subscribers: Map<string, FrameCallback> = new Map();
  private rafId: number | null = null;
  private lastTimestamp: number = 0;
  private isRunning: boolean = false;
  private framePromises: Array<() => void> = [];

  subscribe(id: string, callback: FrameCallback): () => void {
    this.subscribers.set(id, callback);
    
    if (!this.isRunning) {
      this.start();
    }

    return () => {
      this.subscribers.delete(id);
      if (this.subscribers.size === 0) {
        this.stop();
      }
    };
  }

  /**
   * Returns a promise that resolves after the next render pass completes
   * Ensures update-time measurements capture full rendering pipeline
   */
  flush(): Promise<void> {
    return new Promise(resolve => {
      // If not running, resolve immediately without queuing
      if (!this.isRunning) {
        resolve();
        return;
      }
      
      // Queue resolver to be called after next tick
      this.framePromises.push(resolve);
    });
  }

  private start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.tick(this.lastTimestamp);
  }

  private stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.isRunning = false;
  }

  private tick = (timestamp: number): void => {
    const deltaTime = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;

    // Call all subscribers
    this.subscribers.forEach((callback) => {
      try {
        callback(deltaTime, timestamp);
      } catch (error) {
        console.error('Error in frame callback:', error);
      }
    });

    // Resolve all pending frame promises after render pass completes
    const promises = this.framePromises.splice(0);
    promises.forEach(resolve => resolve());

    if (this.isRunning) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  getSubscriberCount(): number {
    return this.subscribers.size;
  }
}

// Global singleton instance
export const frameScheduler = new FrameScheduler();
