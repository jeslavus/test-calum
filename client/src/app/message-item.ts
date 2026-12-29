import { DatePipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { Message } from './api';

@Component({
  selector: 'app-message-item',
  imports: [DatePipe],
  template: `
    <time [attr.datetime]="message().createdAt">{{
      message().createdAt | date: 'MMM d, HH:mm'
    }}</time>
    @if (message().type === 'text') {
      <p>{{ message().content }}</p>
    } @else if (imageFailed()) {
      <p class="hint">This image cannot be displayed.</p>
    } @else {
      <img [src]="message().content" alt="Image message" (error)="imageFailed.set(true)" />
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 12px 16px;
      background: white;
      border: 1px solid var(--border);
      border-radius: 8px;
    }
    time {
      font-size: 13px;
      color: var(--muted);
    }
    p {
      margin: 4px 0 0;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    img {
      display: block;
      max-width: 100%;
      margin-top: 8px;
    }
  `,
})
export class MessageItem {
  readonly message = input.required<Message>();
  protected readonly imageFailed = signal(false);
}
