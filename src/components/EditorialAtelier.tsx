import React from 'react';
import { ArrowDownRight, Sparkles, Wifi, PackageCheck } from 'lucide-react';
import { MONTE_HAMA_PEAK_PATH, MONTE_HAMA_VIEWBOX } from '../data/altoHamaLogoPaths';

export const EditorialAtelier: React.FC = () => {
  return (
    <section id="atelier" className="sa-band sa-band--paper cm-lookbook ah-lookbook">
      {/* Subtle Haven-inspired Monte Hama topographic contour line */}
      <div className="ah-topo-watermark" aria-hidden="true">
        <svg viewBox={MONTE_HAMA_VIEWBOX} fill="none">
          <path d={MONTE_HAMA_PEAK_PATH} fill="currentColor" />
        </svg>
      </div>

      <div className="sa-wrap">
        <div className="sa-section-head sa-phi-split">
          <div>
            <p className="sa-eyebrow">A Nossa Casa · Maianga, Luanda</p>
            <h2 className="sa-h2">
              Cafés de autor em lata reutilizável, brunch artesanal e espírito Okulia Kondjo
            </h2>
          </div>
          <p className="sa-lead">
            Em frente ao campo da Escola Russa, entre a Rua do Prédio do Livro e a Kwame Nkrumah, o
            Alto Hama une a herança cafeeira das terras altas do Huambo a um espaço acolhedor para
            trabalhar focado, reunir amigos ou levar a sua Gostosa na lata.
          </p>
        </div>

        {/* House Pillars Strip */}
        <div className="ah-pillars-strip" aria-label="Destaques da casa">
          <div className="ah-pillar-item">
            <PackageCheck size={16} />
            <div>
              <strong>Copo Lata Reutilizável</strong>
              <span>Bebidas geladas seladas na hora com a marca Monte Hama</span>
            </div>
          </div>
          <div className="ah-pillar-item">
            <Sparkles size={16} />
            <div>
              <strong>Crosta Caramelizada & Tostas</strong>
              <span>Cappuccino maçaricado ao momento e pão rústico Terra Fresca</span>
            </div>
          </div>
          <div className="ah-pillar-item">
            <Wifi size={16} />
            <div>
              <strong>Foco Solo, Grupos & Delivery</strong>
              <span>Mesas confortáveis na Maianga + WhatsApp, Mano, Mamboo e Tupuca</span>
            </div>
          </div>
        </div>

        {/* SPREAD 1: Architecture & Interior Duo (Exact native proportions: 16:14 Salão + 3:4 Fachada) */}
        <div className="cm-spread ah-spread-arch">
          <figure className="cm-plate sa-reveal">
            <div className="cm-plate-media ah-ratio-salao">
              <img
                src="/images/salao-quindas.jpg"
                alt="Salão interior acolhedor do Alto Hama Café na Maianga com candeeiros artesanais em quindas angolanas e cadeiras verde-esmeralda"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: 'center center' }}
              />
            </div>
            <figcaption className="cm-plate-cap">
              <span className="cm-plate-title">Salão Maianga & Luz de Quindas</span>
              <span className="cm-plate-sub">
                Cestaria tradicional angolana suspensa sobre mesas amplas ideais para trabalhar ou partilhar brunch
              </span>
            </figcaption>
          </figure>

          <figure className="cm-plate sa-reveal">
            <div className="cm-plate-media ah-ratio-3x4">
              <img
                src="/images/fachada-maianga.jpg"
                alt="Fachada preta envidraçada do Alto Hama Café na Maianga em frente ao campo da Escola Russa"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: 'center 52%' }}
              />
            </div>
            <figcaption className="cm-plate-cap">
              <span className="cm-plate-title">Fachada na Rua do Prédio do Livro</span>
              <span className="cm-plate-sub">
                Arquitetura em ferro negro, luz natural e placa forjada Alto Hama em frente à Escola Russa
              </span>
            </figcaption>
          </figure>
        </div>

        {/* SPREAD 2: Crisp 4-Up Portrait Contact Sheet (Matches 215x280 native 3:4/4:5 photos with 100% sharpness!) */}
        <div className="cm-spread ah-spread-quartet">
          <figure className="cm-plate sa-reveal">
            <div className="cm-plate-media cm-ratio-4x5">
              <img
                src="/images/lata-brunch.jpg"
                alt="Bebida gelada em copo lata reutilizável Alto Hama servida ao lado de tosta aberta com ovos estrelados"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: 'center center' }}
              />
            </div>
            <figcaption className="cm-plate-cap">
              <span className="cm-plate-title">Gostosas na Lata & Brunch</span>
              <span className="cm-plate-sub">O copo reutilizável personalizado em formato de lata</span>
            </figcaption>
          </figure>

          <figure className="cm-plate sa-reveal">
            <div className="cm-plate-media cm-ratio-4x5">
              <img
                src="/images/tosta-terra-fresca.jpg"
                alt="Tosta aberta Terra Fresca em prato de cerâmica turquesa com abacate, cogumelos, bacon e dois ovos estrelados"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: 'center center' }}
              />
            </div>
            <figcaption className="cm-plate-cap">
              <span className="cm-plate-title">Tosta Aberta Terra Fresca</span>
              <span className="cm-plate-sub">Abacate cremoso, cogumelos, bacon crocante e ovos estrelados</span>
            </figcaption>
          </figure>

          <figure className="cm-plate sa-reveal">
            <div className="cm-plate-media cm-ratio-4x5">
              <img
                src="/images/waffle-benedict.jpg"
                alt="Waffle artesanal Benedict com bacon estaladiço e molho holandês cremoso no Alto Hama Café"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: 'center center' }}
              />
            </div>
            <figcaption className="cm-plate-cap">
              <span className="cm-plate-title">Waffle Benedict da Casa</span>
              <span className="cm-plate-sub">Waffle dourado na hora, bacon e molho holandês aveludado</span>
            </figcaption>
          </figure>

          <figure className="cm-plate sa-reveal">
            <div className="cm-plate-media cm-ratio-4x5">
              <img
                src="/images/tosta-carne-rucula.jpg"
                alt="Tosta aberta de carne desfiada lentamente com rúcula selvagem em cerâmica artesanal"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: 'center center' }}
              />
            </div>
            <figcaption className="cm-plate-cap">
              <span className="cm-plate-title">Carne Desfiada & Rúcula</span>
              <span className="cm-plate-sub">Pão rústico tostado, carne suculenta e fio de molho especial</span>
            </figcaption>
          </figure>
        </div>

        {/* SPREAD 3: Signature Cans Diptych + Team & Okulia Kondjo Manifesto */}
        <div className="cm-spread ah-spread-story">
          <div className="ah-story-photos">
            <figure className="cm-plate sa-reveal">
              <div className="cm-plate-media cm-ratio-4x5">
                <img
                  src="/images/lata-mocha-garrafa.jpg"
                  alt="Iced Mocha em copo lata e garrafa reutilizável Alto Hama acompanhados de tostas e club sandwich"
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: 'center center' }}
                />
              </div>
              <figcaption className="cm-plate-cap">
                <span className="cm-plate-title">Lata & Garrafa para Levar</span>
                <span className="cm-plate-sub">Iced Mocha, Sweet Cream e bebidas frias prontas para takeaway</span>
              </figcaption>
            </figure>

            <figure className="cm-plate sa-reveal">
              <div className="cm-plate-media cm-ratio-4x5">
                <img
                  src="/images/equipa-altohama.jpg"
                  alt="Equipa completa do Alto Hama Café reunida no topo da fachada na Maianga sob o símbolo Okulia Kondjo"
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: 'center top' }}
                />
              </div>
              <figcaption className="cm-plate-cap">
                <span className="cm-plate-title">Família Alto Hama</span>
                <span className="cm-plate-sub">Hospitalidade jovem angolana de domingo a sábado na Maianga</span>
              </figcaption>
            </figure>
          </div>

          <div className="cm-manifesto-card ah-manifesto-card">
            <p className="sa-eyebrow">Okulia Kondjo · Das Terras Altas à Maianga</p>
            <h3 className="cm-manifesto-quote">
              “Em Umbundu, Okulia Kondjo celebra o sabor de comer em casa — do café das montanhas de
              Alto Hama ao ritual urbano de cada manhã em Luanda.”
            </h3>
            <p className="cm-manifesto-meta sa-mono">
              MAIANGA · R. DO PRÉDIO DO LIVRO / R. KWAME NKRUMAH
            </p>
            <div className="ah-manifesto-actions">
              <a href="#menu" className="cm-manifesto-link">
                <span>Experimentar o Sommelier & Carta</span>
                <ArrowDownRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
