import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { Api, Message } from './api';
import { Clock } from './clock';
import { MessageItem } from './message-item';
import { poll, PollState } from './poll';

@Component({
  selector: 'app-message-list',
  imports: [MessageItem],
  template: `
    @if (state().failed) {
      <p class="error" role="alert">Cannot load new messages. Trying again…</p>
    }
    @for (message of activeMessages(); track message.id) {
      <app-message-item [message]="message" />
    } @empty {
      @if (!state().failed) {
        <p class="hint">
          {{ state().data ? 'No messages in this channel.' : 'Loading messages…' }}
        </p>
      }
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
    }
  `,
})
export class MessageList {
  private readonly api = inject(Api);
  private readonly clock = inject(Clock);

  readonly channelId = input.required<number>();

  protected readonly state = toSignal(
    toObservable(this.channelId).pipe(switchMap((id) => poll(this.api.getMessages(id)))),
    { initialValue: { failed: false } as PollState<Message[]> },
  );

  protected readonly activeMessages = computed(() =>
    (this.state().data ?? []).filter((message) => message.expiresAt > this.clock.now()),
  );
}
