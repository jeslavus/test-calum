# Notes

Time spent: about 1h 20min

## What assumptions did you make?

- Opening a channel does not mark its messages as read. The task only asks for the unread count, so the app never writes to `message_reads`.
- The latest message is the one with the newest `created_at`. In the sample data two messages have the same time, so the higher ID wins.
- The database clock decides when a message expires. The API sends the time left, so a wrong clock on the user's computer does not matter.
- Expired messages must also disappear from the preview in the channel list, not only from the message list.
- If the server is unavailable, it is better to keep showing the messages that are still active, together with an error, than to hide them.
- Message text is plain text, so HTML tags in it are shown as they are. One sample image is broken; the page shows a short note in its place.
- A delay of up to 5 seconds for new messages and 1 second for expiration is acceptable.

## What did you change or reject in the AI's output, and why?

I used my own custom agents and harnesses, which I've built and tuned on my previous projects, to write most of the code. These are the main things I changed or rejected:

- **A timer for each message.** `setTimeout` cannot wait longer than 24.8 days, and one sample message expires in 60 days, so it would disappear immediately. One clock that ticks every second and hides expired messages is simpler and has no such limit.
- **Sending only the expiration date to the page.** If the user's clock is wrong, messages would disappear too early or too late. The API sends the remaining time instead.
- **Unused parts of the generated Angular project.** The router, the forms package and the example page were removed, because this page does not need them.
- **Port 5432 for the Docker database.** It conflicted with another PostgreSQL on my computer, and a reviewer could have the same problem. The project uses 5434.
- **Adding indexes in the code.** The task says not to change the tables, so they are only suggested in the README, with measurements.

## Which part of your solution is the weakest?

Polling. Every 5 seconds the page downloads all active messages of the channel again, including the full Base64 images, and the channel list also contains the full latest image although the page only shows the word "Image". This is fine for the sample data, but not for many users or large images. I would first serve images from their own URL, so that the browser can cache them, and then request only new messages.

Also, while the server is unavailable, the unread counts can be too high, because the page does not know which of the expired messages were unread. The SQL queries have no automated tests; I only checked them by hand against the sample data.
