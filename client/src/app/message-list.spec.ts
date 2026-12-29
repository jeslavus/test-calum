import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageList } from './message-list';

const URL = '/api/channels/1/messages';
const DAY_MS = 24 * 60 * 60 * 1000;

function message(id: number, content: string, expiresInMs: number) {
  return { id, type: 'text', content, createdAt: '2026-01-01T10:00:00Z', expiresInMs };
}

describe('MessageList', () => {
  let fixture: ComponentFixture<MessageList>;
  let http: HttpTestingController;

  const text = () => fixture.nativeElement.textContent;

  async function advance(ms: number) {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MessageList);
    fixture.componentRef.setInput('channelId', 1);
    fixture.detectChanges();
    await advance(0);
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('shows the loading state, then the empty state', async () => {
    expect(text()).toContain('Loading');
    http.expectOne(URL).flush([]);
    await advance(0);
    expect(text()).toContain('No messages');
  });

  it('shows an error and recovers on the next poll', async () => {
    http.expectOne(URL).error(new ProgressEvent('error'));
    await advance(0);
    expect(text()).toContain('Cannot load');
    expect(text()).not.toContain('No messages');

    await advance(5_000);
    http.expectOne(URL).flush([message(1, 'Hello', DAY_MS)]);
    await advance(0);
    expect(text()).toContain('Hello');
    expect(text()).not.toContain('Cannot load');
  });

  it('removes an expired message while the server is unavailable', async () => {
    http.expectOne(URL).flush([message(1, 'Short', 7_000), message(2, 'Long', 60 * DAY_MS)]);
    await advance(0);
    expect(text()).toContain('Short');

    await advance(5_000);
    http.expectOne(URL).error(new ProgressEvent('error'));
    await advance(3_000);
    expect(text()).not.toContain('Short');
    expect(text()).toContain('Long');
  });

  it('ignores a late response for the previous channel', async () => {
    const oldRequest = http.expectOne(URL);
    fixture.componentRef.setInput('channelId', 2);
    fixture.detectChanges();
    await advance(0);
    expect(oldRequest.cancelled).toBe(true);
    http.expectOne('/api/channels/2/messages').flush([message(3, 'Second channel', DAY_MS)]);
    await advance(0);
    expect(text()).toContain('Second channel');
  });
});
