# Rojak-rojak

A real-time Malaysian hawker-stall game for one to four players in desktop or mobile browsers. The React lobby and Phaser kitchen share a Node.js and Socket.IO server. The game uses original landing art, procedural kitchen graphics, and synthesized sound cues.

## Run locally

Use Node.js 22.13 or newer and npm. From the project directory:

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Vite forwards account requests and Socket.IO to the Express server on port 3001. Create an account or sign in to play. Select a shop on the town map, then choose **Play Solo** or **Play Team**. Use **Join room** when you already have a code. Guests use the host’s shop and menu.

On your first sign-in, design your chef and choose **Save and continue** to reach the landing page. Returning players go straight to the landing page. Open **Profile & outfit** to view your dishes served or edit your nickname, chef, and wardrobe. Choose Ayu, Li Wei, or Kavitha and dress them in Malay baju Melayu or baju kurung, Chinese samfu or cheongsam, or Indian kurta or sari, with custom colours and headwear. Choose Bahasa Melayu, Mandarin Chinese (Simplified), Tamil, or English.

Review the controls, ingredients, and cooking methods for the selected menu in the pre-game guide. Each connected chef selects **Ready to cook** before the timer starts. The round clock and receipt-style order tickets appear to the left of the kitchen. Stations show seconds remaining while they work, and hot dishes display how soon they need plating.

Open **Hawker Centre** and select **Training** to practise Fruit Rojak, Nasi Lemak, Curry Laksa, or Ais Kacang. Lessons have no round or order deadline, but hot stations still have a burn timer so players can practise taking food off the heat.

Each shop stocks only the ingredients needed for its own menu. Chicken Rice Shop serves chicken rice dishes, barley water, and iced liang teh. Mamak serves roti, mee goreng, teh tarik, nasi kandar, and ayam paprik. Hawker Centre serves ban mee, chicken rice, char kway teow, curry laksa, and fruit rojak. Kopitiam serves kaya butter toast, black coffee, white coffee, and half-boiled eggs.

The kitchen starts with three plates for one chef, five for two, seven for three or nine for four. Drink stations start with the same number of cups. Everyone shares this stock. Collect used cups at **Cup Return** and plates at **Return**, then wash them at the sink to reuse them.

Serve accepted orders in any order. When two or more are open, tap **Serve first** on a receipt to choose which customer gets a matching dish, even if several ordered the same thing. Tap again to clear your choice. Each chef chooses independently. Other dishes still go to the oldest matching open ticket.

Service shuffles the menu after every dish has appeared once. Replaying in the same room starts with a different dish. Training keeps the chosen recipe.

For **Chicken Rice**, chop chicken and add it to the stove with soy dressing and fragrant rice. For **Roasted Chicken Rice**, put whole or chopped chicken in the Chicken Rice Shop’s **Oven** and press **Work** or **Space**. Take out the roasted chicken before it burns, then combine it with roast glaze and fragrant rice at **Mix**.

For a one-computer multiplayer test, open two or more separate tabs and enter a different nickname in each. Each tab uses a separate room session unless it inherited one from a duplicated tab.

Create a private room and share its code or invite link. Select aprons, have every chef mark ready, and start from the host's screen. For LAN play, use the host computer's LAN IP and port 5173 in every browser. Allow port 5173 through the host firewall if required.

## How to play

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move |
| E | Use a nearby station, drop a held item on open floor, or pick up a dropped item while standing on it with empty hands |
| Space | Work at a station or clear a burned batch |

Drag the translucent joystick in any direction to move. A small drag walks safely, pushing to the rim builds up to a run, and releasing stops the chef. Tap **Use** to pick up, drop or serve and **Work** to prepare food. Touchscreens show these controls automatically. Toggle **On-screen controls** on any device.

Phone gameplay requires landscape. Tap **Ready to cook** to request fullscreen and landscape mode. If an in-app browser keeps its toolbars visible, the kitchen fits the remaining area. If the browser cannot rotate automatically, enable auto-rotate and turn your phone sideways. The match clock keeps running if you turn the phone upright during a round.

Before starting a round, open **Settings → Edit controls**. Drag each control and adjust its size with the slider. **Save** remembers your layout in this browser. **Reset** restores the defaults. You can still edit in the kitchen while the clock runs.

The customer in the briefing places the first order. Customer faces and arrival times vary throughout service. The kitchen displays 3, 2, 1 before each round and “Time out!” at the end of timed rounds, with a chime if sound is enabled.

A guest arrives at opening and then every 41, 26, 18 or 13.5 seconds for one to four connected chefs respectively. Each guest waits up to 35 seconds to order. Unattended guests count as missed. Training has no time limit.

1. Walk to Orders on the green rug and press E to take the next order. The receipt and cooking timer appear. Chop marked ingredients before loading them.
2. Add all the ingredients at the station shown on the ticket, then press Space. You can take back the last ingredient with E and empty hands before starting.
3. When prompted, press Work or Space again to vent chicken rice, flip roti, pull teh tarik three times or strain coffee with a clean cup in hand. For Ais Kacang, load ice at Crush with E, press Work three times, collect with E and add it at the ice station.
4. A green light means the dish is ready. Pick it up with clean dishware and take it to the serving counter. Hot dishes can burn if left at the stove or grill. Wash returns in the sink.
5. Use spare counters to stage ingredients or hand them off. The bin clears a held item and salvages its plate when applicable.

| Dish | Station | In-game ingredients |
| --- | --- | --- |
| Nasi Lemak | Fryer and stove | Coconut rice, sambal, chopped cucumber, fried ikan bilis |
| Fruit Rojak | Mixing bowl | Chopped cucumber, chopped pineapple, rojak sauce |
| Ais Kacang | Crusher and ice station | Crushed ice, red beans, rose syrup |
| Char Kway Teow | Stove | Flat rice noodles, prawns, bean sprouts |
| Chicken Satay | Grill | Chopped chicken, peanut sauce |

There is no customer cap during timed service. Serving the last open ticket brings another customer immediately. In the final 30 seconds, these extra orders are optional. You can ignore them without losing points or stars. If you accept one, serve it before closing.

Each on-time dish earns one point. Serve it in the first half of its ticket time to earn an extra point for the team. The lightning timer shows how long the bonus is available. Each missed order costs one point, with a minimum round score of zero. Stars depend on the share of orders served on time. Completing every order earns all six stars. Two-ingredient recipes with a station time under five seconds have shorter deadlines.

- **Easy · Rice & dessert** serves nasi lemak and ais kacang. The stove provides sambal, and the ice station provides rose syrup. Fry ikan bilis separately before adding it to nasi lemak.
- **Normal · Hot favourites** serves nasi lemak, char kway teow, and chicken satay.
- **Hard · Full hawker menu** serves all five dishes with their full in-game ingredient lists.

Disconnected chefs can restore their session from the same browser tab within 30 seconds. Host privileges pass to a connected chef when available. Active matches continue during disconnects. The host can return everyone to the lobby for a rematch after results.

## Build and deploy

```sh
npm ci
npm run build
npm start
```

Run the resulting project on a single long-running Node.js instance with HTTPS and WebSocket support. Express serves `dist/` and Socket.IO on the same origin. Set the `PORT` environment variable if your host requires it. The default is `3001`. Configure the reverse proxy to forward HTTP and WebSocket upgrades for `/socket.io/`. Use `GET /health` for a readiness check. Share the public HTTPS address with your players.

Keep the service at a single replica for this version. Rooms and live matches are in memory and expire on restart. Accounts, signed-in sessions, language preferences, outfits, and dishes served persist in SQLite at `data/rojak.sqlite`. Mount a persistent volume for it or set `ROJAK_DB` to a database path on that volume. Set `COOKIE_SECURE=1` when serving over HTTPS. A static-only host does not run the game server.

## Play with friends on the free site

Open [Rojak-rojak](https://rojak-rojak.appwrite.network/), create an online account and save your chef. Local SQLite accounts are separate. Choose a shop, select **Play Team**, then **Create private room**. Share the six-character code with friends. Each friend chooses **Play Team**, enters the code and selects **Join room**. Everyone selects **I’m ready**, the host selects **Start game**, and everyone selects **Ready to cook**.

The Appwrite domain without a configured VITE_GAME_SERVER runs the shared room engine in the host tab. Keep it active throughout the round. Closing or reloading the host ends the room. Use this version only with trusted friends. Supabase Realtime broadcast topics use the room code and are public to anyone who knows it. The host controls the game and clients save their own rewards. This version has no anti-cheat or host migration. Free service quotas apply.

Appwrite Account stores online profiles in preferences. The username maps to a synthetic address, so email password recovery is unavailable. Deploy only the built dist directory to the Appwrite static site. The client uses the public Supabase publishable key and no database tables. Local development and dedicated server builds still use Socket.IO and SQLite.

## Appwrite Sites and Railway

Run the root Dockerfile as a single Railway service, set `GAME_ORIGIN=https://rojak-rojak.appwrite.network` and mount a volume at `/data` for SQLite. Use the service's HTTPS domain with target port matching `PORT` and check `/health`. The container only serves the API and multiplayer connections. Keep just one replica because the rooms live in memory. Check the free usage allowance before deploying.

Follow the Appwrite build steps below with the verified Railway origin in place of the Render example. Only the website needs the server URL. Never put deployment keys in Vite variables.

## Appwrite Sites and Render

Deploy the repository as a Render Blueprint using `render.yaml` with one free web service. Set `GAME_ORIGIN` to the exact Appwrite HTTPS origin without a trailing slash. Check that the Render service returns `{"ok":true}` at `/health` before publishing the website.

For the static Appwrite site, build with the verified Render service origin (replace the example below). Upload only the contents of `dist` with the static adapter and output directory `.`. Never upload the local account database. Rebuild after a server URL change.

```powershell
$env:VITE_GAME_SERVER = "https://YOUR-SERVICE.onrender.com"
npm.cmd run build
Remove-Item Env:VITE_GAME_SERVER
```

Online sessions use browser tab storage for cross-site authentication. A free Render instance can sleep, and its SQLite accounts and progress are temporary. For durable accounts use a persistent server volume. Local development uses same-origin cookies as before.

## Verify

```sh
npm test
npm run build
```

The tests exercise live Socket.IO room membership, authorization, movement, shared inventory, and reconnects. A deterministic match test covers the preparation, cooking, serving, washing, scoring, and round-ending rules.

- `client/` contains the React interface, Phaser scene, and original kitchen drawing routines.
- `server/` contains room and session handling plus the authoritative kitchen simulation.
- `shared/` contains the map, recipes, and difficulty configuration.
