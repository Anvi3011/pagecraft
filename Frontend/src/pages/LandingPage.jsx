import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Eye, Globe2, Layers3, Menu, Move, Palette, Sparkles, X } from 'lucide-react';

const features = [
  { icon: Move, title: 'Build visually', text: 'Arrange ready-made sections on a canvas that keeps your work in focus.' },
  { icon: Eye, title: 'Edit with a live preview', text: 'Refine the words and details while seeing how the page takes shape.' },
  { icon: Palette, title: 'Make it yours', text: 'Choose a layout, colour scheme and type pairing that fits your style.' },
  { icon: Globe2, title: 'Share your work', text: 'Publish a portfolio to a public link when you are ready to share it.' },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return <div className="landing-page">
    <header className="landing-header"><Link to="/" className="landing-brand" aria-label="Pagecraft home"><span><Layers3 size={19} strokeWidth={2.4} /></span>pagecraft</Link>
      <button type="button" className="landing-menu-toggle" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      <nav className={`landing-nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation"><a href="#about" onClick={closeMenu}>About</a><a href="#features" onClick={closeMenu}>Features</a><a href="#how-it-works" onClick={closeMenu}>How it works</a><Link className="landing-login" to="/login" onClick={closeMenu}>Log in</Link><Link className="landing-nav-cta" to="/register" onClick={closeMenu}>Get started <ArrowRight size={15} /></Link></nav>
    </header>

    <main>
      <section className="landing-hero"><div className="landing-hero-copy"><div className="landing-badge"><Sparkles size={14} /> Your work, in a better frame</div><h1>Make your work <span>easy to see.</span></h1><p>Build a portfolio that brings your projects, experience and point of view together. No code required.</p><div className="landing-hero-actions"><Link to="/register" className="landing-primary">Start building <ChevronRight size={17} /></Link><a href="#how-it-works" className="landing-secondary">See how it works</a></div><div className="landing-proof"><span><Check size={14} /> Start with a flexible canvas</span><span><Check size={14} /> Share when it is ready</span></div></div>
        <div className="landing-preview" aria-label="Illustration of the Pagecraft portfolio editor"><div className="landing-preview-chrome"><span className="landing-window-dots"><i /><i /><i /></span><span>Portfolio editor</span><span className="landing-preview-saved"><i />Saved</span></div><div className="landing-preview-content"><aside className="landing-preview-sidebar"><b>SECTIONS</b><span><Layers3 size={13} /> Introduction</span><span><Move size={13} /> Selected work</span><span><Sparkles size={13} /> Experience</span><span><Globe2 size={13} /> Contact</span><div className="landing-preview-add">+ Add section</div></aside><div className="landing-preview-canvas"><div className="landing-preview-page"><div className="landing-preview-nav"><i /> <span>Work&nbsp;&nbsp; About&nbsp;&nbsp; Contact</span></div><div className="landing-preview-hero"><div><span className="landing-preview-eyebrow">DESIGNER & CREATOR</span><b>Thoughtful work.<br /><em>Made with care.</em></b><i className="landing-preview-button">Explore selected work</i></div><span className="landing-preview-portrait" /></div><div className="landing-preview-work"><span /><span /><span /></div></div></div></div><div className="landing-preview-foot"><span>Live canvas</span><span>Desktop&nbsp;&nbsp; Tablet&nbsp;&nbsp; Mobile</span></div></div>
      </section>

      <section id="about" className="landing-about landing-section"><div className="landing-section-copy"><p className="landing-kicker">A HOME FOR YOUR WORK</p><h2>Your portfolio should feel like <span>you.</span></h2><p>Pagecraft gives you a simple place to shape your story. Add the sections you need, make them your own, and keep the content in an order that makes sense.</p></div><div className="landing-about-points"><article><span>01</span><div><h3>Start with what matters</h3><p>Bring together your introduction, projects, skills and experience.</p></div></article><article><span>02</span><div><h3>Make room for your style</h3><p>Adjust the visual tone without losing the content you have written.</p></div></article><article><span>03</span><div><h3>Share on your terms</h3><p>Keep editing as a draft, then publish when you are ready.</p></div></article></div></section>

      <section id="features" className="landing-features landing-section"><div className="landing-section-heading"><p className="landing-kicker">THE TOOLKIT</p><h2>Everything works together.</h2><p>A focused set of tools to go from a blank page to a portfolio you can share.</p></div><div className="landing-feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="landing-feature-card" key={title}><span className={`landing-feature-icon feature-tone-${index}`}><Icon size={19} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section id="how-it-works" className="landing-process landing-section"><div className="landing-process-heading"><p className="landing-kicker">A CLEAR STARTING POINT</p><h2>From first draft to shareable page.</h2></div><div className="landing-steps"><article><span>01</span><h3>Choose your sections</h3><p>Start from a flexible editor and add the blocks that tell your story.</p></article><article><span>02</span><h3>Shape the details</h3><p>Edit your content, rearrange sections and tune the visual theme.</p></article><article><span>03</span><h3>Publish when ready</h3><p>Review your page, then share its public link with your network.</p></article></div></section>

      <section className="landing-cta"><div><p className="landing-kicker">YOUR NEXT CHAPTER STARTS HERE</p><h2>Give your work a place to grow.</h2><p>Start with a draft. You can keep shaping it as your work evolves.</p></div><Link to="/register" className="landing-primary">Create your portfolio <ArrowRight size={16} /></Link></section>
    </main>

    <footer className="landing-footer"><div className="landing-footer-main"><div className="landing-footer-brand"><Link to="/" className="landing-brand"><span><Layers3 size={18} /></span>pagecraft</Link><p>A thoughtful workspace for building and sharing your portfolio.</p></div><div className="landing-footer-column"><h2>Product</h2><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#about">About Pagecraft</a></div><div className="landing-footer-column"><h2>Your account</h2><Link to="/login">Log in</Link><Link to="/register">Get started</Link></div></div><div className="landing-footer-bottom"><span>© {new Date().getFullYear()} Pagecraft</span><span>Built for the work you want to share.</span></div></footer>
  </div>;
}
