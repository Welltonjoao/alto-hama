import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Check, Receipt, X, Sparkles, Eye, Bike } from 'lucide-react';
import {
  MENU_ITEMS,
  formatAOA,
  type FlavorId,
  type MenuCategory,
  type MenuItemSpec,
} from '../data/catalog';
import { FloatingCoffeeField } from './FloatingCoffeeField';

export interface TrayEntry {
  id: string;
  name: string;
  option?: string;
  priceAOA: number;
  prepMinutes: number;
  qty: number;
}

type PairingMood = 'foco' | 'brunch' | 'tarde';
type PairingProfile = 'cremoso' | 'intenso' | 'frutado';
type ServiceMode = 'takeaway-lata' | 'mesa' | 'entrega-whatsapp' | 'apps-parceiras';

interface PairingRecommendation {
  title: string;
  baristaNote: string;
  drink: {
    id: string;
    flavorId: FlavorId;
    name: string;
    priceAOA: number;
    prepMinutes: number;
  };
  food: {
    id: string;
    name: string;
    priceAOA: number;
    prepMinutes: number;
  };
  totalAOA: number;
}

interface TicketResponse {
  ticketCode: string;
  modeLabel: string;
  formattedAOA: string;
  estMinutes: number;
  canCupIncluded: boolean;
  whatsappUrl: string;
}

interface MenuCounterProps {
  tray: TrayEntry[];
  mobileSheetOpen: boolean;
  onCloseMobileSheet: () => void;
  onAddItem: (item: {
    id: string;
    name: string;
    option?: string;
    priceAOA: number;
    prepMinutes: number;
  }) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClearTray: () => void;
  onJumpToFlavor: (flavorId: FlavorId) => void;
}

const CATEGORIES: Array<{ id: MenuCategory; label: string }> = [
  { id: 'todos', label: 'Toda a Carta' },
  { id: 'quentinhas', label: 'Quentinhas' },
  { id: 'gostosas', label: 'Gostosas (Copo Lata)' },
  { id: 'pao', label: 'Pão... Com Quê?' },
  { id: 'potes', label: 'Potes & Pastelaria' },
];

const MOOD_OPTS: Array<{ id: PairingMood; label: string }> = [
  { id: 'brunch', label: 'Brunch na Maianga' },
  { id: 'foco', label: 'Trabalhar Focado' },
  { id: 'tarde', label: 'Pausa da Tarde' },
];

const PROFILE_OPTS: Array<{ id: PairingProfile; label: string }> = [
  { id: 'cremoso', label: 'Doce & Cremoso' },
  { id: 'intenso', label: 'Intenso & Torrado' },
  { id: 'frutado', label: 'Leve & Frutado' },
];

const SERVICE_MODES: Array<{ id: ServiceMode; label: string }> = [
  { id: 'takeaway-lata', label: 'Takeaway Lata' },
  { id: 'mesa', label: 'Na Mesa' },
  { id: 'entrega-whatsapp', label: 'Entrega WhatsApp' },
  { id: 'apps-parceiras', label: 'Mano / Mamboo / Tupuca' },
];

const CLIENT_PAIRING_FALLBACK: Record<string, PairingRecommendation> = {
  'brunch:cremoso': {
    title: 'Brunch Assinatura Alto Hama',
    baristaNote:
      'O encontro favorito na Maianga: Cappuccino com crosta caramelizada estaladiça e Waffle Benedict com bacon e molho holandês.',
    drink: {
      id: 'cappuccino-brulle',
      flavorId: 'brulle',
      name: 'Cappuccino c/ Crosta Caramelizada',
      priceAOA: 3800,
      prepMinutes: 4,
    },
    food: {
      id: 'waffle-benedict',
      name: 'Waffle Benedict c/ Bacon & Holandês',
      priceAOA: 7800,
      prepMinutes: 10,
    },
    totalAOA: 11600,
  },
  'foco:cremoso': {
    title: 'Ritual Foco & Seda na Maianga',
    baristaNote:
      'Sweet Cream na nossa lata reutilizável mantém a energia estável durante horas de trabalho, acompanhado da tosta Terra Fresca.',
    drink: {
      id: 'sweet-cream-lata',
      flavorId: 'sweet-cream',
      name: 'Sweet Cream na Lata (Assinatura)',
      priceAOA: 4500,
      prepMinutes: 3,
    },
    food: {
      id: 'tosta-terra-fresca',
      name: 'Tosta Aberta Terra Fresca',
      priceAOA: 6800,
      prepMinutes: 8,
    },
    totalAOA: 11300,
  },
  'brunch:intenso': {
    title: 'Brunch Cacau & Terra Fresca',
    baristaNote:
      'Iced Mocha & Caramelo servido no copo lata reutilizável Alto Hama ao lado da Tosta Terra Fresca com abacate, cogumelos, bacon e ovos.',
    drink: {
      id: 'iced-mocha-lata',
      flavorId: 'mocha-lata',
      name: 'Iced Mocha & Caramelo (Copo Lata)',
      priceAOA: 4700,
      prepMinutes: 4,
    },
    food: {
      id: 'tosta-terra-fresca',
      name: 'Tosta Aberta Terra Fresca',
      priceAOA: 6800,
      prepMinutes: 8,
    },
    totalAOA: 11500,
  },
};

function optionsForCategory(cat: MenuItemSpec['category']): string[] {
  if (cat === 'quentinhas') return ['Leite Inteiro', 'Leite de Aveia'];
  if (cat === 'gostosas') return ['Copo Lata', 'Pouco Gelo'];
  if (cat === 'pao') return ['Na Mesa', 'Para Levar'];
  if (cat === 'potes') return ['Fresco na Hora', 'Takeaway'];
  return [];
}

export const MenuCounter: React.FC<MenuCounterProps> = ({
  tray,
  mobileSheetOpen,
  onCloseMobileSheet,
  onAddItem,
  onUpdateQty,
  onClearTray,
  onJumpToFlavor,
}) => {
  const [category, setCategory] = useState<MenuCategory>('todos');
  const [selectedOpts, setSelectedOpts] = useState<Record<string, string>>({});
  const [serviceMode, setServiceMode] = useState<ServiceMode>('takeaway-lata');
  const [ticket, setTicket] = useState<TicketResponse | null>(null);
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Node.js Sommelier de Café & Brunch state
  const [mood, setMood] = useState<PairingMood>('brunch');
  const [profile, setProfile] = useState<PairingProfile>('cremoso');
  const [pairing, setPairing] = useState<PairingRecommendation>(
    CLIENT_PAIRING_FALLBACK['brunch:cremoso']
  );
  const [pairingAddedFlash, setPairingAddedFlash] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/pairing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mood, profile }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Fallback'))))
      .then((data) => {
        if (!cancelled && data?.ok && data.drink && data.food) {
          setPairing(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPairing(
            CLIENT_PAIRING_FALLBACK[`${mood}:${profile}`] ||
              CLIENT_PAIRING_FALLBACK['brunch:cremoso']
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mood, profile]);

  const visibleItems = useMemo(
    () =>
      category === 'todos'
        ? MENU_ITEMS
        : MENU_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const totalAOA = useMemo(
    () => tray.reduce((sum, entry) => sum + entry.priceAOA * entry.qty, 0),
    [tray]
  );

  const totalCount = useMemo(() => tray.reduce((s, t) => s + t.qty, 0), [tray]);

  const estMinutes = useMemo(() => {
    if (tray.length === 0) return 0;
    const maxPrep = Math.max(...tray.map((t) => t.prepMinutes));
    return maxPrep + Math.max(0, totalCount - 1);
  }, [tray, totalCount]);

  const handleAddPairingDuo = useCallback(() => {
    onAddItem({
      id: pairing.drink.id,
      name: pairing.drink.name,
      option: 'Harmonização Barista',
      priceAOA: pairing.drink.priceAOA,
      prepMinutes: pairing.drink.prepMinutes,
    });
    onAddItem({
      id: pairing.food.id,
      name: pairing.food.name,
      option: 'Harmonização Barista',
      priceAOA: pairing.food.priceAOA,
      prepMinutes: pairing.food.prepMinutes,
    });
    setTicket(null);
    setPairingAddedFlash(true);
    window.setTimeout(() => setPairingAddedFlash(false), 1800);
  }, [onAddItem, pairing]);

  const handleConfirmOrder = async () => {
    if (tray.length === 0 || submittingTicket) return;
    setSubmittingTicket(true);
    try {
      const res = await fetch('/api/comanda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: tray, mode: serviceMode }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok) {
          setTicket(data);
          setSubmittingTicket(false);
          return;
        }
      }
      throw new Error('Local ticket fallback');
    } catch {
      const fallbackCode = `AH-${Math.floor(1000 + Math.random() * 8999)}`;
      const modeLabel =
        SERVICE_MODES.find((m) => m.id === serviceMode)?.label ?? 'Takeaway Lata';
      const lines = tray.map(
        (e) =>
          `- ${e.qty}x ${e.name}${e.option ? ` [${e.option}]` : ''} (${formatAOA(
            e.priceAOA * e.qty
          )})`
      );
      const msg = `Olá Alto Hama Café! Gostaria de confirmar a comanda *${fallbackCode}* (${modeLabel}):\n${lines.join(
        '\n'
      )}\nTotal: *${formatAOA(totalAOA)}*`;
      setTicket({
        ticketCode: fallbackCode,
        modeLabel,
        formattedAOA: formatAOA(totalAOA),
        estMinutes,
        canCupIncluded: serviceMode === 'takeaway-lata',
        whatsappUrl: `https://wa.me/244923613880?text=${encodeURIComponent(msg)}`,
      });
      setSubmittingTicket(false);
    }
  };

  const renderComandaBody = () => (
    <>
      <div className="sa-comanda-head">
        <div>
          <span className="sa-mono sa-comanda-tag">COMANDA DIGITAL · MAIANGA</span>
          <h3 className="sa-h3-sm">O seu pedido</h3>
        </div>
        {tray.length > 0 && (
          <button
            type="button"
            className="sa-text-link"
            onClick={() => {
              onClearTray();
              setTicket(null);
            }}
          >
            Limpar
          </button>
        )}
      </div>

      {/* Delivery & Table Channel Selector */}
      <div className="ah-mode-selector" role="group" aria-label="Modalidade de atendimento">
        {SERVICE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`ah-mode-chip ${serviceMode === m.id ? 'is-active' : ''}`}
            onClick={() => {
              setServiceMode(m.id);
              setTicket(null);
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {tray.length === 0 ? (
        <p className="sa-tray-empty">
          Adicione uma Quentinha, uma Gostosa em copo lata ou uma tosta aberta para emitir a sua comanda.
        </p>
      ) : (
        <>
          <ul className="sa-tray-items">
            {tray.map((entry) => (
              <li key={entry.id} className="sa-tray-item">
                <div>
                  <span className="sa-tray-item-name">{entry.name}</span>
                  <span className="sa-mono sa-tray-item-sub">
                    {entry.option ? `${entry.option} · ` : ''}
                    {entry.qty} × {formatAOA(entry.priceAOA)}
                  </span>
                </div>
                <div className="sa-qty-control">
                  <button
                    type="button"
                    className="sa-qty-btn"
                    onClick={() => {
                      onUpdateQty(entry.id, -1);
                      setTicket(null);
                    }}
                    aria-label={`Diminuir ${entry.name}`}
                  >
                    <Minus size={12} />
                  </button>
                  <span className="sa-mono">{entry.qty}</span>
                  <button
                    type="button"
                    className="sa-qty-btn"
                    onClick={() => {
                      onUpdateQty(entry.id, 1);
                      setTicket(null);
                    }}
                    aria-label={`Aumentar ${entry.name}`}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="sa-comanda-perforation" aria-hidden="true" />

          <div className="sa-tray-summary">
            <div className="sa-tray-summary-row">
              <span>Preparo estimado</span>
              <strong className="sa-mono">~{estMinutes} min</strong>
            </div>
            <div className="sa-tray-summary-row">
              <span>Canal</span>
              <span className="sa-mono" style={{ fontSize: '0.74rem' }}>
                {SERVICE_MODES.find((m) => m.id === serviceMode)?.label}
              </span>
            </div>
            <div className="sa-tray-summary-row sa-tray-total">
              <span>Total</span>
              <strong className="sa-mono">{formatAOA(totalAOA)}</strong>
            </div>
          </div>

          {ticket ? (
            <div className="sa-ticket-confirm" role="status">
              <div className="sa-ticket-confirm-head">
                <Check size={16} />
                <strong className="sa-mono">COMANDA {ticket.ticketCode} EMITIDA</strong>
              </div>
              <p>
                {ticket.modeLabel}
                {ticket.canCupIncluded ? ' · Inclui Copo Lata Reutilizável.' : '.'}
              </p>
              <a
                href={ticket.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sa-btn sa-btn--primary sa-btn--full"
                style={{ marginTop: '0.85rem' }}
              >
                Enviar ao WhatsApp (+244 923 613 880)
              </a>
            </div>
          ) : (
            <button
              type="button"
              className="sa-btn sa-btn--primary sa-btn--full"
              onClick={handleConfirmOrder}
              disabled={submittingTicket}
            >
              <Receipt size={16} />
              <span>{submittingTicket ? 'A gerar comanda...' : 'Emitir Comanda Alto Hama'}</span>
            </button>
          )}

          <div className="ah-comanda-partners sa-mono">
            <Bike size={13} />
            <span>Também disponível em Mano · Mamboo · Tupuca</span>
          </div>
        </>
      )}
    </>
  );

  return (
    <section id="menu" className="sa-band sa-band--dark sa-band--atmospheric">
      <FloatingCoffeeField variant="dark" />

      <div className="sa-wrap">
        <div className="sa-section-head sa-phi-split">
          <div>
            <p className="sa-eyebrow">Carta Alto Hama · Maianga</p>
            <h2 className="sa-h2">
              Quentinhas, Gostosas na lata, Pão... Com Quê? e Potes artesanais
            </h2>
          </div>
          <p className="sa-lead">
            Use o nosso Sommelier Barista para descobrir a harmonização ideal ou monte diretamente o
            seu pedido para mesa, takeaway em lata reutilizável ou entrega ao domicílio.
          </p>
        </div>

        {/* Interactive Node.js Barista Sommelier Box */}
        <div className="ah-sommelier-box" aria-label="Sommelier de Café e Brunch">
          <div className="ah-sommelier-controls">
            <div className="ah-sommelier-eyebrow sa-mono">
              <Sparkles size={14} />
              <span>SOMMELIER BARISTA · HARMONIZAÇÃO EM TEMPO REAL</span>
            </div>
            <div className="ah-sommelier-row">
              <span className="ah-sommelier-lbl sa-mono">1. O seu momento:</span>
              <div className="sa-opt-group">
                {MOOD_OPTS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`sa-opt-chip ${mood === m.id ? 'is-active' : ''}`}
                    onClick={() => setMood(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="ah-sommelier-row">
              <span className="ah-sommelier-lbl sa-mono">2. Perfil na chávena:</span>
              <div className="sa-opt-group">
                {PROFILE_OPTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`sa-opt-chip ${profile === p.id ? 'is-active' : ''}`}
                    onClick={() => setProfile(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ah-sommelier-result">
            <div className="ah-sommelier-head">
              <strong className="ah-sommelier-title">{pairing.title}</strong>
              <span className="sa-mono ah-sommelier-price">{formatAOA(pairing.totalAOA)}</span>
            </div>
            <p className="ah-sommelier-note">{pairing.baristaNote}</p>
            <div className="ah-sommelier-pair sa-mono">
              <span>• {pairing.drink.name}</span>
              <span>+ {pairing.food.name}</span>
            </div>
            <div className="ah-sommelier-actions">
              <button
                type="button"
                className="sa-add-btn"
                onClick={() => onJumpToFlavor(pairing.drink.flavorId)}
              >
                <Eye size={14} />
                <span>Inspecionar em 3D</span>
              </button>
              <button
                type="button"
                className="sa-btn sa-btn--primary ah-btn-compact"
                onClick={handleAddPairingDuo}
              >
                {pairingAddedFlash ? <Check size={14} /> : <Plus size={14} />}
                <span>{pairingAddedFlash ? 'Dupla Adicionada' : 'Adicionar Dupla'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean single-row horizontal-scroll filter strip */}
        <div className="sa-menu-filters cm-scroll-strip" role="tablist" aria-label="Categorias da carta">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`sa-filter-tab ${category === cat.id ? 'is-active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="sa-menu-layout">
          <div className="cm-ledger">
            {visibleItems.map((item) => {
              const opts = optionsForCategory(item.category);
              const chosenOpt = selectedOpts[item.id] || opts[0];
              const entryId = chosenOpt ? `${item.id}::${chosenOpt}` : item.id;
              const inTray = tray.find((t) => t.id === entryId);

              return (
                <article
                  key={item.id}
                  className={`cm-ledger-row ${inTray ? 'is-selected' : ''}`}
                >
                  <div className="sa-menu-card-top">
                    <div>
                      <div className="sa-menu-row-title">
                        <h3>{item.name}</h3>
                        <span className="sa-mono sa-menu-detail">{item.detail}</span>
                      </div>
                      <p className="sa-menu-desc">{item.description}</p>
                    </div>
                    <strong className="sa-mono sa-menu-price">{formatAOA(item.priceAOA)}</strong>
                  </div>

                  <div className="cm-ledger-foot">
                    {opts.length > 0 ? (
                      <div className="sa-opt-group" role="group" aria-label={`Opções para ${item.name}`}>
                        {opts.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className={`sa-opt-chip ${chosenOpt === opt ? 'is-active' : ''}`}
                            onClick={() =>
                              setSelectedOpts((prev) => ({ ...prev, [item.id]: opt }))
                            }
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="sa-mono sa-menu-detail">Pronto em {item.prepMinutes} min</span>
                    )}

                    {inTray ? (
                      <div className="sa-qty-control">
                        <button
                          type="button"
                          className="sa-qty-btn"
                          onClick={() => {
                            onUpdateQty(entryId, -1);
                            setTicket(null);
                          }}
                          aria-label={`Remover ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="sa-mono">{inTray.qty}</span>
                        <button
                          type="button"
                          className="sa-qty-btn"
                          onClick={() => {
                            onUpdateQty(entryId, 1);
                            setTicket(null);
                          }}
                          aria-label={`Adicionar mais ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="sa-add-btn"
                        onClick={() => {
                          onAddItem({
                            id: entryId,
                            name: item.name,
                            option: chosenOpt,
                            priceAOA: item.priceAOA,
                            prepMinutes: item.prepMinutes,
                          });
                          setTicket(null);
                        }}
                      >
                        <Plus size={14} />
                        <span>Pedir</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="sa-comanda-card sa-desktop-only" aria-label="Comanda Alto Hama">
            {renderComandaBody()}
          </aside>
        </div>
      </div>

      {/* Mobile Comanda Drawer triggered cleanly from Header */}
      {mobileSheetOpen && (
        <div
          className="sa-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Comanda móvel Alto Hama"
        >
          <div className="sa-drawer sa-comanda-sheet">
            <div className="sa-drawer-top">
              <span className="sa-mono sa-comanda-tag">COMANDA · ALTO HAMA</span>
              <button
                type="button"
                className="sa-icon-btn"
                onClick={onCloseMobileSheet}
                aria-label="Fechar comanda"
              >
                <X size={20} />
              </button>
            </div>
            <div className="sa-comanda-sheet-body">{renderComandaBody()}</div>
          </div>
        </div>
      )}
    </section>
  );
};
