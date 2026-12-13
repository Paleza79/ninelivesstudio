import { spaces } from '../studioPages.js'
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFacebookF, FaInstagram, FaPinterestP, FaThreads, FaTiktok, FaWhatsapp } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';
import { TweaksPanel, TweakSection, TweakColor, TweakSelect } from './components/Tweaks';

import InstagramCarousel from './components/InstagramCarousel';
import InstallApp from './components/InstallApp';
import ChristmasPromo from './components/ChristmasPromo';
import { houseRules } from './data/houseRules';
import './reviews.css';

// --- TWEAKS SYSTEM ---
const TWEAK_DEFAULTS = {
  accentColor: '#6e7b4d',
  secondaryColor: '#d27055',
  headlineFont: 'Poppins',
  bgColor: '#ffffff',
};

const useTweaks = (defaults) => {
  const [tweaks, setTweaks] = useState(defaults);
  const setTweak = (key, val) => setTweaks(prev => ({ ...prev, [key]: val }));
  return [tweaks, setTweak];
};

// --- HELPERS & ICONS ---
const Icon = ({ d, size = 24, color = "currentColor", strokeWidth = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const icons = {
  arrowRight: "M5 12h14M12 5l7 7-7 7",
  play: "M5 3l14 9-14 9V3z",
  sparkles: "M12 3l1.912 5.813L21 10.725l-5.176 3.862L17.738 21 12 17.275 6.262 21l1.914-6.413L3 10.725l7.088-1.912L12 3z",
  wifi: "M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.59 16.11a6 6 0 0 1 6.82 0M12 20h.01",
  coffee: "M3 8h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8z M17 8h2a3 3 0 0 1 0 6h-2 M2 23h18 M6 2v3 M10 2v3 M14 2v3",
  accessible: "M13 4a2 2 0 1 0-4 0 2 2 0 0 0 4 0z M11 6v7h6l3 7 2-1 M11 9h6 M8 10a6 6 0 1 0 6 9",
  lighting: "M13 2 4 14h7l-1 8 10-13h-7l1-7z",
  hanger: "M20 19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m4-2a2 2 0 0 1 2 2m-6 0a2 2 0 0 1 2-2h2", // simplified
  mic: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v4 M8 23h8",
  car: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2 M7 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M17 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  package: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z M3.27 6.96 12 12.01l8.73-5.05 M12 22.08V12",
  mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6",
  mapPin: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
};

const socialIcons = {
  Instagram: FaInstagram,
  Facebook: FaFacebookF,
  Pinterest: FaPinterestP,
  Threads: FaThreads,
  TikTok: FaTiktok,
  WhatsApp: FaWhatsapp,
};

const FadeUp = ({ children, delay = 0, duration = 0.8, immediate = false }) => (
  <motion.div
    initial={immediate ? false : { opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

// --- COMPONENTS ---

const Navbar = ({ tweaks, setView }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: "Our spaces", href: "#studios" },
    { label: "Amenities", href: "#features" },
    { label: "Sessions", href: "/sessions" },
    { label: "Pricing List", href: "https://drive.google.com/file/d/1C435WegtlzDr12IRdvOfes3rHeqVxqlr/view?usp=sharing", external: true },
    { label: "Book Us", href: "#book" },
    { label: "FAQ", view: "faq" },
    { label: "Find Us", href: "#location" },
  ];

  return (
    <motion.nav
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: '#e9e7de',
        borderBottom: '1px solid #d6d3c4',
        backdropFilter: 'blur(12px)',
        transition: 'background 0.3s, box-shadow 0.3s',
        boxShadow: scrolled ? '0 1px 20px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        padding: '0 32px',
        height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div onClick={() => setView('home')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <img src="/images/Logo_black.svg" alt="Ninelives Studio" style={{ height: 28 }} />
        </div>
        
        <div style={{ display: 'flex', gap: 32 }} className="nav-links">
          {navLinks.map(link => (
            <a 
              key={link.label} 
              href={link.href || '#'} 
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                if (link.external) return;
                if (link.view) {
                  e.preventDefault();
                  setView(link.view);
                  window.scrollTo(0,0);
                } else {
                  setView('home');
                }
              }}
              style={{
                fontFamily: 'Poppins', fontSize: 13, fontWeight: 500,
                color: '#5a6159', textDecoration: 'none', transition: 'color 0.2s'
              }}
              onMouseEnter={e => e.target.style.color = '#0e1411'}
              onMouseLeave={e => e.target.style.color = '#5a6159'}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 768px) { .nav-links { display: none !important; } }
      `}</style>
    </motion.nav>
  );
};

const Hero = ({ tweaks }) => {
  const videoRef = useRef(null);

  return (
    <section style={{ 
      minHeight: '100vh', display: 'flex', background: '#e9e7de', paddingTop: 64
    }}>
      <div style={{ 
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '0 80px', position: 'relative' 
      }} className="hero-left">
        <div style={{ maxWidth: 640 }}>

          
          <FadeUp delay={0.1}>
            <h1 style={{
              fontFamily: tweaks.headlineFont, fontWeight: 500, fontSize: 'clamp(40px, 5.5vw, 72px)',
              color: '#0e1411', lineHeight: 0.95, letterSpacing: '-0.04em', marginBottom: 32,
            }}>
              Photography &amp; Video Studio Hire <span style={{ fontFamily: 'Alta', fontWeight: 400, color: tweaks.secondaryColor }}>in Epping</span>
            </h1>
          </FadeUp>

          <FadeUp delay={0.2}>
            <p style={{ fontFamily: 'Poppins', fontSize: 16, color: tweaks.secondaryColor, marginBottom: 16 }}>Where creativity lives more than once.</p>
            <p style={{
              fontFamily: 'Poppins', fontWeight: 400, fontSize: 17, color: '#5a6159',
              maxWidth: 400, lineHeight: 1.7, marginBottom: 40,
            }}>
              Hire a versatile photography and video studio in Epping, Melbourne's north, designed by <a href="https://fotografa.com.au/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>Fotografa AU</a> for photographers, filmmakers, brands and content creators. Choose our cyclorama, green screen room or coloured backdrops, with hourly and full-day hire available.
            </p>
          </FadeUp>

          <FadeUp delay={0.3} immediate>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
              <motion.a
                href="#book"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  fontFamily: 'Poppins', fontWeight: 500, fontSize: 15, color: '#f3f1e8',
                  background: '#6e7b4d', padding: '16px 32px', borderRadius: 100, textDecoration: 'none'
                }}
              >Book us</motion.a>

              <motion.a
                href="#studios"
                style={{
                  fontFamily: 'Poppins', fontWeight: 400, fontSize: 15, color: '#0e1411',
                  display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none'
                }}
              >
                <span>Explore Studios</span>
                <Icon d={icons.arrowRight} size={16} />
              </motion.a>
            </div>
          </FadeUp>
        </div>
      </div>

      <motion.div
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        style={{ flex: '0 0 45%', position: 'relative', borderLeft: '1px solid #d6d3c4', overflow: 'hidden' }}
        className="hero-right"
      >
        <video
          ref={videoRef}
          src="/videos/hero-temporary-women.mp4"
          autoPlay loop muted playsInline
          poster="/images/hero-temporary-women.jpg"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(233,231,222,0.06)' }} />
      </motion.div>
      <style>{`
        @media (max-width: 900px) {
          section { flex-direction: column !important; }
          .hero-left { padding: 60px 24px !important; }
          .hero-right { flex: none !important; width: 100% !important; height: 420px !important; border-left: none !important; border-top: 1px solid #d6d3c4 !important; }
        }
      `}</style>
    </section>
  );
};

const ConnectedServices = ({ tweaks }) => {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const mobilePathRef = useRef(null);
  const [pathLen, setPathLen] = useState(1);
  const [mobilePathLen, setMobilePathLen] = useState(1);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const services = [
    { title: "5 Studios", desc: "Professional Spaces" },
    { title: "Onsite Creative Services", desc: "Photography & Videography · Content Creation · Events & Workshops" },
    { title: "Open 7 Days", desc: "Flexible bookings, day or night" },
    { title: "Creative Community", desc: "Join a growing collective" },
  ];

  const desktopNodes = [{ x: 120, y: 170 }, { x: 460, y: 90 }, { x: 800, y: 170 }, { x: 1080, y: 90 }];
  const desktopPathD = `M ${desktopNodes[0].x} ${desktopNodes[0].y} C 280 170, 300 90, ${desktopNodes[1].x} ${desktopNodes[1].y} C 620 90, 640 170, ${desktopNodes[2].x} ${desktopNodes[2].y} C 940 170, 960 90, ${desktopNodes[3].x} ${desktopNodes[3].y}`;

  const mobileNodes = [{ x: 60, y: 80 }, { x: 240, y: 280 }, { x: 60, y: 480 }, { x: 240, y: 680 }];
  const mobilePathD = `M ${mobileNodes[0].x} ${mobileNodes[0].y} C 60 180, 240 180, ${mobileNodes[1].x} ${mobileNodes[1].y} C 240 380, 60 380, ${mobileNodes[2].x} ${mobileNodes[2].y} C 60 580, 240 580, ${mobileNodes[3].x} ${mobileNodes[3].y}`;

  const nodeThresholds = [0.08, 0.36, 0.64, 0.92];

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 760);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (pathRef.current) setPathLen(pathRef.current.getTotalLength());
    if (mobilePathRef.current) setMobilePathLen(mobilePathRef.current.getTotalLength());
  }, [isMobile]);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = -rect.height + vh * 0.5;
      const p = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
      setProgress(p);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  let activeIdx = -1;
  nodeThresholds.forEach((t, i) => { if (progress >= t) activeIdx = i; });

  const path = isMobile ? mobilePathD : desktopPathD;
  const len = isMobile ? mobilePathLen : pathLen;
  const nodes = isMobile ? mobileNodes : desktopNodes;
  const viewBox = isMobile ? "0 0 300 760" : "0 0 1200 260";

  return (
    <section ref={sectionRef} style={{ background: '#ffffff', borderTop: '1px solid #d6d3c4', borderBottom: '1px solid #d6d3c4', padding: isMobile ? '64px 0 80px' : '88px 0 96px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: isMobile ? '0 24px' : '0 48px', position: 'relative' }}>
        <div style={{ fontFamily: 'Poppins', fontSize: 11, fontWeight: 500, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#5a6159', marginBottom: isMobile ? 32 : 48 }}>What we offer</div>
        <div style={{ position: 'relative', width: '100%', height: isMobile ? 760 : 260 }}>
          <svg viewBox={viewBox} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
            <path d={path} stroke="#d6d3c4" strokeWidth={isMobile ? 1.5 : 1} fill="none" strokeDasharray="3 5" opacity="0.7" />
            <path ref={isMobile ? mobilePathRef : pathRef} d={path} stroke={tweaks.accentColor} strokeWidth={isMobile ? 2 : 1.5} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - progress)} />
            {nodes.map((n, i) => (
              <circle key={i} cx={n.x} cy={n.y} r={activeIdx >= i ? (isMobile ? 7 : 5) : 0} fill={tweaks.accentColor} opacity="0.15" style={{ transition: 'r 0.5s' }} />
            ))}
          </svg>
          {nodes.map((n, i) => (
            <div key={i} style={{ position: 'absolute', left: `${(n.x / (isMobile ? 300 : 1200)) * 100}%`, top: `${(n.y / (isMobile ? 760 : 260)) * 100}%`, transform: 'translate(-50%, -50%)', width: isMobile ? 220 : 200 }}>
              <div style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${activeIdx >= i ? 1 : 0.6})`, opacity: activeIdx >= i ? 1 : 0.25, width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.6s' }}>
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><line x1="11" y1="2" x2="11" y2="20" stroke={activeIdx >= i ? tweaks.accentColor : '#5a6159'} strokeWidth="1.5" /><line x1="2" y1="11" x2="20" y2="11" stroke={activeIdx >= i ? tweaks.accentColor : '#5a6159'} strokeWidth="1.5" /></svg>
              </div>
              <div style={{ position: 'absolute', left: isMobile ? (n.x < 150 ? 'calc(50% + 20px)' : 'auto') : '50%', right: isMobile && n.x >= 150 ? 'calc(50% + 20px)' : 'auto', top: isMobile ? -20 : (n.y <= 130 ? 28 : 'auto'), bottom: !isMobile && n.y > 130 ? 28 : 'auto', width: isMobile ? 160 : 200, textAlign: isMobile ? 'left' : 'center', opacity: activeIdx >= i ? 1 : 0, transform: `${!isMobile ? 'translateX(-50%)' : ''} translateY(${activeIdx >= i ? 0 : 12}px)`, transition: 'all 0.7s', background: isMobile ? '#ffffff' : 'transparent', padding: isMobile ? '8px' : 0, borderRadius: 8, zIndex: 10 }}>
                <div style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 13, color: '#C56C5A', marginBottom: 4 }}>{services[i].title}</div>
                <div style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 13, color: '#5a6159' }}>{services[i].desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const StudioCard = ({ number, name, description, category, image, tags, tweaks, details }) => {
  const [flipped, setFlipped] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <div 
      style={{ perspective: 1200, height: '100%', cursor: 'pointer' }}
      onClick={() => setFlipped(!flipped)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ 
          position: 'relative', width: '100%', height: '100%', 
          transformStyle: 'preserve-3d', willChange: 'transform' 
        }}
      >
        {/* FRONT FACE */}
        <div style={{ 
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #d6d3c4',
          transform: 'translateZ(1px)' // Force layer and separate from back
        }}>
          <div style={{ position: 'absolute', inset: 0, background: '#6e7b4d' }}>
            {image && <motion.img src={image} alt={`${name} at Ninelives Studio, Epping`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} animate={{ scale: hovered && !flipped ? 1.05 : 1 }} transition={{ duration: 0.8 }} />}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(14,20,17,0) 40%, rgba(14,20,17,0.8))' }} />
          </div>
          <div style={{ position: 'absolute', inset: 0, padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#f3f1e8' }}>
            <div style={{ fontFamily: 'Poppins', fontSize: 10, letterSpacing: '0.15em', opacity: 0.8 }}>{number}</div>
            <div>
              <h3 style={{ fontFamily: 'Poppins', fontSize: 28, fontWeight: 500, marginBottom: 8 }}>{name}</h3>
              <p style={{ fontFamily: 'Poppins', fontSize: 13, fontWeight: 400, opacity: 0.9, marginBottom: category ? 8 : 20, lineHeight: 1.5 }}>{description}</p>
              {category && <p style={{ fontFamily: 'Poppins', fontSize: 11, fontWeight: 400, opacity: 0.75, marginBottom: 20 }}>{category}</p>}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {tags.map(t => <span key={t} style={{ fontSize: 9, padding: '3px 10px', border: '1px solid rgba(243,241,232,0.3)', borderRadius: 100 }}>{t}</span>)}
                </div>
                <div style={{ fontSize: 11, fontWeight: 500, color: tweaks.accentColor, display: 'flex', alignItems: 'center', gap: 4 }}>
                  Details <Icon d={icons.arrowRight} size={10} color={tweaks.accentColor} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BACK FACE */}
        <div style={{ 
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg) translateZ(1px)', borderRadius: 16, overflow: 'hidden', background: '#ffffff',
          border: '1px solid #d6d3c4', padding: 32, display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ fontFamily: 'Poppins', fontSize: 10, letterSpacing: '0.15em', color: tweaks.accentColor, marginBottom: 8 }}>{number} · SPECS</div>
          <h3 style={{ fontFamily: 'Poppins', fontSize: 24, fontWeight: 500, color: '#0e1411', marginBottom: 24 }}>{name}</h3>
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24, borderBottom: '1px solid #d6d3c4', paddingBottom: 16 }}>
              <div>
                <div style={{ fontSize: 9, color: '#5a6159', textTransform: 'uppercase', marginBottom: 4 }}>Status</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{details.status || 'Available'}</div>
              </div>
              <div>
                <div style={{ fontSize: 9, color: '#5a6159', textTransform: 'uppercase', marginBottom: 4 }}>Access</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{details.access || 'Daily, 7 AM–11 PM'}</div>
              </div>
            </div>
            
            <div style={{ fontSize: 11, color: '#5a6159', textTransform: 'uppercase', marginBottom: 12 }}>Key Features</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {details.specs.map(spec => (
                <li key={spec} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, color: '#333' }}>
                  <div style={{ width: 4, height: 4, borderRadius: '50%', background: tweaks.accentColor }} />
                  {spec}
                </li>
              ))}
            </ul>
          </div>

          <button style={{ 
            marginTop: 'auto', background: '#6e7b4d', color: '#f3f1e8', border: 'none', 
            padding: '12px 0', borderRadius: 8, fontWeight: 500, fontFamily: 'Poppins',
            cursor: 'pointer'
          }}>
            Book {name}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const StudiosGrid = ({ tweaks }) => {
  const studios = [
    { number: "STUDIO 01", name: "Cyclorama", description: "A seamless white sweep that disappears into infinity.", category: "Headshots, Fashion, Editorial and More.", image: "/images/sessions/cyclorama.jpg", tags: ["White Sweep", "Fashion"], details: { specs: ["Seamless cyclorama", "4m × 4m"] } },
    { number: "STUDIO 02", name: "Green Chroma Room", description: "A dedicated space gives you access to our green chroma key room, ideal for video production, live streaming, and any shoot requiring a fully replaceable background.", category: "Interviews, Industrial and More.", image: "/images/sessions/chroma.jpg", tags: ["Coloured BG", "Beauty"], details: { specs: ["Green chroma", "5m × 5m"] } },
    { number: "STUDIO 03", name: "Coloured Backdrops", description: "Add a bold finishing touch to your shoot with our selection of paper backdrops. Choose from 7 available colours across two sizes to match your creative vision.", category: "Headshots, Product, Content Shots and More.", image: "/images/studio-ecommerce.jpg", tags: ["Product", "Still Life"], details: { specs: ["7 paper backdrop colours · 2 sizes", "Large: Pure White, True Blue, Egg Nog, Black and Dark Green", "Small: Primary Red and Tangelo"] } },
    { number: "STUDIO 04", name: "Full Studio", description: "Enjoy full access to the entire downstairs space, including our U-shaped cyclorama wall, paper roll set up, and all available props and styling pieces, except Upstairs Room.", category: "", image: "/images/studio-concrete.jpg", tags: ["Editorial", "Industrial"], details: { specs: ["U-shaped cyclorama wall", "Paper roll set up", "Props & styling pieces"] } },
    { number: "STUDIO 05", name: "Upstairs Room", description: "A private upstairs room for podcasts and workshops.", category: "", image: null, tags: ["Podcasts", "Workshops"], details: { status: "Enquire with our team", access: "Upstairs", specs: ["Private room", "Available separately from Full Studio"] } },
  ];

  return (
    <section id="studios" style={{ background: '#ffffff', padding: '120px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
        <FadeUp><p style={{ fontFamily: 'Poppins', fontSize: 11, letterSpacing: '0.15em', color: tweaks.secondaryColor, fontWeight: 500, textTransform: 'uppercase', marginBottom: 12 }}>THE SPACES</p></FadeUp>
        <FadeUp delay={0.1}><h2 style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 52, color: '#0e1411', marginBottom: 16 }}>Our Spaces.</h2></FadeUp>
        <p>Photography studio hire in Epping, in Melbourne’s northern suburbs. Explore each space and plan your visit.</p>
        <nav aria-label="Studio guides" style={{display:'flex',flexWrap:'wrap',gap:'12px 24px',margin:'20px 0 40px'}}>
          {studios.map((studio,i) => <a key={studio.number} style={{color:'#344428',textUnderlineOffset:4}} href={`/studios/${spaces[i][0]}.html`}>{studio.name} ↗</a>)}
        </nav>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }} className="studios-grid">
          {studios.map((s, i) => (
            <motion.div key={s.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} style={{ height: 520 }}>
              <StudioCard {...s} tweaks={tweaks} />
            </motion.div>
          ))}
        </div>
      </div>
      <style>{`@media (max-width: 768px) { .studios-grid { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
};

const Features = ({ tweaks }) => {
  const features = [
    { icon: icons.sparkles, title: "Hair & Makeup Station", desc: "Dedicated Hollywood mirror station for preparation and touch-ups." },
    { icon: icons.wifi, title: "Lounge Area, Wi-Fi & Tethering", desc: "A comfortable lounge area, Wi-Fi and tethering for your shoot." },
    { icon: icons.hanger, title: "Clothing Rack & Changing Area", desc: "A clothing rack to organise your wardrobe and a private area to get changed." },
    { icon: icons.car, title: "3 Parking Spaces", desc: "Three on-site parking spaces for convenient crew and equipment access." },
    { icon: icons.coffee, title: "Kitchenette", desc: "Microwave, coffee machine, kettle and mini fridge for your shoot day." },
    { icon: icons.accessible, title: "Accessible Toilet", desc: "One accessible toilet located within the studio." },
    { icon: icons.lighting, title: "Lighting Assistant & Equipment", desc: "Available on request from AUD 30/hour + GST. Lighting equipment, softboxes and C-stands are currently included only when you hire our lighting assistant." },
    { icon: icons.package, title: "Gear Rentals", desc: "Cameras, lenses and other production equipment available to hire separately." },
  ];
  return (
    <section id="features" style={{ background: '#ffffff', padding: '120px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px' }}>
        <div style={{ textAlign: 'center', marginBottom: 72 }}>
          <FadeUp><p style={{ fontFamily: 'Poppins', fontSize: 11, color: tweaks.secondaryColor, fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>AMENITIES & OPTIONAL EXTRAS</p></FadeUp>
          <FadeUp delay={0.1}><h2 style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 48, color: '#0e1411', fontStyle: 'normal' }}>Amenities</h2></FadeUp>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: '#d6d3c4', border: '1px solid #d6d3c4', borderRadius: 16, overflow: 'hidden' }} className="features-grid">
          {features.map((f, i) => (
            <div key={f.title} style={{ background: '#ffffff', padding: '40px 32px' }}>
              <Icon d={f.icon} size={20} color={tweaks.secondaryColor} />
              <div style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 16, marginTop: 12, marginBottom: 8 }}>{f.title}</div>
              <div style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: 14, color: '#5a6159', lineHeight: 1.7 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media (max-width: 1100px) { .features-grid { grid-template-columns: repeat(2, 1fr) !important; } } @media (max-width: 768px) { .features-grid { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
};

const CalendarModal = ({ isOpen, onClose, tweaks }) => {
  if (!isOpen) return null;

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ background: '#ffffff', padding: 40, borderRadius: 24, width: '100%', maxWidth: 800, maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 24, right: 24, background: 'none', border: 'none', fontSize: 28, cursor: 'pointer', color: '#0e1411' }}>&times;</button>
        <h3 style={{ fontFamily: 'Poppins', fontSize: 28, fontWeight: 500, marginBottom: 8 }}>Availability Calendar</h3>
        <p style={{ fontFamily: 'Poppins', fontSize: 15, color: '#5a6159', marginBottom: 32 }}>Select a date to see available spaces. (Demo data)</p>
        
        <div style={{ display: 'grid', gap: 16 }}>
          {dates.map((date, i) => {
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            return (
              <div key={i} style={{ padding: 16, border: '1px solid #d6d3c4', borderRadius: 12, background: '#fff' }}>
                <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 12, fontFamily: 'Poppins' }}>
                  {date.toLocaleDateString('en-AU', { weekday: 'long', month: 'short', day: 'numeric' })}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, fontSize: 13, fontFamily: 'Poppins' }} className="calendar-grid">
                  <div style={{ padding: 12, background: '#ffffff', borderRadius: 6, color: i%3===0 ? '#8b0000' : tweaks.accentColor }}>
                    <strong style={{ color: '#0e1411' }}>Cyclorama</strong><br/>{i%3===0 ? 'Booked' : 'Available'}
                  </div>
                  <div style={{ padding: 12, background: '#ffffff', borderRadius: 6, color: i%4===0 ? '#8b0000' : tweaks.accentColor }}>
                    <strong style={{ color: '#0e1411' }}>Chroma</strong><br/>{i%4===0 ? 'Booked' : 'Available'}
                  </div>
                  <div style={{ padding: 12, background: '#ffffff', borderRadius: 6, color: i%5===0 ? '#8b0000' : tweaks.accentColor }}>
                    <strong style={{ color: '#0e1411' }}>Ecommerce</strong><br/>{i%5===0 ? 'Booked' : 'Available'}
                  </div>
                  <div style={{ padding: 12, background: '#ffffff', borderRadius: 6, color: isWeekend ? '#8b0000' : tweaks.accentColor }}>
                    <strong style={{ color: '#0e1411' }}>Concrete</strong><br/>{isWeekend ? 'Booked' : 'Available'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>
      <style>{`@media (max-width: 600px) { .calendar-grid { grid-template-columns: 1fr 1fr !important; } }`}</style>
    </div>
  );
};

const HowToBook = ({ tweaks }) => {
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', contactNumber: '', email: '', project: '', services: '', brief: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch("https://formspree.io/f/mkoyyodl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitted(true);
        setFormData({ fullName: '', contactNumber: '', email: '', project: '', services: '', brief: '' });
      } else {
        alert("Oops! There was a problem submitting your form. Please try again.");
      }
    } catch (error) {
      alert("Oops! There was a problem submitting your form. Please try again.");
    }
  };

  const inputStyle = {
    width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid #d6d3c4',
    padding: '12px 0', fontFamily: 'Poppins', fontSize: 15, color: '#0e1411', outline: 'none',
    transition: 'border-color 0.3s'
  };

  const steps = [
    { n: "01", title: "Choose your space", body: "Select the studio that best fits your creative vision." },
    { n: "02", title: "Check availability", body: "Choose a space and check your preferred date with our team." },
    { n: "03", title: "Complete booking", body: "Secure your session and join our creative community." },
  ];

  return (
    <>
      <section id="book" style={{ background: '#ffffff', padding: '120px 0' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }} className="book-grid">
          <div>
            <FadeUp><p style={{ fontFamily: 'Poppins', fontSize: 11, color: tweaks.secondaryColor, fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 }}>SIMPLE PROCESS</p></FadeUp>
            <FadeUp delay={0.1}><h2 style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 48, color: '#0e1411', marginBottom: 48, fontStyle: 'normal' }}>Ready to book?</h2></FadeUp>
            
            {steps.map((s, i) => (
              <div key={s.n} style={{ display: 'flex', gap: 24, paddingBottom: 32 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: tweaks.secondaryColor }}>{s.n}</div>
                <div>
                  <div style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 18, color: '#0e1411' }}>{s.title}</div>
                  <div style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: 15, color: '#5a6159' }}>{s.body}</div>
                </div>
              </div>
            ))}
            
            <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
              <motion.button 
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => window.location.href = '/availability'}
                style={{ 
                  background: tweaks.secondaryColor, color: '#f3f1e8', padding: '16px 40px', 
                  borderRadius: 100, border: 'none', fontWeight: 500, fontFamily: 'Poppins', 
                  cursor: 'pointer'
                }}
              >
                Check Availability
              </motion.button>
              
              <motion.a 
                href="/sessions#enquire"
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{ 
                  background: 'transparent', color: '#0e1411', padding: '16px 32px', 
                  borderRadius: 100, border: '1px solid #d6d3c4', fontWeight: 500, fontSize: 15, fontFamily: 'Poppins', 
                  cursor: 'pointer', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                Enquire via WhatsApp
              </motion.a>

              <motion.a 
                href="https://drive.google.com/file/d/1C435WegtlzDr12IRdvOfes3rHeqVxqlr/view?usp=sharing" target="_blank" rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{ 
                  background: 'transparent', color: '#0e1411', padding: '16px 32px', 
                  borderRadius: 100, border: '1px solid #d6d3c4', fontWeight: 500, fontSize: 15, fontFamily: 'Poppins', 
                  cursor: 'pointer', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                Pricing List
              </motion.a>
            </div>
            <p style={{ fontFamily: 'Poppins', fontSize: 13, lineHeight: 1.6, color: '#40502d', marginTop: 16 }}>All prices are in AUD and exclude GST. 10% GST will be added.</p>
            <div style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid #d6d3c4' }}>
              <h3 style={{ fontFamily: 'Poppins', fontSize: 20, color: '#0e1411', marginBottom: 12 }}>Already arranged your booking?</h3>
              <p style={{ fontFamily: 'Poppins', fontSize: 14, lineHeight: 1.7, color: '#40502d', marginBottom: 20 }}>Pay your agreed deposit or invoice online. Enter the amount in AUD, including GST, and add your name and invoice or booking reference. Please confirm availability with our team before paying.</p>
              <a href="https://www.paypal.com/ncp/payment/LSF564EQ76GZA" target="_blank" rel="noopener noreferrer" style={{ background: '#0e1411', color: '#fff', padding: '16px 24px', borderRadius: 100, fontWeight: 500, fontSize: 15, fontFamily: 'Poppins', textDecoration: 'none', display: 'inline-block' }}>Pay by card or PayPal</a>
              <p style={{ fontFamily: 'Poppins', fontSize: 12, lineHeight: 1.6, color: '#40502d', marginTop: 12 }}>Secure checkout via PayPal. Available payment methods may vary by device and location.</p>
            </div>
          </div>
          
          <div style={{ background: '#ffffff', padding: 48, borderRadius: 24, border: '1px solid #d6d3c4' }}>
            {submitted ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h3 style={{ fontFamily: 'Poppins', fontSize: 24, color: tweaks.accentColor, marginBottom: 12 }}>Thank you!</h3>
                <p style={{ fontFamily: 'Poppins', fontSize: 15, color: '#5a6159' }}>We've received your booking request and will be in touch shortly to confirm your session.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }} className="form-row">
                  <div><input type="text" placeholder="Full Name" required style={inputStyle} value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} /></div>
                  <div><input type="tel" placeholder="Contact Number" required style={inputStyle} value={formData.contactNumber} onChange={e => setFormData({...formData, contactNumber: e.target.value})} /></div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }} className="form-row">
                  <div><input type="email" placeholder="Email Address" required style={inputStyle} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                  <div><input type="text" placeholder="Project / Company" style={inputStyle} value={formData.project} onChange={e => setFormData({...formData, project: e.target.value})} /></div>
                </div>

                <div>
                  <select required style={{ ...inputStyle, cursor: 'pointer', appearance: 'none', borderRadius: 0 }} value={formData.services} onChange={e => setFormData({...formData, services: e.target.value})}>
                    <option value="" disabled>Services Required</option>
                    <option value="Studio Hire">Studio Hire — Lifestyle area with natural light &amp; props</option>
                    <option value="Cyclorama Only">Cyclorama Only — Seamless white wall</option>
                    <option value="Full Studio">Full Studio — Exclusive access (Cyclorama + Lifestyle)</option>
                    <option value="Green Chroma Room">Green Chroma Room — Green screen for video &amp; streaming</option>
                    <option value="Upstairs Room">Upstairs Room — Private room for podcasts &amp; workshops</option>
                    <option value="Coloured Backdrops">Coloured Backdrops Add-on</option>
                    <option value="Other">Other / Not sure yet</option>
                  </select>
                </div>

                <div><textarea placeholder="Brief (Tell us about your project, dates, and times...)" required rows={4} style={{ ...inputStyle, resize: 'vertical' }} value={formData.brief} onChange={e => setFormData({...formData, brief: e.target.value})} /></div>

                <motion.button 
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  type="submit" 
                  style={{ 
                    background: tweaks.accentColor, color: '#f3f1e8', padding: '16px 40px', 
                    borderRadius: 100, border: 'none', fontWeight: 500, fontFamily: 'Poppins', 
                    cursor: 'pointer', alignSelf: 'flex-start', marginTop: 16 
                  }}
                >
                  Submit Request
                </motion.button>
              </form>
            )}
          </div>
        </div>
        <style>{`
          @media (max-width: 900px) { 
            .book-grid { grid-template-columns: 1fr !important; } 
            .form-row { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>

      <CalendarModal isOpen={isCalendarOpen} onClose={() => setCalendarOpen(false)} tweaks={tweaks} />
    </>
  );
};

// Original three excerpts checked on 16 October 2026; three additional Google reviews checked on 4 December 2026.
const GOOGLE_REVIEW_URL = 'https://g.page/r/CSfKccOGd3XrEAE/review';
const GOOGLE_REVIEWS_URL = 'https://www.google.com/maps/place/ninelivesstudioau/@-37.6480384,145.0071436,17z/data=!4m8!3m7!1s0x6ad64fe02b7f5b6f:0xeb757786c371ca27!8m2!3d-37.6480427!4d145.0097239!9m1!1b1!16s%2Fg%2F11njgbdk72';
const GoogleReviews = ({ tweaks }) => {
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const reviews = [
    { name: 'Ansh Shah', quote: 'Excellent service, very friendly, and Lauren is an amazing human to work with too.', profile: 'https://www.google.com/maps/contrib/112462559566362004710/reviews' },
    { name: 'Javier Cataño-Gonzalez', quote: 'Ninelives Studio is very well equiped and professional, perfect for professional photo sessions.', profile: 'https://www.google.com/maps/contrib/110204451169997530002/reviews' },
    { name: 'Seth Thomson', quote: 'Laura was fantastic! Knew how to position me and get great lighting for my professional photos. Great studio and efficient service', profile: 'https://www.google.com/maps/contrib/108104916432053832208/reviews' },
    { name: 'Susana Zapata Arango', quote: 'We had an amazing maternity photoshoot with Laura! She made us feel comfortable and relaxed throughout the entire session.', profile: 'https://www.google.com/maps/contrib/109404837095695651685/reviews' },
    { name: 'Alejandra Angeles', quote: 'Such a wonderful experience! Laura was incredibly professional, friendly, and made us feel comfortable throughout the entire session.', profile: 'https://www.google.com/maps/contrib/115984825600086587578/reviews' },
    { name: 'Monica Blanco', quote: 'The space is immaculate, beautifully designed and thoughtfully equipped with everything you need for a seamless photoshoot.', profile: 'https://www.google.com/maps/contrib/117469777613246190901/reviews' },
  ];
  return (
    <section id="reviews" aria-labelledby="reviews-heading" style={{ background: '#ffffff', padding: '88px 24px', color: '#0e1411', fontFamily: 'Poppins' }}>
      <div style={{ maxWidth: 1216, margin: '0 auto' }}>
        <p style={{ fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 16 }}>Google reviews</p>
        <h2 id="reviews-heading" style={{ fontSize: 'clamp(30px, 4vw, 48px)', fontWeight: 500, lineHeight: 1.2, marginBottom: 16 }}>In our clients’ words.</h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, marginBottom: 32 }}>A few words from people who have created with us at Ninelives Studio.</p>
        <button type="button" className="reviews-toggle" aria-controls="reviews-carousel" aria-pressed={reviewsPaused} onClick={() => setReviewsPaused(paused => !paused)}>
          {reviewsPaused ? 'Resume reviews' : 'Pause reviews'}
        </button>
        <div id="reviews-carousel" className="reviews-carousel" data-paused={reviewsPaused} onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollLeft = 0;
        }}>
          <div className="reviews-track">
            {[false, true].map(duplicate => (
              <div className="reviews-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                {reviews.map(review => (
                  <figure className="review-card" key={review.name} style={{ margin: 0, padding: 28, border: '1px solid #d6d3c4', borderRadius: 16, background: '#ffffff', display: 'flex', flexDirection: 'column' }}>
                    <div role="img" aria-label="5 out of 5 stars" style={{ color: '#6e7b4d', letterSpacing: 4, marginBottom: 20 }}>★★★★★</div>
                    <blockquote style={{ margin: '0 0 24px', fontSize: 16, lineHeight: 1.8, flex: 1 }}>“{review.quote}”</blockquote>
                    <figcaption><strong style={{ display: 'block', fontWeight: 500, fontSize: 14 }}>{review.name}</strong><a href={review.profile} tabIndex={duplicate ? -1 : undefined} target="_blank" rel="noopener noreferrer" style={{ color: '#40502d', fontSize: 12, textUnderlineOffset: 3 }}>Review on Google</a></figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p style={{ fontSize: 12, color: '#526047', marginTop: 16 }}>Selected excerpts from Google reviews.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16, marginTop: 32 }}>
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" style={{ background: tweaks.accentColor, color: '#fff', padding: '15px 26px', borderRadius: 100, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Read all Google reviews ↗</a>
          <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer" style={{ color: '#0e1411', padding: '15px 26px', border: '1px solid #6e7b4d', borderRadius: 100, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Leave a Google review ↗</a>
        </div>
      </div>
    </section>
  );
};

const Location = ({ tweaks }) => (
  <section id="location" style={{ background: '#ffffff', padding: '120px 0' }}>
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 80 }} className="location-grid">
      <div>
        <FadeUp><h2 style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 48, color: '#0e1411', marginBottom: 24, fontStyle: 'normal' }}>Visit our Epping studio</h2></FadeUp>
        <p style={{ fontFamily: 'Poppins', fontSize: 16, lineHeight: 1.7, color: '#5a6159', marginBottom: 24 }}>Based on Willandra Drive, Ninelives Studio welcomes photographers and creators from Epping, Wollert, South Morang, Mill Park, Lalor and Thomastown. Hire a space for portraits, product photography, brand content or video production, with three on-site parking spaces.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Icon d={icons.mapPin} color={tweaks.accentColor} size={16} />
            <span style={{ fontFamily: 'Poppins', fontSize: 15 }}>Unit 12/ 30 Willandra Dr Epping VIC 3076</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            <Icon d={icons.car} color={tweaks.accentColor} size={16} />
            <span style={{ fontFamily: 'Poppins', fontSize: 15, lineHeight: 1.5 }}>
              25 min from Melbourne CBD by car, 10 min from Epping Train Station by car and 3 free parking spaces
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Icon d={icons.mail} color={tweaks.accentColor} size={16} />
            <a href="mailto:info@ninelivesstudio.com.au" style={{ fontFamily: 'Poppins', fontSize: 15, color: '#0e1411', textDecoration: 'none' }}>info@ninelivesstudio.com.au</a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Icon d={icons.whatsapp} color={tweaks.accentColor} size={16} />
            <a href="https://wa.me/61468704268" target="_blank" style={{ fontFamily: 'Poppins', fontSize: 15, color: '#0e1411', textDecoration: 'none' }}>WhatsApp: +61 468 704 268</a>
          </div>
        </div>
      </div>
      <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #d6d3c4', height: 400 }}>
        <iframe title="Ninelives Studio location in Epping" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3159.2136006422315!2d145.01168431189912!3d-37.643362171891964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad64f590c6b00c3%3A0x9a8f2f8a8b1a2a!2s12%2F30%20Willandra%20Dr%2C%20Epping%20VIC%203076%2C%20Australia!5e0!3m2!1sen!2sau!4v1715494200000" width="100%" height="100%" style={{ border: 0 }} loading="lazy" />
      </div>
    </div>
  </section>
);

const CTABanner = ({ tweaks }) => (
  <section style={{ background: '#ffffff', padding: '120px 32px', textAlign: 'center' }}>
    <FadeUp><h2 style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: 'clamp(40px, 6vw, 80px)', color: '#0e1411', marginBottom: 20 }}>Your creative space awaits.</h2></FadeUp>
    <FadeUp delay={0.1}><p style={{ fontFamily: 'Poppins', fontWeight: 400, fontSize: 17, color: '#5a6159', marginBottom: 48 }}>Epping, Melbourne — book by the hour or the day.</p></FadeUp>
    <motion.a href="/sessions#enquire" style={{ background: tweaks.accentColor, color: '#ffffff', padding: '16px 40px', borderRadius: 100, textDecoration: 'none', fontWeight: 500 }}>Book a Session</motion.a>
  </section>
);

const Footer = ({ setView }) => {
  const legalLinks = [
    { label: "Leave a Google review", href: GOOGLE_REVIEW_URL, external: true },
    { label: "FAQ", view: "faq" },
    { label: "Pricing List", href: "https://drive.google.com/file/d/1C435WegtlzDr12IRdvOfes3rHeqVxqlr/view?usp=sharing", external: true },
    { label: "Terms & Conditions", view: "terms" },
    { label: "Privacy Policy", view: "privacy" },
    { label: "Equipment List", view: "equipment" },
    { label: "Studio Rules", view: "rules" },
  ];
  const socialLinks = [
    { label: "Instagram", href: "https://www.instagram.com/ninelivesstudio.au", external: true },
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61589127185807" },
    { label: "Pinterest", href: "https://www.pinterest.com/ninelivesstudioau/", external: true },
    { label: "Threads", href: "https://www.threads.com/@ninelivesstudio.au", external: true },
    { label: "LinkedIn", href: "#" },
    { label: "TikTok", href: "http://tiktok.com/ninelivesstudioau", external: true },
    { label: "WhatsApp", href: "https://wa.me/61468704268", external: true },
  ];
  return (
    <footer style={{ background: '#ffffff', padding: '80px 32px 40px', color: '#0e1411' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto 40px' }}><InstallApp /></div>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }} className="footer-grid">
        <div><img src="/images/Logo_black.svg" alt="Ninelives Studio" style={{ height: 28, marginBottom: 16 }} /><div style={{ color: '#5a6159', fontSize: 12 }}>Epping, Melbourne</div></div>
        <div>
          <div style={{ fontWeight: 500, marginBottom: 16 }}>Explore</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{["Home", "Studios", "Amenities"].map(l => <a key={l} href={`#${l.toLowerCase()}`} onClick={() => setView('home')} style={{ color: '#5a6159', textDecoration: 'none', fontSize: 13 }}>{l}</a>)}</div>
        </div>
        <div>
          <div style={{ fontWeight: 500, marginBottom: 16 }}>Support</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {legalLinks.map(l => (
              l.external ? (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" style={{ color: '#5a6159', textDecoration: 'none', fontSize: 13 }}>{l.label}</a>
              ) : (
                <button key={l.label} onClick={() => setView(l.view)} style={{ background: 'none', border: 'none', color: '#5a6159', cursor: 'pointer', textAlign: 'left', fontSize: 13, padding: 0 }}>{l.label}</button>
              )
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 500, marginBottom: 16 }}>Connect</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {socialLinks.filter(l => l.href !== "#" && socialIcons[l.label]).map(s => {
              const SocialIcon = socialIcons[s.label];

              return (
              <motion.a 
                key={s.label} href={s.href} 
                target="_blank" rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                whileHover={{ y: -2, borderColor: 'rgba(14,20,17,0.28)', color: '#0e1411' }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                style={{
                  width: 36,
                  height: 36,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 999,
                  border: '1px solid rgba(14,20,17,0.12)',
                  background: 'rgba(14,20,17,0.02)',
                  color: '#5a6159',
                  textDecoration: 'none',
                }}
              >
                <SocialIcon size={15} />
              </motion.a>
            )})}
          </div>
        </div>
      </div>
      {/* Acknowledgement of Country */}
      <div style={{ marginTop: 60, paddingTop: 32, borderTop: '1px solid rgba(14,20,17,0.08)', maxWidth: 1280, margin: '60px auto 0' }}>
        <div style={{ borderTop: '1px solid rgba(14,20,17,0.08)', paddingTop: 28, paddingBottom: 20 }}>
          <div style={{ fontFamily: 'Poppins', fontSize: 10, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#5a6159', marginBottom: 8 }}>
            Acknowledgement of Country
          </div>
          <p style={{ fontFamily: 'Poppins', fontSize: 11, fontWeight: 400, color: '#5a6159', lineHeight: 1.8, maxWidth: 820 }}>
            Ninelives Studio acknowledges the Traditional Owners and ongoing Custodians of the lands on which we are privileged to live and work around Australia. We pay our respects to Elders past and present and recognise all First Nations Peoples who have cared for Country for generations.
          </p>
        </div>
      </div>
      <div style={{ paddingTop: 20, paddingBottom: 0, borderTop: '1px solid rgba(14,20,17,0.08)', maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: '#5a6159', fontFamily: 'Poppins', fontWeight: 400 }}>
        <div>Copyright © Ninelives Studio since 2024. All rights reserved.</div>
        <div>Website by Bubble Monkey Inc.</div>
      </div>
    </footer>

  );
};

const FAQPage = ({ setView }) => {
  const [openIndex, setOpenIndex] = useState(null);
  const faqs = [
    { q: "How do I make a booking?", a: "To book, email ninelivesstudioau@gmail.com with your preferred date, time and studio requirements. A 50% deposit is required to secure your booking. The remaining balance must be paid in full before entering the studio." },
    { q: "What is the minimum booking duration?", a: "The minimum booking is 2 hours. For a 4-hour booking, our half-day rate offers better value than booking by the hour." },
    { q: "Do your prices include GST?", a: "All prices are in AUD and exclude GST. 10% GST will be added. Where a booking total is labelled 'incl. GST', the tax has already been included in that total." },
    { q: "Where is the studio, and is parking available?", a: "We’re located at Unit 12, 30 Willandra Drive, Epping VIC 3076. Free on-site parking is available, with 3 parking spaces." },
    { q: "What are your opening hours?", a: "Open Monday–Sunday, 7 AM–11 PM (Melbourne time). One AUD 35 + GST surcharge per booking applies on weekends or outside 9 AM–6 PM. Charged once even when both apply." },
    { q: "Can I bring my own lighting and crew?", a: "Yes. You’re welcome to bring your own lighting, hair and makeup artists, stylists and assistants. Please let us know how many people will be attending when you book." },
    { q: "Does set-up and pack-down time count towards my booking?", a: "Yes. Set-up and pack-down are included in your booked time. Please allow enough time to set up, pack away your equipment and leave the studio ready before your booking ends." },
    { q: "Can I extend my booking if I need more time?", a: "Overtime is subject to availability. It is billed in 30-minute blocks, with any partial block charged as a full block. Please allow time to get changed, pack up and leave by the end of your booking." },
    { q: "Can I bring children to my session?", a: "Yes, children are welcome. A parent or carer must supervise them throughout the visit, including while you are in front of the camera. Please remind children not to touch the cyclorama walls or handle equipment. Parents or guardians are responsible for repair costs if their child causes damage." },
    { q: "Can you arrange help supervising my child?", a: "For photography sessions with Laura, please ask in advance. Subject to availability, we can arrange someone to help supervise your child: AUD 45 + GST for 1 hour, or AUD 30/hour + GST for 2 hours or more (AUD 60 + GST minimum). A parent or carer must remain at the studio throughout the session." },
    { q: "Are pets welcome?", a: "Yes, well-behaved pets are welcome, and a water bowl is available. Their owner must supervise them, keep them under control and cover any damage they cause. Please report and clean up any pet accidents straight away. A fee of AUD 30 + GST applies if the mess is left uncleaned." },
    { q: "Do I need to clean the studio after my session?", a: "Routine cleaning is not required. Additional cleaning costs AUD 20–30 + GST, depending on the work needed. If the studio is left excessively dirty and requires extensive cleaning, a fee of AUD 150 + GST applies." },
    { q: "How do I care for the cyclorama and paper backdrops?", a: "Make sure your shoe soles are completely clean before stepping onto the white cyclorama. Paper backdrops are delicate; torn paper is charged separately for the damaged section. Please report any damage straight away." },
    { q: "Do I need public liability insurance?", a: "If you do not have public liability insurance, a studio attendant must be present to guide and assist you. This service starts from AUD 30/hour + GST, with a minimum of 2 hours. Please confirm arrangements with our team when booking." },
  ];
  return (
    <div style={{ background: '#ffffff', minHeight: '100vh', padding: '160px 32px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <button onClick={() => setView('home')} style={{ background: 'none', border: 'none', color: '#6e7b4d', cursor: 'pointer', marginBottom: 40 }}>← Back</button>
        <h1 style={{ fontSize: 48, marginBottom: 60 }}>FAQ</h1>
        <button onClick={() => setView('rules')} style={{ background: 'none', border: 'none', padding: 0, marginBottom: 24, color: '#6e7b4d', textDecoration: 'underline', cursor: 'pointer', fontSize: 16 }}>Read the full Studio House Rules →</button>
        {faqs.map((f, i) => (
          <div key={i} style={{ borderBottom: '1px solid #d6d3c4' }}>
            <button onClick={() => setOpenIndex(openIndex === i ? null : i)} style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '24px 0', fontSize: 18, fontWeight: 500, cursor: 'pointer' }}>{f.q}</button>
            <AnimatePresence>{openIndex === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}><p style={{ paddingBottom: 24, color: '#5a6159' }}>{f.a}</p></motion.div>}</AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

const LegalPage = ({ type, setView }) => {
  const content = {
    terms: {
      title: "Terms & Conditions",
      sections: [
        { h: "Booking & Cancellation", t: "A 50% non-refundable deposit is required to secure all bookings. Cancellations made with less than 48 hours notice will forfeit the full booking fee. Rescheduling is permitted once with at least 72 hours notice." },
        { h: "Payment Terms", t: "Full payment is required prior to or on the day of the shoot. We accept bank transfers and major credit cards. All prices are in AUD and exclude GST. 10% GST will be added. Totals labelled 'incl. GST' already include the tax." },
        { h: "Studio Rules & Usage", t: "Please follow our Studio House Rules on supervision, equipment, backdrops and cleaning. Well-behaved pets are welcome and must be supervised throughout the visit. Smoking and illegal substances are strictly prohibited on the premises." },
        { h: "Liability", t: "Ninelives Studio is not liable for any personal injury, loss, or damage to client equipment. If you do not have public liability insurance, a studio attendant must be present to guide and assist you. This service starts from AUD 30/hour + GST, with a minimum of 2 hours. Please confirm arrangements with our team when booking." },
        { h: "Intellectual Property", t: "Clients retain full ownership of all content created during their booking. Ninelives Studio reserves the right to use behind-the-scenes content for promotional purposes only with client consent." },
        { h: "Right to Refuse Service", t: "We reserve the right to refuse service or terminate a booking if studio rules are violated or if conduct is deemed unprofessional or unsafe." },
        { h: "Changes to Terms", t: "Ninelives Studio reserves the right to update these terms at any time. Continued use of the studio implies acceptance of the current terms." }
      ]
    },
    privacy: {
      title: "Privacy Policy",
      sections: [
        { h: "Information We Collect", t: "We collect personal information such as your name, email address, and phone number when you make a booking or enquiry. This data is used solely for studio operations." },
        { h: "Data Storage & Security", t: "Your data is stored securely and is only accessible by authorized staff. We implement industry-standard security measures to protect against unauthorized access." },
        { h: "Cookies & Analytics", t: "Our website uses cookies to improve your browsing experience and analyze site traffic via Google Analytics. You can disable cookies in your browser settings." },
        { h: "Third-Party Links", t: "Our site contains links to third-party services like WhatsApp and Instagram. We are not responsible for their privacy practices once you leave our site." }
      ]
    },
    equipment: {
      title: "Equipment List",
      sections: [
        { h: "Lighting", t: "Godox AD600Pro, AD200, softboxes (Octa, Strip, Lantern), and C-Stands. Lighting is not included in studio hire. Ask our team which lights suit your shoot and request a separate quote." },
        { h: "Grip & Power", t: "V-Flats, polyboards, heavy-duty stands, and high-capacity extension leads available." }
      ]
    },
    rules: houseRules
  };

  const page = content[type] || { title: "Legal", sections: [] };

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh', padding: '160px 32px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <button onClick={() => setView('home')} style={{ background: 'none', border: 'none', color: '#6e7b4d', cursor: 'pointer', marginBottom: 40, fontFamily: 'Poppins', fontWeight: 500 }}>← Back to Home</button>
        <h1 style={{ fontSize: 48, marginBottom: 40, fontFamily: 'Poppins' }}>{page.title}</h1>
        {page.pdfUrl && (
          <div style={{ marginBottom: 40, padding: 24, background: '#e9e7de', borderRadius: 12, fontFamily: 'Poppins', lineHeight: 1.8 }}>
            <a href={page.pdfUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0e1411', fontWeight: 600 }}>Open House Rules PDF ↗</a>
            <p>All fees are in AUD and exclude GST. 10% GST will be added.</p>
            <p style={{ fontSize: 14 }}>The rules below include the additional A$150 + GST fee for excessive cleaning, which is not listed in the PDF.</p>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          {page.sections.map((s, i) => (
            <div key={i}>
              <h3 style={{ fontFamily: 'Poppins', color: '#d27055', marginBottom: 12 }}>{s.h}</h3>
              {(s.paragraphs || [s.t]).map((paragraph, index) => (
                <p key={index} style={{ fontFamily: 'Poppins', lineHeight: 1.8, color: '#333', fontWeight: 400, marginBottom: 12 }}>{paragraph}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---
const App = () => {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = useState('home');

  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  const renderContent = () => {
    switch(view) {
      case 'faq': return <FAQPage setView={setView} />;
      case 'terms': case 'privacy': case 'equipment': case 'rules': return <LegalPage type={view} setView={setView} />;
      default: return (
        <>
          <Hero tweaks={tweaks} />
          <ConnectedServices tweaks={tweaks} />
          <StudiosGrid tweaks={tweaks} />
          <Features tweaks={tweaks} />
          <section className="sessions-home-promo">
            <p>FOTOGRAFA AU × NINELIVES STUDIO</p>
            <h2>Your next chapter starts here.</h2>
            <p>Explore photography and branding sessions, digital passport photos and studio hire. Tell us what you have in mind and enquire via WhatsApp.</p>
            <a href="/sessions" className="sessions-button">Explore sessions & book via WhatsApp ↗</a>
          </section>
          <GoogleReviews tweaks={tweaks} />
          <InstagramCarousel />
          <HowToBook tweaks={tweaks} />
          <Location tweaks={tweaks} />
          <CTABanner tweaks={tweaks} />
        </>
      );
    }
  };

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      <Navbar tweaks={tweaks} setView={setView} />
      {view === 'home' && <ChristmasPromo />}
      {renderContent()}
      <Footer setView={setView} />
    </div>
  );
};

export default App;
