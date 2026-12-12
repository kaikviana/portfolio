'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MessageCircle,
  Mail,
  ArrowUpRight,
  Send,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby8glsjR1njf7WfLEdLUCDZGWbXgxcHiaf_tB7yKmXqzOi_gdQ8Xs3t1C6rxdAvvsNI/exec';
const TURNSTILE_SITE_KEY = '0x4AAAAAAAGrvhJ8alV8MPGnd';

const RATE_LIMIT_KEY = 'sanchetz_lead_last_submit';
const COOLDOWN_MS = 60_000;

const interestOptions = [
  'Quero um site',
  'Conversar sobre serviço',
  'Saber mais',
  'Dúvidas',
] as const;

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

function formatPhoneBR(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function sanitizeInput(value: string, maxLen: number) {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export default function ContactSection({
  isDark,
  whatsappUrl,
  email,
}: {
  isDark: boolean;
  whatsappUrl: string;
  email: string;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [interest, setInterest] = useState<string>(interestOptions[0]);
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === 'success') return;

    const renderWidget = () => {
      if (!turnstileRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: isDark ? 'dark' : 'light',
        callback: (token: string) => {
          setTurnstileToken(token);
          setErrorMsg('');
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    if (window.turnstile) {
      renderWidget();
    } else if (existingScript) {
      existingScript.addEventListener('load', renderWidget);
      return () => existingScript.removeEventListener('load', renderWidget);
    } else {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [isDark, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (honeypot.trim() !== '') {
      setStatus('success');
      return;
    }

    try {
      const lastSubmit = Number(localStorage.getItem(RATE_LIMIT_KEY) || '0');
      const diff = Date.now() - lastSubmit;
      if (diff < COOLDOWN_MS) {
        const secs = Math.ceil((COOLDOWN_MS - diff) / 1000);
        setStatus('error');
        setErrorMsg(`Aguarde ${secs}s antes de enviar outro contato.`);
        return;
      }
    } catch {}

    const cleanName = sanitizeInput(name, 80);
    const phoneDigits = phone.replace(/\D/g, '');
    const cleanEmail = sanitizeInput(leadEmail, 120).toLowerCase();

    if (cleanName.length < 2) {
      setStatus('error');
      setErrorMsg('Digite seu nome completo.');
      return;
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setStatus('error');
      setErrorMsg('Digite um WhatsApp ou telefone válido com DDD.');
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setStatus('error');
      setErrorMsg('Digite um e-mail válido.');
      return;
    }

    if (!turnstileToken) {
      setStatus('error');
      setErrorMsg('Aguarde ou conclua a verificação de segurança.');
      return;
    }

    setStatus('loading');

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          nome: cleanName,
          telefone: formatPhoneBR(phoneDigits),
          email: cleanEmail,
          interesse: interest,
          origem: 'sanchetz.pages.dev',
          website: honeypot,
          turnstileToken,
        }),
      });

      try {
        localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));
      } catch {}

      setStatus('success');
      setName('');
      setPhone('');
      setLeadEmail('');
      setInterest(interestOptions[0]);
      setTurnstileToken('');
    } catch {
      setStatus('error');
      setErrorMsg('Não foi possível enviar agora. Tente novamente ou chame no WhatsApp.');
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      setTurnstileToken('');
    }
  };

  return (
    <section
      id="contato"
      className="scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-5 py-10 sm:py-20 relative z-10"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
        className="relative p-[1.5px] rounded-[1.75rem] sm:rounded-[2.05rem] overflow-hidden shadow-[0_20px_50px_-20px_rgba(29,78,216,0.2)]"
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
          className={`rounded-[1.68rem] sm:rounded-[2rem] p-4 sm:p-8 lg:p-10 relative overflow-hidden ${
            isDark ? 'bg-slate-800/95' : 'bg-white'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start relative z-10">
            {/* OPÇÃO 1: CONTATO DIRETO */}
            <div className="lg:col-span-5 flex flex-col justify-between h-full">
              <div>
                <span
                  className={`text-[11px] sm:text-xs font-bold uppercase tracking-widest block mb-1.5 ${
                    isDark ? 'text-sky-400' : 'text-blue-700'
                  }`}
                >
                  Vamos conversar
                </span>
                <h2
                  className={`text-xl sm:text-3xl font-extrabold tracking-[-0.03em] leading-[1.12] mb-2 ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Vamos tirar sua ideia do papel?
                </h2>
                <p
                  className={`text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6 ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Chame direto agora ou deixe seus dados que eu entro em contato com você.
                </p>
              </div>

              <div>
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  1. Falar direto comigo
                </p>

                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-2.5">
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`relative overflow-hidden w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm text-white transition-shadow ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/25'
                        : 'bg-blue-700 hover:bg-blue-800 shadow-md shadow-blue-900/25'
                    }`}
                  >
                    <span className="pointer-events-none absolute inset-y-0 w-20 bg-white/25 blur-md animate-shimmer" />
                    <MessageCircle size={14} className="relative z-10 shrink-0" />
                    <span className="relative z-10 sm:hidden">WhatsApp</span>
                    <span className="relative z-10 hidden sm:inline">Chamar no WhatsApp</span>
                    <ArrowUpRight size={13} className="relative z-10 shrink-0" />
                  </motion.a>

                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    href={`mailto:${email}`}
                    className={`w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm border transition-colors ${
                      isDark
                        ? 'bg-slate-900/75 border-slate-700 text-slate-200 hover:border-sky-400/50 hover:text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-800'
                    }`}
                  >
                    <Mail
                      size={14}
                      className={`shrink-0 ${isDark ? 'text-sky-400' : 'text-blue-700'}`}
                    />
                    <span className="sm:hidden">E-mail</span>
                    <span className="hidden sm:inline truncate">{email}</span>
                  </motion.a>
                </div>
              </div>
            </div>

            {/* DIVISOR VISÍVEL APENAS NO MOBILE */}
            <div className="flex items-center gap-3 lg:hidden">
              <span className={`h-px flex-1 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                ou
              </span>
              <span className={`h-px flex-1 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />
            </div>

            {/* OPÇÃO 2: FORMULÁRIO */}
            <div
              className={`lg:col-span-7 rounded-2xl border p-3.5 sm:p-6 ${
                isDark
                  ? 'bg-slate-900/70 border-slate-700/80'
                  : 'bg-slate-50/85 border-slate-200/90'
              }`}
            >
              <p
                className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                2. Prefere que eu te chame?
              </p>

              {status === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-5 text-center flex flex-col items-center"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 ${
                      isDark
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    <CheckCircle2 size={20} />
                  </div>
                  <h3
                    className={`text-base font-extrabold mb-1 ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    Recebido!
                  </h3>
                  <p
                    className={`text-xs max-w-xs mb-4 ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Em breve entro em contato com você pelo WhatsApp ou e-mail.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Enviar outro contato
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {interestOptions.map((option) => {
                      const selected = interest === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setInterest(option)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                            selected
                              ? isDark
                                ? 'bg-blue-600 border-blue-500 text-white'
                                : 'bg-blue-700 border-blue-700 text-white'
                              : isDark
                              ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-500'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-800'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    id="lead-name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className={`w-full px-3 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-colors ${
                      isDark
                        ? 'bg-slate-950/70 border-slate-700 text-white placeholder:text-slate-500 focus:border-sky-400'
                        : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                    }`}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      id="lead-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={15}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
                      placeholder="(11) 99999-9999"
                      className={`w-full px-3 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-colors ${
                        isDark
                          ? 'bg-slate-950/70 border-slate-700 text-white placeholder:text-slate-500 focus:border-sky-400'
                          : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                      }`}
                    />

                    <input
                      id="lead-email"
                      type="email"
                      inputMode="email"
                      required
                      maxLength={120}
                      autoComplete="email"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className={`w-full px-3 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-colors ${
                        isDark
                          ? 'bg-slate-950/70 border-slate-700 text-white placeholder:text-slate-500 focus:border-sky-400'
                          : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                      }`}
                    />
                  </div>

                  {/* Widget Cloudflare Turnstile */}
                  <div ref={turnstileRef} className="pt-1 overflow-x-auto" />

                  {status === 'error' && errorMsg && (
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-rose-500">
                      <AlertCircle size={14} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={status === 'loading'}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 text-white transition-colors cursor-pointer disabled:opacity-60 ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/20'
                        : 'bg-blue-700 hover:bg-blue-800 shadow-md shadow-blue-900/20'
                    }`}
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send size={13} />
                        Enviar contato
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}