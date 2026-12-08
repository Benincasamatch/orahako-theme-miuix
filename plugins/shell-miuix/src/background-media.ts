import { createObservableSource, LocalMediaController, type LocalMediaControllerOptions } from "@orahako/sdk"

const DB_NAME = "orahako-miuix-shell-media"
const FILE_KEY = "miuix-background.jpg"

export class MiuixBackgroundMedia {
  private readonly controller: LocalMediaController
  private readonly source = createObservableSource<string | null>(null)
  readonly urlSource = {
    getSnapshot: this.source.getSnapshot,
    subscribe: this.source.subscribe,
  }
  private queue: Promise<unknown> = Promise.resolve()
  private revision = 0
  private activeRevision = 0
  private disposed = false
  private readonly unsubscribe: () => void

  constructor(options: Omit<LocalMediaControllerOptions, "dbName" | "fileKey">) {
    this.controller = new LocalMediaController({ ...options, dbName: DB_NAME, fileKey: FILE_KEY })
    this.unsubscribe = this.controller.urlSource.subscribe(() => {
      if (!this.disposed) {
        this.source.set(this.activeRevision === this.revision
          ? this.controller.urlSource.getSnapshot()
          : null)
      }
    })
  }

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const revision = ++this.revision
    const result = this.queue.then(async () => {
      if (this.disposed) throw new Error("Wallpaper media controller is disposed")
      this.activeRevision = revision
      const value = await operation()
      if (!this.disposed && revision === this.revision) {
        this.source.set(this.controller.urlSource.getSnapshot())
      }
      return value
    })
    this.queue = result.catch(() => {})
    return result
  }

  saveBlob(blob: Blob): Promise<string> {
    return this.enqueue(() => this.controller.saveBlob(blob))
  }

  save(dataUrl: string): Promise<string> {
    return this.enqueue(() => this.controller.save(dataUrl))
  }

  remove(): Promise<void> {
    this.source.set(null)
    return this.enqueue(() => this.controller.remove())
  }

  syncToken(token: string | null, options?: { readonly force?: boolean }): Promise<void> {
    if (!token) this.source.set(null)
    return this.enqueue(() => this.controller.syncToken(token ?? "", options))
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.unsubscribe()
    this.source.set(null)
    this.controller.dispose()
  }
}
