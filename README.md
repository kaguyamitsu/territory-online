# Territory Online V7

## Six match configurations

Select Classic (placement-based expiry) or Decay (placement-based expiry plus turn-based small-mark decay), then Casual, Balanced, or Extreme. Balanced Classic is the default. The selected configuration is server-authoritative for private rooms, challenges, and rematches.

| Difficulty | Small marks per player per board | Captured territories per player |
| --- | --- | --- |
| Casual | 4 | 4 |
| Balanced | 3 | 4 |
| Extreme | 3 | 3 |

Classic: the oldest mark/territory expires when the capacity is exceeded. Tiny numbered badges show how many additional placements by that player in that board (or captures by that player) are needed for expiry. Decay additionally expires small marks after nine subsequent completed player turns (either player's turn counts; the turn of placement is excluded). The small-mark badge shows remaining turn lifetime; the dashed warning also indicates imminent capacity expiry. Captured territories retain placement-based expiry in both systems. Recent moves retain their distinct upper-right markers.

## Match UX

Compact viewport-aware board, prominent turn banner, large win/loss/draw overlay with View final board action, and original chat and player search. Leave match returns to the lobby and saves an unfinished match in that browser; Reconnect resumes, Abandon forfeits an active match. The server gives a 60-second grace period after explicit leave. Normal network loss is detected by heartbeat, and paused matches retain their positions. Server restart erases in-memory matches.

## Run locally

Node 20+ required. `npm start` starts the HTTP server on port 3000 (or PORT). `npm test` runs the game rules, multiplayer, and V7 regression tests.

## Deploy to existing Render service

Replace the contents of the existing GitHub repository with these files and the complete `public` folder. Commit, then check Render's deployment status. The public URL does not change. Refresh the browser after deployment. The new deployment will clear existing matches.

Automated rules and HTTP multiplayer tests passed. Visual live-browser verification was blocked by the environment's browser navigation policy; test the board layout on actual desktop and mobile browsers.
