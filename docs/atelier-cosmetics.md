# Asteria: collectible cosmetics
A cosmetic should communicate a different identity and not just a different hue.
The collection is cosmetic-only: no hitbox, attack data, match outcome, progress
or currency conversion changes. Keep the first 36 inventory IDs stable.

## Reference study
- [Fortnite Item Shop](https://www.fortnite.com/item-shop): distinct outfits,
  accessories, emotes and animated/reactive finishes. Borrow the principle of
  visibly different collections and actions reacting to gameplay, not the art.
- [Apex Legends customization](https://help.ea.com/hu/articles/apex-legends/how-to-customize-legends-and-weapons/):
  player banners combine background, pose, and achievement badges. Keep the
  illustration behind character and text, never in the foreground.
- [Rocket League Item Shop](https://www.rocketleague.com/news/the-item-shop--a-closer-look/):
  banners, trails, wheels, and goal explosions offer different purposes.
  Big moments can carry an expressive cosmetic while core rules stay the same.

## First 12 visual identities
| Set | Scene composition | Battle trail / KO motif |
| --- | --- | --- |
| 蒼星 | Brass astrolabe and constellations | Orbiting stars |
| 紅蓮 | Dragon-shaped forge and flowing lava | Forged embers |
| 月華 | Moonlit sakura courtyard | Crescent arcs |
| 氷晶 | Glacial cathedral and ice spires | Crystalline shards |
| 翠森 | Ancient roots and luminous plants | Curling vines / leaves |
| 薔薇 | Gothic rose window and velvet | Petals |
| 深淵 | Shattered obsidian portal | Fractured arcane rings |
| 海王 | Sunken palace and pearls | Water ripples and bubbles |
| 雷紋 | Antique thunder rods | Lightning zigzags |
| 白銀 | Sculpted silver wings | Feathers |
| 黒鉄 | Clockwork workshop | Rotating gears |
| 暁冠 | Royal alcove and crown | Royal rays and crown sparks |

Original artwork lives in assets/eldias/atelier/banner-1.webp through
banner-12.webp; the 12 independent compressed images are loaded only when
a displayed card uses them. The preview demonstrates a KO reaction without
spending points. In-game trails are rendered under the local avatar and
respect the existing particle setting. Background cards leave the foreground
character and label untouched. Purchases, prices, and the 1,000:1 exchange
remain unchanged. No gameplay logic or room protocol is changed.

## Subsequent collection design
Develop new *kinds* of cosmetics before adding more palette swaps: entrance
animations, victory/KO flourishes, compatible lobby accessories, badges or
emotes, each with an actual preview. For anything shared with remote players,
introduce versioned, validated cosmetic identifiers and make missing clients
fall back gracefully. Avoid effects resembling gameplay hitboxes or hiding
opponents, excessively flashing, blocking taps, or adding always-running
animations to the roster grid.

## Verification
`npm run test:atelier` covers inventory migration, 36 item cards, all 12 unique
WebP assets, background/portrait isolation, 12 KO-reactive trails, 60 border-only
raster checks, and purchasing/equipping across Arena/Goro/Ness.
