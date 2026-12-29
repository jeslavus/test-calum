import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Api } from './api';
import { Clock } from './clock';
import { MessageList } from './message-list';
import { poll } from './poll';

const USER_ID = 1;

@Component({
  selector: 'app-root',
  imports: [MessageList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly clock = inject(Clock);

  protected readonly state = toSignal(poll(inject(Api).getChannels(USER_ID)), {
    requireSync: true,
  });

  protected readonly selectedId = signal<number | null>(null);
  protected readonly selectedChannel = computed(() =>
    this.state().data?.find((channel) => channel.id === this.selectedId()),
  );
}
