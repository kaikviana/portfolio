'use client';

import React, { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from 'framer-motion';
import {
  MessageCircle,
  Layers,
  Rocket,
  ChevronDown,
  Check,
  Sparkles,
} from 'lucide-react';

const processSteps = [
  {
    step: '01',
    icon: <MessageCircle size={17} />,
    tag: 'Conversa inicial',
    title: 'Alinhamos o que você precisa',
    desc: 'Você me conta sobre o seu negócio e o que espera do site ou sistema. Eu já te passo um prazo realista e o valor fechado, sem surpresas.',
    extra: 'Definimos o objetivo principal, referências visuais e o que o seu cliente precisa encontrar logo que abrir a página.',
  },
  {
    step: '02',
    icon: <Layers size={17} />,
    tag: 'Criação e testes',
    title: 'Eu construo e você acompanha',
    desc: 'Desenvolvo o design e o código com foco em velocidade e clareza. Antes de publicar, envio um link de teste para você revisar com calma.',
    extra: 'Se quiser ajustar algum texto, cor ou imagem, resolvemos tudo juntos antes de colocar no ar.',
  },
  {
    step: '03',
    icon: <Rocket size={17} />,
    tag: 'Publicação',
    title: 'No ar e pronto para receber clientes',
    desc: 'Entrego tudo publicado no seu domínio, seguro e rápido no celular. É só colocar o link na bio, nos anúncios ou enviar direto para seus clientes.',
    extra: 'Sem amarração: o projeto é seu e você não paga mensalidade para mantê-lo funcionando.',
  },
];

const faqItems = [
  {
    q: 'Qual é o prazo para ficar pronto?',
    a: 'Uma Landing Page ou Hub de Links costuma ficar pronta entre 5 e 10 dias úteis. Projetos maiores ou sistemas sob medida variam de 2 a 4 semanas, dependendo do escopo combinado.',
  },
  {
    q: 'Preciso já ter domínio e hospedagem comprados?',
    a: 'Não precisa. Eu te acompanho para registrar o seu domínio (.com.br) no seu próprio nome e já deixo a hospedagem configurada para você não se preocupar com a parte técnica.',
  },
  {
    q: 'Existe alguma mensalidade depois da entrega?',
    a: 'Para sites e landing pages, não. Você paga pelo desenvolvimento e o projeto é seu. O único custo recorrente é a renovação anual do domínio no Registro.br (em torno de R$ 40 por ano).',
  },
  {
    q: 'Posso pedir alterações depois que o site for ao ar?',
    a: 'Sim. Antes de publicar revisamos tudo no link de teste. Depois, sempre que precisar atualizar preços, textos, fotos ou adicionar uma nova seção, é só chamar no WhatsApp.',
  },
];

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

export default function ProcessSection({ isDark }: { isDark: boolean }) {
  const [infoTab, setInfoTab] = useState<'processo' | 'duvidas'>('processo');
  const [filledCount, setFilledCount] = useState(1);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 76%', 'end 72%'],
  });

  const smoothLine = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    let nextCount = 1;
    if (latest >= 0.72) nextCount = 3;
    else if (latest >= 0.35) nextCount = 2;
    else if (latest >= 0.05) nextCount = 1;
    else nextCount = 0;

    if (nextCount !== filledCount) {
      setFilledCount(nextCount);
    }
  });

  return (
    <section
      id="processo"
      className="scroll-mt-24 max-w-5xl mx-auto px-5 py-16 sm:py-24 relative z-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* COLUNA ESQUERDA (Fixa no desktop enquanto rola os tópicos) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: easeOutExpo }}
          className="lg:col-span-5 lg:sticky lg:top-28"
        >
          <span
            className={`text-xs font-bold uppercase tracking-widest block mb-2 ${
              isDark ? 'text-sky-400' : 'text-blue-700'
            }`}
          >
            Passo a passo
          </span>

          <h2
            className={`text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.1] mb-3 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Como funciona na prática
          </h2>

          <p
            className={`text-sm sm:text-base leading-relaxed mb-6 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {infoTab === 'processo'
              ? 'Role a tela para ver cada etapa — da primeira conversa até o link pronto para divulgar.'
              : 'Respostas diretas para as dúvidas mais comuns antes de começarmos.'}
          </p>

          {/* Switcher Animado */}
          <div
            className={`relative inline-flex p-1 rounded-2xl border ${
              isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xs'
            }`}
          >
            {(
              [
                { id: 'processo', label: 'Como funciona' },
                { id: 'duvidas', label: 'Dúvidas' },
              ] as const
            ).map((tab) => {
              const active = infoTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setInfoTab(tab.id)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-blue-800'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="infoHubPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className={`absolute inset-0 rounded-xl -z-0 ${
                        isDark ? 'bg-blue-600' : 'bg-blue-700'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Indicador compacto de progresso das etapas (só na aba Processo) */}
          {infoTab === 'processo' && (
            <div className="mt-7 hidden lg:flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {processSteps.map((s, idx) => {
                  const active = idx < filledCount;
                  return (
                    <span
                      key={s.step}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        active
                          ? isDark
                            ? 'w-7 bg-sky-400'
                            : 'w-7 bg-blue-700'
                          : isDark
                          ? 'w-2 bg-slate-700'
                          : 'w-2 bg-slate-300'
                      }`}
                    />
                  );
                })}
              </div>
              <span
                className={`text-xs font-mono font-semibold ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {Math.max(1, filledCount)} / {processSteps.length} etapas
              </span>
            </div>
          )}
        </motion.div>

        {/* COLUNA DIREITA (Tópicos com preenchimento no scroll ou FAQ limpo) */}
        <div ref={timelineRef} className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {infoTab === 'processo' ? (
              <motion.div
                key="tab-processo"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: easeOutExpo }}
                className="relative pl-10 sm:pl-14"
              >
                {/* Trilho base da linha vertical */}
                <div
                  className={`absolute left-[15px] sm:left-[19px] top-3 bottom-6 w-[2px] rounded-full ${
                    isDark ? 'bg-slate-800' : 'bg-slate-200'
                  }`}
                />

                {/* Linha azul que preenche suavemente conforme o scroll */}
                <motion.div
                  style={{ scaleY: smoothLine }}
                  className={`absolute left-[15px] sm:left-[19px] top-3 bottom-6 w-[2px] rounded-full origin-top ${
                    isDark
                      ? 'bg-gradient-to-b from-blue-500 via-sky-400 to-blue-400 shadow-[0_0_12px_rgba(56,189,248,0.65)]'
                      : 'bg-gradient-to-b from-blue-800 via-blue-700 to-blue-500 shadow-[0_0_10px_rgba(29,78,216,0.45)]'
                  }`}
                />

                {/* Lista de Tópicos */}
                <div className="space-y-10 sm:space-y-12">
                  {processSteps.map((item, idx) => {
                    const isFilled = idx < filledCount;
                    const isCurrent = idx === filledCount - 1;
                    const isExpanded = expandedStep === idx;

                    return (
                      <motion.div
                        key={item.step}
                        onClick={() => setExpandedStep(isExpanded ? null : idx)}
                        animate={{
                          opacity: isFilled ? 1 : 0.42,
                          x: isFilled ? 0 : 6,
                        }}
                        transition={{ duration: 0.4, ease: easeOutExpo }}
                        className="relative cursor-pointer group"
                      >
                        {/* Nó / Marcador na linha */}
                        <div className="absolute -left-10 sm:-left-14 top-0.5 flex items-center justify-center">
                          {isCurrent && (
                            <span
                              className={`absolute -inset-1.5 rounded-full animate-ping opacity-35 ${
                                isDark ? 'bg-sky-400' : 'bg-blue-600'
                              }`}
                            />
                          )}
                          <motion.div
                            animate={{
                              scale: isFilled ? 1 : 0.88,
                            }}
                            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                            className={`relative z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                              isFilled
                                ? isDark
                                  ? 'bg-blue-600 border-sky-400 text-white shadow-[0_0_18px_rgba(56,189,248,0.45)]'
                                  : 'bg-blue-700 border-blue-700 text-white shadow-md shadow-blue-800/30'
                                : isDark
                                ? 'bg-slate-900 border-slate-700 text-slate-500'
                                : 'bg-[#F8FAFC] border-slate-300 text-slate-400'
                            }`}
                          >
                            {idx < filledCount - 1 ? <Check size={16} strokeWidth={3} /> : item.icon}
                          </motion.div>
                        </div>

                        {/* Conteúdo limpo do tópico (sem card) */}
                        <div
                          className={`pb-8 border-b transition-colors ${
                            idx === processSteps.length - 1
                              ? 'border-transparent pb-2'
                              : isDark
                              ? 'border-slate-800/90'
                              : 'border-slate-200/80'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`text-xs font-mono font-bold transition-colors ${
                                  isFilled
                                    ? isDark
                                      ? 'text-sky-400'
                                      : 'text-blue-700'
                                    : 'text-slate-400'
                                }`}
                              >
                                {item.step}
                              </span>
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full transition-colors ${
                                  isFilled
                                    ? isDark
                                      ? 'bg-blue-500/15 text-sky-300'
                                      : 'bg-blue-50 text-blue-800'
                                    : isDark
                                    ? 'bg-slate-800 text-slate-500'
                                    : 'bg-slate-100 text-slate-400'
                                }`}
                              >
                                {item.tag}
                              </span>
                            </div>

                            <span
                              className={`text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                                isDark
                                  ? 'text-slate-400 group-hover:text-sky-400'
                                  : 'text-slate-400 group-hover:text-blue-700'
                              }`}
                            >
                              {isExpanded ? 'Menos' : 'Detalhes'}
                              <motion.span
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{ duration: 0.22 }}
                              >
                                <ChevronDown size={13} />
                              </motion.span>
                            </span>
                          </div>

                          <h3
                            className={`text-lg sm:text-xl font-extrabold tracking-tight mb-2 transition-colors ${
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

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.26, ease: easeOutExpo }}
                                className="overflow-hidden"
                              >
                                <div
                                  className={`mt-3.5 pt-3 border-t border-dashed flex items-start gap-2 text-xs leading-relaxed ${
                                    isDark
                                      ? 'border-slate-700/80 text-sky-200/90'
                                      : 'border-blue-200 text-blue-900/80'
                                  }`}
                                >
                                  <Sparkles
                                    size={14}
                                    className={`shrink-0 mt-0.5 ${
                                      isDark ? 'text-sky-400' : 'text-blue-700'
                                    }`}
                                  />
                                  <span>{item.extra}</span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="tab-duvidas"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: easeOutExpo }}
                className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200/90'}`}
              >
                {faqItems.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="py-1">
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span
                          className={`font-bold text-sm sm:text-base transition-colors ${
                            isOpen
                              ? isDark
                                ? 'text-sky-400'
                                : 'text-blue-700'
                              : isDark
                              ? 'text-slate-100 group-hover:text-white'
                              : 'text-slate-900 group-hover:text-blue-700'
                          }`}
                        >
                          {item.q}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                          className={`shrink-0 p-1 rounded-full transition-colors ${
                            isOpen
                              ? isDark
                                ? 'bg-blue-500/20 text-sky-400'
                                : 'bg-blue-50 text-blue-700'
                              : isDark
                              ? 'text-slate-400'
                              : 'text-slate-400'
                          }`}
                        >
                          <ChevronDown size={17} />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease: easeOutExpo }}
                            className="overflow-hidden"
                          >
                            <p
                              className={`pb-5 pr-8 text-xs sm:text-sm leading-relaxed ${
                                isDark ? 'text-slate-300' : 'text-slate-600'
                              }`}
                            >
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}