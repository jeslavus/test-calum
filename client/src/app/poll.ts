import { catchError, exhaustMap, map, Observable, of, scan, startWith, timeout, timer } from 'rxjs';

const POLL_INTERVAL_MS = 5_000;
const REQUEST_TIMEOUT_MS = 10_000;

export interface PollState<T> {
  data?: T;
  failed: boolean;
}

export function poll<T>(request: Observable<T>): Observable<PollState<T>> {
  const initial: PollState<T> = { failed: false };

  return timer(0, POLL_INTERVAL_MS).pipe(
    exhaustMap(() =>
      request.pipe(
        timeout(REQUEST_TIMEOUT_MS),
        map((data): PollState<T> => ({ data, failed: false })),
        catchError(() => of<PollState<T>>({ failed: true })),
      ),
    ),
    scan((previous, next) => ({ ...previous, ...next }), initial),
    startWith(initial),
  );
}
