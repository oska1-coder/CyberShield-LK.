# CyberShield LK

A modern, privacy-first cybersecurity awareness platform built for **Sri Lankan internet users** — including university students, school students, families, and small businesses.

## Features

- **Animated Preloader & Cyber Aesthetic**: Shield SVG scan animation, glassmorphism cards, subtle matrix canvas + grid, custom glowing cursor, 3D hover tilt, text-scramble headings, and scroll progress bar.
- **3D Interactive Hero (Three.js)**: Rotating wireframe globe + shield core + floating particles with typing headline and `EN / සිං` (English / Sinhala) + Dark/Light mode toggles.
- **Suspicious URL Checker**: Scanning animation + Safe / Suspicious / Dangerous verdict card with heuristic breakdown, sample links, "Report suspicious link" workflow, and a clean hook (`USE_LIVE_API` / `POST /api/check-url`) to connect a backend threat-intelligence proxy without exposing API keys in the browser.
- **Zero-Knowledge Password Strength Lab**: Runs **100% locally** in browser memory (zero network calls) with live entropy, crack-time estimate, and pattern checks.
- **Spot the Phish Game**: Interactive fake bank email, fake courier SMS, and fake overseas job WhatsApp scenarios with instant hotspot explanations.
- **Common Sri Lankan Scam Flip Cards**: Keyboard- and click-accessible 3D flip cards covering lottery SMS, overseas job offers, bank OTP callers, fake online shops, social media impersonation, and investment/crypto scams.
- **Cybersecurity Academy & Certificate Generator**: Beginner, Intermediate, and Advanced tracks with saved lesson progress (`localStorage`), interactive quizzes with confetti on pass, and a downloadable PNG completion certificate.
- **Threat Dashboard (Chart.js)**: Sample telemetry charts (weekly scans, threat types, top Sri Lankan scam categories) that adapt to Dark and Light themes.
- **Accessibility & Reduced Motion**: Keyboard navigation, ARIA attributes, skip link, and full `prefers-reduced-motion` support.

## Project Structure

```text
.
├── index.html   # Semantic multi-section layout & modals
├── style.css    # Cyber theme, glassmorphism, flip cards, responsive & light mode
├── script.js    # Modular interactive features, Three.js, GSAP/Lenis, Chart.js
└── README.md    # Setup and backend hook instructions
```

## How to Run Locally

Because this site uses pure HTML, CSS, and vanilla JavaScript, no build step is required.

### Option 1: Local Static Server (Recommended)
Run any lightweight static server from this folder:

```bash
# Using Python 3
python -m http.server 8080

# OR using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

### Option 2: Direct Open
Double-click `index.html` to open it directly in a modern browser (an internet connection is needed for Google Fonts and CDN libraries: GSAP, Lenis, Three.js, Chart.js).

## Connecting a Real URL-Check Backend Later

In `script.js`, look for `checkUrlSafety()` and `USE_LIVE_API`:

1. Create a backend endpoint at `POST /api/check-url` that accepts `{ "url": "https://..." }`, calls your threat-intelligence provider (keeping API keys strictly on the server), and returns `{ url, verdict, label, score, summary, checks }`.
2. Set `USE_LIVE_API = true` in `script.js`.
