# Siddharth Portfolio v2.0
> Cyber-Dark Glassmorphism · React + Vite + Framer Motion · Zero Tailwind (100% inline styles)

---

## WHY THIS BUILDS ON VERCEL
This version uses **zero Tailwind/PostCSS** — all styles are inline JavaScript objects.
No CSS preprocessing pipeline = nothing to misconfigure = guaranteed Vercel compatibility.

---

## Local Dev
```bash
npm install
npm run dev
# → http://localhost:5173
```

---

## Deploy to Vercel (3 steps)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "init: siddharth portfolio v2"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/siddharth-portfolio.git
git push -u origin main
```

### Step 2 — Import on Vercel
1. Go to **vercel.com** → Log in with GitHub
2. Click **"Add New Project"**
3. Select your `siddharth-portfolio` repo
4. Settings (auto-detected, but verify):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. Click **Deploy**

### Step 3 — Done
You'll get a live URL like `siddharth-portfolio.vercel.app` in ~60 seconds.

---

## ReactBits Integration

### 1. LightPillar (Hero background aurora)
```bash
npx shadcn@latest add @react-bits/LightPillar-JS-CSS
```
In `App.jsx` inside the `Hero` section, add before `<div style={{ maxWidth: 1280...`:
```jsx
<div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
  <LightPillar
    topColor="#5227FF"
    bottomColor="#00D1FF"
    intensity={0.6}
    rotationSpeed={0.2}
    glowAmount={0.003}
    mixBlendMode="screen"
    quality="medium"
  />
</div>
```

### 2. ShinyText (Section labels)
The `Label` component already replicates ShinyText via CSS animation.
To use the real ReactBits version, replace the `<span>` in the `Label` component.

### 3. SpotlightCard (Project cards)
```bash
npx shadcn@latest add @react-bits/SpotlightCard-JS-CSS
```
The `Glass` component already implements the spotlight effect natively.
To use ReactBits SpotlightCard, wrap each `Glass` in `ProjectCard`:
```jsx
<SpotlightCard spotlightColor="rgba(0,209,255,0.15)">
  {/* existing Glass content */}
</SpotlightCard>
```

### 4. StarBorder (CTA buttons)
```bash
npx shadcn@latest add @react-bits/StarBorder-JS-CSS
```
Replace `GlowBtn` usage:
```jsx
<StarBorder as="a" href="#projects" color="#00D1FF" speed="4s">
  ⚡ View Projects
</StarBorder>
```

---

## Customisation
All design tokens are in the `C` object at the top of `App.jsx`:
```js
const C = {
  bg:    '#050505',   // background
  cyan:  '#00D1FF',   // primary accent
  green: '#39FF14',   // success / Sahayak
  purple:'#a855f7',   // secondary accent
}
```

Change those 4 values to completely retheme the site.

---

## File Structure
```
siddharth-portfolio/
├── index.html          ← entry, Google Fonts loaded here
├── vite.config.js      ← minimal Vite config
├── package.json        ← React 18 + Framer Motion 11
└── src/
    ├── main.jsx        ← React root mount
    └── App.jsx         ← ENTIRE site (all sections, all styles)
```
