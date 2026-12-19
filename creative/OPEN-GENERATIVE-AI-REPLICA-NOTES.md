# Open Generative AI: BARrel TENDER creative workspace

This folder records the upstream project, setup notes, and the first BARrel TENDER production brief.

## Upstream project

- Repository: https://github.com/Anil-matcha/Open-Generative-AI
- Upstream license: MIT (verify the exact license file and retain attribution when redistributing source).
- Upstream project describes a multi-studio generative media application covering image, video, audio, lip-sync, cinema and workflows.
- Hosted product described upstream: https://muapi.ai/open-generative-ai
- Upstream desktop releases: https://github.com/Anil-matcha/Open-Generative-AI/releases

## Important status

This file is a project record, NOT a complete source-code mirror or a deployed application. The upstream repository has many files, git submodules/workspaces, runtime dependencies and environment/API requirements. A full working copy must be cloned or forked and its submodules, dependencies, secrets and deployment configuration handled deliberately. Do not copy upstream secrets or commit API keys.

## BARrel TENDER first reel

**Working title:** The Host Who Missed the Party  
**Length:** 20–25 seconds  
**Format:** Vertical 9:16, 1080 × 1920, Instagram Reels  
**Brand line:** BARrel TENDER — Crafted for Memories.

### Core story

A person hosts a house party but spends the evening preparing and serving drinks instead of enjoying time with friends. The host deserves to enjoy the party too.

### Shot plan

1. **0–4s, arrival:** Contemporary, lived-in Mumbai apartment in the evening. Door opens; three or four stylishly dressed friends arrive, greet the host and head to the living room. Handheld camera follows naturally.
2. **4–9s, preparation:** Host at kitchen counter. Close shots of opening a spirit bottle, adding ice to a shaker, cutting a lemon, pouring into a glass and wiping a small spill. A friend casually asks for another drink; host smiles and continues.
3. **9–15s, missing out:** Friends laugh and talk in the living room. Someone raises a phone for a group selfie. Host notices from the kitchen, pauses briefly, then returns to preparing drinks. Keep the emotion understated.
4. **15–20s, realisation:** Host places another drink on a tray. Busy counter, used glasses and ingredients in foreground; friends enjoying the evening behind. Host pauses. Cut to black with:  
   **“YOU HOSTED THE PARTY. WHEN DO YOU GET TO ENJOY IT?”**
5. **20–25s, reveal:** Matte-black background, elegant typography:  
   **BARrel TENDER**  
   *Crafted for Memories.*

### Visual direction

- Premium Indian lifestyle commercial, not a luxury-penthouse fantasy.
- Warm practical lamps and realistic indoor evening light.
- Palette: warm beige, muted brown, charcoal and natural skin tones.
- Cinema-camera feel, 35mm/50mm perspective, handheld movement, natural focus breathing and subtle film grain.
- Believable human expressions, hands, fingers, glassware, liquid physics and continuity.
- Maintain the same host and friends, clothing, hairstyles and apartment layout across shots.
- Natural imperfections: casually placed glasses, slightly messy counters and realistic shadows.
- Clean edits and restrained movement. No morphing, floating objects, artificial lens flares, plastic skin, slow-motion acting or exaggerated expressions.
- Audio: mellow modern instrumental under natural room tone, conversation and laughter.
- Do not show BARrel TENDER's jar/product or reveal the solution visually in this first problem-led reel.
- Keep all on-screen text out of the scenes except the final problem statement and brand end card.

### Generation strategy

For realism and character continuity, create a single approved character/reference still and apartment look first. Generate each scene as a separate short image-to-video shot using the same references and matching wardrobe/location descriptions. Review hands, faces, liquid motion, prop continuity and cut points before assembly. Add typography and sound design in post, rather than asking the video model to render text.

### Master generation prompt

Create a 20–25 second ultra-realistic live-action premium Indian lifestyle commercial in vertical 9:16. A person hosts a relaxed house party in a believable contemporary Mumbai apartment, but remains stuck in the kitchen preparing and serving drinks while friends enjoy the evening in the living room. Show the friends arriving naturally, the host preparing drinks through tactile close-ups, the group sharing a laugh and attempting a selfie, and the host briefly noticing they are missing the moment. End on a quiet realisation and a restrained matte-black BARrel TENDER brand card reading “Crafted for Memories.” The emotional point is that the host deserves to enjoy the party too.

Use warm practical evening lighting, muted beige/brown/charcoal tones, natural Indian urban styling, handheld 35mm/50mm cinema-camera framing, believable skin texture, subtle grain, realistic reflections and liquid movement, natural body language and clean editorial cuts. Preserve the exact same people, faces, hair, clothes and apartment across shots. Keep the environment lived-in and imperfect. No CGI look, no animation, no plastic skin, no warped hands, no floating objects, no morph transitions, no artificial camera spins, no excessive lens effects, no slow motion and no exaggerated acting. Do not show the BARrel TENDER product or jar.

### Production notes / QC

- Prefer 5–6 independently generated shots rather than one long prompt-to-video render.
- Keep the host's appearance and outfit fixed in every generation.
- Use a reference frame for the kitchen and living room to maintain spatial continuity.
- Inspect fingers, bottle labels, glass rims, liquid continuity, faces and background geometry frame by frame.
- Avoid legible brand labels on third-party bottles; use neutral/unbranded props.
- Render final text in editing software for accurate spelling and clean typography.
- Export H.264 MP4, 1080 × 1920, 9:16, 24 or 30 fps, with safe margins for Instagram UI.

## Next engineering steps for a full private copy

1. Create a dedicated repository such as `barrel-tender-ai-studio` rather than mixing the full upstream application into the live storefront repository.
2. Fork or clone the upstream project with its submodules and retain MIT attribution.
3. Audit dependencies, submodule sources, API providers, upload/storage configuration, authentication, and environment variables.
4. Configure provider API keys as deployment secrets only.
5. Test the app locally before connecting it to Vercel or another host.
6. Keep the public BARrel TENDER website separate from the private creative studio.
