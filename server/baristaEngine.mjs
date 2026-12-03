/**
 * Alto Hama Café ("Okulia Kondjo" — Maianga, Luanda)
 * Shared Node.js Domain Engine powering both local Node server (server/index.mjs, Vite middleware)
 * and Vercel Node.js Serverless Functions (/api/status, /api/pairing, /api/comanda).
 */

export const ALTO_HAMA_META = {
  name: 'Alto Hama Café',
  motto: 'Okulia Kondjo',
  mottoMeaning: 'Sabor e acolhimento de casa — das terras altas do Huambo para a Maianga',
  phone: '+244923613880',
  phoneDisplay: '+244 923 613 880',
  whatsappDigits: '244923613880',
  instagram: 'https://www.instagram.com/altohamacafe/',
  website: 'https://www.altohama.com/',
  address: 'Maianga, em frente ao campo de futebol da Escola Russa — Rua do Prédio do Livro / R. Kwame Nkrumah, Luanda',
  deliveryPartners: ['WhatsApp Direto', 'Mano', 'Mamboo', 'Tupuca'],
};

/**
 * Computes real-time Maianga opening status in Africa/Luanda (WAT, UTC+1)
 * Schedule verified from altohama.com:
 * - Sun–Wed (0,1,2,3): 07:30 – 19:00
 * - Thu–Sat (4,5,6):   07:30 – 21:00
 */
export function computeHouseStatus(now = new Date()) {
  // Africa/Luanda is permanently UTC+1 (no DST)
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const luanda = new Date(utcMs + 3600_000);
  const day = luanda.getDay(); // 0 = Sun .. 6 = Sat
  const hours = luanda.getHours();
  const minutes = luanda.getMinutes();
  const totalMin = hours * 60 + minutes;

  const isLateDay = day === 4 || day === 5 || day === 6; // Thu, Fri, Sat
  const openMin = 7 * 60 + 30; // 07:30
  const closeMin = isLateDay ? 21 * 60 : 19 * 60; // 21:00 or 19:00
  const isOpen = totalMin >= openMin && totalMin < closeMin;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const closeStr = isLateDay ? '21:00' : '19:00';

  const peakHour = (hours >= 8 && hours <= 10) || (hours >= 12 && hours <= 14);
  const prepMinutesEstimate = isOpen ? (peakHour ? 7 : 4) : 5;

  const featuredLots = [
    'Monte Hama Altitude 1.720 m · Torra Média',
    'Blend Okulia Kondjo · Notas de Caramelo & Cacau',
    'Reserva Kwame Nkrumah · Extração Fria 18h',
  ];

  return {
    ok: true,
    isOpen,
    luandaTime: `${hh}:${mm}`,
    timezone: 'Africa/Luanda (WAT)',
    scheduleToday: `07:30 – ${closeStr}`,
    statusLabel: isOpen
      ? `Aberto agora na Maianga · até às ${closeStr}`
      : `Encerrado agora · abre às 07:30`,
    shortBadge: isOpen ? `Aberto · até ${closeStr}` : 'Abre 07:30 · Maianga',
    prepMinutesEstimate,
    dailyRoast: featuredLots[day % featuredLots.length],
    deliveryPartners: ALTO_HAMA_META.deliveryPartners,
  };
}

const PAIRING_MATRIX = {
  'foco:cremoso': {
    title: 'Ritual Foco & Seda na Maianga',
    baristaNote:
      'A doçura equilibrada do Sweet Cream na nossa lata reutilizável mantém a energia estável durante horas de trabalho, acompanhada pela frescura proteica da tosta Terra Fresca.',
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
  },
  'foco:intenso': {
    title: 'Ritual Kwame Espresso & Crosta',
    baristaNote:
      'Extração encorpada do Planalto do Huambo sob crosta de açúcar maçaricado na hora, harmonizada com a tosta rústica de carne desfiada e rúcula selvagem.',
    drink: {
      id: 'cappuccino-brulle',
      flavorId: 'brulle',
      name: 'Cappuccino c/ Crosta Caramelizada',
      priceAOA: 3800,
      prepMinutes: 4,
    },
    food: {
      id: 'tosta-carne-rucula',
      name: 'Tosta de Carne Desfiada & Rúcula',
      priceAOA: 7200,
      prepMinutes: 9,
    },
  },
  'foco:frutado': {
    title: 'Ritual Manhã Leve & Lúcida',
    baristaNote:
      'Frescura cítrica e antioxidante de frutos vermelhos gelados combinada com o Pote Artesanal de Iogurte, Granola & Mel.',
    drink: {
      id: 'gostosa-frutos-vermelhos',
      flavorId: 'frutos-vermelhos',
      name: 'Gostosa de Frutos Vermelhos & Lima',
      priceAOA: 3900,
      prepMinutes: 3,
    },
    food: {
      id: 'pote-iogurte-granola',
      name: 'Pote de Iogurte, Granola & Mel',
      priceAOA: 4600,
      prepMinutes: 4,
    },
  },
  'brunch:cremoso': {
    title: 'Brunch Assinatura Alto Hama',
    baristaNote:
      'O encontro favorito de fim de semana na Maianga: Cappuccino com crosta caramelizada estaladiça e o nosso Waffle Benedict com bacon e molho holandês.',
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
  },
  'brunch:intenso': {
    title: 'Brunch Cacau & Terra Fresca',
    baristaNote:
      'Iced Mocha & Caramelo servido no copo lata reutilizável Alto Hama ao lado da Tosta Terra Fresca com abacate, cogumelos, bacon e ovos estrelados.',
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
  },
  'brunch:frutado': {
    title: 'Brunch Solar da Escola Russa',
    baristaNote:
      'Sumo Tropical prensado na hora com espuma natural e o Club Sandwich Maianga com compota caseira de cebola caramelizada.',
    drink: {
      id: 'sumo-tropical-kwame',
      flavorId: 'tropical-kwame',
      name: 'Sumo Tropical Kwame',
      priceAOA: 3600,
      prepMinutes: 3,
    },
    food: {
      id: 'club-sandwich-maianga',
      name: 'Club Sandwich Maianga',
      priceAOA: 7400,
      prepMinutes: 9,
    },
  },
  'tarde:cremoso': {
    title: 'Pausa Cremosa na Lata',
    baristaNote:
      'Batido aveludado de abacate maduro e mel na lata transparente Alto Hama acompanhado de pastelaria artesanal do dia.',
    drink: {
      id: 'abacate-mel-lata',
      flavorId: 'abacate-lata',
      name: 'Gostosa de Abacate & Mel (Copo Lata)',
      priceAOA: 4200,
      prepMinutes: 4,
    },
    food: {
      id: 'pastelaria-bolo-dia',
      name: 'Fatia de Bolo Artesanal da Casa',
      priceAOA: 3800,
      prepMinutes: 2,
    },
  },
  'tarde:intenso': {
    title: 'Tarde Gelada Mocha & Club',
    baristaNote:
      'Dupla camada fria de cacau e espresso na lata Alto Hama para refrescar o fim de tarde em Luanda.',
    drink: {
      id: 'iced-mocha-lata',
      flavorId: 'mocha-lata',
      name: 'Iced Mocha & Caramelo (Copo Lata)',
      priceAOA: 4700,
      prepMinutes: 4,
    },
    food: {
      id: 'club-sandwich-maianga',
      name: 'Club Sandwich Maianga',
      priceAOA: 7400,
      prepMinutes: 9,
    },
  },
  'tarde:frutado': {
    title: 'Brisa Vermelha & Salada Olivier',
    baristaNote:
      'Infusão gelada de frutos vermelhos e lima fresca acompanhada da nossa clássica Salada Olivier cremosa.',
    drink: {
      id: 'gostosa-frutos-vermelhos',
      flavorId: 'frutos-vermelhos',
      name: 'Gostosa de Frutos Vermelhos & Lima',
      priceAOA: 3900,
      prepMinutes: 3,
    },
    food: {
      id: 'salada-olivier',
      name: 'Salada Olivier Alto Hama',
      priceAOA: 5900,
      prepMinutes: 5,
    },
  },
};

export function recommendPairing({ mood = 'brunch', profile = 'cremoso' } = {}) {
  const safeMood = ['foco', 'brunch', 'tarde'].includes(mood) ? mood : 'brunch';
  const safeProfile = ['cremoso', 'intenso', 'frutado'].includes(profile) ? profile : 'cremoso';
  const rec = PAIRING_MATRIX[`${safeMood}:${safeProfile}`] || PAIRING_MATRIX['brunch:cremoso'];
  return {
    ok: true,
    mood: safeMood,
    profile: safeProfile,
    ...rec,
    totalAOA: rec.drink.priceAOA + rec.food.priceAOA,
  };
}

export function generateComandaTicket(payload = {}) {
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const mode = ['mesa', 'takeaway-lata', 'entrega-whatsapp', 'apps-parceiras'].includes(payload.mode)
    ? payload.mode
    : 'takeaway-lata';

  const cleanItems = rawItems
    .filter((i) => i && typeof i.name === 'string' && Number(i.priceAOA) > 0 && Number(i.qty) > 0)
    .map((i) => ({
      id: String(i.id || i.name),
      name: String(i.name).slice(0, 90),
      option: i.option ? String(i.option).slice(0, 40) : undefined,
      priceAOA: Math.round(Number(i.priceAOA)),
      prepMinutes: Math.max(1, Math.round(Number(i.prepMinutes) || 4)),
      qty: Math.min(50, Math.max(1, Math.round(Number(i.qty)))),
    }));

  const totalAOA = cleanItems.reduce((acc, item) => acc + item.priceAOA * item.qty, 0);
  const totalCount = cleanItems.reduce((acc, item) => acc + item.qty, 0);
  const maxPrep = cleanItems.length > 0 ? Math.max(...cleanItems.map((i) => i.prepMinutes)) : 0;
  const estMinutes = cleanItems.length > 0 ? maxPrep + Math.max(0, totalCount - 1) : 0;

  const seed = Math.floor(1000 + ((Date.now() % 8999) + totalCount * 37) % 9000);
  const ticketCode = `AH-${seed}`;

  const modeLabels = {
    mesa: 'Consumo na Mesa (Maianga)',
    'takeaway-lata': 'Takeaway (Copo Lata Reutilizável Alto Hama)',
    'entrega-whatsapp': 'Entrega ao Domicílio via WhatsApp',
    'apps-parceiras': 'Pedido para Mano / Mamboo / Tupuca',
  };

  const formattedAOA = `${new Intl.NumberFormat('pt-AO').format(totalAOA)} AOA`;
  const lines = cleanItems.map(
    (e) => `- ${e.qty}x ${e.name}${e.option ? ` [${e.option}]` : ''} (${new Intl.NumberFormat('pt-AO').format(e.priceAOA * e.qty)} AOA)`
  );
  const waText = [
    `Olá Alto Hama Café! Gostaria de confirmar a comanda *${ticketCode}* (${modeLabels[mode]}):`,
    ...lines,
    `Total: *${formattedAOA}* · Preparo estimado: ~${estMinutes} min.`,
  ].join('\n');

  return {
    ok: true,
    ticketCode,
    mode,
    modeLabel: modeLabels[mode],
    totalAOA,
    formattedAOA,
    estMinutes,
    canCupIncluded: mode === 'takeaway-lata' || cleanItems.some((i) => i.name.toLowerCase().includes('lata')),
    whatsappUrl: `https://wa.me/${ALTO_HAMA_META.whatsappDigits}?text=${encodeURIComponent(waText)}`,
    deliveryApps: ['Mano', 'Mamboo', 'Tupuca'],
    createdAtIso: new Date().toISOString(),
  };
}
