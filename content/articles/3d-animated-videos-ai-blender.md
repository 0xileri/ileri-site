---
title: "How I Make 3D Animated Videos With AI and Blender (No GPU Needed)"
slug: 3d-animated-videos-ai-blender
date: 2026-12-03T15:23:26.000Z
original: https://x.com/0xileri/status/2128510427634032702
author: ileri (@0xileri)
---


This is a practical walkthrough of how I make short 3D animated videos with an AI writing Blender Python scripts. You end up with a 16:9, 1080p clip, and you can do the whole thing on a machine with no GPU. The example video is quoted below🔻

## What you need

- Blender. I used the 4.5 LTS official Linux build from blender.org.

- ffmpeg, to build contact sheets and encode the final MP4.

- python3-numpy, for the music script later.

- A virtual display (Xvfb) if your machine has no GPU, because EEVEE needs somewhere to draw.

- A coding agent that can edit files and run commands.

I keep a short rules file in the project so the agent reads it before every job:

## Step 1: Set up

Install the tools, put the official Blender LTS binary on your PATH, and start a virtual display if you have no GPU. Confirm that blender -b (background mode, with no window) prints a version number.

Once those commands work, everything after this is a script the AI writes and Blender runs headless.

## Step 2: Audit before you build

The most expensive mistake is rendering hundreds of final frames of a scene you have not tested. I start with a short audit of the hardware, engine timings, assets, look, camera plan, and main risks, plus a few test stills.

Time one frame at 1920x1080 and at a small preview size, in both EEVEE and Cycles, then multiply by your frame count. EEVEE's first frame is slow and later frames are faster, so I render the whole animation in one Blender process. On a CPU-only box I saw about 9-10 seconds a frame once warm, and a finished scene is often 2-4 times slower, so I plan hours rather than minutes. Cycles on the CPU is the overnight option, used only if EEVEE is not enough. Paste this first, and do not let the agent write the film yet.

## Step 3: Assets and scene build

I do not ask the AI to sculpt a hero from primitives unless there is no other choice. Free CC0 libraries are usually enough. I lean on 3DAssets.dev for packed GLB models, Kenney for clean modular props, and Poly Haven for HDRIs and materials.

Have the AI download the approved files, import them with bpy.ops.import_scene.gltf, and instance them from a hidden library collection. Test one file first, because some GLBs use compression that Blender will not open. A hybrid scene works well: imported heroes and set pieces, plus procedural ground, paths, and motion. Keep textures modest if RAM is tight.

## Step 4: Camera

A long continuous move works when it is smooth. It falls apart when the camera scrapes through a wall or flicks past the subject. I treat the camera as a path with a handful of keys (time, position relative to the subject, a look-at target, and a lens) and interpolate them with a smooth spline, such as Hermite. I usually start around 28-35mm on a 16:9 frame, with no shake and no random drift.

Two checks save a lot of time. If you keyframe quaternions, flip any key that would take the long way around, or you will get a one-frame whip. Then run a clip script that tests the camera against the ground, static props, and the subject's bounds on every frame. If there is any hit, swing the path wider and run the check again. Render a low-resolution playblast (640x360, few samples) of any tight section before you trust a still.

## Step 5: Preview and review

I watch a low-resolution preview of the whole shot at normal speed, looking for motion errors rather than polish. Then I render a few full-resolution stills along the path and put them on one contact sheet.

Ask the agent to review the sheet as if it did not make the video. Score it, fix only the three biggest problems, re-render those stills, and repeat until every score is 8 or above. If a move is smooth until second 12 and then clips the subject, fix the path, not the grade.

## Step 6: Final render, music, and encode

This is the long render. I use EEVEE Next at 1920x1080, 16 samples, shadows on, ray-tracing off, and motion blur off on a software render. I write PNG frames from one Blender process, with overwrite turned on so a restart is safe.

The render script can be short: set the resolution, sample count, frame range, and output path, then call bpy.ops.render.render(animation=True). For sound, I have the AI write a small Python synth with a tempo, a short motif, and accents on the same timeline as the picture. You get original music, and you can retune a hit to a specific frame. If the film is a talking piece, record the voice yourself.

Then encode the frames and the soundtrack, and build a final contact sheet. You can paste this if you want the agent to run the whole finish for you:

## Common mistakes

Skipping the audit. A 20-second 1080p render of an untested scene is how you lose an afternoon.

Invented assets. The model will rebuild a product from memory and get the logo wrong. Import the real file, or a CC0 stand-in you have actually opened.

A new Blender process per frame, or starting on Cycles at 1080p on a CPU. Pay EEVEE's first-frame cost once. Use Cycles overnight only when stills prove you need it.

No clip check, and reviewing only the pretty still. Watch the playblast at speed. Whips and clipping show up in motion, not in a hero frame.

Too many effects. Heavy volumetrics, motion blur, and particle storms are slow on software EEVEE, and they often muddy the picture.

Once you have run through this once, the next video is mostly a new brief: the subject, the length, and the look you want. The setup, the audit, and the review stay the same.