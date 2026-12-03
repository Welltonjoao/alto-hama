export type FlavorId =
  | 'sweet-cream'
  | 'brulle'
  | 'mocha-lata'
  | 'abacate-lata'
  | 'frutos-vermelhos'
  | 'tropical-kwame';

export type HeroLayoutMode = 'centered-split' | 'editorial-mirror' | 'sunlit-center';

export type VesselModelType =
  | 'can-sweet'
  | 'cappuccino-brulle'
  | 'can-mocha'
  | 'can-avocado'
  | 'goblet-ruby'
  | 'pineapple';

export interface FlavorExperienceSpec {
  id: FlavorId;
  heroLayout: HeroLayoutMode;
  monumentWord: string;
  name: string;
  subtitle: string;
  origin: string;
  ingredientsLabel: string;
  extraction: string;
  priceAOA: number;
  themeColorHex: string;
  modelType: VesselModelType;
  rimLightHex: string;
  keyLightHex: string;
  ambientIntensity: number;
  isLightBg?: boolean;
}

export const FLAVOR_EXPERIENCES: FlavorExperienceSpec[] = [
  {
    id: 'sweet-cream',
    heroLayout: 'centered-split',
    monumentWord: 'ALTO HAMA',
    name: 'Sweet Cream na Lata',
    subtitle:
      'O ícone da Maianga: café frio de especialidade selado na nossa lata transparente reutilizável com cascata aveludada de sweet cream artesanal.',
    origin: 'Gostosas na Lata / Maianga, Luanda',
    ingredientsLabel: 'Cold Brew Huambo / Sweet Cream / Copo Lata Reutilizável',
    extraction: '18 h a Frio / Selado na Hora',
    priceAOA: 4500,
    themeColorHex: '#111615',
    modelType: 'can-sweet',
    rimLightHex: '#E0A458',
    keyLightHex: '#FFF3E0',
    ambientIntensity: 0.56,
  },
  {
    id: 'brulle',
    heroLayout: 'editorial-mirror',
    monumentWord: 'CARAMELO',
    name: 'Cappuccino Crosta Caramelizada',
    subtitle:
      'Espresso duplo do Planalto do Huambo sob microespuma densa e crosta dourada de açúcar demerara maçaricado ao momento.',
    origin: 'Quentinhas Assinatura / Alto Hama',
    ingredientsLabel: 'Arábica 1.720 m / Açúcar Maçaricado / Pires Turquesa',
    extraction: '9 bar / Crosta Brûlée Quente',
    priceAOA: 3800,
    themeColorHex: '#1B110B',
    modelType: 'cappuccino-brulle',
    rimLightHex: '#EA9A3E',
    keyLightHex: '#FFEBD2',
    ambientIntensity: 0.52,
  },
  {
    id: 'mocha-lata',
    heroLayout: 'centered-split',
    monumentWord: 'OKULIA',
    name: 'Iced Mocha & Caramelo Lata',
    subtitle:
      'Dupla camada marmoreada de cacau intenso, espresso frio e fios de caramelo salgado servida no copo lata reutilizável com gelo cristal.',
    origin: 'Gostosas de Autor / R. Kwame Nkrumah',
    ingredientsLabel: 'Cacau 70% / Espresso Frio / Caramelo Salgado',
    extraction: 'Dupla Camada / 3 °C / Lata 400 ml',
    priceAOA: 4700,
    themeColorHex: '#0C1E1B',
    modelType: 'can-mocha',
    rimLightHex: '#E29D52',
    keyLightHex: '#EAFBF8',
    ambientIntensity: 0.58,
  },
  {
    id: 'abacate-lata',
    heroLayout: 'sunlit-center',
    monumentWord: 'ABACATE',
    name: 'Gostosa de Abacate & Mel',
    subtitle:
      'Batido ultra-cremoso de abacate maduro das terras altas com mel puro e leite fresco gelado na lata transparente Alto Hama.',
    origin: 'Gostosas Naturais / Maianga',
    ingredientsLabel: 'Abacate Maduro / Mel Puro / Leite Gelado',
    extraction: 'Batido na Hora / 100% Natural',
    priceAOA: 4200,
    themeColorHex: '#ECE4D3',
    modelType: 'can-avocado',
    rimLightHex: '#2D6A4F',
    keyLightHex: '#FFFDF7',
    ambientIntensity: 0.76,
    isLightBg: true,
  },
  {
    id: 'frutos-vermelhos',
    heroLayout: 'editorial-mirror',
    monumentWord: 'VERMELHOS',
    name: 'Gostosa Frutos Vermelhos & Lima',
    subtitle:
      'Infusão viva e gelada de frutos vermelhos, hibisco e rodela de lima fresca servida em taça de cristal.',
    origin: 'Refrescos de Mesa / Escola Russa',
    ingredientsLabel: 'Frutos Vermelhos / Hibisco / Lima Fresca',
    extraction: 'Prensado a Frio / 3 °C',
    priceAOA: 3900,
    themeColorHex: '#230812',
    modelType: 'goblet-ruby',
    rimLightHex: '#FF5C82',
    keyLightHex: '#FFF0F4',
    ambientIntensity: 0.62,
  },
  {
    id: 'tropical-kwame',
    heroLayout: 'sunlit-center',
    monumentWord: 'TROPICAL',
    name: 'Sumo Tropical Kwame',
    subtitle:
      'Néctar luminoso de ananás maduro, manga e maracujá prensado ao momento com coroa de espuma natural.',
    origin: 'Sumos da Manhã / Alto Hama',
    ingredientsLabel: 'Ananás / Manga / Maracujá Fresco',
    extraction: 'Prensado na Hora / Sem Açúcar Adicionado',
    priceAOA: 3600,
    themeColorHex: '#F2E2BC',
    modelType: 'pineapple',
    rimLightHex: '#F0AE2C',
    keyLightHex: '#FFFDF5',
    ambientIntensity: 0.78,
    isLightBg: true,
  },
];

export type RoastProfileId = 'hama' | 'kondjo' | 'kwame';

export interface RoastLotSpec {
  id: RoastProfileId;
  lotCode: string;
  name: string;
  roastLevel: string;
  region: string;
  altitudeM: number;
  process: string;
  cuppingScore: number;
  roastTempC: number;
  price250gAOA: number;
  tastingNotes: string[];
  tinBodyHex: string;
  labelBgHex: string;
  labelInkHex: string;
  accentHex: string;
  beanHex: string;
  beanRoughness: number;
  description: string;
}

export const ROAST_LOTS: RoastLotSpec[] = [
  {
    id: 'hama',
    lotCode: 'COLHEITA MONTE HAMA · LONDUIMBALI',
    name: 'Monte Hama Altitude',
    roastLevel: 'Torra Média-Clara',
    region: 'Alto Hama, Província do Huambo',
    altitudeM: 1720,
    process: 'Lavado de Montanha',
    cuppingScore: 89.5,
    roastTempC: 204,
    price250gAOA: 14500,
    tastingNotes: ['Mel da Serra', 'Flor Cítrica', 'Amêndoa Doce'],
    tinBodyHex: '#131918',
    labelBgHex: '#FAF5EC',
    labelInkHex: '#141A19',
    accentHex: '#0F7A78',
    beanHex: '#5A331B',
    beanRoughness: 0.42,
    description:
      'Homenagem direta às encostas frescas de Alto Hama no Huambo: acidez elegante, doçura floral limpa e final sedoso.',
  },
  {
    id: 'kondjo',
    lotCode: 'BLEND ASSINATURA · OKULIA KONDJO',
    name: 'Blend Okulia Kondjo',
    roastLevel: 'Torra Média',
    region: 'Planalto Central & Kwanza Sul',
    altitudeM: 1480,
    process: 'Honey Natural',
    cuppingScore: 90.2,
    roastTempC: 210,
    price250gAOA: 15200,
    tastingNotes: ['Caramelo Queimado', 'Cacau Fino', 'Avelã'],
    tinBodyHex: '#17110D',
    labelBgHex: '#F3E7D3',
    labelInkHex: '#18110C',
    accentHex: '#C97E2B',
    beanHex: '#3B1E10',
    beanRoughness: 0.34,
    description:
      'O lote oficial das nossas Quentinhas e das latas Sweet Cream na Maianga: corpo aveludado e notas intensas de caramelo.',
  },
  {
    id: 'kwame',
    lotCode: 'TORRA BARISTA · MAIANGA',
    name: 'Espresso Kwame Intenso',
    roastLevel: 'Torra Escura',
    region: 'Seleção Robusta Fino & Arábica',
    altitudeM: 1180,
    process: 'Secagem Solar Lenta',
    cuppingScore: 88.0,
    roastTempC: 217,
    price250gAOA: 13400,
    tastingNotes: ['Chocolate 80%', 'Melaço', 'Especiarias'],
    tinBodyHex: '#0E1514',
    labelBgHex: '#182220',
    labelInkHex: '#FAF5EC',
    accentHex: '#E0A458',
    beanHex: '#231109',
    beanRoughness: 0.24,
    description:
      'Crema densa e persistente desenhada para expressos curtos, Iced Mocha e o nosso Cappuccino de Crosta Caramelizada.',
  },
];

export type MenuCategory = 'todos' | 'quentinhas' | 'gostosas' | 'pao' | 'potes';

export interface MenuItemSpec {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'todos'>;
  description: string;
  detail: string;
  prepMinutes: number;
  priceAOA: number;
}

export const MENU_ITEMS: MenuItemSpec[] = [
  // QUENTINHAS
  {
    id: 'cappuccino-brulle',
    name: 'Cappuccino c/ Crosta Caramelizada',
    category: 'quentinhas',
    description: 'A grande assinatura quente da casa: microespuma sedosa coberta com açúcar demerara maçaricado na hora.',
    detail: 'Assinatura Quentinha',
    prepMinutes: 4,
    priceAOA: 3800,
  },
  {
    id: 'espresso-altohama',
    name: 'Café Espresso Duplo Alto Hama',
    category: 'quentinhas',
    description: 'Extração precisa do Blend Okulia Kondjo com crema aveludada e notas de cacau e caramelo.',
    detail: 'Quentinha / 60 ml',
    prepMinutes: 2,
    priceAOA: 2400,
  },
  {
    id: 'latte-baunilha-quente',
    name: 'Latte Cremoso de Baunilha & Canela',
    category: 'quentinhas',
    description: 'Leite vaporizado a 63 °C sobre dose dupla de espresso com toque subtil de baunilha natural.',
    detail: 'Quentinha / 240 ml',
    prepMinutes: 3,
    priceAOA: 3500,
  },
  {
    id: 'mocha-artesanal-quente',
    name: 'Mocha Quente Cacau & Avelã',
    category: 'quentinhas',
    description: 'Ganache de chocolate negro fundida com café de especialidade e espuma cremosa.',
    detail: 'Quentinha / 240 ml',
    prepMinutes: 4,
    priceAOA: 3900,
  },

  // GOSTOSAS (COPO LATA REUTILIZÁVEL)
  {
    id: 'sweet-cream-lata',
    name: 'Sweet Cream na Lata (Assinatura)',
    category: 'gostosas',
    description: 'Cold brew extraído a frio coroado com creme doce artesanal no icónico copo lata reutilizável Alto Hama.',
    detail: 'Copo Lata 400 ml',
    prepMinutes: 3,
    priceAOA: 4500,
  },
  {
    id: 'sweet-cream-caramelo',
    name: 'Sweet Cream Caramelo Salgado (Lata)',
    category: 'gostosas',
    description: 'Versão indulgente com paredes da lata decoradas em caramelo artesanal, gelo cristal e sweet cream.',
    detail: 'Copo Lata 400 ml',
    prepMinutes: 3,
    priceAOA: 4800,
  },
  {
    id: 'iced-vanilla-lata',
    name: 'Iced Vanilla na Lata',
    category: 'gostosas',
    description: 'Espresso arrefecido sobre gelo, leite fresco e redução aromática de baunilha selados na lata da casa.',
    detail: 'Copo Lata 400 ml',
    prepMinutes: 3,
    priceAOA: 4400,
  },
  {
    id: 'iced-mocha-lata',
    name: 'Iced Mocha & Caramelo (Copo Lata)',
    category: 'gostosas',
    description: 'Cacau intenso, café frio e leite cremoso em camadas marmoreadas servidos no copo lata reutilizável.',
    detail: 'Copo Lata 400 ml',
    prepMinutes: 4,
    priceAOA: 4700,
  },
  {
    id: 'abacate-mel-lata',
    name: 'Gostosa de Abacate & Mel (Copo Lata)',
    category: 'gostosas',
    description: 'Batido cremoso de abacate selecionado com mel da serra, servido gelado na lata transparente.',
    detail: '100% Fruta / Lata',
    prepMinutes: 4,
    priceAOA: 4200,
  },
  {
    id: 'gostosa-frutos-vermelhos',
    name: 'Gostosa de Frutos Vermelhos & Lima',
    category: 'gostosas',
    description: 'Sumo antioxidante bem gelado de frutos vermelhos, flor de hibisco e lima fresca.',
    detail: 'Natural / 350 ml',
    prepMinutes: 3,
    priceAOA: 3900,
  },
  {
    id: 'sumo-tropical-kwame',
    name: 'Sumo Tropical Kwame',
    category: 'gostosas',
    description: 'Combinação solar prensada na hora de ananás, manga e maracujá fresco.',
    detail: '100% Fruta / 350 ml',
    prepMinutes: 3,
    priceAOA: 3600,
  },

  // PÃO... COM QUÊ? (BRUNCH & TOSTAS ABERTAS)
  {
    id: 'tosta-terra-fresca',
    name: 'Tosta Aberta Terra Fresca',
    category: 'pao',
    description: 'Pão rústico de sementes com creme de abacate, cogumelos salteados, bacon crocante e dois ovos estrelados.',
    detail: 'Estrela do Brunch',
    prepMinutes: 8,
    priceAOA: 6800,
  },
  {
    id: 'tosta-carne-rucula',
    name: 'Tosta de Carne Desfiada & Rúcula',
    category: 'pao',
    description: 'Fatias tostadas com carne tenra lentamente desfiada, pimentos assados, rúcula fresca e fio de maionese da casa.',
    detail: 'Pão... Com Quê?',
    prepMinutes: 9,
    priceAOA: 7200,
  },
  {
    id: 'waffle-benedict',
    name: 'Waffle Benedict c/ Bacon & Holandês',
    category: 'pao',
    description: 'Waffle artesanal dourado com fatias de bacon estaladiço, ovos escalfados, molho holandês aveludado e cebolinho.',
    detail: 'Brunch Indulgente',
    prepMinutes: 10,
    priceAOA: 7800,
  },
  {
    id: 'club-sandwich-maianga',
    name: 'Club Sandwich Maianga',
    category: 'pao',
    description: 'Pão de forma artesanal grelhado em triplo andar com frango tenro, compota de cebola caramelizada e azeitonas.',
    detail: 'Com Molho de Ervas',
    prepMinutes: 9,
    priceAOA: 7400,
  },
  {
    id: 'omelete-espanhola',
    name: 'Omelete Espanhola & Ovos c/ Bacon',
    category: 'pao',
    description: 'Omelete alta dourada com batata confitada, cebola doce e ervas finas, acompanhada de fatia rústica tostada.',
    detail: 'Feito na Hora',
    prepMinutes: 9,
    priceAOA: 6200,
  },

  // POTES, SALADAS & PASTELARIA
  {
    id: 'pote-iogurte-granola',
    name: 'Pote de Iogurte, Granola & Mel',
    category: 'potes',
    description: 'Camadas de iogurte natural cremoso, granola tostada na casa, fruta fresca da época e fio de mel.',
    detail: 'Potes da Manhã',
    prepMinutes: 4,
    priceAOA: 4600,
  },
  {
    id: 'salada-olivier',
    name: 'Salada Olivier Alto Hama',
    category: 'potes',
    description: 'Receita clássica cremosa e fresca preparada diariamente na nossa cozinha da Maianga.',
    detail: 'Clássico da Casa',
    prepMinutes: 5,
    priceAOA: 5900,
  },
  {
    id: 'pastelaria-bolo-dia',
    name: 'Fatia de Bolo Artesanal da Casa',
    category: 'potes',
    description: 'Bolo húmido saído da nossa pastelaria própria — ideal para acompanhar uma Quentinha ou Sweet Cream.',
    detail: 'Fornada Diária',
    prepMinutes: 2,
    priceAOA: 3800,
  },
];

export function formatAOA(value: number): string {
  return `${new Intl.NumberFormat('pt-AO').format(value)} AOA`;
}
