import pg from 'pg';

const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5434/test_task',
  connectionTimeoutMillis: 5000,
});

pool.on('error', (error) => console.error('Database connection lost:', error.message));

const MESSAGE_COLUMNS = `
  m.id,
  m.type,
  m.content,
  m.created_at AS "createdAt",
  (extract(epoch FROM m.expires_at - now()) * 1000)::float8 AS "expiresInMs"
`;

export async function getChannels(userId: number) {
  const { rows } = await pool.query(
    `SELECT
       c.id,
       c.name,
       to_json(latest) AS "latestMessage",
       (
         SELECT count(*)::int
         FROM messages m
         WHERE m.channel_id = c.id
           AND m.expires_at > now()
           AND NOT EXISTS (
             SELECT 1 FROM message_reads r
             WHERE r.message_id = m.id AND r.user_id = $1
           )
       ) AS "unreadCount"
     FROM channels c
     LEFT JOIN LATERAL (
       SELECT ${MESSAGE_COLUMNS}
       FROM messages m
       WHERE m.channel_id = c.id AND m.expires_at > now()
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 1
     ) latest ON true
     ORDER BY c.id`,
    [userId],
  );
  return rows;
}

export async function channelExists(channelId: number) {
  const { rowCount } = await pool.query('SELECT 1 FROM channels WHERE id = $1', [channelId]);
  return rowCount === 1;
}

export async function getActiveMessages(channelId: number) {
  const { rows } = await pool.query(
    `SELECT ${MESSAGE_COLUMNS}
     FROM messages m
     WHERE m.channel_id = $1 AND m.expires_at > now()
     ORDER BY m.created_at, m.id`,
    [channelId],
  );
  return rows;
}
