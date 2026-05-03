import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TweaksPanel, TweakSection, TweakColor, TweakSelect } from './components/Tweaks';

// --- TOKENS ---
const TWEAK_DEFAULTS = {
  "accentColor": "#C4622D",
  "headlineFont": "Playfair Display",
  "bodyFont": "DM Sans",
  "showVideoPill": true
};

// --- ICONS ---
const Icon = ({ d, size = 20, color = "currentColor", strokeWidth = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((path, i) => <path key={i} d={path} />) : <path d={d} />}
  </svg>
);

const icons = {
  aperture: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 2v4m0 12v4M2 12h4m12 0h4m-4.93-7.07-2.83 2.83M8.34 15.66l-2.83 2.83m0-13.98 2.83 2.83m5.66 5.66 2.83 2.83"],
  zap: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
  sparkles: ["M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z","M20 3v4","M22 5h-4","M4 17v2","M5 18H3"],
  layers: ["M12 2 2 7l10 5 10-5-10-5z","M2 17l10 5 10-5","M2 12l10 5 10-5"],
  sun: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z","M12 2v2","M12 20v2","M4.93 4.93l1.41 1.41","M17.66 17.66l1.41 1.41","M2 12h2","M20 12h2","M6.34 17.66l-1.41 1.41","M19.07 4.93l-1.41 1.41"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2","M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z","M22 21v-2a4 4 0 0 0-3-3.87","M16 3.13a4 4 0 0 1 0 7.75"],
  mapPin: ["M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0z","M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  clock: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"],
  car: ["M19 17H5v-4l2-6h10l2 6v4z","M17 17v2H7v-2","M5 13h14","M9 9h.01","M15 9h.01"],
  instagram: ["M17.5 6.5h.01","M2 8a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z","M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],
  tiktok: "M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5",
  arrowRight: "M5 12h14M12 5l7 7-7 7",
  menu: ["M4 6h16","M4 12h16","M4 18h16"],
  x: ["M18 6 6 18","M6 6l12 12"],
};

// --- FADE IN COMPONENT ---
const FadeUp = ({ children, delay = 0, y = 24, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

// --- NAVBAR ---
const Navbar = ({ tweaks }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? 'rgba(255,255,255,0.97)' : '#FFFFFF',
        borderBottom: '1px solid #E8E4DC',
        backdropFilter: 'blur(12px)',
        transition: 'background 0.3s, box-shadow 0.3s',
        boxShadow: scrolled ? '0 1px 20px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href="#" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/images/logo.svg" alt="Nine Lives Studio Logo" style={{ height: 28, width: 'auto' }} />
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, letterSpacing: '0.2em', color: '#1A1A1A', fontWeight: 500 }}>NINE LIVES STUDIO</span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }} className="desktop-nav">
          {["Studios", "Features", "Location"].map(link => (
            <a key={link} href={`#${link.toLowerCase()}`} style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 400, color: '#1A1A1A', transition: 'color 0.2s', opacity: 0.7 }}>{link}</a>
          ))}
          <motion.a href="#book" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 500, color: '#FFFFFF', background: '#1A1A1A', padding: '10px 22px', borderRadius: 100, transition: 'background 0.3s' }} onMouseEnter={e => e.currentTarget.style.background = tweaks.accentColor} onMouseLeave={e => e.currentTarget.style.background = '#1A1A1A'}>Book</motion.a>
        </div>
        <motion.a href="#book" whileTap={{ scale: 0.96 }} style={{ display: 'none', fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 500, color: '#FFFFFF', background: '#1A1A1A', padding: '9px 20px', borderRadius: 100 }} className="mobile-book">Book</motion.a>
      </div>
    </motion.nav>
  );
};

// --- HERO ---
const Hero = ({ tweaks }) => (
  <section className="hero-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'stretch', background: '#FAFAF8', paddingTop: 64, overflow: 'hidden' }}>
    <div style={{ flex: '0 0 55%', display: 'flex', alignItems: 'center', padding: 'clamp(48px, 6vw, 96px) clamp(32px, 5vw, 80px)' }} className="hero-left">
      <div style={{ maxWidth: 580 }}>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.3em', color: '#6B6B6B', marginBottom: 28 }}>EPPING · MELBOURNE</motion.p>
        <div style={{ lineHeight: 1.08, marginBottom: 28 }}>
          {[
            { text: "A Creative", style: { fontStyle: 'italic', fontWeight: 300, color: '#1A1A1A' } },
            { text: "Space Built", style: { fontStyle: 'normal', fontWeight: 700, color: '#1A1A1A' } },
            { text: "For Creatives.", style: { fontStyle: 'italic', fontWeight: 300, color: tweaks.accentColor } },
          ].map(({ text, style }, i) => (
            <motion.div key={text} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}>
              <span style={{ display: 'block', fontFamily: `${tweaks.headlineFont}, serif`, fontSize: 'clamp(48px, 7vw, 96px)', ...style }}>{text}</span>
            </motion.div>
          ))}
        </div>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: 0.65, ease: [0.22, 1, 0.36, 1] }} style={{ width: 40, height: 1, background: tweaks.accentColor, margin: '24px 0', transformOrigin: 'left' }} />
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }} style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 300, fontSize: 17, color: '#6B6B6B', maxWidth: 400, lineHeight: 1.7, marginBottom: 40 }}>An industrial warehouse studio in Melbourne's north — with everything you need to shoot, film, and create.</motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.9, ease: [0.22, 1, 0.36, 1] }} style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
          <motion.a href="#book" whileHover={{ scale: 1.02, backgroundColor: tweaks.accentColor }} whileTap={{ scale: 0.98 }} style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 500, fontSize: 15, color: '#FFFFFF', background: '#1A1A1A', padding: '16px 32px', borderRadius: 100, display: 'inline-block', transition: 'background 0.3s', letterSpacing: '0.01em' }}>Book a Session</motion.a>
          <motion.a href="#studios" whileTap={{ scale: 0.97 }} style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 400, fontSize: 15, color: '#1A1A1A', display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }} className="explore-link">
            <span>Explore Studios</span>
            <motion.span style={{ display: 'inline-flex' }} whileHover={{ x: 4 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}><Icon d={icons.arrowRight} size={16} /></motion.span>
          </motion.a>
        </motion.div>
      </div>
    </div>
    <motion.div initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} style={{ flex: '0 0 45%', position: 'relative', borderLeft: '1px solid #E8E4DC', overflow: 'hidden' }} className="hero-right">
      <img src="/images/hero-studio.jpg" alt="Studio interior" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(250,248,244,0.08)', pointerEvents: 'none' }} />
      {tweaks.showVideoPill && (
        <motion.div initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, delay: 1.1, ease: [0.22, 1, 0.36, 1] }} style={{ position: 'absolute', bottom: 32, left: 24, width: 280, borderRadius: 16, overflow: 'hidden', border: '2px solid white', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
          <video src="/videos/hero-loop.mp4" autoPlay loop muted playsInline style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }} />
        </motion.div>
      )}
    </motion.div>
  </section>
);

// --- TRUST BAR ---
const TrustBar = () => (
  <section style={{ background: '#FFFFFF', borderTop: '1px solid #E8E4DC', borderBottom: '1px solid #E8E4DC', padding: '28px 0' }}>
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {[
        { value: "3 Studios", label: "Professional Spaces" },
        { value: "Full Cyclorama", label: "White Sweep" },
        { value: "Epping, Melbourne", label: "Melbourne's North" },
        { value: "Open 7 Days", label: "Flexible Bookings" },
      ].map((stat, i, arr) => (
        <React.Fragment key={stat.value}>
          <FadeUp delay={i * 0.08}>
            <div style={{ textAlign: 'center', padding: '0 clamp(24px, 4vw, 56px)' }}>
              <div style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 500, fontSize: 15, color: '#1A1A1A', marginBottom: 4 }}>{stat.value}</div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.08em', color: '#6B6B6B', textTransform: 'uppercase' }}>{stat.label}</div>
            </div>
          </FadeUp>
          {i < arr.length - 1 && <div style={{ width: 1, height: 36, background: '#E8E4DC', flexShrink: 0 }} />}
        </React.Fragment>
      ))}
    </div>
  </section>
);

// --- STUDIO CARD ---
const StudioCard = ({ number, name, description, image, tags, tweaks, isHero, style }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        background: '#FFFFFF', border: '1px solid #E8E4DC', borderRadius: 16, overflow: 'hidden',
        display: 'flex', flexDirection: 'column', transition: 'box-shadow 0.3s',
        boxShadow: hovered ? '0 16px 48px rgba(0,0,0,0.10)' : '0 2px 12px rgba(0,0,0,0.04)',
        cursor: 'pointer', ...style
      }}
    >
      <div style={{ flex: isHero ? '0 0 55%' : '1 1 0', overflow: 'hidden', minHeight: isHero ? 'auto' : 220 }}>
        <motion.img src={image} alt={name} animate={{ scale: hovered ? 1.03 : 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', flex: '0 0 auto' }}>
        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, letterSpacing: '0.12em', color: tweaks.accentColor, marginBottom: 8, textTransform: 'uppercase' }}>{number}</div>
        <div style={{ fontFamily: `${tweaks.headlineFont}, serif`, fontWeight: 600, fontSize: 24, color: '#1A1A1A', marginBottom: 8 }}>{name}</div>
        <div style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 300, fontSize: 14, color: '#6B6B6B', lineHeight: 1.6, flex: 1 }}>{description}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {tags.map(tag => <span key={tag} style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, border: '1px solid #E8E4DC', color: '#6B6B6B', padding: '4px 10px', borderRadius: 100, letterSpacing: '0.04em' }}>{tag}</span>)}
          </div>
          <motion.a href="#book" whileHover={{ x: 3 }} style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 400, fontSize: 13, color: tweaks.accentColor, display: 'flex', alignItems: 'center', gap: 4 }}>Book this space <Icon d={icons.arrowRight} size={13} color={tweaks.accentColor} /></motion.a>
        </div>
      </div>
    </motion.div>
  );
};

// --- STUDIOS GRID ---
const StudiosGrid = ({ tweaks }) => {
  const studios = [
    { number: "STUDIO 01", name: "Cyclorama", description: "A seamless white sweep that disappears into infinity — perfect for portraits, fashion, and full-body product shots.", image: "/images/studio-cyclorama.jpg", tags: ["White Sweep", "Portrait", "Fashion", "Video"] },
    { number: "STUDIO 02", name: "Chroma", description: "Coloured paper backdrops ready to roll — bring mood, character, and instant variety to any shoot.", image: "/images/studio-chroma.jpg", tags: ["Coloured BG", "Lifestyle", "Beauty"] },
    { number: "STUDIO 03", name: "Ecommerce", description: "A dedicated product photography setup with table-top sweep, professional lighting, and clean white environment.", image: "/images/studio-ecommerce.jpg", tags: ["Product", "Still Life", "Flat Lay"] }
  ];

  return (
    <section id="studios" style={{ background: '#FAFAF8', padding: '120px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
        <FadeUp><p style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.15em', color: '#6B6B6B', textTransform: 'uppercase', marginBottom: 12 }}>THE SPACES</p></FadeUp>
        <FadeUp delay={0.1}><h2 style={{ fontFamily: `${tweaks.headlineFont}, serif`, fontWeight: 700, fontStyle: 'italic', fontSize: 52, color: '#1A1A1A', lineHeight: 1.1, marginBottom: 12 }}>Three Studios.</h2></FadeUp>
        <FadeUp delay={0.18}><p style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 300, fontSize: 16, color: '#6B6B6B', marginBottom: 56 }}>One creative home in Melbourne's north.</p></FadeUp>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="studios-grid">
          <div style={{ gridColumn: '1 / -1' }}><StudioCard tweaks={tweaks} {...studios[0]} isHero={true} style={{ flexDirection: 'row', height: 420 }} /></div>
          {studios.slice(1).map((studio, i) => (
            <motion.div key={studio.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }} style={{ height: 520 }}>
              <StudioCard tweaks={tweaks} {...studio} style={{ height: '100%' }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// --- FEATURES ---
const Features = ({ tweaks }) => {
  const features = [
    { icon: icons.aperture, title: "Full Cyclorama", desc: "Seamless white sweep ideal for any style of shoot." },
    { icon: icons.zap, title: "Pro Lighting", desc: "Profoto and Godox strobes, continuous lights, full modifier kit." },
    { icon: icons.sparkles, title: "Makeup & Hair Station", desc: "Hollywood mirror, storage, and a dedicated prep area." },
    { icon: icons.layers, title: "Coloured Backdrops", desc: "A range of colours and textures ready to roll down." },
    { icon: icons.sun, title: "Natural Warehouse Light", desc: "North-facing roller door floods the studio with beautiful light." },
    { icon: icons.users, title: "Workshops & Events", desc: "Host creative workshops, product launches, and brand events." }
  ];

  return (
    <section id="features" style={{ background: '#FFFFFF', padding: '120px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
        <div style={{ textAlign: 'center', marginBottom: 72 }}>
          <FadeUp><p style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.15em', color: '#6B6B6B', textTransform: 'uppercase', marginBottom: 14 }}>WHAT'S INCLUDED</p></FadeUp>
          <FadeUp delay={0.1}><h2 style={{ fontFamily: `${tweaks.headlineFont}, serif`, fontStyle: 'italic', fontWeight: 400, fontSize: 48, color: '#1A1A1A' }}>Everything in one space.</h2></FadeUp>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: '#E8E4DC', border: '1px solid #E8E4DC', borderRadius: 16, overflow: 'hidden' }} className="features-grid">
          {features.map((feature, i) => (
            <motion.div key={feature.title} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: i * 0.08 }} style={{ background: '#FFFFFF', padding: '40px 32px' }}>
              <Icon d={feature.icon} size={20} color={tweaks.accentColor} />
              <div style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 500, fontSize: 16, color: '#1A1A1A', marginTop: 16, marginBottom: 8 }}>{feature.title}</div>
              <div style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 300, fontSize: 14, color: '#6B6B6B', lineHeight: 1.7 }}>{feature.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// --- HOW TO BOOK ---
const HowToBook = ({ tweaks }) => {
  const steps = [
    { n: "01", title: "Choose your studio", body: "Pick from Cyclorama, Chroma, or Ecommerce." },
    { n: "02", title: "Select your hours", body: "Half day, full day, or hourly options." },
    { n: "03", title: "Arrive and create", body: "Space is set up and ready for you." },
    { n: "04", title: "Share your work", body: "Tag us and join the community." }
  ];

  return (
    <section id="book" style={{ background: '#FAFAF8', padding: '120px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }} className="book-grid">
        <div>
          <FadeUp><p style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.15em', color: '#6B6B6B', textTransform: 'uppercase', marginBottom: 14 }}>SIMPLE PROCESS</p></FadeUp>
          <FadeUp delay={0.1}><h2 style={{ fontFamily: `${tweaks.headlineFont}, serif`, fontStyle: 'italic', fontWeight: 400, fontSize: 48, color: '#1A1A1A', marginBottom: 48 }}>Ready in minutes.</h2></FadeUp>
          <div style={{ position: 'relative' }}>
            {steps.map((step, i) => (
              <motion.div key={step.n} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }} style={{ display: 'flex', gap: 24, paddingBottom: i < steps.length - 1 ? 32 : 0, position: 'relative' }}>
                {i < steps.length - 1 && <div style={{ position: 'absolute', left: 15, top: 36, bottom: 0, width: 1, borderLeft: '1px dashed #E8E4DC' }} />}
                <div style={{ width: 32, height: 32, borderRadius: 100, border: '1px solid #E8E4DC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: '#FFFFFF', fontFamily: 'DM Mono, monospace', fontSize: 11, color: '#6B6B6B', position: 'relative', zIndex: 1 }}>{step.n}</div>
                <div style={{ paddingTop: 4 }}>
                  <div style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 500, fontSize: 16, color: '#1A1A1A', marginBottom: 4 }}>{step.title}</div>
                  <div style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 300, fontSize: 14, color: '#6B6B6B', lineHeight: 1.6 }}>{step.body}</div>
                </div>
              </motion.div>
            ))}
          </div>
          <FadeUp delay={0.5}>
            <motion.a href="#" whileHover={{ scale: 1.02, backgroundColor: tweaks.accentColor }} whileTap={{ scale: 0.98 }} style={{ display: 'inline-block', marginTop: 40, fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 500, fontSize: 15, color: '#FFFFFF', background: '#1A1A1A', padding: '16px 32px', borderRadius: 100, transition: 'background 0.3s' }}>Check Availability →</motion.a>
          </FadeUp>
        </div>
        <FadeUp delay={0.2}><div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #E8E4DC', height: 580 }}><img src="/images/studio-detail.jpg" alt="Studio detail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div></FadeUp>
      </div>
    </section>
  );
};

// --- LOCATION ---
const Location = ({ tweaks }) => (
  <section id="location" style={{ background: '#FFFFFF', padding: '120px 0' }}>
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }} className="location-grid">
      <div>
        <FadeUp><p style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.15em', color: '#6B6B6B', textTransform: 'uppercase', marginBottom: 14 }}>FIND US</p></FadeUp>
        <FadeUp delay={0.1}><h2 style={{ fontFamily: `${tweaks.headlineFont}, serif`, fontWeight: 700, fontSize: 48, color: '#1A1A1A', lineHeight: 1.1, marginBottom: 20 }}>Epping, Melbourne's North.</h2></FadeUp>
        <FadeUp delay={0.18}><p style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 300, fontSize: 16, color: '#6B6B6B', lineHeight: 1.7, marginBottom: 36, maxWidth: 440 }}>Easily accessible from the CBD via the ring road. Ample street parking available.</p></FadeUp>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[ { icon: icons.mapPin, text: "Epping, VIC 3076" }, { icon: icons.clock, text: "Open 7 days" }, { icon: icons.car, text: "Free street parking" } ].map(({ icon, text }, i) => (
            <FadeUp key={text} delay={0.25 + i * 0.1}><div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><div style={{ width: 36, height: 36, borderRadius: 8, background: '#FAFAF8', border: '1px solid #E8E4DC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon d={icon} size={16} color={tweaks.accentColor} /></div><span style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 400, fontSize: 15, color: '#1A1A1A' }}>{text}</span></div></FadeUp>
          ))}
        </div>
      </div>
      <FadeUp delay={0.2}><div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #E8E4DC', height: 400 }}><iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6290.2!2d145.02!3d-37.644!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad65aacbe0bc151%3A0x502b35ca33db800!2sEpping+VIC+3076!5e0!3m2!1sen!2sau!4v1!5m2!1sen!2sau" width="100%" height="100%" style={{ border: 0, display: 'block', filter: 'saturate(0.7) contrast(0.9)' }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Nine Lives Studio location" /></div></FadeUp>
    </div>
  </section>
);

// --- FOOTER ---
const Footer = ({ tweaks }) => (
  <footer style={{ background: '#1A1A1A', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '60px 32px 0', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 40 }} className="footer-grid">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <img src="/images/logo.svg" alt="Nine Lives Studio Logo" style={{ height: 24, width: 'auto', filter: 'brightness(0) invert(1)' }} />
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.15em', color: '#FFFFFF', fontWeight: 500 }}>NINE LIVES STUDIO</span>
        </div>
        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.4)' }}>Epping, Melbourne</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>{["Studios", "Features", "Location", "Book"].map(link => <a key={link} href={`#${link.toLowerCase()}`} style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 400, fontSize: 13, color: 'rgba(255,255,255,0.5)', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#FFFFFF'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>{link}</a>)}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-end' }}>{[ { label: "Instagram", href: "#" }, { label: "TikTok", href: "#" } ].map(({ label, href }) => <a key={label} href={href} style={{ fontFamily: `${tweaks.bodyFont}, sans-serif`, fontWeight: 400, fontSize: 13, color: 'rgba(255,255,255,0.5)', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#FFFFFF'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>{label}</a>)}</div>
    </div>
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 32px', marginTop: 48, borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}><span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>© 2025 Nine Lives Studio</span></div>
  </footer>
);

// --- APP ---
const App = () => {
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const updateTweak = (key, val) => setTweaks(prev => ({ ...prev, [key]: val }));

  return (
    <div className="app">
      <Navbar tweaks={tweaks} />
      <Hero tweaks={tweaks} />
      <TrustBar />
      <StudiosGrid tweaks={tweaks} />
      <Features tweaks={tweaks} />
      <HowToBook tweaks={tweaks} />
      <Location tweaks={tweaks} />
      <Footer tweaks={tweaks} />

      <TweaksPanel>
        <TweakSection label="Theme" />
        <TweakColor label="Accent Color" value={tweaks.accentColor} onChange={v => updateTweak('accentColor', v)} />
        <TweakSection label="Typography" />
        <TweakSelect label="Headline Font" value={tweaks.headlineFont} options={["Playfair Display", "Cormorant Garamond", "Fraunces"]} onChange={v => updateTweak('headlineFont', v)} />
        <TweakSelect label="Body Font" value={tweaks.bodyFont} options={["DM Sans", "Inter", "Roboto"]} onChange={v => updateTweak('bodyFont', v)} />
      </TweaksPanel>
    </div>
  );
};

export default App;
