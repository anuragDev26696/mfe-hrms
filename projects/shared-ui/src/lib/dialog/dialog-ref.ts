import { OverlayRef } from '@angular/cdk/overlay';
import { Observable, Subject } from 'rxjs';

export class DialogRef<R = any> {
  private readonly _afterClosed = new Subject<R | undefined>();

  constructor(private overlayRef: OverlayRef) {}

  close(result?: R): void {
    this.overlayRef.dispose();
    this._afterClosed.next(result);
    this._afterClosed.complete();
  }

  afterClosed(): Observable<R | undefined> {
    return this._afterClosed.asObservable();
  }
}