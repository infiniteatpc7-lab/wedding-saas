# Wedding invitation

Open public/index-preview.html locally to try the bundled React preview. Choose Open invitation for music and the door animation, or Skip for a silent entrance. The RSVP form only previews responses.

Use Node 24 and run npm ci followed by npm run dev. Browse to http://localhost:3000.

Edit app/details.js for the names, wedding date (India time), venue, events and media. Place custom files in public and reference them as images/name.jpg or song.mp3. Edit public/style.css for styling. Run npm run preview:build to refresh the local preview after editing React code.

Run npm run build to regenerate out. Deploy the contents of out at the root of a static website. The included out folder is already built. Do not open out/index.html over file URLs.
