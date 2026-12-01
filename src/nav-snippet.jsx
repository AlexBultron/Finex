function Dropdown({ label, items, inline = false }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const timer = useRef(null);
  const canHover = () => !inline && typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (min-width: 761px)').matches;

  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hideSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 140); };

  useEffect(() => {
    // Click/tap outside or Escape closes it
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(timer.current); document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  return <div
    ref={wrapRef}
    className={`nav-dropdown ${open ? 'open' : ''}`}
    onMouseEnter={() => canHover() && show()}
    onMouseLeave={() => canHover() && hideSoon()}
    onBlur={(e) => { if (!wrapRef.current.contains(e.relatedTarget)) setOpen(false); }}
  >
    <button className={`nav-link ${open ? 'active' : ''}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
      {label}<ChevronDown className="nav-chevron" size={13} strokeWidth={1.8}/>
    </button>
    <div className="dropdown-panel" role="menu">
      {items.map(item => {
        const it = typeof item === 'string' ? { label: item, href: '#library' } : item;
        return <a href={it.href} role="menuitem" key={it.label} onClick={() => setOpen(false)}>{it.label}<ArrowUpRight size={13}/></a>;
      })}
    </div>
  </div>;
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const headerRef = useRef(null);
  const compact = scrolled || narrow; // compact = logo + burger, menu lives in the panel

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Close the menu when changing page, when switching between layouts, on Escape, or on an outside tap
  useEffect(() => { setOpen(false); }, [compact, scrolled]);
  useEffect(() => {
    const close = () => setOpen(false);
    const onDown = (e) => { if (headerRef.current && !headerRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('hashchange', close);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', close);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return <header ref={headerRef} className={`topbar ${scrolled ? 'scrolled' : ''} ${compact ? 'compact' : ''} ${open ? 'menu-open' : ''}`}>
    <div className="nav-inner">
      <Brand />
      <div className="nav-collapse" id="nav-collapse" onClick={(e) => { if (e.target.closest('a')) setOpen(false); }}>
        <nav className="nav-menu" aria-label="Main">
          <a className="nav-link" href="#/">Home</a>
          <Dropdown inline={compact} label="Services" items={[{ label: 'Business Expansion Loans', href: '#/business-expansion-loans' }, { label: 'MSMEs', href: '#/msme-financing' }, { label: 'Corporate', href: '#/corporate-financing' }]}/>
          <Dropdown inline={compact} label="About" items={[{ label: 'FAQ', href: '#/faq' }, { label: 'Terms and Conditions', href: '#/terms' }, { label: 'Privacy Policy', href: '#/privacy' }]}/>
          <a className="nav-link" href="#/loan-calculator">Loan Calculator</a>
        </nav>
        <div className="nav-right">
          <SocialButtons className="nav-social"/>
          <a className="signup" href="#/contact">Contact Us</a>
        </div>
      </div>
      <button className="mobile-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="nav-collapse" onClick={() => setOpen((o) => !o)}>
        {open ? <X size={22}/> : <Menu size={22}/>}
      </button>
    </div>
  </header>;
}