# Territory Online

A lobby and private-room two-player nested tic-tac-toe game. The browser interface and authoritative Node.js server are included. No third-party JavaScript dependencies, database, API keys, or player accounts are required.

## Publish on Render
1. Extract the ZIP. Upload the contents of the `territory-online` folder to a new GitHub repository, keeping `public/`, `server.js`, `package.json`, and `render.yaml` at the repository root.
2. At https://dashboard.render.com/, select New > Web Service and connect the repository.
3. Choose Node as the runtime, `npm install` as the build command and `npm start` as the start command. Choose Free if appropriate. Set `/health` as the health check path if desired. Deploy. Render provides the public URL.
4. Open the URL, create a room and copy the invitation link. Your friend opens it on their own device, joins as O, and you play as X. No player accounts needed.

Render docs: https://render.com/docs/web-services and https://render.com/docs/free.

## Test locally
Install Node.js 20 or later. Open a terminal in the extracted directory, run `npm test` to execute the rules and HTTP integration tests, and `npm start` to launch the server. Open http://localhost:3000. To test both players on one device, use separate browser profiles or one regular window and one private window, since the browser remembers your player session. For LAN play, other devices may use your computer's LAN IP and port 3000 if your firewall permits. This is not a public internet deployment.

## Rules and implementation
- Two moves per turn in different outer boards and different inner rows AND columns.
- Win a mini-board to capture it. A fourth capture clears the oldest territory before evaluating outer-board victory.
- The oldest of three held territories blinks. Three active territories in a line win.
- Each player can hold at most three marks per mini-board. Their oldest mark blinks once three are present. A fourth placement must use an empty cell and removes the oldest mark before testing for capture. Each board/player has an independent capture order. Uncaptured mini-boards no longer lock as draws. Skip the second move if no legal second move exists.
- Room codes are randomly generated 16-character hexadecimal strings. Treat the invite URL as private. The first guest to join takes O. Player tokens are separately generated and stored in the browser, allowing reconnect on the same browser while the room exists.
- The server validates moves and revisions, and the browser polls every 700 ms to synchronize. Rematches require both players' consent. Online undo is disabled. Leaving a room retains the player's seat so the same browser can rejoin.
- Rooms are stored in memory, expire after 24 hours without activity, and are lost on server restart, redeploy, or free-host spin-down. This version is intended for casual matches using one server instance. A persistent database is necessary for durable sessions and multiple server instances. Free Render services may sleep after 15 minutes without incoming traffic and have usage limits; check current hosting terms before deploying.

## V3 blinking fix
Warning phase is maintained independently of the network and board redraws, alternating between full and 18% opacity every 550 ms. Both players see warnings on the oldest of three marks per mini-board and the oldest of three captured territories. Blinking is enabled by default; the Blinking button turns it off while retaining dashed warning borders. The game rules and server API are unchanged.

## V4 — Lobby, chat and reconnection
- Set a guest display name and choose Find players to make yourself visible to other available players. Search by display name and send a challenge. Invitations expire after 45 seconds; accepting opens a private match automatically for both players. Display names are not verified identities and need not be unique.
- Match chat is shared only with the two room tokens. Messages are limited to 300 characters and rate-limited, with the latest 80 retained in memory. Mute hides chat locally. Chat is rendered as text, not HTML.
- The server detects a missed heartbeat after approximately 8 seconds. A 60-second reconnect countdown follows, during which moves are paused. Reopen the same room URL in the same browser profile to resume. An explicit Leave match starts the grace window immediately. If the countdown expires, the other player wins by disconnection; if both deadlines have expired before adjudication, the match is drawn.
- Guest lobby and chat are temporary, not permanent accounts, global messaging, rankings or friends lists. Presence depends on polling; inactive browser tabs, temporary network problems, or a sleeping hosting instance can affect detection. Reconnection requires the server to retain the room.
- New charcoal, violet and amber interface with player cards, board-centric layout, move history and chat. Both blinking warnings remain intact.

## Update your existing deployment
Upload all contents of this folder to your existing GitHub repository, replacing the existing files and preserving the `public/` folder. Commit changes. Render will redeploy if automatic deployment is enabled. Otherwise manually deploy the latest commit. Refresh the site after deployment. Current rooms will reset.

`npm test` runs the original rules and HTTP tests plus the new lobby/chat/presence integration tests. The new tests use shortened reconnect deadlines to exercise the logic quickly; production defaults are 8 seconds to detect disconnection and 60 seconds to reconnect. Browser automation could not access the local server under the available browser policy, so the redesigned interface still requires a live two-browser smoke test.
