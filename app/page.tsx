'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValue,
  useTransform,
  useMotionTemplate,
} from 'framer-motion';
import {
  X,
  ArrowUpRight,
  ArrowDown,
  Smartphone,
  Sun,
  Moon,
  MessageCircle,
  Mail,
  Menu,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
} from 'lucide-react';
import InteractivePortfolio from './components/InteractivePortfolio';
import ProcessSection from './components/ProcessSection';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
});

const heroHighlights = ['sob medida', 'que convertem', 'rápidos no 4G'];

const beneficiosItems = [
  {
    icon: <Zap size={19} />,
    tag: 'Mobile-First',
    title: 'Pensado primeiro para o celular',
    desc: 'A maioria dos seus clientes chega pelo Instagram ou WhatsApp. O site abre leve no 4G e funciona com fluidez em qualquer tela.',
  },
  {
    icon: <ShieldCheck size={19} />,
    tag: 'Sem aluguel',
    title: 'O projeto é 100% seu',
    desc: 'Nada de mensalidade escondida para manter a página no ar. O código é seu e o domínio fica registrado no seu nome.',
  },
  {
    icon: <Sparkles size={19} />,
    tag: 'Pronto para usar',
    title: 'Entrego tudo configurado',
    desc: 'Domínio conectado, cadeado de segurança (HTTPS) e botão do WhatsApp já direcionando o cliente com mensagem pronta.',
  },
  {
    icon: <Clock size={19} />,
    tag: 'Contato direto',
    title: 'Você fala com quem constrói',
    desc: 'Design, texto e programação nas mesmas mãos. Precisou ajustar um detalhe? É só chamar direto no WhatsApp.',
  },
];

const gridNodes = [
  { top: '120px', left: '16%', delay: '0s' },
  { top: '200px', left: '82%', delay: '1.1s' },
  { top: '320px', left: '12%', delay: '2.2s' },
  { top: '440px', left: '86%', delay: '0.6s' },
  { top: '160px', left: '52%', delay: '1.8s' },
];

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

/* Botão Magnético GPU 60fps */
function MagneticAction({
  children,
  className = '',
  href,
  target,
  rel,
}: {
  children: React.ReactNode;
  className?: string;
  href: string;
  target?: string;
  rel?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const offsetY = (e.clientY - rect.top - rect.height / 2) * 0.2;
    x.set(offsetX);
    y.set(offsetY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      href={href}
      target={target}
      rel={rel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={className}
    >
      {children}
    </motion.a>
  );
}

/* Card com Spotlight suave seguindo o mouse e entrada em mola */
function SpotlightCard({
  children,
  isDark,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  isDark: boolean;
  className?: string;
  delay?: number;
}) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(340px circle at ${mouseX}px ${mouseY}px, ${
    isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(29, 78, 216, 0.10)'
  }, transparent 70%)`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.5, delay, ease: easeOutExpo }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.985 }}
      className={`group relative overflow-hidden rounded-3xl border transition-all duration-300 ${
        isDark
          ? 'bg-slate-800/75 border-slate-700/80 hover:border-blue-400/50 shadow-xl'
          : 'bg-white border-slate-200/90 hover:border-blue-400/70 shadow-[0_10px_30px_-15px_rgba(15,23,42,0.08)] hover:shadow-[0_20px_40px_-15px_rgba(29,78,216,0.18)]'
      } ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: spotlightBg }}
      />
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </motion.div>
  );
}

export default function Home() {
  // Modo claro como padrão
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Palavra em destaque alternando na Hero
  const [highlightIdx, setHighlightIdx] = useState(0);

  // Deck de Diferenciais no Mobile
  const [activeBeneficioIdx, setActiveBeneficioIdx] = useState(0);
  const beneficiosScrollRef = useRef<HTMLDivElement>(null);

  const [showFloatingWa, setShowFloatingWa] = useState(false);

  // Luz Dinâmica e Quadriculado Azul (exclusivo da Hero)
  const heroRef = useRef<HTMLElement>(null);
  const rawMouseX = useMotionValue(600);
  const rawMouseY = useMotionValue(260);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 100, damping: 24 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 100, damping: 24 });

  const heroAmbientLight = useMotionTemplate`radial-gradient(500px circle at ${smoothMouseX}px ${smoothMouseY}px, ${
    isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(29, 78, 216, 0.16)'
  }, transparent 70%)`;

  const heroGridMask = useMotionTemplate`radial-gradient(310px circle at ${smoothMouseX}px ${smoothMouseY}px, black 0%, transparent 100%)`;

  // Barra de progresso e profundidade no scroll da Hero
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.2]);
  const heroY = useTransform(heroScroll, [0, 1], [0, 38]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHighlightIdx((prev) => (prev + 1) % heroHighlights.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 36);
      setShowFloatingWa(y > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawMouseX.set(e.clientX - rect.left);
    rawMouseY.set(e.clientY - rect.top);
  };

  const handleBeneficiosScroll = () => {
    const el = beneficiosScrollRef.current;
    if (!el) return;
    const cardWidth = el.scrollWidth / beneficiosItems.length;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveBeneficioIdx(Math.min(beneficiosItems.length - 1, Math.max(0, idx)));
  };

  const email = 'sanchetzweb@gmail.com';
  const whatsappUrl =
    'https://wa.me/5511932188497?text=Oi!%20Vi%20o%20portf%C3%B3lio%20da%20Sanchetz%20e%20queria%20conversar%20sobre%20um%20projeto.';

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
          html { scroll-behavior: smooth; }
          @keyframes shimmerSweep {
            0% { transform: translateX(-170%) skewX(-22deg); }
            55%, 100% { transform: translateX(310%) skewX(-22deg); }
          }
          @keyframes beamHorizontal {
            0% { transform: translateX(-220px); opacity: 0; }
            12% { opacity: 1; }
            88% { opacity: 1; }
            100% { transform: translateX(115vw); opacity: 0; }
          }
          @keyframes beamVertical {
            0% { transform: translateY(-200px); opacity: 0; }
            12% { opacity: 1; }
            88% { opacity: 1; }
            100% { transform: translateY(96vh); opacity: 0; }
          }
          @keyframes orbFloatA {
            0%, 100% { transform: translate3d(-8%, -4%, 0) scale(1); }
            50% { transform: translate3d(12%, 8%, 0) scale(1.12); }
          }
          @keyframes orbFloatB {
            0%, 100% { transform: translate3d(10%, 6%, 0) scale(1.08); }
            50% { transform: translate3d(-10%, -8%, 0) scale(0.95); }
          }
          @keyframes nodePulse {
            0%, 100% { transform: scale(0.8); opacity: 0.25; }
            50% { transform: scale(1.7); opacity: 0.95; }
          }
          @keyframes borderSpin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .animate-shimmer {
            animation: shimmerSweep 3.5s infinite ease-in-out;
          }
          .animate-orb-a {
            animation: orbFloatA 12s ease-in-out infinite;
            will-change: transform;
          }
          .animate-orb-b {
            animation: orbFloatB 15s ease-in-out infinite;
            will-change: transform;
          }
          .animate-beam-x-1 {
            animation: beamHorizontal 5.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            will-change: transform, opacity;
          }
          .animate-beam-x-2 {
            animation: beamHorizontal 7.4s cubic-bezier(0.4, 0, 0.2, 1) infinite 2.1s;
            will-change: transform, opacity;
          }
          .animate-beam-x-3 {
            animation: beamHorizontal 6.6s cubic-bezier(0.4, 0, 0.2, 1) infinite 4.2s;
            will-change: transform, opacity;
          }
          .animate-beam-y-1 {
            animation: beamVertical 6.2s cubic-bezier(0.4, 0, 0.2, 1) infinite 0.8s;
            will-change: transform, opacity;
          }
          .animate-beam-y-2 {
            animation: beamVertical 7.8s cubic-bezier(0.4, 0, 0.2, 1) infinite 3.1s;
            will-change: transform, opacity;
          }
          .animate-beam-y-3 {
            animation: beamVertical 6.9s cubic-bezier(0.4, 0, 0.2, 1) infinite 4.8s;
            will-change: transform, opacity;
          }
          .animate-node-pulse {
            animation: nodePulse 3.6s ease-in-out infinite;
          }
          .animate-border-spin {
            animation: borderSpin 6s linear infinite;
            will-change: transform;
          }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          .custom-scrollbar::-webkit-scrollbar { width: 5px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(29, 78, 216, 0.4);
            border-radius: 999px;
          }
        `,
        }}
      />

      {/* Barra de Progresso no Topo */}
      <motion.div
        style={{ scaleX }}
        className={`fixed top-0 left-0 right-0 h-[3px] origin-left z-50 ${
          isDark
            ? 'bg-gradient-to-r from-blue-600 via-sky-400 to-blue-500'
            : 'bg-gradient-to-r from-blue-800 via-blue-600 to-blue-500'
        }`}
      />

      <main
        className={`${jakarta.className} w-full min-h-screen relative overflow-x-clip transition-colors duration-300 ${
          isDark
            ? 'bg-[#0F172A] text-slate-100 selection:bg-sky-400/25 selection:text-white'
            : 'bg-[#F8FAFC] text-slate-900 selection:bg-blue-700/20 selection:text-blue-950'
        }`}
      >
        {/* NAVBAR FLUTUANTE ADAPTATIVA */}
        <motion.header
          initial={{ y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: easeOutExpo }}
          className={`fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
            isScrolled ? 'top-3 w-[90%] max-w-3xl' : 'top-4 w-[92%] max-w-4xl'
          }`}
        >
          <nav
            className={`rounded-full border backdrop-blur-xl transition-all duration-300 ${
              isDark
                ? 'bg-slate-900/80 border-slate-700/75 shadow-xl shadow-slate-950/45'
                : isScrolled
                ? 'bg-white/92 border-blue-200/80 shadow-lg shadow-blue-950/10'
                : 'bg-white/85 border-slate-200/90 shadow-lg shadow-slate-200/60'
            }`}
          >
            <div className="flex items-center justify-between px-3 py-2">
              <a href="#inicio" className="flex items-center gap-2.5 ml-1 group">
                <motion.div
                  whileHover={{ rotate: 8, scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                  className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center p-1.5 ring-1 ring-slate-200/20 overflow-hidden shrink-0 shadow-xs"
                >
                  <img
                    src="/simbolo.png"
                    alt="Sanchetz"
                    width={72}
                    height={72}
                    decoding="async"
                    className="w-full h-full object-contain select-none"
                  />
                </motion.div>
                <span
                  className={`font-extrabold tracking-tight text-base sm:text-lg ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Sanchetz<span className={isDark ? 'text-blue-500' : 'text-blue-700'}>.</span>
                </span>
              </a>

              <div
                className={`hidden md:flex items-center gap-7 text-xs font-semibold tracking-wide ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {[
                  { label: 'Projetos', href: '#projetos' },
                  { label: 'Diferenciais', href: '#diferenciais' },
                  { label: 'Como funciona', href: '#processo' },
                  { label: 'Contato', href: '#contato' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className={`transition-colors ${
                      isDark ? 'hover:text-sky-400' : 'hover:text-blue-700'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsDark(!isDark)}
                  aria-label="Alternar tema"
                  className={`p-2 rounded-full border transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={isDark ? 'sun' : 'moon'}
                      initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.2 }}
                    >
                      {isDark ? <Sun size={15} /> : <Moon size={15} />}
                    </motion.div>
                  </AnimatePresence>
                </motion.button>

                <motion.a
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`hidden sm:inline-flex px-4 py-2 rounded-full text-xs font-bold items-center gap-1.5 text-white transition-colors shadow-md ${
                    isDark
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/25'
                      : 'bg-blue-700 hover:bg-blue-800 shadow-blue-800/25'
                  }`}
                >
                  WhatsApp <ArrowUpRight size={14} />
                </motion.a>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label="Menu"
                  className={`md:hidden p-2 rounded-full border transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-200'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
                </motion.button>
              </div>
            </div>
          </nav>

          {/* Menu Mobile Flutuante */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.22, ease: easeOutExpo }}
                className={`mt-2 rounded-3xl border p-3 backdrop-blur-2xl md:hidden ${
                  isDark
                    ? 'bg-slate-900/95 border-slate-700 shadow-2xl'
                    : 'bg-white/95 border-slate-200 shadow-xl'
                }`}
              >
                <div className="flex flex-col gap-1 text-sm font-semibold">
                  {[
                    { label: 'Projetos', href: '#projetos' },
                    { label: 'Diferenciais', href: '#diferenciais' },
                    { label: 'Como funciona', href: '#processo' },
                    { label: 'Contato', href: '#contato' },
                  ].map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`py-2.5 px-4 rounded-2xl transition-colors ${
                        isDark
                          ? 'text-slate-200 hover:bg-slate-800'
                          : 'text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-1.5 py-3 px-4 rounded-2xl text-center text-xs font-bold flex items-center justify-center gap-1.5 text-white ${
                      isDark ? 'bg-blue-600' : 'bg-blue-700'
                    }`}
                  >
                    Conversar no WhatsApp <ArrowUpRight size={14} />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        {/* 1. HERO COM QUADRICULADO AZUL + FEIXES AUTÔNOMOS + NÓS PULSANTES */}
        <section
          id="inicio"
          ref={heroRef}
          onMouseMove={handleHeroMouseMove}
          className="relative min-h-[89svh] flex flex-col justify-center items-center px-5 pt-28 pb-16 overflow-hidden"
        >
          {/* Camada 1: Ondas azuis autônomas */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className={`animate-orb-a absolute -top-24 left-[8%] w-[360px] sm:w-[640px] h-[300px] sm:h-[360px] rounded-full blur-[95px] sm:blur-[115px] ${
                isDark ? 'bg-blue-600/35' : 'bg-blue-700/24'
              }`}
            />
            <div
              className={`animate-orb-b absolute top-[24%] right-[4%] w-[300px] sm:w-[540px] h-[280px] sm:h-[340px] rounded-full blur-[95px] sm:blur-[115px] ${
                isDark ? 'bg-sky-500/25' : 'bg-blue-600/20'
              }`}
            />
          </div>

          {/* Camada 2: Quadriculado azul nítido */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: isDark
                ? 'linear-gradient(to right, rgba(59, 130, 246, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.22) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(29, 78, 216, 0.17) 1px, transparent 1px), linear-gradient(to bottom, rgba(29, 78, 216, 0.17) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              maskImage: 'radial-gradient(ellipse 90% 74% at 50% 42%, black 42%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 90% 74% at 50% 42%, black 42%, transparent 100%)',
            }}
          />

          {/* Camada 3: 6 Feixes de luz + Nós pulsantes */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              maskImage: 'radial-gradient(ellipse 88% 72% at 50% 42%, black 38%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 88% 72% at 50% 42%, black 38%, transparent 100%)',
            }}
          >
            <div
              style={{ top: '120px' }}
              className={`absolute left-0 w-44 h-[2px] rounded-full animate-beam-x-1 ${
                isDark
                  ? 'bg-gradient-to-r from-transparent via-blue-500 to-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.85)]'
                  : 'bg-gradient-to-r from-transparent via-blue-700 to-blue-500 shadow-[0_0_12px_rgba(29,78,216,0.75)]'
              }`}
            />
            <div
              style={{ top: '280px' }}
              className={`absolute left-0 w-52 h-[2px] rounded-full animate-beam-x-2 ${
                isDark
                  ? 'bg-gradient-to-r from-transparent via-sky-400 to-blue-600 shadow-[0_0_14px_rgba(56,189,248,0.8)]'
                  : 'bg-gradient-to-r from-transparent via-blue-800 to-blue-600 shadow-[0_0_12px_rgba(30,64,175,0.75)]'
              }`}
            />
            <div
              style={{ top: '440px' }}
              className={`absolute left-0 w-40 h-[2px] rounded-full animate-beam-x-3 ${
                isDark
                  ? 'bg-gradient-to-r from-transparent via-blue-400 to-sky-300 shadow-[0_0_14px_rgba(56,189,248,0.8)]'
                  : 'bg-gradient-to-r from-transparent via-blue-700 to-blue-500 shadow-[0_0_12px_rgba(29,78,216,0.7)]'
              }`}
            />

            <div
              style={{ left: '120px' }}
              className={`absolute top-0 w-[2px] h-40 rounded-full animate-beam-y-1 ${
                isDark
                  ? 'bg-gradient-to-b from-transparent via-blue-500 to-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.85)]'
                  : 'bg-gradient-to-b from-transparent via-blue-700 to-blue-500 shadow-[0_0_12px_rgba(29,78,216,0.75)]'
              }`}
            />
            <div
              style={{ right: '80px' }}
              className={`absolute top-0 w-[2px] h-44 rounded-full animate-beam-y-2 ${
                isDark
                  ? 'bg-gradient-to-b from-transparent via-sky-400 to-blue-600 shadow-[0_0_14px_rgba(56,189,248,0.8)]'
                  : 'bg-gradient-to-b from-transparent via-blue-800 to-blue-600 shadow-[0_0_12px_rgba(30,64,175,0.75)]'
              }`}
            />
            <div
              style={{ left: '50%' }}
              className={`hidden sm:block absolute top-0 w-[2px] h-36 rounded-full animate-beam-y-3 ${
                isDark
                  ? 'bg-gradient-to-b from-transparent via-blue-400 to-sky-300'
                  : 'bg-gradient-to-b from-transparent via-blue-700 to-blue-500'
              }`}
            />

            {gridNodes.map((node, i) => (
              <span
                key={i}
                style={{ top: node.top, left: node.left, animationDelay: node.delay }}
                className={`absolute w-2 h-2 rounded-full animate-node-pulse ${
                  isDark
                    ? 'bg-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.9)]'
                    : 'bg-blue-700 shadow-[0_0_12px_rgba(29,78,216,0.8)]'
                }`}
              />
            ))}
          </div>

          {/* Camada 4: Quadriculado azul acendendo sob o cursor (Desktop) */}
          <motion.div
            className="pointer-events-none hidden md:block absolute inset-0"
            style={{
              backgroundImage: isDark
                ? 'linear-gradient(to right, rgba(56, 189, 248, 0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.65) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(30, 64, 175, 0.52) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 64, 175, 0.52) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              maskImage: heroGridMask,
              WebkitMaskImage: heroGridMask,
            }}
          />

          {/* Halo acompanhando o mouse (Desktop) */}
          <motion.div
            className="pointer-events-none hidden md:block absolute inset-0"
            style={{ background: heroAmbientLight }}
          />

          {/* Conteúdo Central */}
          <motion.div
            style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
            className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center"
          >
            {/* Título Principal Cinético */}
            <h1
              className={`text-[2.45rem] sm:text-6xl md:text-[4.65rem] font-extrabold tracking-[-0.045em] leading-[1.12] mb-7 max-w-4xl ${
                isDark ? 'text-white' : 'text-slate-950'
              }`}
            >
              <motion.span
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: easeOutExpo }}
                className="inline-block"
              >
                Sites e sistemas
              </motion.span>{' '}
              <motion.span
                layout
                initial={{ opacity: 0, scale: 0.85, rotate: -3, y: 18 }}
                animate={{ opacity: 1, scale: 1, rotate: -1.2, y: 0 }}
                whileHover={{ rotate: 0, scale: 1.04 }}
                transition={{
                  layout: { type: 'spring', stiffness: 320, damping: 28 },
                  opacity: { duration: 0.5, delay: 0.14 },
                  scale: { type: 'spring', stiffness: 280, damping: 20, delay: 0.14 },
                }}
                className={`relative overflow-hidden inline-flex items-center justify-center align-baseline px-4 sm:px-5 py-0.5 sm:py-1 mx-1 my-1 rounded-2xl text-white tracking-[-0.03em] cursor-default select-none ${
                  isDark
                    ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 shadow-[0_14px_34px_-8px_rgba(37,99,235,0.6)]'
                    : 'bg-gradient-to-r from-blue-800 via-blue-700 to-blue-600 shadow-[0_14px_34px_-8px_rgba(30,64,175,0.5)]'
                }`}
              >
                <span className="pointer-events-none absolute inset-y-0 w-24 bg-white/30 blur-md animate-shimmer" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={heroHighlights[highlightIdx]}
                    initial={{ y: 26, opacity: 0, rotateX: -45 }}
                    animate={{ y: 0, opacity: 1, rotateX: 0 }}
                    exit={{ y: -26, opacity: 0, rotateX: 45 }}
                    transition={{ duration: 0.42, ease: easeOutExpo }}
                    className="relative z-10 inline-block whitespace-nowrap"
                  >
                    {heroHighlights[highlightIdx]}
                  </motion.span>
                </AnimatePresence>
              </motion.span>{' '}
              <motion.span
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22, ease: easeOutExpo }}
                className="block mt-1"
              >
                para o seu negócio
                <span className={isDark ? 'text-blue-500' : 'text-blue-700'}>.</span>
              </motion.span>
            </h1>

            {/* Subtítulo */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: easeOutExpo }}
              className={`text-sm sm:text-lg leading-relaxed max-w-xl mb-9 font-medium ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Do primeiro rascunho até o site no ar. Sem agência, sem enrolação e sem falar com três
              pessoas diferentes —{' '}
              <span className={isDark ? 'text-white font-bold' : 'text-slate-950 font-bold'}>
                você trata direto comigo.
              </span>
            </motion.p>

            {/* Botões de Ação com Física Magnética */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: easeOutExpo }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto"
            >
              <MagneticAction
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`relative overflow-hidden w-full sm:w-auto px-7 py-4 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2.5 text-white transition-shadow group ${
                  isDark
                    ? 'bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-600/30 hover:shadow-blue-500/45'
                    : 'bg-blue-700 hover:bg-blue-800 shadow-xl shadow-blue-900/30 hover:shadow-blue-900/45'
                }`}
              >
                <span className="pointer-events-none absolute inset-y-0 w-20 bg-white/25 blur-md animate-shimmer" />
                <MessageCircle size={17} className="relative z-10" />
                <span className="relative z-10">Conversar no WhatsApp</span>
                <ArrowUpRight
                  size={16}
                  className="relative z-10 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </MagneticAction>

              <motion.a
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96 }}
                href="#projetos"
                className={`w-full sm:w-auto px-7 py-4 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2 border transition-colors ${
                  isDark
                    ? 'bg-slate-800/85 border-slate-700 text-slate-100 hover:bg-slate-800'
                    : 'bg-white/92 border-slate-200/90 text-slate-800 hover:border-blue-300 hover:bg-white shadow-md shadow-slate-200/60 backdrop-blur-sm'
                }`}
              >
                Ver projetos
                <motion.span
                  animate={{ y: [0, 3, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className={isDark ? 'text-blue-400' : 'text-blue-700'}
                >
                  <ArrowDown size={15} />
                </motion.span>
              </motion.a>
            </motion.div>

            {/* Pílulas de Confiança */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.52 }}
              className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-semibold"
            >
              {[
                { icon: <Zap size={13} />, label: 'Rápido no celular' },
                { icon: <Smartphone size={13} />, label: 'Código próprio' },
                { icon: <ShieldCheck size={13} />, label: 'Sem mensalidade' },
              ].map((chip, idx) => (
                <motion.span
                  key={chip.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.55 + idx * 0.08, duration: 0.4 }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-sm ${
                    isDark
                      ? 'bg-slate-800/70 border-slate-700/80 text-slate-200'
                      : 'bg-white/85 border-blue-200/70 text-slate-700 shadow-xs'
                  }`}
                >
                  <span className={isDark ? 'text-sky-400' : 'text-blue-700'}>{chip.icon}</span>
                  {chip.label}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>

          {/* Indicador Sutil de Scroll */}
          <motion.a
            href="#projetos"
            aria-label="Rolar para projetos"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 6, 0] }}
            transition={{
              opacity: { delay: 0.75, duration: 0.5 },
              y: { repeat: Infinity, duration: 2.1, ease: 'easeInOut' },
            }}
            className={`absolute bottom-5 left-1/2 -translate-x-1/2 w-6 h-10 rounded-full border flex justify-center pt-2 ${
              isDark ? 'border-slate-700' : 'border-blue-400/70 bg-white/70 backdrop-blur-xs'
            }`}
          >
            <span
              className={`w-1 h-2 rounded-full ${isDark ? 'bg-blue-500' : 'bg-blue-700'}`}
            />
          </motion.a>
        </section>

        {/* Divisória Sutil */}
        <div
          className={`max-w-5xl mx-auto h-px ${
            isDark
              ? 'bg-gradient-to-r from-transparent via-slate-700/80 to-transparent'
              : 'bg-gradient-to-r from-transparent via-blue-200/80 to-transparent'
          }`}
        />

        {/* 2. PORTFÓLIO INTERATIVO */}
        <InteractivePortfolio isDark={isDark} whatsappUrl={whatsappUrl} />

        {/* 3. DIFERENCIAIS */}
        <section id="diferenciais" className="max-w-5xl mx-auto px-5 py-14 sm:py-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: easeOutExpo }}
            className="mb-7"
          >
            <span
              className={`text-xs font-bold uppercase tracking-widest block mb-2 ${
                isDark ? 'text-sky-400' : 'text-blue-700'
              }`}
            >
              Diferenciais
            </span>
            <h2
              className={`text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] mb-1.5 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Feito para funcionar de verdade
            </h2>
            <p className={`text-xs sm:text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Sem promessa vazia nem termo complicado. O foco é fazer seu cliente entrar, entender e
              chamar você.
            </p>
          </motion.div>

          <div
            ref={beneficiosScrollRef}
            onScroll={handleBeneficiosScroll}
            className="flex sm:grid sm:grid-cols-2 gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar pb-2"
          >
            {beneficiosItems.map((item, idx) => (
              <div key={idx} className="min-w-[85%] sm:min-w-0 snap-center flex">
                <SpotlightCard isDark={isDark} delay={idx * 0.06} className="p-6 sm:p-7 w-full">
                  <div className="flex items-center justify-between mb-5">
                    <motion.div
                      whileHover={{ rotate: 8, scale: 1.08 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
                        isDark
                          ? 'bg-blue-500/15 border-blue-400/25 text-sky-400'
                          : 'bg-blue-50 border-blue-200/80 text-blue-700'
                      }`}
                    >
                      {item.icon}
                    </motion.div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                        isDark
                          ? 'bg-slate-900/70 border-slate-700 text-slate-300'
                          : 'bg-blue-50/70 border-blue-200/70 text-blue-800'
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <h3
                    className={`text-base sm:text-lg font-bold mb-2 ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {item.desc}
                  </p>
                </SpotlightCard>
              </div>
            ))}
          </div>

          {/* Indicadores dinâmicos no mobile */}
          <div className="flex sm:hidden justify-center gap-1.5 mt-3">
            {beneficiosItems.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeBeneficioIdx === idx
                    ? isDark
                      ? 'w-7 bg-blue-500'
                      : 'w-7 bg-blue-700'
                    : 'w-1.5 bg-slate-300'
                }`}
              />
            ))}
          </div>
        </section>

        {/* 4. COMO FUNCIONA & DÚVIDAS */}
        <ProcessSection isDark={isDark} />

        {/* 5. CONTATO FINAL COM BORDER BEAM */}
        <section id="contato" className="max-w-4xl mx-auto px-5 py-14 sm:py-24 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: easeOutExpo }}
            className="relative p-[1.5px] rounded-[2.05rem] overflow-hidden shadow-[0_24px_55px_-20px_rgba(29,78,216,0.22)]"
          >
            <div
              className="pointer-events-none absolute -inset-[100%] animate-border-spin"
              style={{
                background: isDark
                  ? 'conic-gradient(from 180deg, transparent 0deg, transparent 275deg, #38bdf8 320deg, #2563eb 360deg)'
                  : 'conic-gradient(from 180deg, transparent 0deg, transparent 265deg, #1e40af 315deg, #3b82f6 360deg)',
              }}
            />

            <div
              className={`rounded-[2rem] p-8 sm:p-16 text-center relative overflow-hidden ${
                isDark ? 'bg-slate-800/95' : 'bg-white'
              }`}
            >
              <div
                className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[380px] h-[180px] rounded-full blur-[85px] ${
                  isDark ? 'bg-blue-500/25' : 'bg-blue-600/20'
                }`}
              />

              <h2
                className={`text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] mb-3 relative z-10 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Vamos tirar o seu projeto do papel?
              </h2>
              <p
                className={`text-xs sm:text-base max-w-lg mx-auto mb-8 leading-relaxed relative z-10 ${
                  isDark ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Me conte o que você precisa no WhatsApp ou por e-mail. Conversamos sem compromisso
                para achar o melhor caminho para o seu negócio.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
                <MagneticAction
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl font-bold text-sm text-white transition-shadow ${
                    isDark
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30'
                      : 'bg-blue-700 hover:bg-blue-800 shadow-lg shadow-blue-900/30'
                  }`}
                >
                  <span className="pointer-events-none absolute inset-y-0 w-20 bg-white/25 blur-md animate-shimmer" />
                  <MessageCircle size={17} className="relative z-10" />
                  <span className="relative z-10">Chamar no WhatsApp</span>
                  <ArrowUpRight size={16} className="relative z-10" />
                </MagneticAction>

                <motion.a
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  href={`mailto:${email}`}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold text-sm border transition-colors ${
                    isDark
                      ? 'bg-slate-900/75 border-slate-700 text-slate-200 hover:border-sky-400/50 hover:text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-800'
                  }`}
                >
                  <Mail size={16} className={isDark ? 'text-sky-400' : 'text-blue-700'} />
                  <span>{email}</span>
                </motion.a>
              </div>
            </div>
          </motion.div>
        </section>

        {/* RODAPÉ */}
        <footer
          className={`py-8 text-center text-xs border-t relative z-10 px-4 ${
            isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3">
            <span>Sanchetz © 2026 · Desenvolvimento Web · São Paulo, SP</span>
            <span className="hidden sm:inline opacity-40">·</span>
            <a
              href={`mailto:${email}`}
              className={`font-semibold transition-colors ${
                isDark ? 'hover:text-sky-400' : 'hover:text-blue-700'
              }`}
            >
              {email}
            </a>
          </div>
        </footer>
      </main>

      {/* BOTÃO FLUTUANTE DE WHATSAPP */}
      <AnimatePresence>
        {showFloatingWa && (
          <motion.a
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chamar no WhatsApp"
            className={`fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full font-bold text-xs text-white shadow-xl transition-colors ${
              isDark
                ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30'
                : 'bg-blue-700 hover:bg-blue-800 shadow-blue-900/35'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
            </span>
            <MessageCircle size={15} />
            <span className="hidden sm:inline">WhatsApp</span>
          </motion.a>
        )}
      </AnimatePresence>
    </>
  );
}