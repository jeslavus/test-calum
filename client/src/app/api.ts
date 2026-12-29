import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map } from 'rxjs';

export interface Message {
  id: number;
  type: 'text' | 'image';
  content: string;
  createdAt: string;
  expiresAt: number;
}

export interface Channel {
  id: number;
  name: string;
  unreadCount: number;
  latestMessage: Message | null;
}

type MessageResponse = Omit<Message, 'expiresAt'> & { expiresInMs: number };
type ChannelResponse = Omit<Channel, 'latestMessage'> & { latestMessage: MessageResponse | null };

function toMessage({ expiresInMs, ...message }: MessageResponse): Message {
  return { ...message, expiresAt: Date.now() + expiresInMs };
}

@Service()
export class Api {
  private readonly http = inject(HttpClient);

  getChannels(userId: number) {
    return this.http.get<ChannelResponse[]>('/api/channels', { params: { userId } }).pipe(
      map((channels) =>
        channels.map((channel): Channel => ({
          ...channel,
          latestMessage: channel.latestMessage && toMessage(channel.latestMessage),
        })),
      ),
    );
  }

  getMessages(channelId: number) {
    return this.http
      .get<MessageResponse[]>(`/api/channels/${channelId}/messages`)
      .pipe(map((messages) => messages.map(toMessage)));
  }
}
