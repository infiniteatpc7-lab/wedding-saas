---
name: wedding-design
description: Preserve this wedding invitation's visual identity, responsive layouts and media behavior when editing or reviewing its Next.js UI, content, artwork, animations or video playback.
---

# Wedding invitation

Work from the current invitation at the project root. Preserve the approved design outside the requested change. For an explicit redesign, apply it to the requested area and update this guide if the shared conventions change.

## Start with the smallest relevant surface

- Read app/details.js for guest-facing data and the event-to-film mapping. Keep names, dates, venue, order and media paired. For copy changes, edit data first and check wrapping with the real text.
- Trace section order in app/page.jsx and the effective rules in public/style.css. Check later overrides and media queries before editing a selector. Reuse the nearest matching section for spacing, type, ornaments and actions. Scope new rules to the component.
- Keep the journey from door and intro to the illustrated countdown, scroll cue, scratch reveal, memories, functions, venue, reply and postcard. Keep showFunctions enabled on the main route.
- Keep static export compatibility. Edit source files and public assets directly. Regenerate out/ and public/preview.js from source when needed.

## Visual language

Use the warm ivory background (#faf3e9), burgundy ink (#812e41), champagne gold details and rose accents. Use the local Love script (script.ttf) for names and decorative headings. Keep Georgia serif for readable dates and detail text. Match the existing small tracked labels and rounded actions. Preserve breathing room, centered composition, watercolor illustrations, delicate borders and floral dividers. Avoid unrelated dashboard panels, new font kits and competing gradients.

Keep ceremony art portrait-oriented with faces below the text. Use editable HTML over a soft contrast gradient. Check that long lines stay clear of faces, rounded corners and controls. Preserve the uninterrupted illustration without curtain wipes.

## Interaction and media

- Check app/entrance.js, app/page.jsx and app/controls.js for opening behavior. Keep the door visible until video frames are ready, rising hearts on tap, mist into the hero, Skip and independent music control. Keep sound tied to a user gesture. Preserve touch and keyboard access.
- In app/Carousels.jsx and app/Sliders.jsx keep memories swipeable. Keep Mehendi, Sangeet, Haldi and Wedding vertically stacked below 768px with ornaments and gentle staggered text reveals. Keep the automatic carousel with two visible cards on tablet and three on desktop. Preserve pause and swipe behavior. Avoid forced scroll and extra side arrows.
- Reuse app/Film.jsx for muted inline loops. Match the WebP poster to the first frame, reserve dimensions, defer video requests and keep the poster until playback succeeds. Pause offscreen clips and retain retry, reduced-motion and data-saving behavior. Prefer lightweight 720x1280 fast-start H.264 MP4s. Preserve existing approved artwork and audio unless replacement is requested.
- Favor opacity and transform transitions. Reuse existing animation tools. Keep information accessible with motion disabled or video unavailable.

## Verify the affected experience

Compare the same screen before and after at 390, 820 and 1340 CSS pixels when layout changes. Check the normal / route, text legibility, overflow, tappable controls and transitions between sections. For media changes, try a cold load, Skip, delayed playback, a failed request and scrolling away and back. Check that hidden clips stop and that the intro does not fetch all ceremony films. For UI changes run npm run build and, when updating the standalone preview, npm run preview:build. Report what was tested and any remaining gaps.

## Gujarati invitation at /template-2-guj

The revised design uses locally stored Rasa, a floral wax seal and muted opening film, palace lanterns, a Ganesha frame, alternating fan-shaped ceremony panels, a full-screen album and sunset countdown. Preserve the alignment of text within the illustrated borders. Check narrow phones and desktop after content changes. The active artwork is in public/guj and originates from the ShubhWeds Template 2 Gujarati demo. Confirm reuse rights before public distribution.

Scope the earlier door, scratch and video carousel instructions to Template 1 at /. For Template 2 keep app/template-2-guj/Kankotri.jsx and gujarati.css isolated under .guj. Preserve the lotus seal, Gujarati Noto Serif text and digits, palace illustration, family invitation, event cards, photo gallery, ટહુકો, WhatsApp draft, countdown and wish lantern. Keep localized names, time labels, address, title and family text aligned with app/details.js when editing shared wedding details. Guests select the WhatsApp recipient themselves. Test both routes when changing shared styles or content.
