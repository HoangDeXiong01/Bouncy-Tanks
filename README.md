# Bouncy Tanks

A top-down tank duel in a 9×9 maze where bullets ricochet off the walls, with four pickups that change the fight. Built for phones and designed around **Bot vs Bot** battles: write a bot, import it and watch it fight. You can also play against a bot yourself.

## Features

- **Bot vs Bot** (up to 4 bots) and **Player vs Bot**
- **Pickups** for players and bots: guided missile, frag shell, laser, magnetic mine
- Built-in bot, **Hunter**, plus import of your own `.js` bots
- 5, 10 or endless rounds, playback speed 1× to 8×
- Match logs: export and replay
- English and Vietnamese
- Cheat menu (Player vs Bot only; it pauses the game), including giving or cancelling pickups for either side

## Rules

| Item | Value |
|---|---|
| Magazine | 10 shots, then a 3 s reload |
| Bullet | 3.42 cells/s, lives 10 s, bounces off walls |
| Tank | 2.19 cells/s forward and reverse, turns 240°/s |
| Round | Last tank standing scores. Your own bullets and blasts can kill you |
| Time limit | 90 s draw when no human player is alive |
| Champion | Round wins, then kills, then fewest suicides |

## Pickups

A crate appears after 4 s, then every 6–9 s, with at most 2 on the field. Drive over it to take it. A tank holds one item; press **FIRE** to use it.

| Item | What it does | FIRE again |
|---|---|---|
| Guided missile (RC) | You steer it for up to 8 s while your tank stands still. It outruns tanks, so attack the shooter | Detonate |
| Frag | A bouncing shell, up to 5 s, that bursts into 40 shards | Detonate |
| Laser | 0.6 s charge without moving, then a beam that bounces 8 times | Cancel (item lost) |
| Magnetic mine | A 3 s speed boost, then a mine that arms, pulls enemies in and explodes. Up to 2 per tank | Drop the mine (automatic after 3 s) |

Missiles, frag shells, laser beams and mines are drawn in their owner’s colour.

**Beating a mine:** bullets cannot set it off. Bait it with your tank and get out of its circle within 0.75 s. It never harms its owner.

## Controls

Left joystick: the inner ring turns, the outer ring drives. Buttons: **FIRE** and **REV**. While guiding a missile, the joystick steers it.

## Writing a bot

Open **Bot library / Import** in the game and download the bot guide, which documents the whole API, including pickups.

```js
PhaoNay.registerBot("my_bot", {
  name: "My Bot",
  create(api) {
    return {
      update(view, dt) {
        return { moveX: 0, moveY: 0, reverse: false, fire: false };
      },
    };
  },
});
```

**Updating an older bot:** `view` now lists crates, missiles and mines, and each tank reports its `weapon` and item state. The electric field has been replaced by the magnetic mine (`fieldTime` is gone; use `mineBoost` and `view.mines`). `fire` also uses, detonates or cancels items, so a bot that holds `fire` can waste them.

Imported bots have full access to the page, so only import files you trust. They are cleared when the app restarts.

## Building the Android app

The app uses [Capacitor](https://capacitorjs.com/) and runs on Android 8.0 or newer. Go to **Actions > Android build > Run workflow**:

| Input | Meaning |
|---|---|
| `version_name` | Shown to users, e.g. `1.0.0` |
| `version_code` | Positive integer, higher for every store upload |
| `release` | Signed APK and AAB. Unchecked: debug APK |
| `publish` | Create GitHub Release `v<version_name>`; debug builds are marked as pre-releases |

Files are always attached to the workflow run as artifacts.

Debug builds need no secrets: Android signs them with a temporary debug key, so a new debug build may require uninstalling the old one first.

### Release signing (once)

```bash
keytool -genkeypair -v -keystore release.keystore -alias bouncytanks -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 release.keystore   # macOS: base64 -i release.keystore
```

Add these under **Settings > Secrets and variables > Actions**: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. Back up the keystore and never commit it.

## Project layout

| Path | Purpose |
|---|---|
| `www/Phao_Nay.html` | The whole game |
| `www/native.js` | File export and Android Back button |
| `assets/` | Icon and splash sources (SVG) |
| `scripts/configure-android.mjs` | Patches the generated Android project |
| `.github/` | Build workflow and Dependabot |

The `android/` folder is generated on every build and is not committed.
