import { useState } from 'react';
import { ArrowRight, Check, Download, Gem, Menu, MonitorSmartphone, Scissors, Sparkles, Upload, WandSparkles, X, Zap } from 'lucide-react';
import portrait from '@/assets/clearcut-portrait.asset.json';

export function Logo() { return <a href="#home" className="logo" aria-label="ClearCut AI home"><span className="logo-mark"><Scissors size={18}/></span><span>ClearCut <b>AI</b></span></a>; }
export function Navbar() {
  const [open, setOpen] = useState(false);
  const links = [['Home','#home'],['How it works','#how-it-works'],['FAQ','#faq']] as const;
  return <header className="site-header"><nav className="nav-shell" aria-label="Main navigation"><Logo/>
    <div className="desktop-links">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div>
    <a href="#workspace" className="nav-button"><Upload size={16}/> Upload Image</a>
    <button className="menu-button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
  </nav>{open && <div className="mobile-menu">{links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}<a href="#workspace" className="primary-button" onClick={() => setOpen(false)}><Upload size={16}/> Upload Image</a></div>}</header>;
}
export function Hero() { return <section id="home" className="hero-section">
  <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> AI background removal</div><h1>Remove Backgrounds.<br/><span>Keep the Magic.</span></h1><p>Instantly remove image backgrounds with AI. Get clean, transparent images in seconds.</p>
  <div className="hero-actions"><a href="#workspace" className="primary-button">Remove Background <ArrowRight size={18}/></a><a href="#how-it-works" className="secondary-button">See How It Works</a></div><div className="hero-proof"><span><Check size={15}/> Clean edges</span><span><Check size={15}/> PNG export</span><span><Check size={15}/> No sign-up</span></div></div>
  <div className="hero-visual" aria-label="Example of a portrait before and after background removal"><div className="visual-card">
    <div className="example-pane original-pane"><img src={portrait.url} alt="" width={1024} height={1024} fetchPriority="high"/><span className="image-label">Original</span></div>
    <div className="example-pane checkerboard"><img src={portrait.url} alt="" width={1024} height={1024}/><span className="image-label">Transparent</span></div><span className="cut-line"><WandSparkles size={18}/></span></div>
    <div className="float-chip"><Check size={16}/> Background removed</div></div></section>; }
const steps = [[Upload,'Upload your image','Drop in a PNG, JPG, JPEG, or WebP up to 10 MB.'],[WandSparkles,'AI removes the background','ClearCut AI separates your subject from the background.'],[Download,'Download your transparent PNG','Save the finished image, ready to use anywhere.']] as const;
export function HowItWorks() { return <section id="how-it-works" className="content-section scroll-mt-8"><div className="section-kicker">HOW IT WORKS</div><h2>Three steps to a clean image.</h2><div className="steps-grid">{steps.map(([Icon,title,text],i) => <article key={title} className="step-card"><span className="step-number">0{i+1}</span><div className="feature-icon"><Icon size={23}/></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>; }
const features = [[Sparkles,'AI-powered background removal','Smart subject detection for people, products, and more.'],[Gem,'High-quality transparent PNG','Clean output for designs, stores, and presentations.'],[Upload,'Simple drag-and-drop upload','No complicated tools. Just drop your image in.'],[Zap,'Fast processing','Get your result back in moments.'],[MonitorSmartphone,'Works across devices','Use ClearCut AI on desktop, tablet, or mobile.']] as const;
export function Features() { return <section className="content-section feature-section"><div className="section-kicker">FEATURES</div><h2>Everything you need. Nothing you don’t.</h2><div className="features-grid">{features.map(([Icon,title,text]) => <article key={title} className="feature-card"><div className="feature-icon"><Icon size={21}/></div><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></section>; }
const faqs = [['Which image formats are supported?','You can upload PNG, JPG, JPEG, and WebP images up to 10 MB.'],['Is the background really transparent?','Yes. Results are downloaded as real PNG files with transparent backgrounds.'],['How do I download my image?','After processing, select Download PNG below the before and after comparison.'],['Why did my upload fail?','Check that your file is a supported format and under 10 MB. If processing fails, the service may be unavailable or not connected yet.']] as const;
export function FAQ() { return <section id="faq" className="content-section faq-section scroll-mt-8"><div><div className="section-kicker">FAQ</div><h2>Questions? Answered.</h2><p className="section-description">The essentials, without the fine print.</p></div><div className="faq-list">{faqs.map(([q,a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>; }
export function Footer() { return <footer className="site-footer"><Logo/><p>Clean images, made simple.</p><span>© 2026 ClearCut AI</span></footer>; }
