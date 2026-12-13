# 橘子海岸美术

2026-12-13 用内置 `image_gen` 生成。清单的 `cacheEdge` 是运行时绘制缓存的最长边。原始生成文件逐张保存，游戏不访问外部地址。

参考用户工作区中 `LuLuCamera/assets/characters/` 的八张 Snipaste 截图和两张角色形象图。选角用的 `lulu.png` 和 `lumei.png` 分别复制自 `lulu_a.png`、`lulu_b.png`，未编辑原图。两张封面中，选中的角色在前方跑，另一位在电车里挥手。参考截图没有打包，来源项目未改动。[背面动作](../runner/SOURCE.md) 参考了 `Snipaste_2026-12-12_23-13-02.png`。

## 生成提示词

### cover.png

LuLuCamera 的 lulu_a.png、lulu_b.png 和 Snipaste_2026-12-12_23-12-18.png

```text
Use case: stylized-concept. Create finished, beautifully art-directed full-bleed portrait key art for an original Chinese mobile running game. Vertical 1:2 phone wallpaper aspect ratio, no typography, no lettering, no logo, no UI.
Input images 1 and 2 are character identity references. Image 3 is their scale and charm reference. Preserve their unique faces, tangerine headpieces, golden plush texture, and proportions. The central lead (image 1) is a tiny round golden yellow plush mascot with very short limbs, big soft orange muzzle without nostrils, dark glossy oval eyes in small white crescent sclera, two little ears, very small orange fruit with two green leaves on its head, cinnamon shorts, pistachio green strap and tiny fluffy white chick bag at the right hip. Show him in a dynamic exuberant running stride TOWARD the camera, laughing with open smiling mouth, one foot up, arms out for balance and the little bag bouncing. He looks directly at us. Use a single large, central, instantly readable silhouette. The character in image 2 is his little sister wearing a pink ruffled bonnet, shown much smaller, leaning and waving cheerfully from the open side window of a mint and cream vintage seaside tram on the left behind him.
Composition critical: leave the top 30 percent of the image an expansive simple bright cyan-blue gradient summer sky with airy white puffs near the outer corners, reserved for a future game logo. Hero is centered horizontally, entirety of his silhouette from 32 percent to 73 percent of canvas height, positioned against a clear midtone surroundings. Give him a believable cast shadow and a few small puffs of dust, lifting into the air with generous weight. The lower quarter is largely simple receding sun-washed peach cobbled promenade with embedded streetcar rails, for future buttons. Concentrate details around the middle. Setting: charming Mediterranean citrus island seaside toy town railway at midday, turquoise ocean, glinting water, distant lighthouse on right, ivory houses with terracotta roofs and orange trees, daisies and tiny pinwheels at edges. A few bright gold collectible coins with an embossed star float to the sides with bright glints. Dynamic low camera, speed on the edges, strong vanishing point, crisp hero. Luscious high-end cinematic 3D animation still, tactile plush toys and rounded painted miniature models, rich warm golden sunlight, cool cyan shadows, saturated yet clean. No borders, no writing, no watermarks, no third character.
```

### cover_mei.png

参考图依次为 `cover.png`、`lulu_b.png` 和 `lulu_a.png`。

```text
Use case: stylized-concept. Edit reference 1, a finished vertical 1:2 full-bleed phone game illustration. Reference 2 is the identity and outfit of the NEW lead heroine, reference 3 the identity and outfit of the character to be moved into the window. Create a matching alternate cover where the two characters exchange places, for switching the playable character. Preserve the exact style, layout, perspective, sunny lighting, saturated color, plush textures, mint tram, sea and island scenery, coins and large clear blue sky. Keep the top 30 percent and bottom 23 percent of the image completely clear of characters for later interface. Do NOT add text, logos, borders or UI.
The SINGLE large smiling plush animal running toward the camera mid-stride in the center must now be the girl from image 2. Render her golden-yellow, with her wide rounded orange muzzle, shiny brown oval eyes, joyful open mouth, short round ears, light blush-pink ruffled bonnet around her face, little orange top ornament with white fabric ring and two lime-green sprout leaves, matching soft pink puff sleeve romper with white collar and pink bow, and her two short golden legs. One little foot raised forward, arms out in joyful sprint, large cheerful direct gaze, no bag. The top sprout should be 31% down the picture and the bottom foot at 75%. She's the focus. Keep her comfortably centered, feet off ground, cast a soft shadow and little dust puffs below. The boy from image 3 is a much SMALLER figure in the tram window on the left, leaning out waving happily, with orange tangerine on head and green strap of white chick bag. TWO characters total. Keep the entire 1:2 frame including sky. No lettering of any kind.
```

### logo.png

标题字

```text
Use case: logo-brand. A single professional polished Chinese mobile game wordmark, an exported transparent RGBA graphic for an original seaside citrus themed runner. Horizontal landscape format, one continuous line, edge-to-edge, wide and compact. Text EXACTLY four Chinese characters "噜噜跑跑" in this order. Please spell carefully: 噜 (口鲁), 噜, 跑, 跑. No other words. Fantastic custom extra-bold rounded chunky hand-lettered logotype, easy to recognize in tiny sizes. Text has a playful slight forward lean, a gently rising bouncy baseline, small puffy highlights and thick outlined 3D extrusion. First two characters have a vanilla white to warm golden yellow gradient face with deep tangerine orange extrusion. Last two have a bright orange gradient face with coral-red extrusion. A shared very thick milky white sticker edge, then a thinner dark petrol teal outer keyline and neat dark teal extrusion just underneath, to sit on bright sky blue. A little tangerine with two green leaves nestled over the first letter, short horizontal speed streaks left and right, one tiny gold sparkle. Nothing else. Bright, polished, toy-like cartoon, high legibility. No background, no box, no extra icon, no characters or mascots, no English, no subheading, no watermark, no floating drop shadow. Transparent empty space around wordmark, keep safe margins, single line. Horizontal 3:1 canvas.
```

### coast.png

以 cover.png 为构图参考

```text
Use case: stylized-concept. Make one SQUARE full bleed scenic skybox illustration for the upper part of an original phone runner game. It will sit behind a moving 3D-ish railway. Only remote scenery, no foreground subjects. Scene: orange-growing island on the turquoise Mediterranean sea in summer. Bright saturated cyan gradient blue sky with rounded fluffy pearl-white clouds occupies the top 53 percent including ample uncluttered room at top. Sparkling distant islands. Trailing white birds. A tall red and cream striped little lighthouse on the rocky right headland near 75 percent horizontally, a pastel little cliff town with creamy houses and terracotta roofs among cypress trees rising on the left. Leave the middle open with a distant pale blue headland. A warm stone arched viaduct runs horizontally across the narrow distant center of the bay between headlands. Sea horizon is at 73 percent from top. Bottom quarter of image just glistening crystal clear turquoise open water, tiny white sailboat near outer left. Joyful bright daylight, sunny color palette, rich, charming family animation look, exquisite miniature modeled toy landscape, painted smooth volumetric 3D forms and soft atmospheric perspective. Mood like reference image 1's sunlit sea and coastal setting, only the distant scenery. No people, animals, rails, tracks, trains, road, platform, coins, ground close-up, poster, title, border, UI or text.
```

### fair.png

以 coast.png 为构图参考

```text
Use case: stylized-concept. Second panoramic travel destination background for a mobile runner. Input 1 is earlier destination style and COMPOSITION reference. Render a new, square scene with the same layout: top half is clean open sky, the sea horizon at 70% of the image, miniature faraway islands on the sides, connecting low arched bridge, peaceful open sea sparkling across the bottom quarter of the image, center open for the game's road which will be added separately. A celebration of warm peach-pink summer sunset, soft blue top fading into coral and apricot clouds. A lively quaint island funfair on the LEFT: big distant lit festive Ferris wheel, striped circus tents, tiny amber fairy lights on the boardwalk; on the right a dreamy terraced seaside port with a windmill, moored sailboats, fluffy coral-pink trees. A few small striped hot air balloons over the bay. Spectacular sunset reflection on the water. Full-bleed joyful smooth cartoon 3D miniature animation aesthetic, golden-hour cinematic glow and atmospheric depth. No people, no mascot, no foreground, no railway tracks, no road, no lettering, logos, UI, frames.
```

### harbor.png

以 fair.png 为构图参考

```text
Use case: stylized-concept. Final panoramic travel destination background for a colorful mobile runner. Input 1 is earlier destination as composition reference. Render a new square scene in this style with the same layout: top half is clean open sky, the sea horizon at 70% of the image, miniature faraway islands on the sides, connecting low arched bridge across the center, peaceful open sea sparkling across the bottom quarter of the image. A charming moonlit island night festival at the harbor with lanterns and stars, luminous midnight cobalt blue sky with subtle stars, a small warm crescent moon above the bay, one pink and one gold firework exploding over low pastel terraced buildings, a beautiful little pale gold and blue fairy tale castle with a few spires on the RIGHT island, a row of sailing boats moored on the LEFT. Light-studded arched stone bridge stretches horizontally in the far distance. Golden lantern light reflects on turquoise and deep sapphire water. Cinematic glowing lights, smooth modeled toy landscape with dreamy atmospheric depth. Joyful and bright, keep the center background open. No people or characters, no foreground objects, no road, no trains, no lettering, no UI, no borders.
```

### tree.png

路旁橘树

```text
Use case: stylized-concept. A single isolated scenery asset as a transparent PNG for a toy-like seaside runner video game. One small lush citrus tree, in a pretty terracotta planter. Dense stylized emerald round leaves with 9-14 large vivid ripe tangerines and a few white blossoms scattered across the boughs. Stubby warm brown trunk for the lower third, wide red clay pot with a simple white painted stripe on its rim. Bright sunny key light from upper left, rich cool shadows, shiny smooth 3D painted toy appearance like a high-end animated feature. Readable graphic silhouette, not too many little details. Seen front on, eye level, full tree fills image but keep everything in bounds, from highest leaf to base of pot, centered. Isolated entirely on real transparent background, no ground, no cast shadow or base, no other plants, no sky, no text, no character.
```

### tram.png

迎面电车的车头

```text
Use case: stylized-concept. Transparent standalone sprite for a cozy seaside runner game, a single beautiful vintage toy TRAM seen PERFECTLY FRONT ON, centered exactly symmetrical from a slightly elevated eye level, NO SIDE VISIBLE. Shape is like a soft-cornered upright rectangle with gently rounded roof, 20 percent taller than wide. A solid rounded ivory roof with central small circular golden lamp, upper cream body, broad glossy deep blue teal windshield divided into three panes, hints of seats inside, a small colorful tangerine fruit and two green leaves as a gold badge centered on the front, lower body vivid candy red with thin elegant pale yellow stripes and two round headlights brightly lit, a small dark bumper with diagonal yellow and charcoal hazard stripes and black wheels barely visible. A premium chunky rounded 3D painted metal miniature, smooth beveled edges with glossy highlights and soft reflections in bright sunny light. Object almost fills the canvas. No characters, no faces, no person, no background, no rails, no cables, no overhead fixtures, no text or numbers, no decorations beyond the tram body, no ground and no cast shadow. Whole object entirely visible in isolation on transparent background with narrow margins.
```

### cafe.png

沿街橘子店

```text
Use case: stylized-concept. Create an isolated 3D game scenery sprite for a small seaside railway village. A single charming narrow two-storey Mediterranean orange juice shop, creamy stucco and terracotta roof, teal wooden shutters, striped orange and white canopy over the shop entrance, a little round 3D orange fruit sign with green leaves centered over the canopy, pink bougainvillea spilling over the small upstairs balcony, two wooden crates of tangerines at the door. Very cheerful, simplified large chunky forms, modeled like a painted toy house, animated film art direction. Show the front and JUST a small amount of the right side. Camera at eye level looking straight with vertical edges parallel, not isometric or top down. The base of the front door sits at the bottom. Isolate whole building on a genuine TRANSPARENT background, no ground plane, no cast shadow, no people, no wall outside building, no setting, no sky, no text, absolutely no lettering or numbers anywhere. Entire object in frame with narrow margins. Golden sun from upper left, rich teal shadows and bright, sunny color.
```

### station.png

远景钟楼站房

```text
Use case: stylized-concept. A single small scenic game sprite for a bright seaside running game, transparent background. FRONT ELEVATION directly facing the camera, eye level, no visible sides. A beautiful symmetrical little Mediterranean coastal railway station built into a hill. Low wide warm ivory stone building with terracotta tiled roof, centered classic small clock over a single very large round-topped ARCHWAY train tunnel in the middle at the BOTTOM. Big wide opening with straight vertical sides at the bottom, inside it is deep dark petrol teal. Arch opening reaches all the way down to the bottom edge of the building so a train can roll out of the opening. NO rails outside. One arched window with turquoise shutters on either side of the tunnel. Distinctive orange trees and little tall cypress trees emerging behind the sides, small vivid bougainvillea flowers climbing the wall. Slightly wider than tall, compact silhouette, simple bold readable shapes for rendering as 80-pixel game sprite, high-end 3D animated miniature toy, lively sunny light from upper left. No ground, no tracks, no trains, no characters, no signs or text, no sky, no backdrop, no cast shadow. Show the complete whole building and greenery isolated on transparent background, nothing clipped.
```

### launcher_portrait.png

以 cover.png 为参考生成，保存于 `app/src/main/res/drawable-nodpi/`，由 Android 启动图标使用。

```text
Use case: logo-brand. A single square Android app launcher icon artwork for this cozy railway running game. Reference image 1 provides the identity of the main smiling yellow plush character. Draw ONLY the sunny golden mascot head and upper chest with the same happy open-mouth smile, smooth round large orange muzzle without nose holes, dark shiny brown eyes with white reflections and small crescent sclera, two small round ears and one little ripe tangerine topped by two green leaves perched on its head. Very important: centre the face and the tangerine safely INSIDE THE CENTRAL 64% of the full canvas, large clear sky blue padding on all four sides for Android adaptive icon cropping, nothing near the frame edges. Big cute head, close-up, slight joyful 10 degree tilt. Tiny bright green strap diagonally across the chest. Vivid and tactile high-end 3D animation style, soft plush with warm sunlight. Clean full-bleed cyan-blue to lighter turquoise gradient behind with two tiny white four-point twinkles on either side. No text, no border, no inset square, no icon mask or rounded corners, no inner disc, no buildings or other characters. The raw artwork fills the entire square.
```
