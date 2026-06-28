'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================================
// THEME CONTEXT
// ============================================================
// Dark theme palette: bg-[#050508], cards bg-[#0a0a15], borders cyan-500/20
// Light theme palette: bg-slate-50, cards bg-white, borders cyan-600/30

// ============================================================
// DATA
// ============================================================
const SERVICES = [
  {
    id: 'EuroNoticias',
    name: 'EuroNoticias',
    icon: '📰',
    color: 'from-cyan-500 to-blue-600',
    borderColor: 'border-cyan-500/40',
    glowColor: 'shadow-cyan-500/20',
    textColor: 'text-cyan-400',
    description: 'Bot de noticias en tiempo real. Recibe las últimas noticias directamente en tu canal IRC, categorizadas por temas.',
    features: ['Noticias en tiempo real', 'Categorías personalizables', 'Actualizaciones automáticas', 'Fuentes verificadas'],
    hasCategories: true,
  },
  {
    id: 'EuroJuegos',
    name: 'EuroJuegos',
    icon: '🎮',
    color: 'from-purple-500 to-pink-600',
    borderColor: 'border-purple-500/40',
    glowColor: 'shadow-purple-500/20',
    textColor: 'text-purple-400',
    description: 'Bot de juegos interactivos para IRC. Entretén a tu comunidad con juegos de trivia, dados, cartas y mucho más.',
    features: ['Trivia y concursos', 'Juegos de dados', 'Sistema de puntos', 'Rankings de canal'],
    hasCategories: false,
  },
  {
    id: 'EuroFutbol',
    name: 'EuroFutbol',
    icon: '⚽',
    color: 'from-green-500 to-emerald-600',
    borderColor: 'border-green-500/40',
    glowColor: 'shadow-green-500/20',
    textColor: 'text-green-400',
    description: 'Bot especializado en fútbol. Resultados en vivo, estadísticas de equipos y jugadores, clasificaciones de ligas.',
    features: ['Resultados en vivo', 'Estadísticas detalladas', 'Clasificaciones', 'Noticias de fútbol'],
    hasCategories: false,
  },
  {
    id: 'EuroTube',
    name: 'EuroTube',
    icon: '▶️',
    color: 'from-red-500 to-orange-600',
    borderColor: 'border-red-500/40',
    glowColor: 'shadow-red-500/20',
    textColor: 'text-red-400',
    description: 'Bot que comparte y gestiona contenido de YouTube en tu canal IRC. Perfecto para comunidades multimedia.',
    features: ['Búsqueda de videos', 'Compartir enlaces', 'Info del video', 'Listas de reproducción'],
    hasCategories: false,
  },
];

const NEWS_CATEGORIES = [
  'Tecnología', 'Deportes', 'Política', 'Entretenimiento',
  'Ciencia', 'Economía', 'Internacional', 'Cultura',
];

const TESTIMONIALS = [
  {
    nick: '@Pedro_ES',
    avatar: 'PE',
    canal: '#madrid-tech',
    servicio: 'EuroNoticias',
    texto: 'EuroBots transformó nuestro canal. Ahora tenemos noticias en tiempo real de tecnología y nuestros usuarios adoran la automatización. ¡El proceso de solicitud fue rapidísimo!',
    rating: 5,
  },
  {
    nick: '@Madrista99',
    avatar: 'M9',
    canal: '#futbol-es',
    servicio: 'EuroFutbol',
    texto: 'EuroFutbol es indispensable en nuestro canal. Los resultados llegan antes que en cualquier otra fuente. El equipo de EuroBots fue muy profesional en todo momento.',
    rating: 5,
  },
  {
    nick: '@GamerXL',
    avatar: 'GX',
    canal: '#gamers-irc',
    servicio: 'EuroJuegos',
    texto: 'Desde que tenemos EuroJuegos el canal está siempre activo. La comunidad se engancha con el sistema de puntos y los torneos de trivia. Totalmente recomendado.',
    rating: 5,
  },
  {
    nick: '@Cinefilo77',
    avatar: 'C7',
    canal: '#cine-series',
    servicio: 'EuroTube',
    texto: 'EuroTube nos permite compartir trailers y reseñas de YouTube directamente en el canal. Es justo lo que necesitábamos para nuestra comunidad de cinéfilos.',
    rating: 4,
  },
];

const FAQS = [
  {
    pregunta: '¿Cuánto tiempo tarda en procesarse mi solicitud?',
    respuesta: 'Las solicitudes son revisadas por nuestro equipo en un plazo de 24 a 48 horas. Recibirás una notificación en tu canal IRC cuando la solicitud sea procesada.',
  },
  {
    pregunta: '¿Puedo solicitar más de un bot para mi canal?',
    respuesta: 'Sí, puedes solicitar múltiples bots para el mismo canal, siempre que cumplan los requisitos independientemente. Cada solicitud se procesa de forma individual.',
  },
  {
    pregunta: '¿Qué pasa si ya tengo Win-Stats en mi canal?',
    respuesta: 'Win-Stats es incompatible con los bots de EuroBots. Deberás desinstalar Win-Stats antes de poder realizar una solicitud. Una vez eliminado, puedes volver a solicitar.',
  },
  {
    pregunta: '¿Necesito ser el fundador del canal para solicitar un bot?',
    respuesta: 'Sí, es requisito imprescindible ser el Fundador (modo +q o equivalente) del canal IRC para que tu solicitud sea considerada.',
  },
  {
    pregunta: '¿Cuál es la antigüedad mínima requerida para el canal?',
    respuesta: 'El canal debe tener una antigüedad mínima de 30 días y estar registrado en los servicios de IRC (ChanServ) para poder solicitar un bot.',
  },
  {
    pregunta: '¿Qué ocurre si mi solicitud es denegada?',
    respuesta: 'Si tu solicitud es denegada, recibirás información sobre el motivo. Puedes corregir los problemas indicados y volver a solicitar pasados 7 días.',
  },
];

const STATS = [
  { value: '4', label: 'Bots Activos', icon: '🤖', desc: 'Servicios especializados' },
  { value: '200+', label: 'Canales', icon: '📡', desc: 'Canales atendidos en IRC' },
  { value: '99.9%', label: 'Uptime', icon: '⚡', desc: 'Disponibilidad garantizada' },
  { value: '5+', label: 'Años', icon: '🏆', desc: 'De experiencia en IRC' },
];

// ============================================================
// COMPONENTS
// ============================================================

function NavBar({ dark, setDark }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navBg = dark
    ? scrolled ? 'bg-[#050508]/95 backdrop-blur-xl border-b border-cyan-500/20 shadow-lg shadow-cyan-500/5' : 'bg-[#050508]/85 backdrop-blur-md border-b border-cyan-500/10'
    : scrolled ? 'bg-white/95 backdrop-blur-xl border-b border-cyan-600/20 shadow-lg shadow-cyan-500/5' : 'bg-white/85 backdrop-blur-md border-b border-cyan-600/10';

  const textColor = dark ? 'text-slate-300 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100';
  const logoText = dark ? 'text-white' : 'text-slate-900';

  return (
    <motion.nav
      initial={{ y: 0 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <span className="text-lg">🤖</span>
          </div>
          <span className={`text-xl font-bold tracking-widest ${logoText}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            EURO<span className="text-cyan-400">BOTS</span>
          </span>
        </div>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-2">
          {/* Nav links */}
          {[
            { href: '#stats', label: 'Estadísticas' },
            { href: '#servicios', label: 'Servicios' },
            { href: '#requisitos', label: 'Requisitos' },
            { href: '#faq', label: 'FAQ' },
          ].map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${textColor}`}
            >
              {label}
            </a>
          ))}
          {/* Dark/Light toggle */}
          <button
            onClick={() => setDark(!dark)}
            className={`p-2 rounded-lg transition-all duration-200 ${dark ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
            title={dark ? 'Modo claro' : 'Modo oscuro'}
          >
            {dark ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.172 18.894a.75.75 0 001.06 1.06l1.591-1.59a.75.75 0 00-1.06-1.061l-1.591 1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.166 6.166a.75.75 0 001.06 1.06L8.817 5.635a.75.75 0 00-1.06-1.061L6.166 6.166z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" clipRule="evenodd" />
              </svg>
            )}
          </button>
          <a
            href="#formulario"
            className="ml-1 px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-cyan-500/25"
          >
            Solicitar Bot
          </a>
        </div>

        {/* Mobile buttons */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={() => setDark(!dark)}
            className={`p-2 rounded-lg transition-all duration-200 ${dark ? 'bg-slate-800 text-yellow-400' : 'bg-slate-200 text-slate-700'}`}
          >
            {dark ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.172 18.894a.75.75 0 001.06 1.06l1.591-1.59a.75.75 0 00-1.06-1.061l-1.591 1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.166 6.166a.75.75 0 001.06 1.06L8.817 5.635a.75.75 0 00-1.06-1.061L6.166 6.166z" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" clipRule="evenodd" /></svg>
            )}
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`p-2 rounded-lg ${dark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-200'}`}
          >
            {menuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className={`overflow-hidden sm:hidden border-t ${dark ? 'bg-[#050508] border-slate-800' : 'bg-white border-slate-200'}`}
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {[
                { href: '#stats', label: 'Estadísticas' },
                { href: '#servicios', label: 'Servicios' },
                { href: '#requisitos', label: 'Requisitos' },
                { href: '#faq', label: 'FAQ' },
              ].map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${dark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'}`}
                >
                  {label}
                </a>
              ))}
              <a
                href="#formulario"
                onClick={() => setMenuOpen(false)}
                className="mt-2 px-4 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold text-center hover:opacity-90 transition-opacity"
              >
                Solicitar Bot →
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function HeroSection({ dark }) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1653549893012-b8b4fbe97630?w=1600&q=80')`,
        }}
      />
      <div className={`absolute inset-0 ${dark ? 'bg-gradient-to-b from-[#050508]/70 via-[#050508]/60 to-[#050508]' : 'bg-gradient-to-b from-slate-100/70 via-slate-100/60 to-slate-100'}`} />
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 212, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 255, 0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-[100px]" />

      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            Sistema Online — Solicitudes Abiertas
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 1, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="text-5xl sm:text-7xl font-black mb-6 leading-tight"
          style={{ fontFamily: 'Orbitron, sans-serif' }}
        >
          <span className={dark ? 'text-white' : 'text-slate-900'}>EURO</span>
          <span
            className="text-transparent bg-clip-text"
            style={{ backgroundImage: 'linear-gradient(135deg, #00d4ff, #7c3aed)' }}
          >
            BOTS
          </span>
          <br />
          <span className={`text-3xl sm:text-5xl font-bold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>IRC Profesional</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 1, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className={`text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}
        >
          La suite de bots más completa para IRC. Automatiza tu canal con noticias en tiempo real,
          juegos interactivos, estadísticas de fútbol y contenido multimedia.
        </motion.p>

        <motion.div
          initial={{ opacity: 1, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <a
            href="#formulario"
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:-translate-y-0.5"
          >
            Solicitar un Bot →
          </a>
          <a
            href="#servicios"
            className={`px-8 py-4 rounded-xl border border-cyan-500/40 font-bold text-lg hover:bg-cyan-500/10 transition-all ${dark ? 'text-cyan-400' : 'text-cyan-600'}`}
          >
            Ver Servicios
          </a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className={`absolute bottom-8 left-1/2 -translate-x-1/2 text-sm flex flex-col items-center gap-2 ${dark ? 'text-slate-500' : 'text-slate-400'}`}
      >
        <span>Scroll</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </motion.div>
    </section>
  );
}

function StatsSection({ dark }) {
  const cardBg = dark ? 'bg-[#0a0a15] border-cyan-500/20 hover:border-cyan-500/50 hover:shadow-cyan-500/10' : 'bg-white border-cyan-600/20 hover:border-cyan-600/50 hover:shadow-cyan-500/10';
  const titleColor = dark ? 'text-white' : 'text-slate-900';
  const subtitleColor = dark ? 'text-slate-400' : 'text-slate-500';
  const labelColor = dark ? 'text-white' : 'text-slate-800';
  const descColor = dark ? 'text-slate-500' : 'text-slate-400';

  return (
    <section className="py-20 px-4" id="stats">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <h2 className={`text-3xl sm:text-4xl font-bold mb-3 ${titleColor}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            En Números
          </h2>
          <p className={subtitleColor}>El servicio de bots IRC más confiable de la red</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 1, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className={`border rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 group ${cardBg}`}
            >
              <div className="text-4xl mb-3">{stat.icon}</div>
              <div
                className="text-4xl font-black text-transparent bg-clip-text mb-1"
                style={{ backgroundImage: 'linear-gradient(135deg, #00d4ff, #7c3aed)', fontFamily: 'Orbitron, sans-serif' }}
              >
                {stat.value}
              </div>
              <div className={`font-semibold text-sm ${labelColor}`}>{stat.label}</div>
              <div className={`text-xs mt-1 ${descColor}`}>{stat.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServicesSection({ dark }) {
  const titleColor = dark ? 'text-white' : 'text-slate-900';
  const subtitleColor = dark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = dark ? 'bg-[#0a0a15]' : 'bg-white shadow-sm';
  const descColor = dark ? 'text-slate-400' : 'text-slate-500';
  const featBg = dark ? 'bg-[#050508]' : 'bg-slate-50';

  return (
    <section className="py-20 px-4" id="servicios">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-widest mb-4">
            Catálogo de Servicios
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold ${titleColor}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Nuestros Bots
          </h2>
          <p className={`mt-3 max-w-xl mx-auto ${subtitleColor}`}>
            Cada bot está diseñado para potenciar tu canal IRC con funcionalidades específicas y de alto rendimiento.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 1, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className={`${cardBg} border ${service.borderColor} rounded-2xl p-7 hover:shadow-xl ${service.glowColor} transition-all duration-300 group relative overflow-hidden`}
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />

              <div className="flex items-start gap-4 mb-5">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center text-2xl shadow-lg shrink-0`}>
                  {service.icon}
                </div>
                <div>
                  <h3 className={`text-xl font-bold ${service.textColor} mb-1`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    {service.name}
                  </h3>
                  <p className={`text-sm leading-relaxed ${descColor}`}>{service.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {service.features.map((feat) => (
                  <span
                    key={feat}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${featBg} border ${service.borderColor} ${service.textColor}`}
                  >
                    ✓ {feat}
                  </span>
                ))}
              </div>

              {service.hasCategories && (
                <div className={`mt-4 pt-4 border-t ${service.borderColor} flex items-center gap-2`}>
                  <span className="text-xs text-cyan-400 font-semibold bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full">
                    📂 Categorías personalizables
                  </span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RequirementsSection({ dark }) {
  const titleColor = dark ? 'text-white' : 'text-slate-900';
  const subtitleColor = dark ? 'text-slate-400' : 'text-slate-500';
  const descColor = dark ? 'text-slate-400' : 'text-slate-500';

  const requirements = [
    { icon: '👑', title: 'Fundador del Canal', desc: 'Debes ser el fundador (+q) del canal IRC donde se instalará el bot. No se aceptan solicitudes de operadores o administradores.', ok: true },
    { icon: '📅', title: 'Antigüedad Mínima', desc: 'El canal debe tener al menos 30 días de antigüedad y actividad regular. Canales nuevos o inactivos serán denegados automáticamente.', ok: true },
    { icon: '📋', title: 'Canal Registrado', desc: 'El canal debe estar debidamente registrado en los servicios de IRC (ChanServ) con el modo +r activo.', ok: true },
    { icon: '🚫', title: 'Sin Bots Incompatibles', desc: 'No puedes tener Win-Stats activo en tu canal. Este bot es incompatible con los servicios de EuroBots y deberá ser eliminado.', ok: false },
  ];

  return (
    <section className="py-20 px-4" id="requisitos">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-purple-500/30 text-purple-400 text-xs font-semibold uppercase tracking-widest mb-4">
            Antes de Solicitar
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold ${titleColor}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Requisitos
          </h2>
          <p className={`mt-3 max-w-xl mx-auto ${subtitleColor}`}>
            Asegúrate de cumplir todos los requisitos antes de enviar tu solicitud para garantizar una aprobación rápida.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {requirements.map((req, i) => (
            <motion.div
              key={req.title}
              initial={{ opacity: 1, x: 0 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className={`flex gap-4 p-5 rounded-2xl border ${
                req.ok
                  ? `${dark ? 'bg-[#0a0a15]' : 'bg-white'} border-green-500/30 hover:border-green-500/60`
                  : `${dark ? 'bg-[#150a0a]' : 'bg-red-50'} border-red-500/30 hover:border-red-500/60`
              } transition-all duration-300`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                req.ok ? 'bg-green-500/10' : 'bg-red-500/10'
              }`}>
                {req.icon}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                    req.ok ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {req.ok ? '✓' : '✗'}
                  </span>
                  <h3 className={`font-semibold ${ req.ok ? 'text-green-400' : 'text-red-400' }`}>{req.title}</h3>
                </div>
                <p className={`text-sm leading-relaxed ${descColor}`}>{req.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RequestForm({ dark, onSuccess }) {
  const [formData, setFormData] = useState({
    nick: '',
    canal: '',
    servicio: '',
    categorias: [],
    botActual: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const selectedService = SERVICES.find(s => s.id === formData.servicio);

  function validate() {
    const errs = {};
    if (!formData.nick.trim()) errs.nick = 'El nick es obligatorio.';
    else if (!/^[a-zA-Z0-9_|\[\]{}^`-]+$/.test(formData.nick.trim())) errs.nick = 'Nick no válido.';

    if (!formData.canal.trim()) errs.canal = 'El canal es obligatorio.';
    else if (!formData.canal.startsWith('#')) errs.canal = 'El canal debe comenzar con #.';
    else if (formData.canal.length < 2) errs.canal = 'El canal es demasiado corto.';
    else if (!/^#[a-zA-Z0-9_-]+$/.test(formData.canal)) errs.canal = 'Formato de canal inválido (solo letras, números, - y _).';

    if (!formData.servicio) errs.servicio = 'Selecciona un servicio.';

    if (formData.servicio === 'EuroNoticias' && formData.categorias.length === 0) {
      errs.categorias = 'Selecciona al menos una categoría.';
    }

    if (formData.botActual) {
      const lower = formData.botActual.toLowerCase().replace(/[^a-z]/g, '');
      if (lower === 'winstats') {
        errs.botActual = 'Win-Stats es incompatible con EuroBots. Debes eliminarlo de tu canal primero.';
      }
    }

    return errs;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    setSubmitError('');

    // Clear categories when service changes
    if (name === 'servicio') {
      setFormData(prev => ({ ...prev, servicio: value, categorias: [] }));
    }
  }

  function handleCategoryToggle(cat) {
    setFormData(prev => ({
      ...prev,
      categorias: prev.categorias.includes(cat)
        ? prev.categorias.filter(c => c !== cat)
        : [...prev.categorias, cat],
    }));
    if (errors.categorias) setErrors(prev => ({ ...prev, categorias: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitSuccess(true);
        setFormData({ nick: '', canal: '', servicio: '', categorias: [], botActual: '' });
        if (onSuccess) onSuccess();
      } else {
        setSubmitError(data.error || 'Error al enviar la solicitud.');
      }
    } catch (err) {
      setSubmitError('Error de conexión. Por favor, inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitSuccess) {
    return (
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-16"
      >
        <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-4xl mx-auto mb-6">
          ✅
        </div>
        <h3 className={`text-2xl font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>¡Solicitud Enviada!</h3>
        <p className={`mb-6 max-w-sm mx-auto ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Tu solicitud ha sido recibida y será revisada por nuestro equipo en las próximas 24-48 horas.
        </p>
        <button
          onClick={() => setSubmitSuccess(false)}
          className="px-6 py-3 rounded-xl border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 transition-all"
        >
          Hacer otra solicitud
        </button>
      </motion.div>
    );
  }

  return (
    <section className="py-20 px-4" id="formulario">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-widest mb-4">
            Solicitud de Bot
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Pedir un Bot
          </h2>
          <p className={`mt-3 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Rellena el formulario y nuestro equipo procesará tu solicitud.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 1, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          onSubmit={handleSubmit}
          className={`border border-cyan-500/20 rounded-2xl p-6 sm:p-8 space-y-6 ${dark ? 'bg-[#0a0a15]' : 'bg-white shadow-lg'}`}
        >
          {/* Nick */}
          <div>
            <label className={`block text-sm font-semibold mb-2 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
              Nick de IRC <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="nick"
              value={formData.nick}
              onChange={handleChange}
              placeholder="tu_nick"
              className={`w-full border ${
                errors.nick ? 'border-red-500' : dark ? 'border-slate-700' : 'border-slate-300'
              } rounded-xl px-4 py-3 placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors font-mono ${dark ? 'bg-[#050508] text-white' : 'bg-slate-50 text-slate-900'}`}
            />
            {errors.nick && <p className="text-red-400 text-xs mt-1.5">{errors.nick}</p>}
          </div>

          {/* Canal */}
          <div>
            <label className={`block text-sm font-semibold mb-2 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
              Canal IRC <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="canal"
              value={formData.canal}
              onChange={handleChange}
              placeholder="#mi-canal"
              className={`w-full border ${
                errors.canal ? 'border-red-500' : dark ? 'border-slate-700' : 'border-slate-300'
              } rounded-xl px-4 py-3 placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors font-mono ${dark ? 'bg-[#050508] text-white' : 'bg-slate-50 text-slate-900'}`}
            />
            {errors.canal && <p className="text-red-400 text-xs mt-1.5">{errors.canal}</p>}
            {!errors.canal && formData.canal && formData.canal.startsWith('#') && (
              <p className="text-green-400 text-xs mt-1.5">✓ Formato de canal válido</p>
            )}
          </div>

          {/* Servicio */}
          <div>
            <label className={`block text-sm font-semibold mb-3 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
              Servicio Solicitado <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {SERVICES.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => handleChange({ target: { name: 'servicio', value: service.id } })}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${
                    formData.servicio === service.id
                      ? `${service.borderColor} bg-gradient-to-br ${service.color} bg-opacity-10 ${dark ? 'text-white' : 'text-slate-900'}`
                      : dark ? 'border-slate-700 hover:border-slate-500 text-slate-400 hover:text-white' : 'border-slate-300 hover:border-cyan-400 text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <span className="text-xl">{service.icon}</span>
                  <span className="font-semibold text-sm" style={{ fontFamily: 'Orbitron, sans-serif' }}>{service.name}</span>
                </button>
              ))}
            </div>
            {errors.servicio && <p className="text-red-400 text-xs mt-1.5">{errors.servicio}</p>}
          </div>

          {/* Dynamic: Categorias for EuroNoticias */}
          <AnimatePresence>
            {formData.servicio === 'EuroNoticias' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <label className={`block text-sm font-semibold mb-3 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Categorías de Noticias <span className="text-red-400">*</span>
                  <span className={`ml-2 text-xs font-normal ${dark ? 'text-slate-500' : 'text-slate-400'}`}>(selecciona las que quieras)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {NEWS_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryToggle(cat)}
                      className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                        formData.categorias.includes(cat)
                          ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-400'
                          : dark ? 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white' : 'border-slate-300 text-slate-500 hover:border-cyan-400 hover:text-slate-900'
                      }`}
                    >
                      {formData.categorias.includes(cat) ? '✓ ' : ''}{cat}
                    </button>
                  ))}
                </div>
                {errors.categorias && <p className="text-red-400 text-xs mt-2">{errors.categorias}</p>}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bot Actual */}
          <div>
            <label className={`block text-sm font-semibold mb-2 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
              Bot actual en el canal <span className={`font-normal text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>(opcional)</span>
            </label>
            <input
              type="text"
              name="botActual"
              value={formData.botActual}
              onChange={handleChange}
              placeholder="Nombre del bot (si tienes alguno)"
              className={`w-full border ${
                errors.botActual ? 'border-red-500' : dark ? 'border-slate-700' : 'border-slate-300'
              } rounded-xl px-4 py-3 placeholder-slate-400 focus:outline-none focus:border-cyan-500 transition-colors ${dark ? 'bg-[#050508] text-white' : 'bg-slate-50 text-slate-900'}`}
            />
            {errors.botActual && (
              <div className="mt-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30">
                <p className="text-red-400 text-xs">{errors.botActual}</p>
              </div>
            )}
            <p className={`text-xs mt-1.5 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>⚠ Win-Stats es incompatible con nuestros servicios.</p>
          </div>

          {/* Submit error */}
          {submitError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
              <p className="text-red-400 text-sm">{submitError}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-all shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Enviando solicitud...
              </span>
            ) : (
              'Enviar Solicitud →'
            )}
          </button>

          <p className={`text-center text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
            Al enviar confirmas que cumples todos los requisitos y aceptas la normativa de EuroBots.
          </p>
        </motion.form>
      </div>
    </section>
  );
}

function TestimonialsSection({ dark }) {
  const cardBg = dark ? 'bg-[#0a0a15] border-slate-700/50 hover:border-yellow-500/30' : 'bg-white shadow-sm border-slate-200 hover:border-yellow-500/40';
  const titleColor = dark ? 'text-white' : 'text-slate-900';
  const nickColor = dark ? 'text-white' : 'text-slate-900';
  const metaColor = dark ? 'text-slate-500' : 'text-slate-400';
  const quoteColor = dark ? 'text-slate-400' : 'text-slate-600';

  return (
    <section className="py-20 px-4" id="testimonios">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-yellow-500/30 text-yellow-400 text-xs font-semibold uppercase tracking-widest mb-4">
            Testimonios
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold ${titleColor}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Lo que dicen nuestros usuarios
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.nick}
              initial={{ opacity: 1, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className={`border rounded-2xl p-6 transition-all duration-300 ${cardBg}`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center font-bold text-white shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <div className={`font-bold ${nickColor}`}>{t.nick}</div>
                  <div className={`text-sm flex items-center gap-2 ${metaColor}`}>
                    <span className="font-mono">{t.canal}</span>
                    <span>·</span>
                    <span className="text-cyan-400 text-xs">{t.servicio}</span>
                  </div>
                </div>
                <div className="ml-auto flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <span key={j} className={j < t.rating ? 'text-yellow-400' : dark ? 'text-slate-700' : 'text-slate-300'}>★</span>
                  ))}
                </div>
              </div>
              <p className={`text-sm leading-relaxed italic ${quoteColor}`}>"{t.texto}"</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection({ dark }) {
  const [open, setOpen] = useState(null);
  const cardBg = dark ? 'bg-[#0a0a15] border-slate-700/50' : 'bg-white shadow-sm border-slate-200';
  const titleColor = dark ? 'text-white' : 'text-slate-900';
  const questionColor = dark ? 'text-white' : 'text-slate-800';
  const arrowColor = dark ? 'text-slate-400' : 'text-slate-500';
  const answerColor = dark ? 'text-slate-400' : 'text-slate-600';
  const hoverBg = dark ? 'hover:bg-white/5' : 'hover:bg-slate-50';
  const dividerColor = dark ? 'border-slate-700/50' : 'border-slate-200';

  return (
    <section className="py-20 px-4" id="faq">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-purple-500/30 text-purple-400 text-xs font-semibold uppercase tracking-widest mb-4">
            FAQ
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold ${titleColor}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Preguntas Frecuentes
          </h2>
        </motion.div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 1, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className={`border rounded-xl overflow-hidden ${cardBg}`}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className={`w-full flex items-center justify-between p-5 text-left transition-colors ${hoverBg}`}
              >
                <span className={`font-semibold pr-4 ${questionColor}`}>{faq.pregunta}</span>
                <motion.span
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className={`shrink-0 text-xl ${arrowColor}`}
                >
                  ↓
                </motion.span>
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className={`px-5 pb-5 pt-0 text-sm leading-relaxed border-t ${answerColor} ${dividerColor}`}>
                      {faq.respuesta}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function NormativaSection({ dark }) {
  const normas = [
    'El bot será aceptado exclusivamente en canales registrados y con actividad demostrable.',
    'El Fundador del canal es responsable del uso correcto del bot.',
    'Está prohibido usar los bots para spam, flood o cualquier actividad que viole las normas de la red IRC.',
    'EuroBots se reserva el derecho de retirar el servicio sin previo aviso en caso de mal uso.',
    'Una solicitud por canal y servicio al mismo tiempo. Solicitudes duplicadas serán ignoradas.',
    'El tiempo de respuesta estándar es de 24-48h. En períodos de alta demanda puede extenderse hasta 72h.',
    'EuroBots no es responsable de interrupciones del servicio IRC fuera de su control.',
  ];

  return (
    <section className="py-20 px-4" id="normativa">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-red-500/30 text-red-400 text-xs font-semibold uppercase tracking-widest mb-4">
            Reglamento
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            Normativa EuroBots
          </h2>
          <p className={`mt-3 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Reglas que todos los solicitantes deben aceptar y cumplir.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 1, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className={`border border-red-500/20 rounded-2xl p-6 sm:p-8 ${dark ? 'bg-[#0a0a15]' : 'bg-white shadow-sm'}`}
        >
          <ol className="space-y-4">
            {normas.map((norma, i) => (
              <li key={i} className="flex gap-4">
                <span className="w-7 h-7 rounded-lg bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 font-bold text-xs shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className={`text-sm leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}>{norma}</p>
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}

function Footer({ dark }) {
  return (
    <footer className={`border-t py-12 px-4 ${dark ? 'border-slate-800' : 'border-slate-200'}`}>
      <div className="max-w-6xl mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
            <span className="text-base">🤖</span>
          </div>
          <span className={`text-lg font-bold tracking-widest ${dark ? 'text-white' : 'text-slate-900'}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            EURO<span className="text-cyan-400">BOTS</span>
          </span>
        </div>
        <p className={`text-sm mb-2 ${dark ? 'text-slate-600' : 'text-slate-500'}`}>El servicio de bots IRC profesional de mayor confianza.</p>
        <p className={`text-xs ${dark ? 'text-slate-700' : 'text-slate-400'}`}>© 2025 EuroBots. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}


// ============================================================
// MAIN APP
// ============================================================

export default function App() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    if (dark) {
      document.documentElement.style.setProperty('--bg-main', '#050508');
      document.documentElement.style.setProperty('--bg-card', '#0a0a15');
      document.documentElement.style.setProperty('--text-main', '#f1f5f9');
      document.documentElement.style.setProperty('--text-muted', '#94a3b8');
      document.documentElement.style.setProperty('--border-main', 'rgba(6,182,212,0.2)');
    } else {
      document.documentElement.style.setProperty('--bg-main', '#f1f5f9');
      document.documentElement.style.setProperty('--bg-card', '#ffffff');
      document.documentElement.style.setProperty('--text-main', '#0f172a');
      document.documentElement.style.setProperty('--text-muted', '#475569');
      document.documentElement.style.setProperty('--border-main', 'rgba(6,182,212,0.3)');
    }
  }, [dark]);

  const theme = { dark };

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: dark ? '#050508' : '#f1f5f9' }}
    >
      <NavBar dark={dark} setDark={setDark} />
      <HeroSection dark={dark} />
      <StatsSection dark={dark} />
      <ServicesSection dark={dark} />
      <RequirementsSection dark={dark} />
      <RequestForm dark={dark} onSuccess={() => {}} />
      <TestimonialsSection dark={dark} />
      <FAQSection dark={dark} />
      <NormativaSection dark={dark} />
      <Footer dark={dark} />
    </div>
  );
}
