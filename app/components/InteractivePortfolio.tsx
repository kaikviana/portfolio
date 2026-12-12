'use client';

import React, { useState, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  PanInfo,
} from 'framer-motion';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Monitor,
  Smartphone,
  MessageCircle,
  CheckCircle2,
  Maximize2,
  ArrowUpRight,
} from 'lucide-react';

type FitMode = 'scroll' | 'cover' | 'contain' | 'hub-mobile';

type ProjectData = {
  id: 'landing' | 'kssoft' | 'linkbio';
  shortName: string;
  category: string;
  title: string;
  subtitle: string;
  urlDisplay: string;
  tags: string[];
  problem: string;
  solution: string;
  details: string[];
  desktopImage: string;
  mobileImage: string;
  desktopFit: FitMode;
  mobileFit: FitMode;
};

const projectsData: ProjectData[] = [
  {
    id: 'landing',
    shortName: 'Landing Pages',
    category: 'Landing Page',
    title: 'Landing Pages Comerciais',
    subtitle:
      'Páginas diretas e rápidas, feitas para transformar visitas de anúncios e redes sociais em mensagens no seu WhatsApp.',
    urlDisplay: 'suamarca.com.br',
    tags: ['Next.js', 'Tailwind CSS', 'Alta Conversão', 'Mobile-First'],
    problem:
      'Muitos negócios investem em anúncios, mas perdem clientes porque a página demora para abrir ou é confusa no celular.',
    solution:
      'Uma página leve e bem organizada que mostra o valor do seu serviço logo de cara e facilita o contato em um toque.',
    details: [
      'Layout pensado primeiro para o celular e para o navegador do Instagram.',
      'Carregamento rápido mesmo em conexões móveis mais lentas.',
      'Botões de contato em pontos estratégicos com mensagem pronta.',
    ],
    desktopImage: '/landing-desktop.webp',
    mobileImage: '/landing-mobile.webp',
    desktopFit: 'scroll',
    mobileFit: 'scroll',
  },
  {
    id: 'kssoft',
    shortName: 'KS SOFT PDV',
    category: 'Sistema PDV',
    title: 'KS SOFT PDV + Painel Mobile',
    subtitle:
      'Frente de caixa que roda direto no computador da loja, sem travar quando a internet oscila, com painel no celular para acompanhar as vendas.',
    urlDisplay: 'kssoft.local/pdv',
    tags: ['Node.js', 'PostgreSQL', 'Prisma ORM', 'Next.js'],
    problem:
      'Na hora de maior movimento, depender só da internet no caixa gera lentidão, fila e venda parada.',
    solution:
      'Um sistema local ágil para o dia a dia do balcão, conectado a um painel mobile simples para você acompanhar o caixa de onde estiver.',
    details: [
      'Continua operando normalmente no balcão mesmo se a internet cair.',
      'Leve e estável, pensado para rodar bem até em computadores mais simples.',
      'Painel no celular para consultar faturamento e vendas em tempo real.',
    ],
    desktopImage: '/kssoft-desktop.webp',
    mobileImage: '/kssoft-mobile.webp',
    desktopFit: 'cover',
    mobileFit: 'scroll',
  },
  {
    id: 'linkbio',
    shortName: 'Hub de Links',
    category: 'Hub de Links',
    title: 'Hub de Links (Bio)',
    subtitle:
      'Uma página própria para o link da sua bio, com a identidade da sua marca, carregamento imediato e sem anúncios de terceiros.',
    urlDisplay: 'suamarca.com.br/bio',
    tags: ['Mobile-First', 'UI/UX', 'Abertura Imediata'],
    problem:
      'O Instagram permite apenas um link no perfil, e ferramentas prontas deixam a página genérica, lenta e com marca d’água.',
    solution:
      'Um hub feito sob medida com as suas cores, seu domínio e os botões mais importantes em destaque no topo.',
    details: [
      'Abre na hora dentro do próprio Instagram, sem telas extras.',
      'Visual exclusivo, alinhado à identidade do seu negócio.',
      'Links organizados por prioridade para levar mais pessoas ao WhatsApp.',
    ],
    desktopImage: '/hub-link.svg',
    mobileImage: '/hub-link.svg',
    desktopFit: 'contain',
    mobileFit: 'hub-mobile',
  },
];

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

export default function InteractivePortfolio({
  isDark,
  whatsappUrl,
}: {
  isDark: boolean;
  whatsappUrl: string;
}) {
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedProjectModal, setSelectedProjectModal] = useState<ProjectData | null>(null);

  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-150, 0, 150], [-1.6, 0, 1.6]);

  const activeProject = projectsData[activeProjectIdx];
  const currentFit: FitMode =
    deviceMode === 'desktop' ? activeProject.desktopFit : activeProject.mobileFit;

  useEffect(() => {
    document.body.style.overflow = selectedProjectModal || isFullscreen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedProjectModal, isFullscreen]);

  const selectProject = (newIdx: number) => {
    if (newIdx === activeProjectIdx) return;
    setSlideDirection(newIdx > activeProjectIdx ? 1 : -1);
    setActiveProjectIdx(newIdx);
    if (projectsData[newIdx].id === 'linkbio') setDeviceMode('mobile');
    else setDeviceMode('desktop');
  };

  const nextProject = () => selectProject((activeProjectIdx + 1) % projectsData.length);
  const prevProject = () =>
    selectProject((activeProjectIdx - 1 + projectsData.length) % projectsData.length);

  const handleStageDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -300) nextProject();
    else if (info.offset.x > 50 || info.velocity.x > 300) prevProject();
  };

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const t = e.currentTarget;
    if (t.src.endsWith('.webp')) t.src = t.src.replace('.webp', '.png');
    else if (t.src.endsWith('.png')) t.src = t.src.replace('.png', '.jpg');
    else if (t.src.endsWith('.jpg')) t.src = t.src.replace('.jpg', '.jpeg');
  };

  const renderViewportContent = (large = false) => {
    const isDesktop = deviceMode === 'desktop';
    const imgSrc = isDesktop ? activeProject.desktopImage : activeProject.mobileImage;

    const isFixedFrame =
      currentFit === 'cover' || currentFit === 'contain' || currentFit === 'hub-mobile';

    const imgClass =
      currentFit === 'hub-mobile'
        ? 'w-full h-full object-contain scale-[1.55] origin-center select-none'
        : currentFit === 'contain'
        ? 'w-full h-full object-contain select-none'
        : currentFit === 'cover'
        ? 'w-full h-full object-cover object-top select-none'
        : 'w-full h-auto block object-top select-none';

    return (
      <div
        className={`relative bg-[#020617] ${
          isFixedFrame
            ? currentFit === 'contain'
              ? 'overflow-hidden flex items-center justify-center p-3'
              : 'overflow-hidden flex items-center justify-center'
            : 'overflow-y-auto custom-scrollbar'
        } ${
          isDesktop
            ? large
              ? 'aspect-[16/10] max-h-[65vh] w-full'
              : 'aspect-[16/10] w-full'
            : large
            ? 'aspect-[9/19] max-h-[68vh] w-full'
            : 'aspect-[9/18] max-h-[285px] sm:max-h-none w-full'
        }`}
      >
        <img
          src={imgSrc}
          alt={`${activeProject.title} - ${isDesktop ? 'Computador' : 'Celular'}`}
          onError={handleImgError}
          className={imgClass}
        />
      </div>
    );
  };

  const renderDeviceFrame = (large = false) =>
    deviceMode === 'desktop' ? (
      <motion.div
        key={`desktop-${activeProject.id}`}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: easeOutExpo }}
        className={`w-full rounded-2xl border overflow-hidden shadow-xl ${
          isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-300/90 bg-white'
        }`}
      >
        <div
          className={`px-3 py-2 border-b flex items-center gap-2 ${
            isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
          }`}
        >
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div
            className={`mx-auto px-3 py-0.5 rounded-md text-[11px] font-mono truncate max-w-[190px] sm:max-w-xs ${
              isDark
                ? 'bg-slate-900 text-slate-300 border border-slate-700'
                : 'bg-white text-slate-500 border border-slate-200'
            }`}
          >
            {activeProject.urlDisplay}
          </div>
        </div>

        {renderViewportContent(large)}
      </motion.div>
    ) : (
      <motion.div
        key={`mobile-${activeProject.id}`}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: easeOutExpo }}
        className={`${
          large ? 'w-[250px] sm:w-[275px]' : 'w-[155px] sm:w-[220px]'
        } rounded-[2rem] sm:rounded-[2.4rem] border-[5px] sm:border-[6px] border-slate-900 bg-[#020617] overflow-hidden shadow-2xl relative ring-1 ring-slate-700/60`}
      >
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-3.5 bg-slate-950 rounded-full z-20 flex items-center justify-center border border-slate-800/80">
          <div className="w-6 h-1 rounded-full bg-slate-800" />
        </div>
        {renderViewportContent(large)}
      </motion.div>
    );

  return (
    <>
      <section
        id="projetos"
        className="scroll-mt-24 max-w-5xl mx-auto px-5 py-16 sm:py-24 relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: easeOutExpo }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6"
        >
          <div>
            <span
              className={`text-xs font-bold uppercase tracking-widest block mb-2 ${
                isDark ? 'text-sky-400' : 'text-blue-700'
              }`}
            >
              Portfólio
            </span>
            <h2
              className={`text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] mb-1.5 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Veja na prática como fica
            </h2>
            <p className={`text-xs sm:text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Alterne entre{' '}
              <strong className={isDark ? 'text-white' : 'text-slate-900'}>Computador</strong> e{' '}
              <strong className={isDark ? 'text-white' : 'text-slate-900'}>Celular</strong> ou abra
              em tela cheia para conferir cada detalhe.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <span
              className={`text-xs font-mono font-bold px-3 py-1.5 rounded-xl border ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-200'
                  : 'bg-white border-slate-200 text-blue-800 shadow-xs'
              }`}
            >
              0{activeProjectIdx + 1} <span className="text-slate-400">/</span> 0
              {projectsData.length}
            </span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={prevProject}
              aria-label="Projeto anterior"
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-blue-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-700 shadow-xs'
              }`}
            >
              <ChevronLeft size={16} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={nextProject}
              aria-label="Próximo projeto"
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-blue-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-700 shadow-xs'
              }`}
            >
              <ChevronRight size={16} />
            </motion.button>
          </div>
        </motion.div>

        {/* Barra de Seleção dos 3 Projetos */}
        <div className="mb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2.5">
            {projectsData.map((proj, idx) => {
              const isActive = idx === activeProjectIdx;
              return (
                <motion.button
                  key={proj.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => selectProject(idx)}
                  className={`relative px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                    isActive
                      ? isDark
                        ? 'text-white border-blue-600'
                        : 'text-white border-blue-700'
                      : isDark
                      ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-blue-800 hover:border-blue-300 shadow-xs'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectSelector"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className={`absolute inset-0 rounded-2xl shadow-md -z-0 ${
                        isDark ? 'bg-blue-600 shadow-blue-600/25' : 'bg-blue-700 shadow-blue-800/25'
                      }`}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? 'bg-white' : isDark ? 'bg-blue-500/60' : 'bg-blue-700/60'
                      }`}
                    />
                    {proj.shortName}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div
            className={`w-full h-1 rounded-full overflow-hidden ${
              isDark ? 'bg-slate-800' : 'bg-slate-200/80'
            }`}
          >
            <motion.div
              animate={{ width: `${((activeProjectIdx + 1) / projectsData.length) * 100}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              className={`h-full rounded-full ${
                isDark
                  ? 'bg-gradient-to-r from-blue-600 to-sky-400'
                  : 'bg-gradient-to-r from-blue-800 to-blue-600'
              }`}
            />
          </div>
        </div>

        {/* WRAPPER COM BORDA LUMINOSA ANIMADA */}
        <div className="relative p-[1.5px] rounded-[2.05rem] overflow-hidden shadow-[0_22px_55px_-20px_rgba(29,78,216,0.18)]">
          <div
            className="pointer-events-none absolute -inset-[100%] animate-border-spin"
            style={{
              background: isDark
                ? 'conic-gradient(from 0deg, transparent 0deg, transparent 275deg, #38bdf8 320deg, #2563eb 360deg)'
                : 'conic-gradient(from 0deg, transparent 0deg, transparent 265deg, #1d4ed8 315deg, #60a5fa 360deg)',
            }}
          />

          <motion.div
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.14}
            style={{ x: dragX, rotate: dragRotate }}
            onDragEnd={handleStageDragEnd}
            className={`relative rounded-[2rem] overflow-hidden transition-colors touch-pan-y ${
              isDark ? 'bg-slate-800' : 'bg-white'
            }`}
          >
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, x: slideDirection > 0 ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, ease: easeOutExpo }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Área Visual Interativa */}
              <div
                className={`lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r ${
                  isDark
                    ? 'border-slate-700/80 bg-slate-900/85'
                    : 'border-slate-200 bg-slate-100/80'
                }`}
              >
                <div
                  className={`px-3.5 sm:px-4 py-3 border-b flex items-center justify-between gap-2 ${
                    isDark ? 'border-slate-700/80 bg-slate-900' : 'border-slate-200 bg-white/95'
                  }`}
                >
                  <div
                    className={`relative inline-flex p-1 rounded-xl border ${
                      isDark
                        ? 'bg-slate-950/60 border-slate-700'
                        : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    {(['desktop', 'mobile'] as const).map((mode) => {
                      const active = deviceMode === mode;
                      return (
                        <motion.button
                          key={mode}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setDeviceMode(mode)}
                          className={`relative z-10 flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'text-white'
                              : isDark
                              ? 'text-slate-400 hover:text-slate-100'
                              : 'text-slate-600 hover:text-blue-800'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="stageDevicePill"
                              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                              className={`absolute inset-0 rounded-lg -z-10 ${
                                isDark ? 'bg-blue-600' : 'bg-blue-700'
                              }`}
                            />
                          )}
                          {mode === 'desktop' ? <Monitor size={13} /> : <Smartphone size={13} />}
                          {mode === 'desktop' ? 'Computador' : 'Celular'}
                        </motion.button>
                      );
                    })}
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.93 }}
                    onClick={() => setIsFullscreen(true)}
                    title="Expandir tela"
                    aria-label="Expandir tela"
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                        : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                    }`}
                  >
                    <Maximize2 size={14} />
                  </motion.button>
                </div>

                {/* Moldura do Dispositivo */}
                <div className="p-3 sm:p-6 flex items-center justify-center min-h-[230px] sm:min-h-[450px]">
                  {renderDeviceFrame(false)}
                </div>
              </div>

              {/* Detalhes do Projeto */}
              <div className="lg:col-span-5 p-4 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                        isDark
                          ? 'bg-blue-500/15 text-sky-300 border-blue-400/25'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isDark ? 'bg-sky-400' : 'bg-blue-700'
                        }`}
                      />
                      {activeProject.category}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 lg:hidden">
                      arraste ↔
                    </span>
                  </div>

                  <h3
                    className={`text-xl sm:text-2xl font-extrabold tracking-tight mb-2.5 ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {activeProject.title}
                  </h3>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed mb-5 ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {activeProject.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {activeProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                          isDark
                            ? 'bg-slate-900/70 border-slate-700 text-slate-300'
                            : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className={`flex flex-wrap items-center gap-2.5 pt-4 border-t ${
                    isDark ? 'border-slate-700/80' : 'border-slate-200'
                  }`}
                >
                  <motion.a
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 sm:flex-none justify-center px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 text-white transition-colors shadow-md ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/20'
                        : 'bg-blue-700 hover:bg-blue-800 shadow-blue-800/25'
                    }`}
                  >
                    Quero um projeto assim <ArrowUpRight size={13} />
                  </motion.a>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedProjectModal(activeProject)}
                    className={`flex-1 sm:flex-none justify-center px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer border ${
                      isDark
                        ? 'bg-slate-900/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                        : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800'
                    }`}
                  >
                    Ver detalhes <ChevronRight size={14} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* MODAL TELA CHEIA */}
      <AnimatePresence>
        {isFullscreen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFullscreen(false)}
              className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.25, ease: easeOutExpo }}
              className={`fixed inset-3 sm:inset-8 max-w-4xl mx-auto my-auto h-fit rounded-3xl border z-50 overflow-hidden shadow-2xl ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-100'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <div
                className={`px-4 py-3 border-b flex items-center justify-between gap-3 ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-sm">{activeProject.shortName}</span>
                  <div
                    className={`relative inline-flex p-1 rounded-xl border ${
                      isDark ? 'bg-slate-950 border-slate-700' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    {(['desktop', 'mobile'] as const).map((mode) => {
                      const active = deviceMode === mode;
                      return (
                        <button
                          key={mode}
                          onClick={() => setDeviceMode(mode)}
                          className={`relative z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            active
                              ? 'text-white'
                              : isDark
                              ? 'text-slate-400'
                              : 'text-slate-600'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="fsDevicePill"
                              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                              className={`absolute inset-0 rounded-lg -z-10 ${
                                isDark ? 'bg-blue-600' : 'bg-blue-700'
                              }`}
                            />
                          )}
                          {mode === 'desktop' ? <Monitor size={12} /> : <Smartphone size={12} />}
                          <span className="hidden sm:inline">
                            {mode === 'desktop' ? 'Computador' : 'Celular'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={() => setIsFullscreen(false)}
                  className={`p-2 rounded-xl cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-slate-800 text-slate-300 hover:text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-4 sm:p-6 flex items-center justify-center">
                {renderDeviceFrame(true)}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MODAL DE DETALHES DO PROJETO */}
      <AnimatePresence>
        {selectedProjectModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProjectModal(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.26, ease: easeOutExpo }}
              className={`fixed inset-3 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto custom-scrollbar rounded-3xl border z-50 flex flex-col shadow-2xl ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div
                className={`sticky top-0 p-5 sm:p-6 border-b flex items-start justify-between gap-4 backdrop-blur-xl z-10 ${
                  isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-100'
                }`}
              >
                <div>
                  <span
                    className={`text-xs font-bold ${isDark ? 'text-sky-400' : 'text-blue-700'}`}
                  >
                    {selectedProjectModal.category}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
                    {selectedProjectModal.title}
                  </h3>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedProjectModal(null)}
                  className={`p-2 rounded-xl cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-slate-800 text-slate-300 hover:text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <X size={18} />
                </motion.button>
              </div>

              <div className="p-5 sm:p-6 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {selectedProjectModal.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div>
                  <h4
                    className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${
                      isDark ? 'text-sky-400' : 'text-blue-700'
                    }`}
                  >
                    O desafio
                  </h4>
                  <p
                    className={`text-sm leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {selectedProjectModal.problem}
                  </p>
                </div>

                <div>
                  <h4
                    className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${
                      isDark ? 'text-sky-400' : 'text-blue-700'
                    }`}
                  >
                    A solução
                  </h4>
                  <p
                    className={`text-sm leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {selectedProjectModal.solution}
                  </p>
                </div>

                <div
                  className={`p-5 rounded-2xl border ${
                    isDark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <h4 className="text-sm font-bold mb-3">O que foi entregue</h4>
                  <ul className="space-y-2.5">
                    {selectedProjectModal.details.map((item, i) => (
                      <li
                        key={i}
                        className={`flex items-start gap-2.5 text-sm ${
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        <CheckCircle2
                          size={16}
                          className={`shrink-0 mt-0.5 ${
                            isDark ? 'text-sky-400' : 'text-blue-700'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <motion.a
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 text-white transition-colors ${
                    isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-700 hover:bg-blue-800'
                  }`}
                >
                  <MessageCircle size={16} />
                  Quero um projeto parecido
                </motion.a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}