# Channel messages

A page with a list of channels and the messages of the selected channel.
Angular client, Node.js (Express) API, PostgreSQL.

## Run

You need Node.js 22.22.3+, 24.15+ or 26+, and either Docker or your own PostgreSQL.

### 1. Database

With Docker:

```
docker compose up -d --wait
docker compose exec db psql -v ON_ERROR_STOP=1 -U postgres -d test_task -f /seed.sql
```

In Git Bash on Windows, write `//seed.sql` instead of `/seed.sql`.
Run the second command again whenever you need fresh expiration dates.

With your own PostgreSQL: load `seed.sql` as described at the top of that file, then set
`DATABASE_URL` before you start the API, for example
`postgres://user:password@localhost:5432/test_task`.

### 2. API, on http://localhost:3000

```
cd server
npm install
npm start
```

### 3. Client, on http://localhost:4200

In a second terminal:

```
cd client
npm install
npm start
```

The page uses user 1. To change this, edit `USER_ID` in `client/src/app/app.ts`.

### Tests

```
cd client
npm test
```

## Try polling

Open the General channel and insert a message. It appears within about 5 seconds and disappears
after 30 seconds, even if you stop the API in the meantime.

```
docker compose exec db psql -U postgres -d test_task -c "INSERT INTO messages (channel_id, type, content, expires_at) VALUES (1, 'text', 'Hello', now() + interval '30 seconds')"
```

## API

| Endpoint                                | Returns                                                         |
| --------------------------------------- | --------------------------------------------------------------- |
| `GET /api/channels?userId=1`            | All channels with `latestMessage` (or `null`) and `unreadCount` |
| `GET /api/channels/:channelId/messages` | Active messages of the channel, oldest first                    |

Each message has `expiresInMs`, the time left until it expires.

## Suggested indexes

They are not in the code, because the task says not to change the tables.

```sql
CREATE INDEX ON messages (channel_id, expires_at);
CREATE INDEX ON messages (channel_id, created_at DESC, id DESC);
```

The first finds the active messages of a channel, for both endpoints. The second finds the latest
message. `message_reads` needs nothing: its primary key already covers the unread check.

Execution time with 500,000 messages in 50 channels, 2% of them active:

| Query    | No indexes | First index | Both indexes |
| -------- | ---------- | ----------- | ------------ |
| Channels | 2346 ms    | 47 ms       | 18 ms        |
| Messages | 19 ms      | 1 ms        | 1 ms         |

I would start with the first one, and add the second only if the channel list is still too slow.
