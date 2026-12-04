import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { hash, pathname } = useLocation();

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!hash) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, pathname]);

  return (
    <div className="app-shell">
      <div className="announcement-bar">
        <span>Le sport en mouvement</span>
        <span>Des essentiels pour chaque aventure <span aria-hidden="true">↗</span></span>
      </div>
      <header className="site-header">
        <nav className="site-nav" aria-label="Navigation principale">
          <Link to="/" className="brand-lockup" aria-label="Decathlon, accueil" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">D</span>
            <span className="brand-wordmark">DECATHLON<span>LE SPORT POUR TOUS</span></span>
          </Link>
          <div className={`nav-links${menuOpen ? ' is-open' : ''}`} id="primary-menu">
            <a href="/#catalog" onClick={closeMenu}>Explorer</a>
            <a href="/#hall" onClick={closeMenu}>La salle</a>
            <Link to="/about" onClick={closeMenu}>À propos</Link>
            <a className="nav-cta" href="/#catalog" onClick={closeMenu}>
              Trouver mon essentiel <span aria-hidden="true">↗</span>
            </a>
          </div>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </header>

      <div className="page-content">
        <Outlet />
      </div>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand-lockup" aria-label="Decathlon, accueil">
              <span className="brand-mark" aria-hidden="true">D</span>
              <span className="brand-wordmark">DECATHLON<span>LE SPORT POUR TOUS</span></span>
            </Link>
            <p>Le bon équipement pour vivre le sport à votre façon.</p>
          </div>
          <div className="footer-links">
            <span>À découvrir</span>
            <a href="/#catalog">La sélection</a>
            <a href="/#hall">La salle</a>
            <Link to="/about">À propos du projet</Link>
          </div>
          <a className="back-to-top" href="#root" aria-label="Retour en haut de page">
            Retour en haut <span aria-hidden="true">↑</span>
          </a>
        </div>
        <div className="footer-bottom">
          <span>© 2026 — Decathlon Smart Description</span>
          <span>Fait pour celles et ceux qui bougent.</span>
        </div>
      </footer>
    </div>
  );
}