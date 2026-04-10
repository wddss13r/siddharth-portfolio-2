import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useScroll, useTransform, useInView, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'

/* ═══════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════ */
const C = {
  bg:       '#050505',
  bg2:      '#0a0a0a',
  bg3:      '#0f0f0f',
  cyan:     '#00D1FF',
  cyanDim:  'rgba(0,209,255,0.15)',
  cyanGlow: 'rgba(0,209,255,0.5)',
  green:    '#39FF14',
  greenDim: 'rgba(57,255,20,0.12)',
  purple:   '#a855f7',
  purpleDim:'rgba(168,85,247,0.15)',
  white:    '#ffffff',
  neutral:  '#e0e0e0',
  muted:    '#888',
  faint:    '#333',
  border:   'rgba(255,255,255,0.07)',
  borderHi: 'rgba(0,209,255,0.25)',
}

const F = {
  display: '"Space Grotesk", sans-serif',
  mono:    '"IBM Plex Mono", monospace',
}

/* ═══════════════════════════════════════════════════════════
   GLOBAL KEYFRAME INJECTION
═══════════════════════════════════════════════════════════ */
const GlobalStyles = () => {
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      @keyframes float       { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-22px)} }
      @keyframes floatB      { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
      @keyframes pulse       { 0%,100%{opacity:1} 50%{opacity:.35} }
      @keyframes blink       { 0%,100%{opacity:1} 49%{opacity:1} 50%{opacity:0} 99%{opacity:0} }
      @keyframes shine       { 0%{background-position:200% center} 100%{background-position:-200% center} }
      @keyframes gradShift   { 0%{background-position:0% center} 100%{background-position:200% center} }
      @keyframes scanLine    { 0%{transform:translateY(-100%);opacity:0} 5%{opacity:.04} 95%{opacity:.04} 100%{transform:translateY(120vh);opacity:0} }
      @keyframes gridMove    { 0%{background-position:0 0} 100%{background-position:60px 60px} }
      @keyframes glowPulse   { 0%,100%{box-shadow:0 0 15px rgba(0,209,255,.25),0 0 30px rgba(0,209,255,.1)} 50%{box-shadow:0 0 30px rgba(0,209,255,.5),0 0 60px rgba(0,209,255,.2)} }
      @keyframes borderSpin  { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
      @keyframes countUp     { 0%{transform:translateY(100%);opacity:0} 100%{transform:translateY(0);opacity:1} }
      @keyframes flicker     { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:.4} 94%{opacity:1} 96%{opacity:.7} 97%{opacity:1} }
      @keyframes typewrite   { from{width:0} to{width:100%} }
      @keyframes chargeGlow  { 0%,100%{box-shadow:0 0 6px rgba(57,255,20,.4)} 50%{box-shadow:0 0 18px rgba(57,255,20,.9),0 0 30px rgba(57,255,20,.3)} }
      @keyframes progressBar { 0%{width:0%} 100%{width:var(--target-w)} }
      @keyframes orb1 {
        0%   { transform: translate(0px, 0px) scale(1); }
        33%  { transform: translate(60px, -40px) scale(1.1); }
        66%  { transform: translate(-40px, 30px) scale(0.95); }
        100% { transform: translate(0px, 0px) scale(1); }
      }
      @keyframes orb2 {
        0%   { transform: translate(0px, 0px) scale(1); }
        33%  { transform: translate(-50px, 50px) scale(1.05); }
        66%  { transform: translate(30px, -20px) scale(0.9); }
        100% { transform: translate(0px, 0px) scale(1); }
      }
      @keyframes noiseScroll { 0%{transform:translate(0,0)} 100%{transform:translate(-50%,-50%)} }
    `
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])
  return null
}

/* ═══════════════════════════════════════════════════════════
   UTILITY: useIntersect
═══════════════════════════════════════════════════════════ */
function useIntersect(options = {}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold: 0.1, rootMargin: '-60px', ...options })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return [ref, visible]
}

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Magnetic cursor follower
═══════════════════════════════════════════════════════════ */
const CursorGlow = () => {
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 120, damping: 18 })
  const sy = useSpring(y, { stiffness: 120, damping: 18 })

  useEffect(() => {
    const move = e => { x.set(e.clientX); y.set(e.clientY) }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  return (
    <motion.div
      style={{
        position: 'fixed', top: 0, left: 0, zIndex: 9999,
        pointerEvents: 'none', mixBlendMode: 'screen',
        x: sx, y: sy, translateX: '-50%', translateY: '-50%',
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(0,209,255,0.06) 0%, transparent 70%)',
        borderRadius: '50%',
      }}
    />
  )
}

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Ambient Background
═══════════════════════════════════════════════════════════ */
const AmbientBG = () => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden', pointerEvents: 'none' }}>
    {/* grid */}
    <div style={{
      position: 'absolute', inset: 0,
      backgroundImage: `linear-gradient(rgba(0,209,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(0,209,255,0.035) 1px, transparent 1px)`,
      backgroundSize: '60px 60px',
      animation: 'gridMove 12s linear infinite',
    }} />
    {/* scan line */}
    <div style={{
      position: 'absolute', left: 0, right: 0, height: 2,
      background: 'linear-gradient(90deg, transparent, rgba(0,209,255,0.08), transparent)',
      animation: 'scanLine 9s linear infinite',
    }} />
    {/* orbs */}
    <div style={{
      position: 'absolute', top: '15%', left: '20%',
      width: 600, height: 500,
      background: 'radial-gradient(ellipse, rgba(0,209,255,0.07) 0%, transparent 70%)',
      borderRadius: '50%', animation: 'orb1 18s ease-in-out infinite',
    }} />
    <div style={{
      position: 'absolute', bottom: '20%', right: '15%',
      width: 500, height: 500,
      background: 'radial-gradient(ellipse, rgba(168,85,247,0.06) 0%, transparent 70%)',
      borderRadius: '50%', animation: 'orb2 22s ease-in-out infinite',
    }} />
    <div style={{
      position: 'absolute', top: '60%', left: '50%',
      width: 350, height: 350,
      background: 'radial-gradient(ellipse, rgba(57,255,20,0.04) 0%, transparent 70%)',
      borderRadius: '50%', animation: 'orb1 28s ease-in-out infinite reverse',
    }} />
    {/* vignette */}
    <div style={{
      position: 'absolute', inset: 0,
      background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 50%, rgba(5,5,5,0.7) 100%)',
    }} />
  </div>
)

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Section Label
═══════════════════════════════════════════════════════════ */
const Label = ({ children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
    <div style={{ width: 32, height: 1, background: C.cyan, opacity: 0.5 }} />
    <span style={{
      fontFamily: F.mono, fontSize: 10, letterSpacing: '0.3em',
      textTransform: 'uppercase', color: C.cyan,
      background: `linear-gradient(90deg, ${C.cyan}, #fff, ${C.cyan})`,
      backgroundSize: '200% auto',
      WebkitBackgroundClip: 'text', backgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      animation: 'shine 3s linear infinite',
    }}>
      {children}
    </span>
    <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${C.cyan}22, transparent)` }} />
  </div>
)

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Gradient Heading
═══════════════════════════════════════════════════════════ */
const GradHead = ({ children, size = 64 }) => (
  <span style={{
    fontFamily: F.display, fontWeight: 900, fontSize: size,
    background: 'linear-gradient(135deg, #00D1FF 0%, #a855f7 40%, #00D1FF 80%)',
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text', backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'gradShift 5s linear infinite',
    lineHeight: 1.05,
  }}>
    {children}
  </span>
)

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Glass Card
═══════════════════════════════════════════════════════════ */
const Glass = ({ children, style = {}, glowColor = C.cyanDim, hover = true }) => {
  const [hovered, setHovered] = useState(false)
  const [mousePos, setMousePos] = useState({ x: '50%', y: '50%' })
  const ref = useRef(null)

  const handleMove = useCallback(e => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setMousePos({ x: `${e.clientX - rect.left}px`, y: `${e.clientY - rect.top}px` })
  }, [])

  return (
    <div
      ref={ref}
      onMouseEnter={() => hover && setHovered(true)}
      onMouseLeave={() => hover && setHovered(false)}
      onMouseMove={handleMove}
      style={{
        position: 'relative',
        background: 'rgba(255,255,255,0.025)',
        border: `1px solid ${hovered ? C.borderHi : C.border}`,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: 20,
        overflow: 'hidden',
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
        boxShadow: hovered ? `0 0 40px ${glowColor}, 0 20px 60px rgba(0,0,0,0.5)` : '0 4px 24px rgba(0,0,0,0.4)',
        ...style,
      }}
    >
      {/* spotlight gradient */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none',
        background: `radial-gradient(circle 200px at ${mousePos.x} ${mousePos.y}, ${glowColor}, transparent 70%)`,
        opacity: hovered ? 1 : 0, transition: 'opacity 0.4s ease',
      }} />
      <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
        {children}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Glow Button
═══════════════════════════════════════════════════════════ */
const GlowBtn = ({ children, href, onClick, color = C.cyan, style = {} }) => {
  const [hov, setHov] = useState(false)
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '12px 28px',
    border: `1px solid ${color}55`,
    borderRadius: 10,
    fontFamily: F.mono, fontSize: 12, letterSpacing: '0.12em', fontWeight: 500,
    color: color,
    background: hov ? `${color}15` : 'transparent',
    boxShadow: hov ? `0 0 30px ${color}40, inset 0 0 20px ${color}08` : 'none',
    borderColor: hov ? color : `${color}55`,
    transition: 'all 0.25s ease',
    cursor: 'pointer',
    textTransform: 'uppercase',
    ...style,
  }
  if (href) return <a href={href} style={base} target="_blank" rel="noopener noreferrer" onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>{children}</a>
  return <button style={base} onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>{children}</button>
}

/* ═══════════════════════════════════════════════════════════
   COMPONENT: Stat Counter
═══════════════════════════════════════════════════════════ */
const StatCounter = ({ value, suffix = '', label }) => {
  const [count, setCount] = useState(0)
  const [ref, visible] = useIntersect()

  useEffect(() => {
    if (!visible) return
    let start = 0
    const target = parseInt(value)
    const step = target / 60
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [visible, value])

  return (
    <div ref={ref} style={{ textAlign: 'center' }}>
      <div style={{
        fontFamily: F.display, fontSize: 52, fontWeight: 900, lineHeight: 1,
        background: `linear-gradient(135deg, ${C.cyan}, ${C.purple})`,
        WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
        animation: 'flicker 8s ease-in-out infinite',
      }}>
        {count.toLocaleString()}{suffix}
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: '0.2em', marginTop: 4, textTransform: 'uppercase' }}>
        {label}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: NAV
═══════════════════════════════════════════════════════════ */
const Nav = () => {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const links = [['Origin', '#origin'], ['Projects', '#projects'], ['Sahayak', '#sahayak'], ['Skills', '#skills'], ['Contact', '#contact']]

  return (
    <motion.nav
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: scrolled ? '10px 32px' : '18px 32px',
        background: scrolled ? 'rgba(5,5,5,0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(24px)' : 'none',
        borderBottom: scrolled ? `1px solid ${C.border}` : '1px solid transparent',
        transition: 'all 0.4s ease',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: C.cyan, animation: 'glowPulse 2s ease-in-out infinite' }} />
        <span style={{ fontFamily: F.mono, fontSize: 13, color: C.cyan, letterSpacing: '0.2em', fontWeight: 600 }}>SD://</span>
      </div>
      <div style={{ display: 'flex', gap: 36, alignItems: 'center' }}>
        {links.map(([label, href]) => (
          <a key={label} href={href} style={{
            fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: '0.25em',
            textTransform: 'uppercase', transition: 'color 0.2s',
            display: window.innerWidth < 768 ? 'none' : 'block',
          }}
            onMouseEnter={e => e.target.style.color = C.cyan}
            onMouseLeave={e => e.target.style.color = C.muted}
          >{label}</a>
        ))}
        <GlowBtn href="mailto:hello@siddharth.dev" style={{ padding: '8px 18px', fontSize: 10 }}>
          ◎ Connect
        </GlowBtn>
      </div>
    </motion.nav>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: HERO
═══════════════════════════════════════════════════════════ */
const TerminalTyper = ({ lines, onDone }) => {
  const [lineIdx, setLineIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [shown, setShown] = useState([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (lineIdx >= lines.length) { setDone(true); onDone?.(); return }
    const line = lines[lineIdx]
    if (charIdx < line.length) {
      const t = setTimeout(() => {
        setShown(s => { const c = [...s]; c[lineIdx] = (c[lineIdx] || '') + line[charIdx]; return c })
        setCharIdx(i => i + 1)
      }, charIdx === 0 ? 200 + lineIdx * 100 : 32)
      return () => clearTimeout(t)
    } else {
      const t = setTimeout(() => { setLineIdx(i => i + 1); setCharIdx(0) }, 350)
      return () => clearTimeout(t)
    }
  }, [lineIdx, charIdx, lines])

  const promptColors = ['#00D1FF', '#39FF14', '#a855f7']
  return (
    <div style={{ fontFamily: F.mono, fontSize: 13, lineHeight: 2 }}>
      {lines.map((_, i) => i <= lineIdx && (
        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ color: promptColors[i % 3], flexShrink: 0 }}>{'>'}</span>
          <span style={{ color: i < lineIdx ? '#aaa' : '#e0e0e0' }}>{shown[i] || ''}</span>
          {i === lineIdx && !done && (
            <span style={{ display: 'inline-block', width: 8, height: 14, background: C.cyan, animation: 'blink 1s step-end infinite' }} />
          )}
        </div>
      ))}
    </div>
  )
}

const Hero = () => {
  const [termDone, setTermDone] = useState(false)
  const termLines = [
    'root@siddharth:~$ init_portfolio.sh --force',
    'Loading: [identity] [architecture] [systems] [future]',
    'Status: ALL SYSTEMS NOMINAL — v2.0 READY',
  ]

  // Floating particles
  const particles = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 6,
    dur: Math.random() * 6 + 8,
  }))

  return (
    <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '100px 32px 60px', position: 'relative', overflow: 'hidden' }}>
      {/* Particles */}
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.x}%`, top: `${p.y}%`,
          width: p.size, height: p.size,
          borderRadius: '50%',
          background: p.id % 3 === 0 ? C.cyan : p.id % 3 === 1 ? C.purple : C.green,
          opacity: 0.3,
          animation: `float ${p.dur}s ease-in-out ${p.delay}s infinite`,
          pointerEvents: 'none',
        }} />
      ))}

      <div style={{ maxWidth: 1280, margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
        {/* Terminal box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{ marginBottom: 48 }}
        >
          <Glass style={{ maxWidth: 540, padding: 24 }} hover={false}>
            {/* window chrome */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 7 }}>
                {['#ff5f57','#febc2e','#28c840'].map((c, i) => (
                  <div key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: c, opacity: 0.85 }} />
                ))}
              </div>
              <span style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: '0.1em' }}>terminal — bash</span>
            </div>
            <TerminalTyper lines={termLines} onDone={() => setTermDone(true)} />
          </Glass>
        </motion.div>

        {/* Hero content */}
        <AnimatePresence>
          {termDone && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            >
              {/* Title */}
              <div style={{ marginBottom: 8 }}>
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1, duration: 0.7 }}
                >
                  <h1 style={{
                    fontFamily: F.display, fontWeight: 900,
                    fontSize: 'clamp(52px, 9vw, 130px)',
                    lineHeight: 0.95, letterSpacing: '-0.02em',
                    marginBottom: 0, color: C.white,
                  }}>
                    SIDDHARTH
                  </h1>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25, duration: 0.7 }}
                >
                  <h1 style={{
                    fontFamily: F.display, fontWeight: 900,
                    fontSize: 'clamp(52px, 9vw, 130px)',
                    lineHeight: 0.95, letterSpacing: '-0.02em',
                    marginBottom: 0,
                    background: 'linear-gradient(135deg, #00D1FF 0%, #a855f7 50%, #00D1FF 100%)',
                    backgroundSize: '200% auto',
                    WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    animation: 'gradShift 4s linear infinite',
                  }}>
                    DIGITAL
                  </h1>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                >
                  <h1 style={{
                    fontFamily: F.display, fontWeight: 900,
                    fontSize: 'clamp(52px, 9vw, 130px)',
                    lineHeight: 0.95, letterSpacing: '-0.02em',
                    color: 'transparent',
                    WebkitTextStroke: '1px rgba(255,255,255,0.15)',
                  }}>
                    ARCHITECT
                  </h1>
                </motion.div>
              </div>

              {/* Tagline row */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 32, marginBottom: 12, flexWrap: 'wrap' }}
              >
                {['17y/o', 'Rajasthan', 'Systems Thinker', 'Comm. Designer'].map((tag, i) => (
                  <span key={i} style={{
                    fontFamily: F.mono, fontSize: 10, letterSpacing: '0.2em',
                    padding: '5px 12px', border: `1px solid ${C.border}`,
                    borderRadius: 6, color: C.muted,
                    textTransform: 'uppercase',
                  }}>{tag}</span>
                ))}
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75, duration: 0.6 }}
                style={{
                  fontFamily: F.mono, fontSize: 14, color: '#888', lineHeight: 1.8,
                  maxWidth: 560, marginBottom: 40,
                }}
              >
                Turned a childhood gaming setup into a{' '}
                <span style={{ color: C.green, fontWeight: 600 }}>$30K micro-economy at age 13</span>.
                Now architecting the interfaces between humans and digital systems —
                from <span style={{ color: C.cyan }}>773K-member communities</span> to{' '}
                <span style={{ color: C.purple }}>blockchain escrow protocols</span>.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.6 }}
                style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}
              >
                <GlowBtn href="#projects">⚡ View Projects</GlowBtn>
                <GlowBtn href="#sahayak" color={C.green}>◈ Sahayak Kit</GlowBtn>
                <GlowBtn href="#contact" color={C.purple}>✦ Connect</GlowBtn>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* scroll indicator */}
      <div style={{
        position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: 0.35,
      }}>
        <span style={{ fontFamily: F.mono, fontSize: 9, letterSpacing: '0.3em', color: C.muted }}>SCROLL</span>
        <div style={{ width: 1, height: 48, background: `linear-gradient(to bottom, ${C.cyan}, transparent)`, animation: 'pulse 2s ease-in-out infinite' }} />
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: STATS BAR
═══════════════════════════════════════════════════════════ */
const StatsBar = () => {
  const stats = [
    { value: '773', suffix: 'K', label: 'Community Members' },
    { value: '30', suffix: 'K+', label: 'Micro-economy $USD' },
    { value: '4', suffix: '+', label: 'Years Building' },
    { value: '7', suffix: '', label: 'Live Systems' },
  ]

  return (
    <section style={{ padding: '60px 32px', borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 32,
      }}>
        {stats.map((s, i) => <StatCounter key={i} {...s} />)}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: TIMELINE / ORIGIN
═══════════════════════════════════════════════════════════ */
const TimelineNode = ({ year, title, tag, desc, tagColor, index }) => {
  const [ref, visible] = useIntersect()
  const isLeft = index % 2 === 0

  return (
    <div ref={ref} style={{
      display: 'flex', gap: 24, alignItems: 'flex-start',
      transform: visible ? 'none' : `translateX(${isLeft ? -40 : 40}px)`,
      opacity: visible ? 1 : 0,
      transition: `all 0.7s ease ${index * 0.12}s`,
    }}>
      {/* node */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, paddingTop: 4 }}>
        <div style={{
          width: 14, height: 14, borderRadius: '50%',
          background: tagColor,
          boxShadow: `0 0 16px ${tagColor}, 0 0 30px ${tagColor}50`,
        }} />
        {index < 3 && <div style={{ width: 1, height: 90, background: `linear-gradient(to bottom, ${tagColor}60, transparent)`, marginTop: 4 }} />}
      </div>

      <Glass style={{ flex: 1, padding: 28, marginBottom: 24 }} glowColor={`${tagColor}20`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: F.mono, fontSize: 11, color: tagColor, letterSpacing: '0.2em' }}>{year}</span>
          <span style={{
            fontFamily: F.mono, fontSize: 9, padding: '3px 10px',
            border: `1px solid ${tagColor}40`, borderRadius: 4,
            color: tagColor, background: `${tagColor}10`,
            letterSpacing: '0.2em', textTransform: 'uppercase',
          }}>{tag}</span>
        </div>
        <h3 style={{ fontFamily: F.display, fontSize: 22, fontWeight: 800, color: C.white, marginBottom: 10, lineHeight: 1.2 }}>{title}</h3>
        <p style={{ fontFamily: F.mono, fontSize: 13, color: '#888', lineHeight: 1.8 }}>{desc}</p>
      </Glass>
    </div>
  )
}

const Timeline = () => {
  const events = [
    {
      year: '2020', title: 'The Digital Origin', tag: 'GENESIS',
      tagColor: C.cyan,
      desc: 'Viral YouTuber at age 13. Built and managed a $30K micro-economy using Google Play redemptions. Developed custom "Regedits" and performance panels to squeeze every millisecond of latency from PC gaming rigs — first contact with system architecture and community economics.',
    },
    {
      year: '2022–23', title: 'Community Architect', tag: 'SCALE ↑',
      tagColor: C.purple,
      desc: 'Community Manager for hiskidxd — 773K subscribers. Single-handedly architected the entire information hierarchy: role trees, onboarding funnels, moderation logic, and permission gates for thousands of daily concurrent users. Information design as a discipline, not decoration.',
    },
    {
      year: '2024', title: 'Identity Systems', tag: 'BRAND',
      tagColor: C.green,
      desc: 'Designed bespoke storefronts on Sellix.io from zero. Hand-crafted every micro-asset: custom Discord embeds, animated emojis, brand kits, and conversion-optimised product pages. Discovered that trust is a design artefact — and that every pixel either earns it or loses it.',
    },
    {
      year: '2025→', title: 'Automation + Transition', tag: 'NOW',
      tagColor: C.cyan,
      desc: 'Building automated Roblox commerce infrastructure (Brainrot Robot), escrow trust protocols (Fern MM), and the Sahayak physical-digital survival kit. Simultaneously transitioning into Communication Design — bridging system logic with motion physics and interface language.',
    },
  ]

  return (
    <section id="origin" style={{ padding: '100px 32px' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <Label>// CHRONOLOGY</Label>
        <h2 style={{ fontFamily: F.display, fontWeight: 900, fontSize: 'clamp(40px,6vw,72px)', color: C.white, lineHeight: 1, marginBottom: 64 }}>
          THE ORIGIN<br /><GradHead size="clamp(40px,6vw,72px)">SEQUENCE</GradHead>
        </h2>
        {events.map((e, i) => <TimelineNode key={i} {...e} index={i} />)}
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: PROJECTS — BENTO GRID
═══════════════════════════════════════════════════════════ */
const FlowStep = ({ step, last, color }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span style={{
      fontFamily: F.mono, fontSize: 10, padding: '4px 10px',
      background: `${color}12`, border: `1px solid ${color}30`,
      borderRadius: 6, color: '#ccc', letterSpacing: '0.05em',
    }}>{step}</span>
    {!last && <span style={{ color: `${color}60`, fontSize: 10 }}>→</span>}
  </span>
)

const ProjectCard = ({ title, sub, tag, tagColor, desc, flow, wide, index, accent }) => {
  const [ref, visible] = useIntersect()
  return (
    <div ref={ref} style={{
      gridColumn: wide ? 'span 2' : 'span 1',
      opacity: visible ? 1 : 0,
      transform: visible ? 'none' : 'translateY(30px)',
      transition: `all 0.6s ease ${index * 0.1}s`,
    }}>
      <Glass style={{ height: '100%', padding: 30 }} glowColor={`${tagColor}18`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <span style={{
            fontFamily: F.mono, fontSize: 9, letterSpacing: '0.25em',
            padding: '4px 12px', border: `1px solid ${tagColor}40`,
            borderRadius: 5, color: tagColor, background: `${tagColor}10`,
            textTransform: 'uppercase',
          }}>{tag}</span>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: tagColor, animation: 'pulse 2.5s ease-in-out infinite' }} />
        </div>
        <h3 style={{
          fontFamily: F.display, fontWeight: 800,
          fontSize: wide ? 28 : 22, color: C.white, marginBottom: 6, lineHeight: 1.2,
          transition: 'color 0.2s',
        }}>{title}</h3>
        <p style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, marginBottom: 14, letterSpacing: '0.1em' }}>{sub}</p>
        <p style={{ fontFamily: F.mono, fontSize: 13, color: '#888', lineHeight: 1.9, marginBottom: flow ? 22 : 0 }}>{desc}</p>
        {flow && (
          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
            <p style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: '0.2em', marginBottom: 10, textTransform: 'uppercase' }}>
              User Flow
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {flow.map((s, i) => <FlowStep key={i} step={s} last={i === flow.length - 1} color={tagColor} />)}
            </div>
          </div>
        )}
      </Glass>
    </div>
  )
}

const Projects = () => {
  const projects = [
    {
      title: 'hiskidxd Community', sub: 'Information Architecture · 773K Subscribers', tag: 'Community System',
      tagColor: C.cyan, wide: true, index: 0,
      desc: 'Architected the complete information hierarchy for a 773K-subscriber Discord ecosystem. Designed role trees, permission gates, onboarding funnels, and moderation infrastructure for thousands of daily concurrent users. This was not community management — it was organisational design at scale.',
      flow: ['Member Join', 'Onboarding Quiz', 'Role Assignment', 'Permission Gate', 'Active Community'],
    },
    {
      title: 'Fern MM Escrow', sub: 'Trust Protocol · Litecoin', tag: 'DeFi Logic',
      tagColor: C.green, wide: false, index: 1,
      desc: 'Custom peer-to-peer Litecoin trust protocol. Designed the escrow logic to make fraud structurally impossible — not just unlikely. Every handoff is verified before release.',
      flow: ['Ticket', 'Hold', 'Verify', 'Release'],
    },
    {
      title: 'Brainrot Robot', sub: 'Automated Roblox Commerce', tag: 'Automation',
      tagColor: C.purple, wide: false, index: 2,
      desc: 'End-to-end Roblox commerce automation. Zero friction from stock alert to instant DM delivery. Multi-chain checkout via Solana + Litecoin.',
      flow: ['Stock Notify', 'Select', 'Checkout', 'Deliver'],
    },
    {
      title: 'Visual ID Systems', sub: 'Brand Design · Sellix.io', tag: 'Identity Design',
      tagColor: C.cyan, wide: true, index: 3,
      desc: 'Bespoke storefront identities built from the pixel up. Custom emojis, animated Discord embed systems, and conversion-focused product pages. The thesis: design trust is the highest-ROI investment in any digital commerce operation.',
      flow: ['Research', 'Asset Build', 'Embed System', 'Brand Launch', 'Conversion'],
    },
  ]

  return (
    <section id="projects" style={{ padding: '100px 32px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <Label>// Project Archive</Label>
        <h2 style={{ fontFamily: F.display, fontWeight: 900, fontSize: 'clamp(40px,6vw,72px)', color: C.white, lineHeight: 1, marginBottom: 64 }}>
          AUTOMATED<br /><GradHead size="clamp(40px,6vw,72px)">ARCHITECTURE</GradHead>
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 16,
        }}>
          {projects.map((p, i) => <ProjectCard key={i} {...p} />)}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: SAHAYAK KIT
═══════════════════════════════════════════════════════════ */
const ChargeBar = () => {
  const [active, setActive] = useState(7)
  const [animating, setAnimating] = useState(null)

  const toggleCharge = (i) => {
    setAnimating(i)
    setTimeout(() => setAnimating(null), 300)
    if (i < active) setActive(i)
    else setActive(i + 1)
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: '0.25em', textTransform: 'uppercase' }}>
          Smart Interface · Charge Management
        </span>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.green, fontWeight: 600 }}>
          {active}/7
        </span>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <button
            key={i}
            onClick={() => toggleCharge(i)}
            style={{
              flex: 1, height: 36, borderRadius: 6, border: 'none', cursor: 'pointer',
              background: i < active ? `${C.green}25` : 'rgba(255,255,255,0.04)',
              borderTop: `2px solid ${i < active ? C.green : C.faint}`,
              boxShadow: i < active && animating !== i ? `0 0 10px ${C.green}50` : 'none',
              transition: 'all 0.25s ease',
              transform: animating === i ? 'scaleY(1.1)' : 'scaleY(1)',
            }}
          />
        ))}
      </div>
      <p style={{ fontFamily: F.mono, fontSize: 9, color: active > 3 ? C.green : '#ff5f57', marginTop: 8, letterSpacing: '0.1em' }}>
        {active > 5 ? '● OPTIMAL — Full mission capacity' : active > 3 ? '◐ NOMINAL — Monitor resources' : '⚠ LOW — Resupply recommended'}
      </p>
    </div>
  )
}

const SpecLine = ({ label, value, color = C.cyan }) => (
  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 0', borderBottom: `1px solid ${C.border}` }}>
    <div style={{ width: 2, height: '100%', minHeight: 40, background: color, borderRadius: 2, flexShrink: 0, marginTop: 2 }} />
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: F.mono, fontSize: 9, color: color, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: F.mono, fontSize: 12, color: '#aaa', lineHeight: 1.6 }}>{value}</div>
    </div>
  </div>
)

const Sahayak = () => {
  const [ref, visible] = useIntersect()

  return (
    <section id="sahayak" ref={ref} style={{ padding: '100px 32px', background: `linear-gradient(to bottom, transparent, rgba(57,255,20,0.02), transparent)` }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <Label>// PR-PI Task · Physical Solving</Label>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 60, alignItems: 'center' }}>
          {/* Left: Copy */}
          <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateX(-30px)', transition: 'all 0.7s ease' }}>
            <h2 style={{ fontFamily: F.display, fontWeight: 900, fontSize: 'clamp(48px,7vw,90px)', color: C.white, lineHeight: 0.92, letterSpacing: '-0.02em' }}>
              SAHAYAK
            </h2>
            <p style={{
              fontFamily: F.mono, fontSize: 11, letterSpacing: '0.35em',
              color: C.green, marginTop: 6, marginBottom: 24,
              textTransform: 'uppercase',
            }}>
              Modular Heat-Survival Kit · v1.0
            </p>
            <p style={{ fontFamily: F.mono, fontSize: 14, color: '#888', lineHeight: 1.9, marginBottom: 32, maxWidth: 480 }}>
              Designed for the <span style={{ color: C.white, fontWeight: 600 }}>48°C Rajasthan commute</span>.
              A modular physical system that applies UX principles to survival hardware —
              one-second accessibility, feedback loops, and intelligent resource management
              baked into every component.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 36 }}>
              {[
                { label: '✓', text: 'Vacuum-sealed thermal flask with radiation-barrier coating', color: C.cyan },
                { label: '✓', text: 'Phase-change rapid-cooling pad — zero power required', color: C.green },
                { label: '✓', text: 'Shoulder-strap magnetic mount — 1-second deployment', color: C.purple },
                { label: '✓', text: '7-charge smart interface for resource management', color: C.cyan },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ color: item.color, fontFamily: F.mono, fontSize: 12, marginTop: 1 }}>{item.label}</span>
                  <span style={{ fontFamily: F.mono, fontSize: 12, color: '#999', lineHeight: 1.6 }}>{item.text}</span>
                </div>
              ))}
            </div>
            <GlowBtn color={C.green}>◈ Request Design File</GlowBtn>
          </div>

          {/* Right: Interactive card */}
          <div style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateX(30px)', transition: 'all 0.7s ease 0.2s' }}>
            <Glass style={{ padding: 32 }} glowColor="rgba(57,255,20,0.12)">
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: '0.3em', textTransform: 'uppercase' }}>System Status</div>
                  <div style={{ fontFamily: F.display, fontSize: 18, fontWeight: 800, color: C.white, marginTop: 2 }}>Sahayak Kit v1.0</div>
                </div>
                <div style={{
                  padding: '6px 14px', borderRadius: 30,
                  background: `${C.green}18`, border: `1px solid ${C.green}40`,
                  fontFamily: F.mono, fontSize: 9, color: C.green, letterSpacing: '0.2em',
                }}>NOMINAL</div>
              </div>

              {/* Charge interface */}
              <div style={{ marginBottom: 28, padding: '20px 0', borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
                <ChargeBar />
              </div>

              {/* Spec callouts */}
              <SpecLine label="Thermal Reflective" color={C.cyan}
                value="Vacuum-sealed flask with radiation-barrier coating. Maintains cold chain at 48°C ambient temperature." />
              <SpecLine label="Rapid Cool Pad" color={C.green}
                value="Phase-change material insert. Activated on skin contact. No battery or external power required." />
              <SpecLine label="1-Second Access" color={C.purple}
                value="Shoulder-strap magnetic release mount. Designed specifically for Rajasthan field commute conditions." />
              <SpecLine label="Weight Budget" color={C.cyan}
                value="Full kit loaded: sub-1.2kg. Distributed across torso strap for zero fatigue over 8-hour missions." />

              {/* Design note */}
              <div style={{
                marginTop: 20, padding: 16,
                background: `${C.green}08`, border: `1px solid ${C.green}20`, borderRadius: 10,
                fontFamily: F.mono, fontSize: 11, color: C.muted, lineHeight: 1.7,
              }}>
                <span style={{ color: C.green }}>DESIGN NOTE:</span> Every component chosen via user testing in peak Rajasthan summer. No compromises for weight or cost at the expense of survivability.
              </div>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: SKILLS
═══════════════════════════════════════════════════════════ */
const SkillBar = ({ label, level, color, index }) => {
  const [ref, visible] = useIntersect()
  return (
    <div ref={ref} style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontFamily: F.mono, fontSize: 11, color: '#ccc', letterSpacing: '0.1em' }}>{label}</span>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: color }}>{'▪'.repeat(level)}{'·'.repeat(5 - level)}</span>
      </div>
      <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 2,
          background: `linear-gradient(90deg, ${color}, ${color}80)`,
          boxShadow: `0 0 8px ${color}60`,
          width: visible ? `${level * 20}%` : '0%',
          transition: `width 1.2s ease ${index * 0.08}s`,
        }} />
      </div>
    </div>
  )
}

const SkillCard2 = ({ icon, title, desc, color, index }) => {
  const [ref, visible] = useIntersect()
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'none' : 'translateY(20px) scale(0.96)',
      transition: `all 0.5s ease ${index * 0.07}s`,
    }}>
      <Glass style={{ padding: 24, height: '100%' }} glowColor={`${color}18`}>
        <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
        <h4 style={{ fontFamily: F.display, fontSize: 16, fontWeight: 700, color: C.white, marginBottom: 8 }}>{title}</h4>
        <p style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, lineHeight: 1.7 }}>{desc}</p>
      </Glass>
    </div>
  )
}

const Skills = () => {
  const bars = [
    { label: 'System Architecture & Logic', level: 5, color: C.cyan },
    { label: 'Community & Org Design', level: 5, color: C.cyan },
    { label: 'Brand Identity & Visual Systems', level: 5, color: C.purple },
    { label: 'Automation & Bot Engineering', level: 5, color: C.green },
    { label: 'Adobe After Effects', level: 4, color: C.purple },
    { label: 'Figma & UI Systems', level: 4, color: C.cyan },
    { label: 'Blockchain UX & DeFi Flows', level: 4, color: C.green },
    { label: 'Communication Design', level: 3, color: C.cyan },
  ]

  const cards = [
    { icon: '⚡', title: 'System Logic', color: C.cyan, desc: 'Architecture of information flows, permission trees, and automated pipelines that handle scale without friction.' },
    { icon: '🎬', title: 'After Effects', color: C.purple, desc: 'Motion graphics, kinetic typography, UI transition design, and physics-based interface animation.' },
    { icon: '✦', title: 'Figma', color: C.cyan, desc: 'Component systems, design tokens, auto-layout, and scalable UI architecture for production teams.' },
    { icon: '⛓', title: 'Blockchain UX', color: C.green, desc: 'Multi-chain checkout flows, trust protocol UX, and conversion-optimised DeFi interface design.' },
    { icon: '🤖', title: 'Automation', color: C.green, desc: 'Bot pipelines, webhook systems, zero-friction delivery, and end-to-end commerce automation.' },
    { icon: '◈', title: 'Community Arch.', color: C.purple, desc: 'Role hierarchies, onboarding flows, large-scale moderation logic for 100K+ member ecosystems.' },
    { icon: '🎨', title: 'Micro-Asset Design', color: C.cyan, desc: 'Custom emojis, Discord embeds, storefront kits, and pixel-perfect brand assets that convert.' },
    { icon: '📐', title: 'Comm. Design', color: C.purple, desc: 'Currently transitioning — bridging system logic with motion physics and visual communication.' },
  ]

  return (
    <section id="skills" style={{ padding: '100px 32px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <Label>// Core Competencies</Label>
        <h2 style={{ fontFamily: F.display, fontWeight: 900, fontSize: 'clamp(40px,6vw,72px)', color: C.white, lineHeight: 1, marginBottom: 16 }}>
          THE SKILL<br /><GradHead size="clamp(40px,6vw,72px)">MATRIX</GradHead>
        </h2>
        <p style={{ fontFamily: F.mono, fontSize: 13, color: C.muted, maxWidth: 500, lineHeight: 1.8, marginBottom: 64, fontStyle: 'italic' }}>
          Bored of static design. Currently bridging the gap between interfaces and motion physics.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 60 }}>
          {/* Skill bars */}
          <div>
            {bars.map((b, i) => <SkillBar key={i} {...b} index={i} />)}
          </div>
          {/* Skill cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, alignContent: 'start' }}>
            {cards.map((c, i) => <SkillCard2 key={i} {...c} index={i} />)}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   SECTION: CONTACT
═══════════════════════════════════════════════════════════ */
const Contact = () => {
  const [ref, visible] = useIntersect()
  return (
    <section id="contact" ref={ref} style={{ padding: '120px 32px 80px', textAlign: 'center' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <Label>// Initiate Connection</Label>

        <h2 style={{
          fontFamily: F.display, fontWeight: 900,
          fontSize: 'clamp(52px,9vw,110px)', lineHeight: 0.95, letterSpacing: '-0.02em',
          marginBottom: 32,
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateY(30px)',
          transition: 'all 0.7s ease',
        }}>
          <span style={{ color: C.white }}>LET'S<br /></span>
          <GradHead size="clamp(52px,9vw,110px)">BUILD.</GradHead>
        </h2>

        <p style={{
          fontFamily: F.mono, fontSize: 14, color: '#888', lineHeight: 1.9,
          maxWidth: 480, margin: '0 auto 48px',
          opacity: visible ? 1 : 0, transition: 'all 0.7s ease 0.15s',
        }}>
          Open to internships, design collaborations, and projects at the intersection of systems thinking and visual communication design.
        </p>

        <div style={{
          display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap',
          marginBottom: 64,
          opacity: visible ? 1 : 0, transition: 'all 0.7s ease 0.3s',
        }}>
          <GlowBtn href="mailto:hello@siddharth.dev">✉ Email Me</GlowBtn>
          <GlowBtn href="https://discord.com" color={C.purple}>◎ Discord</GlowBtn>
          <GlowBtn href="#" color={C.green}>◈ LinkedIn</GlowBtn>
        </div>

        <div style={{
          borderTop: `1px solid ${C.border}`,
          paddingTop: 32,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 16,
        }}>
          <span style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: '0.15em' }}>
            SD:// DIGITAL ARCHITECT · 2026
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.green, animation: 'pulse 2s ease-in-out infinite' }} />
            <span style={{ fontFamily: F.mono, fontSize: 10, color: C.green, letterSpacing: '0.15em' }}>ALL SYSTEMS NOMINAL</span>
          </div>
          <span style={{ fontFamily: F.mono, fontSize: 10, color: C.muted }}>
            Built in React + Framer Motion
          </span>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════════ */
export default function App() {
  return (
    <div style={{ background: C.bg, minHeight: '100vh', color: C.neutral, overflowX: 'hidden' }}>
      <GlobalStyles />
      <CursorGlow />
      <AmbientBG />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Nav />
        <Hero />
        <StatsBar />
        <Timeline />
        <Projects />
        <Sahayak />
        <Skills />
        <Contact />
      </div>
    </div>
  )
}
