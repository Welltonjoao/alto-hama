import React, { useState } from 'react';
import { Check, MapPin, Clock, Phone, Instagram, Bike, ExternalLink } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { FloatingCoffeeField } from './FloatingCoffeeField';

interface ConciergeFooterProps {
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onReplayIntro: () => void;
}

const RITUALS = [
  { id: 'foco-solo', title: 'Mesa de Trabalho & Foco', meta: 'Wi-Fi Estável / Tomadas / Café Frio' },
  { id: 'brunch-maianga', title: 'Brunch na Maianga', meta: 'Tostas Terra Fresca, Waffles & Latas' },
  { id: 'grupo-noite', title: 'Reunião & Fim de Tarde', meta: 'Qui–Sáb até às 21:00 / Amigos' },
];

const SLOTS = ['Dom–Qua 08:30', 'Dom–Qua 13:00', 'Qui–Sáb 10:30', 'Qui–Sáb 18:30'];
const GUESTS = ['1', '2', '4', '6+'];

const DIRECTIONS_HREF =
  'https://www.google.com/maps/dir//da+Maianga+em+frente+ao+campo+de+futebol+da+Escola+Russa,+Rua+do+pr%C3%A9dio+do+livro,+R.+Kwame+Nkrumah,+Luanda/';

export const ConciergeFooter: React.FC<ConciergeFooterProps> = ({
  reducedMotion,
  onToggleMotion,
  onReplayIntro,
}) => {
  const [ritual, setRitual] = useState(RITUALS[1].title);
  const [slot, setSlot] = useState(SLOTS[2]);
  const [guests, setGuests] = useState('2');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [passCode, setPassCode] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setPassCode(`AH-${Math.floor(1000 + Math.random() * 8999)}`);
  };

  const whatsappBookingHref = `https://wa.me/244923613880?text=${encodeURIComponent(
    `Olá Alto Hama Café! Gostaria de confirmar a reserva *${passCode ?? ''}*: ${ritual}, ${slot}, ${guests} lugares em nome de ${name} (${phone}).`
  )}`;

  return (
    <>
      {/* GRAND FINALE: MAIANGA TABLE CONCIERGE & MULTI-PLATFORM DELIVERY */}
      <section id="reservas" className="sa-band sa-band--dark sa-finale">
        <FloatingCoffeeField variant="dark" />

        <div className="sa-wrap">
          <div className="sa-finale-head">
            <p className="sa-eyebrow">Maianga · Em frente à Escola Russa</p>
            <h2 className="sa-h2 sa-h2--center">
              Reserve mesa para trabalhar ou reunir grupos — ou peça na lata em casa
            </h2>
          </div>

          {/* Official Delivery & Takeaway Strip */}
          <div className="ah-delivery-strip" aria-label="Canais de entrega e takeaway">
            <div className="ah-delivery-lead">
              <Bike size={18} />
              <div>
                <strong>Entregas ao Domicílio & Takeaway na Lata</strong>
                <span>Peça diretamente pelo nosso WhatsApp ou nas plataformas locais em Luanda</span>
              </div>
            </div>
            <div className="ah-delivery-pills sa-mono">
              <a
                href="https://wa.me/244923613880?text=Ol%C3%A1%20Alto%20Hama%20Caf%C3%A9!%20Gostaria%20de%20fazer%20um%20pedido%20para%20entrega%20/%20takeaway."
                target="_blank"
                rel="noopener noreferrer"
                className="ah-partner-pill ah-partner-pill--primary"
              >
                WhatsApp Direto
              </a>
              <span className="ah-partner-pill">Mano</span>
              <span className="ah-partner-pill">Mamboo</span>
              <span className="ah-partner-pill">Tupuca</span>
            </div>
          </div>

          <div className="sa-invite-stage sa-phi-split">
            {/* Left Interactive 3-Tap Concierge */}
            <div className="sa-invite-builder">
              {passCode ? (
                <div className="sa-collector-pass" role="status">
                  <div className="sa-pass-top">
                    <BrandMark size={46} variant="original" />
                    <div>
                      <span className="sa-mono sa-pass-code">PASSE DE MESA {passCode}</span>
                      <strong>Alto Hama Café · Okulia Kondjo</strong>
                    </div>
                  </div>

                  <div className="sa-pass-body">
                    <div className="sa-pass-confirm-row">
                      <Check size={16} />
                      <span>Mesa pré-reservada na Maianga para {name}</span>
                    </div>
                    <div className="sa-pass-grid">
                      <div>
                        <span className="sa-mono sa-pass-lbl">EXPERIÊNCIA</span>
                        <strong>{ritual}</strong>
                      </div>
                      <div>
                        <span className="sa-mono sa-pass-lbl">HORÁRIO</span>
                        <strong className="sa-mono">{slot}</strong>
                      </div>
                      <div>
                        <span className="sa-mono sa-pass-lbl">LUGARES</span>
                        <strong className="sa-mono">{guests} pessoas</strong>
                      </div>
                    </div>
                    <a
                      href={whatsappBookingHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sa-btn sa-btn--primary sa-btn--full"
                      style={{ marginTop: '1.25rem' }}
                    >
                      Confirmar pelo WhatsApp (+244 923 613 880)
                    </a>
                  </div>

                  <div className="sa-pass-foot">
                    <span className="sa-mono">MAIANGA · R. DO PRÉDIO DO LIVRO</span>
                    <button
                      type="button"
                      className="sa-text-link"
                      onClick={() => {
                        setPassCode(null);
                        setName('');
                        setPhone('');
                      }}
                    >
                      Alterar reserva
                    </button>
                  </div>
                </div>
              ) : (
                <form className="sa-invite-form" onSubmit={handleSubmit}>
                  <div className="sa-step-block">
                    <span className="sa-mono sa-step-lbl">Escolha a experiência na Maianga</span>
                    <div className="sa-ritual-grid">
                      {RITUALS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className={`sa-ritual-card ${ritual === r.title ? 'is-active' : ''}`}
                          onClick={() => setRitual(r.title)}
                        >
                          <strong>{r.title}</strong>
                          <span className="sa-mono">{r.meta}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sa-step-row">
                    <div className="sa-step-block">
                      <span className="sa-mono sa-step-lbl">Horário</span>
                      <div className="sa-slot-pills">
                        {SLOTS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            className={`sa-slot-pill ${slot === s ? 'is-active' : ''}`}
                            onClick={() => setSlot(s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sa-step-block">
                      <span className="sa-mono sa-step-lbl">Lugares</span>
                      <div className="sa-slot-pills">
                        {GUESTS.map((g) => (
                          <button
                            key={g}
                            type="button"
                            className={`sa-slot-pill ${guests === g ? 'is-active' : ''}`}
                            onClick={() => setGuests(g)}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sa-field-row">
                    <div className="sa-field">
                      <label htmlFor="ah-name">O seu nome</label>
                      <input
                        id="ah-name"
                        type="text"
                        required
                        minLength={2}
                        placeholder="Ex.: Carícia Adriano"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="sa-field">
                      <label htmlFor="ah-phone">Telefone / WhatsApp</label>
                      <input
                        id="ah-phone"
                        type="tel"
                        required
                        placeholder="+244 923 000 000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <button type="submit" className="sa-btn sa-btn--primary sa-btn--full">
                    Emitir Passe de Mesa ({slot})
                  </button>
                </form>
              )}
            </div>

            {/* Right Real Alto Hama House Card */}
            <aside className="sa-house-card">
              <div className="sa-house-photo ah-house-photo">
                <img
                  src="/images/placa-noite.jpg"
                  alt="Placa suspensa em ferro forjado do Alto Hama Okulia Kondjo ao entardecer na Maianga"
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: 'center 32%' }}
                />
              </div>
              <div className="sa-house-meta">
                <div className="sa-visit-fact">
                  <MapPin size={16} />
                  <div>
                    <strong>Alto Hama Café · Maianga</strong>
                    <span>
                      Em frente ao campo de futebol da Escola Russa · Rua do Prédio do Livro / R.
                      Kwame Nkrumah, Luanda
                    </span>
                    <a
                      href={DIRECTIONS_HREF}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ah-inline-ext sa-mono"
                    >
                      <span>Abrir Direções no Google Maps</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Clock size={16} />
                  <div>
                    <strong>Horário Oficial</strong>
                    <span>Dom a Qua: 07:30 – 19:00 · Qui a Sáb: 07:30 – 21:00</span>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Phone size={16} />
                  <div>
                    <strong>Telefone & WhatsApp Direto</strong>
                    <a
                      href="tel:+244923613880"
                      className="sa-mono"
                      style={{ fontSize: 'var(--text-xs)', color: 'var(--accent)' }}
                    >
                      +244 923 613 880
                    </a>
                  </div>
                </div>
                <div className="sa-visit-fact">
                  <Instagram size={16} />
                  <div>
                    <strong>Instagram & Website</strong>
                    <div className="ah-social-links sa-mono">
                      <a
                        href="https://www.instagram.com/altohamacafe/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        @altohamacafe
                      </a>
                      <span>·</span>
                      <a
                        href="https://www.altohama.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        altohama.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* MONUMENTAL COUTURE CLOSING FOOTER */}
      <footer className="sa-footer">
        <div className="sa-wrap">
          <div className="sa-footer-monument" aria-hidden="true">
            ALTO HAMA
          </div>

          <div className="sa-footer-bar">
            <div className="sa-footer-brand-mini">
              <BrandMark size={36} variant="gold" />
              <span className="sa-mono">MAIANGA · R. KWAME NKRUMAH / ESCOLA RUSSA, LUANDA</span>
            </div>

            <div className="sa-footer-btn-group">
              <button type="button" className="sa-footer-ctrl" onClick={onToggleMotion}>
                {reducedMotion ? 'Ativar 3D' : 'Reduzir animações'}
              </button>
              <button type="button" className="sa-footer-ctrl" onClick={onReplayIntro}>
                Rever abertura
              </button>
              <a href="/design-system.html" className="sa-footer-ctrl">
                Design System
              </a>
              <a href="/404.html" className="sa-footer-ctrl">
                404
              </a>
            </div>

            <a
              href="https://www.organicmidia.art/"
              target="_blank"
              rel="noopener noreferrer"
              className="sa-organic-seal"
            >
              engineered by <strong>Organic</strong>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
