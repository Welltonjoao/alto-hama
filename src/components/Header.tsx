import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandMark, AltoHamaWordmark } from './BrandMark';

export interface HouseStatusTelemetry {
  isOpen: boolean;
  shortBadge: string;
  scheduleToday: string;
  prepMinutesEstimate: number;
}

interface HeaderProps {
  trayCount: number;
  isLightHero?: boolean;
  houseStatus: HouseStatusTelemetry | null;
  onOpenTray: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  trayCount,
  isLightHero,
  houseStatus,
  onOpenTray,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 64);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#atelier', label: 'A Casa' },
    { href: '#menu', label: 'Carta & Sommelier' },
    { href: '#torra', label: 'Torra 3D' },
    { href: '#reservas', label: 'Reservas & Entrega' },
  ];

  const markVariant = isLightHero && !scrolled ? 'mono' : 'original';

  return (
    <>
      <header className={`sa-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="sa-header-inner">
          <a href="#topo" className="sa-brand" aria-label="Alto Hama Café, início">
            <BrandMark size={40} variant={markVariant} />
            <span className="sa-brand-text">
              <AltoHamaWordmark height={17} color="currentColor" />
              <span className="sa-brand-sub">Okulia Kondjo · Maianga</span>
            </span>
          </a>

          <nav className="sa-nav" aria-label="Navegação principal">
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="sa-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="sa-header-actions">
            {houseStatus && (
              <a
                href="#reservas"
                className="ah-live-badge sa-desktop-only"
                title={`Horário hoje na Maianga: ${houseStatus.scheduleToday}`}
              >
                <span className={`ah-live-dot ${houseStatus.isOpen ? 'is-open' : ''}`} aria-hidden="true" />
                <span className="sa-mono">{houseStatus.shortBadge}</span>
              </a>
            )}

            <button
              type="button"
              className="sa-tray-trigger"
              onClick={onOpenTray}
              aria-label={`Abrir comanda com ${trayCount} itens`}
            >
              <ShoppingBag size={15} />
              <span className="sa-desktop-only">Comanda</span>
              <span className="sa-mono sa-tray-count">{trayCount}</span>
            </button>

            <button
              type="button"
              className="sa-icon-btn sa-mobile-only"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="sa-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Menu Alto Hama">
          <div className="sa-drawer">
            <div className="sa-drawer-top">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                <BrandMark size={36} variant="gold" />
                <AltoHamaWordmark height={17} color="currentColor" />
              </div>
              <button
                type="button"
                className="sa-icon-btn"
                onClick={() => setMenuOpen(false)}
                aria-label="Fechar menu"
              >
                <X size={20} />
              </button>
            </div>

            {houseStatus && (
              <div className="ah-drawer-status sa-mono">
                <span className={`ah-live-dot ${houseStatus.isOpen ? 'is-open' : ''}`} />
                <span>{houseStatus.shortBadge} · Preparo ~{houseStatus.prepMinutesEstimate} min</span>
              </div>
            )}

            <nav className="sa-drawer-links">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="sa-drawer-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/design-system.html"
                className="sa-drawer-link"
                onClick={() => setMenuOpen(false)}
              >
                Design System
              </a>
            </nav>

            <div className="cm-drawer-foot sa-mono">
              <span>MAIANGA · EM FRENTE AO CAMPO DA ESCOLA RUSSA</span>
              <a href="tel:+244923613880" style={{ color: 'var(--accent)' }}>
                +244 923 613 880
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
