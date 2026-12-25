
import { Service, signal } from '@angular/core';
import { filter, Observable, Subject } from 'rxjs';
import { MfeEvent, MfeEventMap } from './mfe-events';

export interface MfeMessage {
  source: string;
  message: string;
  timestamp: Date;
}

@Service()
export class MfeCommunication {
  private readonly eventSubject = new Subject<MfeEvent>();

  readonly events$ = this.eventSubject.asObservable();

  private readonly messagesSignal = signal<MfeMessage[]>([]);
  readonly messages = this.messagesSignal.asReadonly();

  publish(event: MfeEvent): void {
    this.eventSubject.next(event);
    const message = 'message' in event.payload ? event.payload.message : undefined;
    if (typeof message === 'string') {
      this.messagesSignal.update((messages) => [
        ...messages,
        {
          source: event.type,
          message,
          timestamp: new Date(),
        },
      ]);
    }
  }

  on<K extends keyof MfeEventMap>(type: K): Observable<Extract<MfeEvent, {type: K}>> {
    return this.events$.pipe(filter((e): e is Extract<MfeEvent, {type: K}> => e.type === type));
  }
}
