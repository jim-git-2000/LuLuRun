# 背面跑酷动作生成提示词

2026-10-05 使用内置 `image_gen` 逐帧生成，并保留输出原始透明通道。图片请求中的 512 像素是目标用途；实际输出均为 1254 × 1254，游戏加载后建立 512 × 512 绘制缓存。

首帧使用主页 `pet/lulu_idle_0001.png` 作为身份参考，以及 [SOURCE.md](SOURCE.md) 所列新浪公开背影缩略图作为轮廓参考。其余帧默认使用新生成的 `lulu_run_01.png` 保持角色一致；滑行第 3、4 帧分别改用第 2、1 帧作为姿态参考。

## lulu_run_01.png

```text
Use case: stylized-concept. Asset type: ONE transparent production sprite for LuLuRun, an Android rear-view runner. Reference image 1 is the existing LuLu FRONT character identity. Reference image 2 is a publicly accessible REAR silhouette reference. Draw a new much more appealing polished 3D toy-style LuLu from strictly behind, running away. Preserve golden butter-yellow skin, tiny rounded ears, a small orange crown tuft, orange shorts. Improve proportions: compact pear-shaped chubby body, broad gently squared capybara head blending naturally into shoulders, short soft arms close to the body, very short thick legs, tiny rounded feet. Avoid a separate huge spherical bobble-head, neck seam or exaggerated buttocks. Warm matte clay shading, subtle rim light, clean professional mobile-game icon quality. No face visible, no eyes or muzzle visible, no tail, no props. Orthographic rear chase view slightly above shoulders, NO side turn. One whole character centered in a square 512x512 transparent canvas, body occupies x=110..402 y=70..442, generous empty margin. RUN PHASE 1 left foot in contact extended slightly backward toward viewer, right knee bent forward and right heel lifted, right arm swings backward and left arm forward, restrained lively pose. Keep head level, small forward lean. Real alpha background, no floor, shadow, text, checkerboard, particles or extra characters. Output exactly one image.
```

## lulu_run_02.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: LEFT SUPPORT COMPRESSION: left foot underneath hips supports weight, right short leg folded with heel lifted behind; tiny bend in knees, torso lowered only slightly. Arms reversing swing. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_run_03.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: LEFT TOE-OFF / PASSING: left heel lifting, right knee passes under body toward next contact, feet close together, arms close to sides. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_run_04.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: FIRST FLIGHT: right leg reaches for next contact, left leg folds, both compact feet briefly airborne. Right arm forward, left arm backward. Keep head/body scale identical. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_run_05.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: RIGHT CONTACT: right foot extended backward toward viewer, left heel folded up. LEFT arm swings backward visibly, RIGHT arm forward close to body. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_run_06.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: RIGHT SUPPORT DOWN: right foot under hips bears weight, left knee bends to swing through. LEFT arm backward, RIGHT arm forward. Body slightly compressed naturally, no scaling. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_run_07.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: RIGHT TOE-OFF / PASSING: right heel lifted, left short leg passes beneath hips, both arms passing beside torso. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_run_08.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated running phase: SECOND FLIGHT: left foot extends toward next contact, right leg folded behind, both feet off ground. LEFT arm forward, RIGHT arm backward. Ready to loop seamlessly to reference. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_jump_01.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated action pose: JUMP TAKEOFF: both feet together push off, knees start extending, short arms swing outward slightly. Back always visible, keep reference head and torso width. Feet near the reference baseline. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_jump_02.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated action pose: JUMP ASCENT: both knees tuck under round hips, both rounded soles visible behind, arms slightly out for balance. Airborne pose; preserve scale; character's vertical screen movement will be handled by game. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_jump_03.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated action pose: JUMP APEX: both tiny feet tucked together beneath orange shorts, arms slightly spread sideways, joyful buoyant pose entirely from behind. Do not face camera. No actual location jump in canvas, only articulated pose. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_jump_04.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated action pose: JUMP LANDING: feet side by side beneath body, knees softly bent, shoulders slightly lowered, arms near sides, ready to run. Preserve physical head/body width, no image squeezing. Maintain same full-body scale and centered head position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_slide_01.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated action pose: SLIDE ENTRY: bend both knees deeply and hinge hips forward, lower head and shoulders to about 75 percent of standing height, compact feet at the original ground baseline. Arms tuck by knees. This is an anatomically posed crouch, do not squeeze/stretch the image. Maintain same full-body scale and centered horizontal position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_slide_02.png

```text
Use case: precise-object-edit. Asset: one transparent LuLuRun animation frame. Use Image 1 as the EXACT character model, proportions, palette, lighting, material, framing, scale, centered head and camera reference. Retain the same rounded butter-yellow LuLu, orange tuft and shorts, very short chunky limbs, strictly rear-facing, no face. Change ONLY the articulated action pose: LOW SLIDE: deeply crouched, nearly sitting on tucked heels, torso tilted forward almost horizontal away from camera; from elevated rear see broad back and rear of head. Head top lowered to about halfway down standing silhouette; short feet stay near original ground baseline. Arms low beside body. Compact foreshortened silhouette, not a compressed upright drawing. Maintain same full-body scale and centered horizontal position; do not zoom, reshape or rotate the torso toward the camera. One character, one square transparent RGBA PNG, no text, floor, shadow, particles or other objects. Clean alpha.
```

## lulu_slide_03.png

```text
Use case: precise-object-edit. One transparent animation frame. Preserve this exact LOW rear-facing slide pose, exact head position and scale, bent hips, tucked legs, colors, tuft, shorts, lighting, framing and transparent background. Change ONLY the hands: move both small hands outward by a tiny amount for balance, keep them low. DO NOT stand up, DO NOT straighten legs, DO NOT raise head, DO NOT turn. One single complete capybara character in same square canvas. No floor, shadow, text or other objects.
```

## lulu_slide_04.png

```text
Use case: precise-object-edit. One transparent animation frame. Preserve this rear-facing crouched LuLu, exact model, head size and location, orange shorts, skin, ears, tuft, framing, lighting, ground baseline and transparency. Change ONLY the arms to begin swinging by his sides and lift shoulders a very small amount to start recovering from crouch. Keep BOTH knees bent and BOTH feet beneath hips at baseline. NOT a running stride, NOT upright. One whole character, square transparent canvas, no floor, shadow or other objects.
```

## 噜妹（2026-12-13）

使用内置 image_gen，每帧独立生成透明 PNG。除首帧之外，其余各帧均在下列共用提示之后追加对应的动作描述。奔跑的第 2 至 4 帧还在共用提示和动作描述之间加入步态约束。

共用提示

```text
Use case: stylized-concept. Edit image 1, the exact reference sprite for an original running game. Generate one new animation frame, same girl mascot seen exactly from behind, running AWAY from camera. Preserve her full identity, proportions, soft plush texture, light pink ruffled bonnet covering the back of her head, golden ears, orange fruit in a cream ring topped with two green sprout leaves, puff-sleeve cotton candy pink romper, pink bow at the nape and tiny yellow pompom tail. Match the original lighting, colors and framing exactly. Same square 1:1 canvas. No face visible, no other character, no multiple poses, no ground shadow, no floor, no text or lines. Centered full body comfortably in frame with margins around the whole silhouette, real transparent background.
```

步态约束

```text
Lock the head and the bonnet in the same size (48% canvas width), same position centered, leaves start 6% from the top, bow centered 57% from the top, tail 70% from the top. Change just the arms and legs to show a specific new frame of the run.
```

### lumei_run_01.png

参考图为 lulu_run_01.png、LuLuCamera 的 lulu_b.png 和 Snipaste_2026-12-12_23-13-02.png。

```text
Use case: stylized-concept. Produce a single beautiful transparent RGBA game sprite of the girl toy mascot from reference 2 running directly away from the camera. Image 1 is the precise pose and scale template ONLY, the boy is being substituted by a girl in a different costume. Image 2 is her wardrobe and identity from the front. Image 3 is her EXACT BACK VIEW design, the small girl on the right in the sunset, as seen from behind.
Square canvas. Reproduce image 1's centered framing, bright soft sunny 3D toy style, short round proportions, exact arm and leg positions, and strict symmetrical straight rear camera angle. Mid-run, the left foot in the picture extends back towards us and is LOW nearly touching ground, the right leg is already raised and reaching forward and appears higher and smaller. Two short golden yellow mitten arms swinging. Make sure the whole character is visible, top decoration starts at 10 percent from top, lowest sole at 90 percent, head about 46 percent canvas width.
Outfit must be the girl's: her entire back of head is enclosed in a perfectly round pale blush pink cloth bonnet with a smooth back panel and softly scalloped white-pink lace ruffle perimeter, two tiny yellow ears peeking through it. At the crown sits a small orange tangerine encircled by a cream padded ring with two fresh green sprout leaves. Pale pink ribbon bow at back of neck. Wears a warm candy-pink puff sleeve romper suit with gathered hems, puffy shorts and a tiny round yellow pompom tail poking through on the back. Bare golden-yellow feet. Sunny plush animal toy with subtle soft felt texture, clean vivid colors and gentle warm shadows. Show ONLY THE BACK. No eyes or visible face. No bag. No boy. No line art, no motion lines, no sparkles, absolutely no contact shadow, floor, background, text, checkerboard, multiple poses or borders. One centered full body floating in genuine transparency.
```

### lumei_run_02.png

参考图为 lumei_run_01.png。

```text
Her left leg (picture LEFT) is bent up behind her ready to pass under the body. The oval sole of that LEFT foot is visible, pointing toward us, raised very high to the level of her little orange tail. Her right foot is lower, touching the ground under the body, at 93% down the page. Right arm extended a little out to the right, left arm reaching forward so just barely visible at her side. This is a very specific new pose of a running animation. Keep the edges clean and cut out to real full transparency at the very edge of the figure, from all sides. Absolutely NO glow, outline, blur, aura, motion streaks, light or shadow behind it. No special effects at all.
```

### lumei_run_03.png

参考图为 lumei_run_01.png。

```text
She has just pushed off the ground and both of her short yellow legs are clearly visible, passing under her hips, bent up to roughly the same height. Two distinct round feet near one another, parallel, their soles level at 87% of canvas height. The right thigh is very slightly further toward the viewer, the left one going forward. Arms pump closely by her sides and point mostly down, both hands next to the hips. No longer the original wide stride. Freeze the lifted, weightless moment in between two long strides. Perfectly clean fully transparent background to the very edge of the figure on all sides. No glow whatsoever, no halo, no outline or aura. No motion effects.
```

### lumei_run_04.png

参考图为 lumei_run_01.png。

```text
New key pose of the same sprint: switch the two feet! Raise her left knee forward so her left foot on the LEFT of the picture is little, barely visible under its cuff. The RIGHT sole is facing us, pointing back, the right leg still bent high in the air, both feet off ground. Left arm swinging back, right slightly forward. A whole-body airborne running leap. Very short legs. Sharp cutout edges, no glow or halo.
```

### lumei_jump_01.png

参考图为 lumei_run_01.png。

```text
Transparent game sprite, leaping away from camera, early TAKEOFF pose. Both arms extend a little outward, downward at 45 degrees, both legs stretching out underneath, toes pointing down evenly and pushing upwards. The sprout leaves 7% from top edge, bonnet 48% of canvas width and centered, feet reaching 93% down the canvas. Isolated cutout. No glow. No light effect. No mist. Nothing behind her.
```

### lumei_jump_02.png

参考图为 lumei_run_01.png。

```text
Jump animation, UPWARD FLIGHT. A new airborne pose, her short arms now stretched fully out toward opposite sides, horizontally like little airplane wings, both yellow feet tucked behind with round soles equally visible, both knees bent and raised. She is springing up into the air. Top of sprout 6% down from top edge, bonnet spanning 48% of canvas width and centered, feet reaching 84% down canvas. Clearly visible pink romper back, little tail and bow. Smooth, game-ready edges. Keep the edges clean and cut out to real full transparency at the very edge of the figure, from all sides. Absolutely NO glow, outline, blur, aura, motion streaks, light or shadow behind it. No special effects at all.
```

### lumei_jump_03.png

参考图为 lumei_jump_02.png。

```text
APEX OF THE JUMP. Take the attached midair pose and push it into a very joyful airborne pose. Her short golden arms spread in a broad high V, angled up at her sides so both yellow mittens appear up beside her ruffled hat. Both short legs bent, with two round golden soles close together tucked up in the air facing the viewer. Maintain full back view, head size, scale, colors and all details of the outfit. Barely move the head and body. No lighting effects, no outline, beautifully clean alpha.
```

### lumei_jump_04.png

参考图为 lumei_jump_01.png。

```text
The landing phase of a jump. New anticipation-of-landing silhouette. Legs stretched forward, both golden heels pointing down and apart, rushing towards ground. Her knees bent a little and her arms out just below the shoulders for balance. The girl's whole body leans slightly forward away from camera. Same size round bonnet 48% of canvas width, leaves 9% from top. Feet at 89% down. The entire character visible from behind, alone. Keep a crisp clean alpha.
```

### lumei_slide_01.png

参考图为 lumei_run_01.png 和 lumei_slide_02.png。

```text
Character is descending into a low slide head-first. Make an intermediate crouching pose HALF WAY between image 1 (running) and image 2 (flat on belly). Strict rear view. Everything below the waist is now the pose in image 2: two yellow feet bending back together behind the pink romper, arms parallel to ground. Upper back rounded in a deep forward bend. Head still upright enough to show the pink bow at nape, but down and forward. Her silhouette should occupy 66% of the canvas height from leaves at 20% down, to golden feet at 86% down from the top and 48% of canvas width. No glow or haze, cleanly cut out.
```

### lumei_slide_02.png

参考图为 lumei_run_01.png 和 lulu_slide_02.png。

```text
Image 2 defines ONLY the new pose. Match image 2's pose, low height, framing and foreshortening. The original mascot from image 1 is now ducking extremely low in a fast, feet-together belly slide to get underneath a low bar. Completely horizontal pose, back rounded and head well down, both arms swept behind along her sides and both feet tucked level and visible, the back of her fluffy pink bonnet and its green sprout are further away than her feet. Short, compact silhouette. Seen directly from behind as in image 2. Keep the pink suit and puff sleeves covering the entire torso, no part of the other character's clothes. Her silhouette is low, occupies just 55% of the canvas height, sprout at 30% and feet at 85%. No movement lines, no other objects, no effects, transparent to the very edge of the body on all sides.
```

### lumei_slide_03.png

参考图为 lumei_slide_02.png。

```text
Make the NEXT frame of this low slide. Keep pose, scale and exact same squat flying position in lower part of the square. Her head is a little lower, her little arms now flare out to the sides like very short yellow airplane wings to keep balance. Both yellow feet are together, short, level, close to the ground. Her ribbon tails lift very slightly. Hair, bonnet, sprout, hands and feet 100 percent visible in frame, silhouette about 54 percent canvas height. No outside elements. Clean edges on transparency, without any extra light or blur.
```

### lumei_slide_04.png

参考图为 lumei_slide_01.png。

```text
End of the crouch slide. Keep image 1's exact 3D rear view, framing and position, and bring her arms down low beside her body. A small shift to the legs as she begins to push up: the feet start moving apart and to the staggered position of a sprint. The bow at the nape is a little more visible. Keep her LOW with the top of the green sprout 19% from top and feet soles 88% down. Her body should still be very compressed in the direction of travel. Keep a crisp cutout on transparent background, no shadow or glow.
```
