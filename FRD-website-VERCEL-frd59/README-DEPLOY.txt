FRD — portfolio site · build frd59
==================================

WHAT THIS IS
  Static build (no server code). Deploy it to Vercel as a plain static site.

DEPLOY — drag & drop (fastest)
  1. Unzip this archive.
  2. Go to https://vercel.com/new  →  "Deploy" tab  →  drag the WHOLE folder
     (the one that contains index.html) onto the drop zone.
  3. Framework preset: "Other".  Build command: none.  Output directory: .
  4. Deploy. The site is live on the *.vercel.app URL.

DEPLOY — CLI
  npm i -g vercel
  cd <this folder>
  vercel --prod

CACHING (already configured in vercel.json)
  index.html ......................... must-revalidate (always fresh HTML)
  /assets, /images, /vendor .......... immutable, 1 year (hashed filenames)

WHAT'S IN frd59  (intro fixes on top of frd58)
  1. The loading screen is the loading screen again. The first frame used to be
     the hero copy in Arial ("FRD STUDIO · VIDEO + DIGITAL / Edits that stop the
     scroll.") — that pre-boot panel is now exactly the FRD mark on the same
     gradient as the hero's own boot overlay, so the hand-over is invisible and
     no headline is on screen before the intro.
  2. The headline waits for the intro again. frd58's repair pass armed itself
     after 4 s and forced .hero-headline .w to opacity 1 the moment the hero
     mounted, so the intro's word-by-word reveal was gone. The repair now runs
     only after a language switch (and only if the words have already landed),
     and the hero words are keyed by position instead of by the translated word,
     so an existing node keeps its inline intro styles across a switch.
  3. frd58's fixes are intact: no block disappears on a language switch, the
     website copy is about online presence, "scroll" stays English in FR/AR.
     Re-verified after these changes: EN 5 words, FR 6, AR 4 — all opacity 1
     after EN → FR → AR → EN; proof stats 1,1,1,1; agent steps reveal on scroll.

QA URL flags (harmless, production-safe)
  ?tier=0 | 1 | 2   force a quality tier        ?mat=std   restore full PBR
  ?lowperf=1        force the low-end path      ?dpr=1     force buffer ratio
  ?diag=1           per-phone screen diagnostics overlay
