# Pradipta Biswas — Personal Site (`pradipta27b.github.io`)

A dark editorial personal website for **Pradipta Biswas**, configured for GitHub Pages (`https://pradipta27b.github.io`) with `.nojekyll` enabled in the repository root.

---

## 1. Add Your Intro Video (`assets/video/intro.mp4`)

The site includes a fullscreen **PRADIPTA STUDIOS** intro overlay (`#intro-overlay`) calibrated to a **13.7s** video clip with:
- A pitch-black `[ INITIALIZE ]` entry gate (unlocks unmuted audio on click) and a `Skip Intro →` trigger.
- Responsive framing (`object-fit: cover` on desktop, `object-fit: contain` on portrait/mobile screens so wide title typography never clips).
- A smooth `0.9s` pitch-dark dissolve starting at `12.6s` (`currentTime >= 12.6`) and on `ended`.
- A `Replay Intro` button in the navbar and a graceful fallback if the video file is not yet present.

**To activate the video intro:**
1. Place your exported `13.7s` MP4 file at:
   ```text
   assets/video/intro.mp4
   ```
2. Keep the filename exact (`intro.mp4`) and ensure H.264/AAC encoding for broad browser compatibility.

---

## 2. Customize Personal Details & Social Placeholders

- **Beyond the Screen (`index.html`, `#beyond`):** Modular cards for hobbies, music/guitar, Marvel favorites, and personal notes can be edited directly in `index.html`.
- **Additional Socials (`index.html`, `#socials`):** LinkedIn, GitHub, and one-click Email copy (`pradipta27b@gmail.com`) are active out of the box. Uncommented/ready-to-enable placeholder cards for **Instagram**, **X**, **Spotify**, and **Discord** are clearly commented inside `#socials`—just remove the HTML comment tags and insert your handles/URLs.

---

## 3. Push to GitHub Pages

```bash
git add .
git commit -m "Deploy personal site"
git push -u origin main
```

In your GitHub repository settings (**Settings → Pages**):
- **Source:** Deploy from a branch
- **Branch:** `main` / `(root)`

Your site will be live at **`https://pradipta27b.github.io`**.
