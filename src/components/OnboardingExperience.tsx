import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  FileText,
  Church,
  Calendar,
  Bell,
  CreditCard,
  Shield,
  Compass,
  ArrowLeft,
  Lock,
  BookOpen,
} from 'lucide-react';

interface OnboardingExperienceProps {
  onEnterMemberPortal: () => void;
  onEnterVisitorPortal: () => void;
}

export type OnboardingScreenId = 1 | 2 | 3 | 4 | 5 | 6;

interface SlideConfig {
  id: OnboardingScreenId;
  pill: string;
  headline: [string, string, string];
  leftCaption: [string, string];
  rightLabel: string;
  ctaLabel: string;
}

const SLIDES: Record<1 | 2 | 3 | 4 | 5, SlideConfig> = {
  1: {
    id: 1,
    pill: 'AD MADUREIRA',
    headline: [
      'DESCUBRA UMA IGREJA',
      'QUE FAZ SUA FÉ',
      'CAMINHAR COM VOCÊ.',
    ],
    leftCaption: ['SUA FÉ.', 'SEU LUGAR.'],
    rightLabel: 'ESCOLHA SEU CAMINHO',
    ctaLabel: 'Explorar Apresentação',
  },
  2: {
    id: 2,
    pill: 'FICHA DIGITAL',
    headline: [
      'SUA VIDA DE MEMBRO',
      'ORGANIZADA EM UM',
      'ÚNICO LUGAR.',
    ],
    leftCaption: ['FICHA CANÔNICA.', 'DADOS SEGUROS.'],
    rightLabel: '02 / 06 · PULAR',
    ctaLabel: 'Continuar',
  },
  3: {
    id: 3,
    pill: 'TUDO CONECTADO',
    headline: [
      'DOCUMENTOS, AVISOS',
      'E CREDENCIAL DIGITAL',
      'SEMPRE COM VOCÊ.',
    ],
    leftCaption: ['AVISOS EM DIA.', 'CREDENCIAL QR.'],
    rightLabel: '03 / 06 · PULAR',
    ctaLabel: 'Continuar',
  },
  4: {
    id: 4,
    pill: 'SECRETARIA',
    headline: [
      'PEÇA CERTIFICADOS E',
      'CARTAS OFICIAIS EM',
      'POUCOS CLIQUES.',
    ],
    leftCaption: ['EMISSÃO RÁPIDA.', 'SELO OFICIAL.'],
    rightLabel: '04 / 06 · PULAR',
    ctaLabel: 'Continuar',
  },
  5: {
    id: 5,
    pill: 'CULTOS E AGENDA',
    headline: [
      'ACOMPANHE CULTOS E',
      'CAMINHE PERTO DA',
      'SUA CONGREGAÇÃO.',
    ],
    leftCaption: ['ESCOLA BÍBLICA.', 'CULTOS E REDE.'],
    rightLabel: '05 / 06 · PULAR',
    ctaLabel: 'Começar',
  },
};

export const OnboardingExperience: React.FC<OnboardingExperienceProps> = ({
  onEnterMemberPortal,
  onEnterVisitorPortal,
}) => {
  const [currentScreen, setCurrentScreen] = useState<OnboardingScreenId>(1);
  const [selectedPortalMode, setSelectedPortalMode] = useState<'membro' | 'secretaria'>('membro');
  const [logoError, setLogoError] = useState(false);

  const handleNext = () => {
    if (currentScreen < 6) {
      setCurrentScreen((prev) => ((prev + 1) as OnboardingScreenId));
    }
  };

  const handleBack = () => {
    if (currentScreen > 1) {
      setCurrentScreen((prev) => ((prev - 1) as OnboardingScreenId));
    }
  };

  const handleSkip = () => {
    setCurrentScreen(6);
  };

  const activeSlide = currentScreen <= 5 ? SLIDES[currentScreen as 1 | 2 | 3 | 4 | 5] : null;

  return (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
      className="min-h-screen w-full relative overflow-hidden flex flex-col justify-between bg-[#000000] text-white selection:bg-white selection:text-black"
    >
      {/* ================================================================== */}
      {/* FUNDO EDITORIAL UNIFICADO (Estúdio claro -> Silhueta -> Negro puro) */}
      {/* ================================================================== */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Degradê estúdio superior (#EBEBE9 -> #D2D2CE -> #121212 -> #000000) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              currentScreen === 6
                ? 'linear-gradient(180deg, #EBEBE9 0%, #DFDFDC 12%, #B5B5B0 28%, #1C1C1E 48%, #000000 68%, #000000 100%)'
                : 'linear-gradient(180deg, #EBEBE9 0%, #E3E3E0 14%, #D2D2CE 38%, #A3A39F 54%, #1A1A1A 70%, #000000 84%, #000000 100%)',
          }}
        />

        {/* Iluminação radial suave no estúdio superior */}
        <div
          className="absolute inset-x-0 top-0 h-[55%]"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 50% 34%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0) 75%)',
          }}
        />

        {/* Silhueta escultural / arquitetônica escura central que se funde à base negra */}
        <div
          className={`absolute inset-x-0 top-[21%] bottom-[88px] flex flex-col items-center justify-end overflow-hidden transition-opacity duration-500 ${
            currentScreen === 6 ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <div
            className="w-[260px] sm:w-[320px] h-[340px] sm:h-[400px] rounded-t-full blur-[22px] opacity-85 translate-y-12"
            style={{
              background:
                'radial-gradient(ellipse at 50% 42%, #18181A 0%, #0B0B0D 56%, rgba(0,0,0,0) 78%)',
            }}
          />

          <svg
            viewBox="0 0 400 500"
            className="absolute bottom-0 w-[340px] sm:w-[440px] md:w-[480px] h-[82%] max-h-[540px]"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="obsidianSilhouette" cx="50%" cy="38%" r="58%">
                <stop offset="0%" stopColor="#141416" stopOpacity="0.96" />
                <stop offset="62%" stopColor="#070708" stopOpacity="0.99" />
                <stop offset="100%" stopColor="#000000" stopOpacity="1" />
              </radialGradient>
              <linearGradient id="shoulderFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#111113" />
                <stop offset="45%" stopColor="#050506" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>
              <filter id="studioFeather" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="5.5" />
              </filter>
            </defs>

            <g filter="url(#studioFeather)">
              <path
                d="M112,260 C112,135 142,88 200,88 C258,88 288,135 288,260 L272,272 L128,272 Z"
                fill="url(#obsidianSilhouette)"
              />
              <path
                d="M158,248 L242,248 L256,294 C318,314 374,368 400,455 L400,500 L0,500 L0,455 C26,368 82,314 144,294 Z"
                fill="url(#shoulderFade)"
              />
            </g>
          </svg>
        </div>

        {/* ================================================================ */}
        {/* FAIXA HORIZONTAL LARANJA QUEIMADO / MOTION-BLUR EM TODA A JORNADA */}
        {/* ================================================================ */}
        <div
          className={`absolute inset-x-0 flex items-center justify-center pointer-events-none transition-all duration-500 ${
            currentScreen === 6
              ? 'top-[13%] h-[150px] opacity-65'
              : 'top-[29%] sm:top-[28%] h-[200px] sm:h-[228px] opacity-100'
          }`}
        >
          <div className="relative w-[92%] max-w-[480px] sm:max-w-[560px] h-full flex items-center justify-center">
            <div
              className="absolute -inset-x-8 inset-y-2 rounded-full blur-2xl opacity-70"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255,92,26,0.72) 0%, rgba(234,88,12,0.34) 48%, rgba(255,92,26,0) 78%)',
              }}
            />

            <div
              className="relative w-full h-[142px] sm:h-[164px] opacity-95"
              style={{
                background:
                  'linear-gradient(180deg, rgba(249,115,22,0.18) 0%, rgba(251,146,60,0.62) 22%, rgba(255,107,43,0.72) 48%, rgba(234,88,12,0.92) 72%, rgba(220,62,11,0.96) 86%, rgba(194,65,12,0.15) 100%)',
                maskImage:
                  'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.7) 14%, black 28%, black 72%, rgba(0,0,0,0.7) 86%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.7) 14%, black 28%, black 72%, rgba(0,0,0,0.7) 86%, transparent 100%)',
                filter: 'blur(3.5px)',
              }}
            />

            <div
              className="absolute inset-x-3 h-[132px] sm:h-[152px] mix-blend-screen opacity-55"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(180deg, rgba(255,214,170,0.28) 0px, rgba(255,214,170,0.28) 1px, transparent 1px, transparent 4px, rgba(255,100,25,0.22) 4px, rgba(255,100,25,0.22) 6px, transparent 6px, transparent 10px)',
                maskImage:
                  'linear-gradient(90deg, transparent 0%, black 22%, black 78%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(90deg, transparent 0%, black 22%, black 78%, transparent 100%)',
                filter: 'blur(1px)',
              }}
            />

            <div
              className="absolute inset-x-8 bottom-[26px] sm:bottom-[30px] h-[34px] sm:h-[42px] opacity-85"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,94,0,0.85) 25%, rgba(255,120,32,0.95) 50%, rgba(255,94,0,0.85) 75%, transparent 100%)',
                filter: 'blur(6px)',
              }}
            />
          </div>
        </div>

        {/* Escurecimento inferior para contraste AA */}
        <div
          className="absolute inset-x-0 bottom-0 h-[40%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.86) 52%, #000000 100%)',
          }}
        />
      </div>

      {/* ================================================================== */}
      {/* GRADE ARQUITETÔNICA 1PX CONTÍNUA                                   */}
      {/* ================================================================== */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-20">
        <div
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.06) 15%, rgba(255,255,255,0.26) 44%, rgba(255,255,255,0.16) 78%, rgba(255,255,255,0.10) 100%)',
          }}
        />
      </div>

      {/* ================================================================== */}
      {/* HEADER SUPERIOR ARQUITETÔNICO                                      */}
      {/* ================================================================== */}
      <header className="w-full relative z-30 shrink-0 border-b border-black/[0.08]">
        <div className="w-full max-w-[1100px] mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrentScreen(1)}
            className="flex items-center min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-700 rounded-md"
            aria-label="Início AD Madureira"
          >
            {!logoError ? (
              <img
                src="/assets/aistudio/logo_madureira_transparent.png"
                alt="AD Madureira"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-8 h-8 object-contain brightness-0 contrast-200"
              />
            ) : (
              <Church className="w-6 h-6 text-[#111111]" />
            )}
          </button>

          <div className="flex items-center gap-4 shrink-0">
            {currentScreen > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="min-h-[44px] px-2 text-[12px] font-medium tracking-[0.06em] uppercase text-[#111111]/75 hover:text-[#111111] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>
            )}

            {currentScreen < 6 && (
              <button
                type="button"
                onClick={handleSkip}
                className="min-h-[44px] px-2 text-[12px] font-medium tracking-[0.06em] uppercase text-[#111111]/75 hover:text-[#111111] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Pular</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* PALCO CENTRAL                                                      */}
      {/* ================================================================== */}
      <main className="flex-1 flex flex-col justify-between w-full relative z-30">
        {activeSlide ? (
          <div
            key={activeSlide.id}
            className="flex-1 flex flex-col justify-between w-full max-w-[1100px] mx-auto px-5 sm:px-8 pt-6 pb-4 animate-fadeIn"
          >
            {/* Zona central sobre a faixa laranja (idêntica em todas as telas 1–5) */}
            <div className="flex-1 flex flex-col items-center justify-center pt-8 pb-6 text-center">
              {/* Cápsula translúcida com borda fina branca */}
              <div className="mb-5 px-7 py-2 rounded-full border border-white/55 bg-white/[0.06] backdrop-blur-[3px] shadow-[0_2px_16px_rgba(0,0,0,0.08)]">
                <span className="text-[11px] font-medium tracking-[0.16em] uppercase text-white whitespace-nowrap">
                  {activeSlide.pill}
                </span>
              </div>

              {/* Titular geométrico em 3 linhas centralizadas */}
              <h1 className="text-[24px] sm:text-[32px] md:text-[38px] font-normal leading-[1.15] tracking-[0.01em] uppercase text-white max-w-[340px] sm:max-w-[540px] mx-auto [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(0,0,0,0.22)]">
                {activeSlide.headline[0]}
                <br />
                {activeSlide.headline[1]}
                <br />
                {activeSlide.headline[2]}
              </h1>

              {/* Detalhe editorial sutil específico de cada tela (na zona escura inferior, sem poluição) */}
              {currentScreen === 2 && (
                <div className="mt-7 flex items-center gap-3 px-4 py-2 rounded-full bg-black/50 border border-white/15 backdrop-blur-md text-[11px] tracking-[0.08em] uppercase text-white/85">
                  <CreditCard className="w-3.5 h-3.5 text-orange-400" />
                  <span>Atualização de ficha e emissão imediata</span>
                </div>
              )}

              {currentScreen === 3 && (
                <div className="mt-7 flex items-center gap-4 text-white/85">
                  <div className="w-9 h-9 rounded-full bg-black/50 border border-white/15 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="w-9 h-9 rounded-full bg-black/50 border border-white/15 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-white" />
                  </div>
                  <div className="w-9 h-9 rounded-full bg-black/50 border border-white/15 flex items-center justify-center">
                    <Church className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="w-9 h-9 rounded-full bg-black/50 border border-white/15 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-white" />
                  </div>
                </div>
              )}

              {currentScreen === 4 && (
                <div className="mt-7 flex items-center gap-3 px-4 py-2 rounded-full bg-black/50 border border-white/15 backdrop-blur-md text-[11px] tracking-[0.08em] uppercase text-white/85">
                  <FileText className="w-3.5 h-3.5 text-orange-400" />
                  <span>Carta de Recomendação · Selo Oficial PDF</span>
                </div>
              )}

              {currentScreen === 5 && (
                <div className="mt-7 flex items-center gap-3 px-4 py-2 rounded-full bg-black/50 border border-white/15 backdrop-blur-md text-[11px] tracking-[0.08em] uppercase text-white/85 font-mono tabular-nums">
                  <BookOpen className="w-3.5 h-3.5 text-orange-400" />
                  <span>EBD DOM 09H · CULTO GERAL DOM 18H</span>
                </div>
              )}
            </div>

            {/* Indicador de progresso minimalista (5 traços) + micro-textos nos dois cantos inferiores */}
            <div className="w-full space-y-4 pt-4 pb-1">
              <div className="flex items-center justify-center gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setCurrentScreen(step)}
                    aria-label={`Tela ${step}`}
                    className={`h-1 rounded-full transition-all cursor-pointer ${
                      currentScreen === step
                        ? 'w-7 bg-white'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>

              <div className="w-full flex items-end justify-between gap-4">
                <div className="text-left text-[11px] leading-[1.28] tracking-[0.05em] uppercase text-white/90 font-normal">
                  <div>{activeSlide.leftCaption[0]}</div>
                  <div>{activeSlide.leftCaption[1]}</div>
                </div>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="text-right text-[11px] leading-[1.28] tracking-[0.05em] uppercase text-white/90 hover:text-white font-normal transition-colors cursor-pointer min-h-[44px] flex items-end pb-0.5 tabular-nums"
                >
                  {activeSlide.rightLabel}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* TELA 6: PORTADA / ACESSO AO SISTEMA (No mesmo sistema editorial) */
          /* ================================================================ */
          <div className="flex-1 flex flex-col justify-between w-full max-w-[1100px] mx-auto px-5 sm:px-8 pt-6 pb-5 animate-fadeIn">
            {/* Cabeçalho editorial sobre a faixa quente */}
            <div className="text-center space-y-3 pt-4 pb-4">
              <div className="inline-block px-6 py-1.5 rounded-full border border-white/55 bg-white/[0.06] backdrop-blur-[3px]">
                <span className="text-[11px] font-medium tracking-[0.16em] uppercase text-white">
                  ACESSO AO PORTAL
                </span>
              </div>
              <h1 className="text-[24px] sm:text-[30px] font-normal tracking-[0.01em] uppercase text-white [text-wrap:balance]">
                ESCOLHA COMO ENTRAR
              </h1>
            </div>

            {/* Conteúdo de Acesso em Obsidiana Translúcida */}
            <div className="w-full max-w-md mx-auto space-y-3.5 my-auto py-2">
              <div className="bg-black/80 backdrop-blur-xl border border-white/15 rounded-3xl p-6 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[15px] font-semibold tracking-[0.04em] uppercase text-white block">
                      MEMBRO
                    </span>
                    <span className="text-[12px] text-neutral-400">
                      Para quem faz parte da nossa família.
                    </span>
                  </div>

                  <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1.5 shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Seguro</span>
                  </span>
                </div>

                <div className="relative">
                  <select
                    value={selectedPortalMode}
                    onChange={(e) => setSelectedPortalMode(e.target.value as 'membro' | 'secretaria')}
                    className="w-full bg-[#121316] border border-white/15 rounded-xl px-4 py-3 text-[13px] text-white focus:outline-none focus:border-white transition-colors cursor-pointer appearance-none"
                  >
                    <option value="membro">Portal completo do membro</option>
                    <option value="secretaria">Acesso Secretaria &amp; Pastor</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400 text-xs">
                    ▼
                  </div>
                </div>

                <div className="flex items-baseline gap-2 pt-2 border-t border-white/10">
                  <span className="text-[24px] font-semibold text-white tracking-tight">
                    Gratuito
                  </span>
                  <span className="text-[12px] text-neutral-400">
                    / para membros
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onEnterMemberPortal}
                  className="w-full h-[52px] rounded-full bg-[#ECECEC] hover:bg-white text-[#0A0A0A] font-semibold text-[15px] flex items-center justify-center shadow-lg active:scale-[0.985] transition-all cursor-pointer"
                >
                  Entrar no Portal
                </button>

                <div className="space-y-1.5 pt-1 text-[12px] text-neutral-300">
                  <div className="flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Credencial digital sempre disponível</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Certificados, cartas e expediente</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>Avisos, cultos e petições pastorais</span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-neutral-400 text-center flex items-center justify-center gap-1.5 border-t border-white/10">
                  <Lock className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Seus dados protegidos e sob seu controle</span>
                </div>
              </div>

              {/* Cartão Secundário: VISITANTE */}
              <button
                type="button"
                onClick={onEnterVisitorPortal}
                className="w-full bg-black/80 hover:bg-[#141519] backdrop-blur-xl border border-white/15 rounded-2xl p-4 flex items-center justify-between gap-3 text-left transition-all active:scale-[0.99] cursor-pointer shadow-lg"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Compass className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-white block">
                      Visitante
                    </span>
                    <span className="text-[12px] text-neutral-400">
                      Conheça nosso portal público
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-neutral-300" />
              </button>
            </div>

            {/* Micro-textos inferiores na Tela 6 */}
            <div className="w-full flex items-end justify-between gap-4 pt-3">
              <div className="text-left text-[11px] leading-[1.28] tracking-[0.05em] uppercase text-white/80">
                <div>AD MADUREIRA.</div>
                <div>CONAMAD.</div>
              </div>
              <div className="text-right text-[11px] leading-[1.28] tracking-[0.05em] uppercase text-white/80 tabular-nums">
                06 / 06
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================================================================== */}
      {/* DOCK INFERIOR NEGRO COM BOTÃO PILL OFF-WHITE (#ECECEC)             */}
      {/* ================================================================== */}
      {activeSlide ? (
        <div className="w-full relative z-30 bg-[#000000] border-t border-white/[0.14]">
          <div className="w-full max-w-[1100px] mx-auto px-5 sm:px-8 py-4 sm:py-5">
            <button
              type="button"
              onClick={currentScreen === 5 ? () => setCurrentScreen(6) : handleNext}
              className="w-full max-w-[440px] mx-auto h-[54px] rounded-full bg-[#ECECEC] hover:bg-white text-[#0A0A0A] font-semibold text-[15px] tracking-[-0.01em] flex items-center justify-center shadow-lg active:scale-[0.985] transition-all cursor-pointer"
            >
              {activeSlide.ctaLabel}
            </button>
          </div>
        </div>
      ) : (
        <footer className="w-full relative z-30 border-t border-white/[0.14] bg-black">
          <div className="w-full max-w-[1100px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between text-[11px] tracking-[0.04em] uppercase text-white/60">
            <span>Assembleia de Deus Madureira</span>
            <span>CONAMAD</span>
          </div>
        </footer>
      )}
    </div>
  );
};
