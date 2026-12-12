'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, X } from 'lucide-react';

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

const points = {
  com: [
    'Seu negócio aparece no Google e passa confiança imediata.',
    'O cliente já entende seu serviço antes de chamar no WhatsApp.',
    'Estrutura 100% sua, no ar 24h e sem aluguel mensal.',
  ],
  sem: [
    'Quem pesquisa pelo seu serviço encontra o concorrente primeiro.',
    'Você perde tempo respondendo as mesmas dúvidas do zero.',
    'Fica refém de algoritmo e alcance caindo nas redes.',
  ],
};

const services = [
  {
    num: '01',
    title: 'Sites personalizados',
    desc: 'Páginas rápidas, feitas do zero com a cara da sua marca.',
    href: '#projetos',
  },
  {
    num: '02',
    title: 'Sistemas sob medida',
    desc: 'PDVs, painéis e ferramentas pensadas para a sua rotina.',
    href: '#projetos',
  },
  {
    num: '03',
    title: 'Quer algo mais personalizado?',
    desc: 'Me conta sua ideia e montamos juntos.',
    href: '#contato',
    cta: 'Entrar em contato',
  },
];

export default function WhyWebsiteSection({ isDark }: { isDark: boolean }) {
  const [hasSite, setHasSite] = useState(true);
  const currentList = hasSite ? points.com : points.sem;

  return (
    <section
      id="porque-site"
      className="scroll-mt-24 max-w-5xl mx-auto px-5 py-16 sm:py-24 relative z-10"
    >
      {/* BLOCO 1: POR QUE TER UM SITE (DIRETO E INTERATIVO) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5">
          <span
            className={`text-xs font-bold uppercase tracking-widest block mb-2 ${
              isDark ? 'text-sky-400' : 'text-blue-700'
            }`}
          >
            Por que ter um site?
          </span>
          <h2
            className={`text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.12] mb-5 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Seu cliente pesquisa antes de chamar.
          </h2>

          {/* Switcher Simples */}
          <div
            className={`relative inline-flex p-1 rounded-full border ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}
          >
            {[
              { val: false, label: 'Só nas redes' },
              { val: true, label: 'Com site próprio' },
            ].map((opt) => {
              const active = hasSite === opt.val;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setHasSite(opt.val)}
                  className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="whyTogglePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className={`absolute inset-0 rounded-full -z-0 ${
                        opt.val
                          ? isDark
                            ? 'bg-blue-600'
                            : 'bg-blue-700'
                          : isDark
                          ? 'bg-slate-600'
                          : 'bg-slate-800'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Pontos Diretos com Transição */}
        <div className="lg:col-span-7 lg:pt-2">
          <motion.ul
            key={hasSite ? 'com' : 'sem'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: easeOutExpo }}
            className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200/80'}`}
          >
            {currentList.map((text, idx) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05, ease: easeOutExpo }}
                className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5"
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    hasSite
                      ? isDark
                        ? 'bg-blue-500/15 text-sky-400'
                        : 'bg-blue-50 text-blue-700'
                      : isDark
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-slate-200/80 text-slate-500'
                  }`}
                >
                  {hasSite ? <Check size={13} strokeWidth={3} /> : <X size={13} strokeWidth={3} />}
                </span>
                <span
                  className={`text-sm sm:text-base font-medium leading-relaxed ${
                    isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  {text}
                </span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>

      {/* BLOCO 2: O QUE FAZEMOS (RESUMIDO E OBJETIVO) */}
      <div
        className={`mt-14 sm:mt-20 pt-10 border-t ${
          isDark ? 'border-slate-800' : 'border-slate-200/90'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-8">
          {services.map((item) => (
            <motion.a
              key={item.num}
              href={item.href}
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="group block"
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <span
                  className={`text-xs font-mono font-bold ${
                    item.cta
                      ? isDark
                        ? 'text-sky-400'
                        : 'text-blue-700'
                      : 'text-slate-400'
                  }`}
                >
                  {item.num}
                </span>
                <h3
                  className={`text-base sm:text-lg font-extrabold tracking-tight transition-colors ${
                    item.cta
                      ? isDark
                        ? 'text-sky-400 group-hover:text-sky-300'
                        : 'text-blue-700 group-hover:text-blue-800'
                      : isDark
                      ? 'text-white group-hover:text-sky-400'
                      : 'text-slate-900 group-hover:text-blue-700'
                  }`}
                >
                  {item.title}
                </h3>
              </div>

              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {item.desc}
              </p>

              {item.cta && (
                <span
                  className={`mt-2.5 inline-flex items-center gap-1 text-xs font-bold ${
                    isDark ? 'text-sky-400' : 'text-blue-700'
                  }`}
                >
                  {item.cta}
                  <ArrowUpRight
                    size={14}
                    className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                </span>
              )}
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}