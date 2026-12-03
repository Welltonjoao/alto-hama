import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { FLAVOR_EXPERIENCES, formatAOA, type FlavorId, type RoastLotSpec } from './data/catalog';
import { CalligraphicPreloader } from './components/BrandMark';
import { Header, type HouseStatusTelemetry } from './components/Header';
import { Hero3DScene } from './components/Hero3DScene';
import { EditorialAtelier } from './components/EditorialAtelier';
import { MenuCounter, type TrayEntry } from './components/MenuCounter';
import { RoastConfigurator3D } from './components/RoastConfigurator3D';
import { ConciergeFooter } from './components/ConciergeFooter';

const HERO_BG_GRADIENTS: Record<FlavorId, string> = {
  'sweet-cream': 'radial-gradient(circle at 50% 42%, #243330 0%, #111615 70%)',
  brulle: 'radial-gradient(circle at 50% 42%, #482712 0%, #1b110b 70%)',
  'mocha-lata': 'radial-gradient(circle at 50% 42%, #173d36 0%, #0c1e1b 70%)',
  'abacate-lata': 'radial-gradient(circle at 50% 42%, #fbf7ee 0%, #ece4d3 70%)',
  'frutos-vermelhos': 'radial-gradient(circle at 50% 42%, #59132b 0%, #230812 70%)',
  'tropical-kwame': 'radial-gradient(circle at 50% 42%, #fff8e6 0%, #f2e2bc 70%)',
};

function computeLocalLuandaStatus(): HouseStatusTelemetry {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const luanda = new Date(utcMs + 3600_000);
  const day = luanda.getDay();
  const totalMin = luanda.getHours() * 60 + luanda.getMinutes();
  const isLateDay = day === 4 || day === 5 || day === 6;
  const closeStr = isLateDay ? '21:00' : '19:00';
  const isOpen = totalMin >= 450 && totalMin < (isLateDay ? 1260 : 1140);
  return {
    isOpen,
    shortBadge: isOpen ? `Aberto · até ${closeStr}` : 'Abre 07:30 · Maianga',
    scheduleToday: `07:30 – ${closeStr}`,
    prepMinutesEstimate: isOpen ? 5 : 4,
  };
}

export const App: React.FC = () => {
  const [flavorIdx, setFlavorIdx] = useState<number>(0);
  // Single atomic display state synced to the exact 3D peak-spin transformation frame
  const [displayState, setDisplayState] = useState<{
    idx: number;
    prevId: FlavorId;
    epoch: number;
  }>({
    idx: 0,
    prevId: FLAVOR_EXPERIENCES[0].id,
    epoch: 0,
  });
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    () => window.localStorage.getItem('ah-reduced-motion') === 'true'
  );
  const [preloaderVisible, setPreloaderVisible] = useState<boolean>(true);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [mobileComandaOpen, setMobileComandaOpen] = useState<boolean>(false);
  const [houseStatus, setHouseStatus] = useState<HouseStatusTelemetry>(() =>
    computeLocalLuandaStatus()
  );

  // Viewport & visibility tracking: 3D rotation auto-advances ONLY while user is viewing Hero!
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const [heroInView, setHeroInView] = useState<boolean>(true);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [isDragging3D, setIsDragging3D] = useState<boolean>(false);
  const [turnResetEpoch, setTurnResetEpoch] = useState<number>(0);

  const [tray, setTray] = useState<TrayEntry[]>([
    {
      id: 'sweet-cream-lata::Copo Lata',
      name: 'Sweet Cream na Lata (Assinatura)',
      option: 'Copo Lata',
      priceAOA: 4500,
      prepMinutes: 3,
      qty: 1,
    },
  ]);

  // Live Node.js /api/status sync
  useEffect(() => {
    let active = true;
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.ok) {
          setHouseStatus({
            isOpen: Boolean(data.isOpen),
            shortBadge: data.shortBadge,
            scheduleToday: data.scheduleToday,
            prepMinutesEstimate: Number(data.prepMinutesEstimate) || 5,
          });
        }
      })
      .catch(() => {
        /* client Luanda WAT fallback remains active */
      });
    return () => {
      active = false;
    };
  }, []);

  const targetFlavor = FLAVOR_EXPERIENCES[flavorIdx];
  const activeFlavor = FLAVOR_EXPERIENCES[displayState.idx];

  const commitDisplayIdx = useCallback((idx: number) => {
    setDisplayState((prev) => {
      if (prev.idx === idx) return prev;
      return {
        idx,
        prevId: FLAVOR_EXPERIENCES[prev.idx].id,
        epoch: prev.epoch + 1,
      };
    });
  }, []);

  const handleTransformPeak = useCallback(
    (peakFlavorId: FlavorId) => {
      const idx = FLAVOR_EXPERIENCES.findIndex((f) => f.id === peakFlavorId);
      if (idx >= 0) commitDisplayIdx(idx);
    },
    [commitDisplayIdx]
  );

  // Guaranteed wall-clock sync fallback (535ms = exact SPIN_PEAK_P)
  useEffect(() => {
    if (flavorIdx === displayState.idx) return;
    if (reducedMotion || !heroInView) {
      commitDisplayIdx(flavorIdx);
      return;
    }
    const t = window.setTimeout(() => commitDisplayIdx(flavorIdx), 535);
    return () => window.clearTimeout(t);
  }, [flavorIdx, displayState.idx, reducedMotion, heroInView, commitDisplayIdx]);

  useEffect(() => {
    document.documentElement.setAttribute('data-flavor', activeFlavor.id);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', activeFlavor.themeColorHex);
  }, [activeFlavor]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', reducedMotion ? 'reduced' : 'full');
    window.localStorage.setItem('ah-reduced-motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    const el = heroSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.45 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const stepFlavor = useCallback((dir: 1 | -1, isManual = false) => {
    setDirection(dir);
    setFlavorIdx((prev) => (prev + dir + FLAVOR_EXPERIENCES.length) % FLAVOR_EXPERIENCES.length);
    if (isManual) setTurnResetEpoch((n) => n + 1);
  }, []);

  const handleJumpToFlavor = useCallback(
    (targetId: FlavorId) => {
      const idx = FLAVOR_EXPERIENCES.findIndex((f) => f.id === targetId);
      if (idx >= 0) {
        setDirection(1);
        setFlavorIdx(idx);
        setTurnResetEpoch((n) => n + 1);
      }
      document.getElementById('topo')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion]
  );

  const canAutoTurn =
    heroInView &&
    tabVisible &&
    !isDragging3D &&
    !preloaderVisible &&
    !mobileComandaOpen &&
    !reducedMotion;

  const handleCompleteFullTurn = useCallback(() => {
    stepFlavor(1, false);
  }, [stepFlavor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') stepFlavor(1, true);
      if (e.key === 'ArrowLeft') stepFlavor(-1, true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepFlavor]);

  const handleAddItem = useCallback(
    (item: { id: string; name: string; option?: string; priceAOA: number; prepMinutes: number }) => {
      setTray((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) => (p.id === item.id ? { ...p, qty: p.qty + 1 } : p));
        }
        return [...prev, { ...item, qty: 1 }];
      });
    },
    []
  );

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setTray((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0)
    );
  }, []);

  const handleAddLotToTray = useCallback(
    (lot: RoastLotSpec) => {
      handleAddItem({
        id: `lata-${lot.id}`,
        name: `Lata 250g ${lot.name}`,
        option: 'Grão / Moído',
        priceAOA: lot.price250gAOA,
        prepMinutes: 2,
      });
    },
    [handleAddItem]
  );

  const handleOpenTray = () => {
    if (window.innerWidth < 980) {
      setMobileComandaOpen(true);
    } else {
      document.getElementById('menu')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleOrderCurrentFlavor = () => {
    handleAddItem({
      id: activeFlavor.id,
      name: activeFlavor.name,
      option: activeFlavor.modelType.startsWith('can-') ? 'Copo Lata' : 'Assinatura',
      priceAOA: activeFlavor.priceAOA,
      prepMinutes: 3,
    });
    if (window.innerWidth < 980) {
      setMobileComandaOpen(true);
    } else {
      document.getElementById('menu')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const trayCount = tray.reduce((sum, item) => sum + item.qty, 0);

  const handleTouchDragChange = useCallback((dragging: boolean) => {
    setIsDragging3D(dragging);
    if (!dragging) {
      setTurnResetEpoch((n) => n + 1);
    }
  }, []);

  return (
    <div id="topo" className="sa-app" data-flavor={activeFlavor.id}>
      <a href="#conteudo" className="sa-skip-link">
        Saltar para o conteúdo principal
      </a>

      <CalligraphicPreloader
        visible={preloaderVisible}
        sceneReady={sceneReady}
        reducedMotion={reducedMotion}
        onComplete={() => setPreloaderVisible(false)}
      />

      <Header
        trayCount={trayCount}
        isLightHero={activeFlavor.isLightBg}
        houseStatus={houseStatus}
        onOpenTray={handleOpenTray}
      />

      <main id="conteudo">
        {/* ACT I: DEAD-CENTERED 3D HERO WITH REUSABLE CAN-CUP & BRÛLÉE CAPPUCCINO */}
        <section
          ref={heroSectionRef}
          className="sa-hero"
          data-hero-layout={activeFlavor.heroLayout}
          aria-label="Descoberta 3D de Bebidas Alto Hama Café"
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') setIsDragging3D(true);
          }}
          onPointerUp={(e) => {
            if (e.pointerType === 'mouse') {
              setIsDragging3D(false);
              setTurnResetEpoch((n) => n + 1);
            }
          }}
          onPointerCancel={() => setIsDragging3D(false)}
        >
          {/* GPU-composited dual-layer backdrop dissolve */}
          <div
            className="cm-hero-bg-layer"
            style={{ background: HERO_BG_GRADIENTS[displayState.prevId] }}
            aria-hidden="true"
          />
          <div
            key={`bg-${displayState.epoch}`}
            className={`cm-hero-bg-layer ${displayState.epoch > 0 ? 'cm-hero-bg-layer--fade-in' : ''}`}
            style={{ background: HERO_BG_GRADIENTS[activeFlavor.id] }}
            aria-hidden="true"
          />

          <div className="sa-hero-monument" aria-hidden="true">
            <span key={activeFlavor.id} className="sa-monument-word">
              {activeFlavor.monumentWord}
            </span>
          </div>

          <Hero3DScene
            flavor={targetFlavor}
            displayFlavor={activeFlavor}
            direction={direction}
            heroInView={heroInView}
            canAutoTurn={canAutoTurn}
            turnResetEpoch={turnResetEpoch}
            reducedMotion={reducedMotion}
            onSceneReady={() => setSceneReady(true)}
            onCompleteTurn={handleCompleteFullTurn}
            onTransformPeak={handleTransformPeak}
            onTouchDragChange={handleTouchDragChange}
          />

          {/* Soft Quiet Museum Caption */}
          <div className="cm-hero-caption-layer">
            <div className="sa-wrap cm-hero-caption-wrap">
              <div key={`copy-${activeFlavor.id}`} className="cm-hero-whisper">
                <span className="sa-mono cm-whisper-origin">{activeFlavor.origin}</span>
                <h1 className="cm-whisper-title">{activeFlavor.name}</h1>
                <p className="cm-whisper-note">{activeFlavor.subtitle}</p>
              </div>
            </div>
          </div>

          {/* Petite Elegant Centered Bottom Control Cluster (< · + Pedir · >) */}
          <div className="cm-hero-controls-dock">
            <div className="cm-hero-dashes" aria-hidden="true">
              {FLAVOR_EXPERIENCES.map((f, idx) => (
                <span
                  key={f.id}
                  className={`cm-hero-dash ${idx === displayState.idx ? 'is-active' : ''}`}
                />
              ))}
            </div>

            <div className="cm-hero-pill-bar">
              <button
                type="button"
                className="cm-mini-arrow"
                onClick={() => stepFlavor(-1, true)}
                aria-label="Bebida anterior"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                className="cm-mini-order-btn"
                onClick={handleOrderCurrentFlavor}
              >
                <Plus size={13} />
                <span>Pedir</span>
                <span className="cm-mini-sep" aria-hidden="true">·</span>
                <span className="sa-mono">{formatAOA(activeFlavor.priceAOA)}</span>
              </button>

              <button
                type="button"
                className="cm-mini-arrow"
                onClick={() => stepFlavor(1, true)}
                aria-label="Próxima bebida"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* ACT II: MAIANGA EDITORIAL LOOKBOOK */}
        <EditorialAtelier />

        {/* ACT III: BARISTA SOMMELIER & DIGITAL COMANDA */}
        <MenuCounter
          tray={tray}
          mobileSheetOpen={mobileComandaOpen}
          onCloseMobileSheet={() => setMobileComandaOpen(false)}
          onAddItem={handleAddItem}
          onUpdateQty={handleUpdateQty}
          onClearTray={() => setTray([])}
          onJumpToFlavor={handleJumpToFlavor}
        />

        {/* ACT IV: 360° ROAST TIN CONFIGURATOR */}
        <RoastConfigurator3D reducedMotion={reducedMotion} onAddLotToTray={handleAddLotToTray} />

        {/* ACT V: MAIANGA CONCIERGE & DELIVERY CHANNELS */}
        <ConciergeFooter
          reducedMotion={reducedMotion}
          onToggleMotion={() => setReducedMotion((m) => !m)}
          onReplayIntro={() => {
            window.scrollTo({ top: 0, behavior: 'auto' });
            setPreloaderVisible(true);
          }}
        />
      </main>
    </div>
  );
};

export default App;
