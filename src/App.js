import React, { useEffect, useState } from 'react';
import LogoFiirbots from './components/logo_fiirbots';
import LogoSTIM from './components/logo_stim';
import SponsorizareD177 from './components/SponsorizareD177';
import { STIM } from './data/stim';
import './App.css';

const D177_HASH = '#/sponsorizeaza-d177';
const isD177Hash = (hash) => hash.startsWith(D177_HASH) || hash.startsWith('#d177');

const getInitials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

const Avatar = ({ name, image }) => {
  const [failed, setFailed] = useState(false);
  if (!image || failed) {
    return (
      <div className="rounded-full w-full h-full bg-[#15253E] text-white flex items-center justify-center text-2xl font-bold font-display border-2 border-white dark:border-[#15253E]">
        {getInitials(name)}
      </div>
    );
  }
  return (
    <img
      src={image}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="rounded-full w-full h-full object-cover border-2 border-white dark:border-[#15253E]"
    />
  );
};

const App = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [route, setRoute] = useState(() => window.location.hash);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const isD177Page = isD177Hash(route);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash);
      setIsMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // La schimbarea paginii (acasă <-> D177) secțiunea țintă există abia după randare.
  useEffect(() => {
    const id = route.replace(/^#\/?/, '');
    const target = id && !route.startsWith('#/') ? document.getElementById(id) : null;
    if (target) {
      target.scrollIntoView();
    } else if (isD177Page || !id) {
      window.scrollTo(0, 0);
    }
  }, [route, isD177Page]);

  useEffect(() => {
    document.title = isD177Page ? 'Sponsorizează STIM prin D177 - STIM' : 'STIM - Noi suntem viitorul';
  }, [isD177Page]);

  useEffect(() => {
    if (!isDonationModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsDonationModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDonationModalOpen]);

  const calculateTimeProgress = () => {
    const today = new Date();
    const currentYear = today.getFullYear();

    // Data de start: 1 Ianuarie (începutul perioadei fiscale)
    const startDate = new Date(currentYear, 0, 1);
    // Data limită: 25 Mai (Luna este indexată de la 0, deci 4 = Mai)
    const deadline = new Date(currentYear, 4, 25);

    const totalDuration = deadline - startDate;
    const timeElapsed = today - startDate;

    // Calculăm procentul de timp scurs
    let percentage = (timeElapsed / totalDuration) * 100;

    // Limităm procentul între 0 și 100
    percentage = Math.max(0, Math.min(100, percentage));

    // Calculăm zilele rămase
    const oneDay = 24 * 60 * 60 * 1000;
    const daysLeft = Math.ceil((deadline - today) / oneDay);

    return { percentage, daysLeft, isExpired: daysLeft < 0, nextYear: currentYear + 1 };
  };

  const timeStatus = calculateTimeProgress();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { name, email, subject, message } = formData; // Subject poate fi dedus sau adăugat în UI
    const finalSubject = subject || `Mesaj nou de la ${name}`;

    if (!name || !email || !message) {
      alert('Toate câmpurile sunt obligatorii.');
      return;
    }

    const mailtoLink = `mailto:contact@stim-ong.ro?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(
      `Nume: ${name}\nEmail: ${email}\n\nMesaj:\n${message}`
    )}`;
    window.location.href = mailtoLink;

    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  // Consiliul director
  const boardMembers = [
    { name: 'Carmen-Cristiana Cazacu', role: 'Președinte', desc: 'Profesor în cadrul FIIR, Departamentul RSP', email: 'cristiana.cazacu@stim-ong.ro', image: `${process.env.PUBLIC_URL}/echipa/cristiana-cazacu.jpg` },
    { name: 'Dragoș-Alexandru Cazacu', role: 'Vicepreședinte Formare și Expertiză', desc: 'Doctorand FIIR', email: 'alexandru.cazacu@stim-ong.ro', image: `${process.env.PUBLIC_URL}/echipa/dragos-cazacu.jpg` },
    { name: 'Mihail Hanga', role: 'Vicepreședinte Coordonare Strategică și Evaluare', desc: 'FIIR-UNSTPB', email: 'mihail.hanga@stim-ong.ro', image: `${process.env.PUBLIC_URL}/echipa/mihail-hanga.jpg` },
    { name: 'Ștefan Cula', role: 'Vicepreședinte Operațional și Resurse Umane', desc: 'Doctorand FIIR', email: 'stefan.cula@stim-ong.ro', image: `${process.env.PUBLIC_URL}/echipa/stefan-cula.jpg` },
    { name: 'Viorela-Ștefania Prisecaru', role: 'Vicepreședinte Comunicare și Imagine', desc: 'USAMV - Agronomie', email: 'viorela.prisecaru@stim-ong.ro', image: `${process.env.PUBLIC_URL}/echipa/viorela-prisecaru.jpg` },
  ];

  const projects = [
    { title: 'Clubul de Inventică și Robotică de la Școala Gimnazială Nr. 2 din Chitila', category: 'EDUCAȚIE', desc: 'Ne-am propus să oferim un cadru de învățare aplicată, unde conceptele STEAM prind formă prin proiecte tehnice reale.', image: `${process.env.PUBLIC_URL}/media/atelier-chitila.jpg`, link: 'https://www.linkedin.com/feed/update/urn:li:activity:7429906292917465088' },
  ];

  const navLinkClass = (active) =>
    active
      ? 'block py-2 px-3 text-white bg-[#5D3FD3] rounded md:bg-transparent md:text-[#5D3FD3] md:p-0'
      : 'block py-2 px-3 text-gray-900 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-[#5D3FD3] md:p-0 dark:text-white dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent border-b-2 border-transparent hover:border-[#5D3FD3] transition-all';

  return (
    <div className="bg-[#FEF9EF] dark:bg-[#0B1120] text-gray-800 dark:text-gray-200 transition-colors duration-300 font-sans">

      {/* Navigation */}
      <nav className="fixed w-full z-50 top-0 start-0 bg-white/90 dark:bg-[#15253E]/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
          <a href="#home" className="flex items-center space-x-3 rtl:space-x-reverse group">
            <div className="w-10 h-10 bg-[#5D3FD3] rounded-lg flex items-center justify-center text-white font-display font-bold text-xl shadow-lg group-hover:rotate-12 transition-transform overflow-hidden">
              <LogoSTIM />
            </div>
            <span className="self-center text-2xl font-bold whitespace-nowrap dark:text-white font-display tracking-wide">STIM</span>
          </a>

          <div className="flex md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse">
            <a href="#contact" className="text-white bg-[#5D3FD3] hover:bg-[#4b32b0] focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm px-6 py-2.5 text-center transition-all shadow-md transform hover:scale-105">
              Contact
            </a>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              type="button"
              aria-expanded={isMobileMenuOpen}
              aria-controls="navbar-sticky"
              className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
            >
              <span className="sr-only">Deschide meniul</span>
              <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 17 14">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 1h15M1 7h15M1 13h15" />
              </svg>
            </button>
          </div>

          <div className={`items-center justify-between w-full md:flex md:w-auto md:order-1 ${isMobileMenuOpen ? 'block' : 'hidden'}`} id="navbar-sticky">
            <ul className="flex flex-col p-4 md:p-0 mt-4 font-medium border border-gray-100 rounded-lg bg-gray-50 md:space-x-6 lg:space-x-8 rtl:space-x-reverse md:flex-row md:mt-0 md:border-0 md:bg-transparent dark:bg-gray-800 md:dark:bg-transparent dark:border-gray-700">
              {[
                { href: '#home', label: 'Acasă', active: !isD177Page },
                { href: '#about', label: 'Despre' },
                { href: '#fiirbots', label: 'FIIRBots' },
                { href: '#projects', label: 'Proiecte' },
                { href: '#donate', label: 'Donează' },
                { href: D177_HASH, label: 'Firme (D177)', active: isD177Page },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={navLinkClass(link.active)}
                    aria-current={link.active ? 'page' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      {isD177Page ? (
        <main>
          <SponsorizareD177 />
        </main>
      ) : (
      <main>
      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-20 overflow-hidden bg-[#15253E] dark:bg-[#0B1120]">
        <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#5D3FD3 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>

        <div className="relative z-10 max-w-screen-xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left space-y-6 animate-fade-in-up">
            <h1 className="text-4xl md:text-6xl font-extrabold font-display leading-tight text-white">
              Noi suntem <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-[#5D3FD3]">viitorul STIM!</span>
            </h1>
            <p className="text-lg text-gray-300 md:max-w-xl mx-auto lg:mx-0 font-light">
              Construim viitorul prin educație inovatoare, conectând știința, tehnologia, ingineria, artele și matematica pentru a inspira următoarea generație de lideri.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <a href="#about" className="inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white rounded-full bg-gradient-to-r from-[#5D3FD3] to-purple-600 hover:from-[#4b32b0] hover:to-purple-700 shadow-lg shadow-purple-500/30 transition-all hover:-translate-y-1">
                Descoperă mai mult
                <span className="material-icons ml-2 text-sm">arrow_forward</span>
              </a>
              <a href="#projects" className="inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white border border-gray-600 rounded-full hover:bg-white/10 transition-all">
                Vezi proiecte
              </a>
            </div>
          </div>

          <div className="relative h-72 sm:h-96 lg:h-[500px] w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 group bg-gradient-to-br from-[#5D3FD3]/50 via-[#15253E] to-blue-500/30">
            {heroImageFailed && (
              <div className="absolute inset-0 flex items-center justify-center">
                <img src={`${process.env.PUBLIC_URL}/logo-stim.png`} alt="" className="w-40 opacity-80" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
            <img src={`${process.env.PUBLIC_URL}/media/echipa-fiir.jpg`} alt="Comunitatea STIM la Facultatea de Inginerie Industrială și Robotică" onError={() => setHeroImageFailed(true)} className={`w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ${heroImageFailed ? 'hidden' : ''}`} />
            <div className="absolute bottom-6 left-6 right-6 z-20 text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 bg-[#5D3FD3] text-xs font-bold uppercase rounded tracking-wider">Comunitate</span>
              </div>
              <p className="font-medium">Facultatea de Inginerie Industrială și Robotică</p>
            </div>
          </div>
        </div>

        {/* Ambient Lights */}
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-[#5D3FD3] blur-[120px] opacity-20 rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 blur-[150px] opacity-10 rounded-full pointer-events-none"></div>
      </section>

      {/* Formular 230 Section */}
      <section className="relative -mt-10 z-20 px-4 mb-20">
        <div className="max-w-4xl mx-auto bg-white/10 dark:bg-[#15253E]/60 backdrop-blur-lg border border-white/20 dark:border-gray-700 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-8 md:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div className="inline-block px-3 py-1 rounded-full bg-[#89CFF0]/20 text-[#89CFF0] text-xs font-bold uppercase tracking-widest mb-2">Impact Social</div>
              <h3 className="text-2xl font-bold font-display text-gray-900 dark:text-white">Formularul 230</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">Susține educația gratuit. Redirecționează 3.5% din impozitul pe venit. Durează doar 1 minut și nu te costă nimic.</p>

              {!timeStatus.isExpired && (
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2 relative overflow-hidden border border-gray-300 dark:border-gray-600">
                {/* Bara de progres (Timpul scurs) */}
                <div
                  className={`h-full rounded-full flex items-center justify-end pr-2 text-[10px] text-white font-bold transition-all duration-1000 ${timeStatus.daysLeft < 10 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-400 to-[#5D3FD3]'
                    }`}
                  style={{ width: `${timeStatus.percentage}%` }}
                >
                  {/* Afișăm o iconiță de ceas dacă bara e suficient de lată */}
                  {timeStatus.percentage > 10 && <span className="material-icons text-[10px] mr-1 animate-pulse">schedule</span>}
                </div>
              </div>
              )}

              <div className="flex justify-between items-center text-xs font-medium">
                {timeStatus.isExpired ? (
                  <span className="text-gray-500 dark:text-gray-300 w-full text-center md:text-left">
                    Campania pentru acest an s-a încheiat. Formularul se poate depune din nou începând cu 1 ianuarie {timeStatus.nextYear}.
                  </span>
                ) : (
                  <>
                    <span className="text-gray-500 dark:text-gray-400">
                      Azi, {new Date().toLocaleDateString('ro-RO')}
                    </span>

                    <span className={`${timeStatus.daysLeft < 10 ? 'text-red-500 font-bold' : 'text-[#5D3FD3]'}`}>
                      {timeStatus.daysLeft} zile rămase (25 Mai)
                    </span>
                  </>
                )}
              </div>

              {/* <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-1">
                <div className="bg-gradient-to-r from-blue-400 to-[#5D3FD3] h-2.5 rounded-full" style={{width: '65%'}}></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Obiectiv atins: 65%</span>
                <span>Țintă: 500 formulare</span>
              </div> */}
            </div>
            <div className="flex-shrink-0">
              <a href="https://formular230.ro/asociatia-stim-noi-suntem-viitorul" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white rounded-xl bg-gradient-to-br from-[#5D3FD3] to-indigo-600 hover:from-[#4b32b0] hover:to-indigo-700 shadow-lg shadow-indigo-500/40 transition-all transform hover:scale-105">
                Completează Formularul
                <span className="material-icons ml-2">assignment</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Section */}
      <section id="donate" className="py-20 bg-[#FEF9EF] dark:bg-[#0B1120] relative overflow-hidden">
        <div className="max-w-screen-xl mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <span className="px-3 py-1 bg-[#5D3FD3]/10 text-[#5D3FD3] text-xs font-bold uppercase rounded-full tracking-wider inline-block">
              Susține Educația STEAM
            </span>
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white">
              Suntem recunoscători pentru orice sprijin!
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-base md:text-lg leading-relaxed">
              Fiecare donație ne ajută să dotăm atelierele de robotică, să organizăm cursuri practice și să inspirăm tinerii pasionați de tehnologie din România.
            </p>

            {/* Butonul de Deschidere a Formularului */}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setIsDonationModalOpen(true)}
                className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white rounded-full bg-gradient-to-r from-[#5D3FD3] to-purple-600 hover:from-[#4b32b0] hover:to-purple-700 shadow-xl shadow-purple-500/30 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span className="material-icons mr-2 text-xl">favorite</span>
                Donează acum
              </button>
              {STIM.iban && (
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                  sau prin transfer bancar: <span className="font-semibold text-gray-700 dark:text-gray-200 select-all whitespace-nowrap">{STIM.iban}</span> ({STIM.banca}), titular {STIM.denumire}
                </p>
              )}
            </div>

            <a href={D177_HASH} className="mt-8 flex flex-col sm:flex-row items-center gap-4 text-left bg-white dark:bg-[#15253E] border border-gray-100 dark:border-gray-700 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all group">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#5D3FD3]/10 text-[#5D3FD3] flex items-center justify-center">
                <span className="material-icons">business</span>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-bold font-display text-lg text-gray-900 dark:text-white">Ai o firmă? Sponsorizează prin Declarația 177</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Redirecționează până la 20% din impozitul pe profit către STIM. Îți generăm contractul precompletat.</p>
              </div>
              <span className="material-icons text-[#5D3FD3] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </a>
          </div>
        </div>
      </section>

      {/* Donation Popup Modal */}
      {isDonationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          {/* Click pe fundal pentru a închide */}
          <div
            className="absolute inset-0"
            onClick={() => setIsDonationModalOpen(false)}
          ></div>

          {/* Fereastra Formularului */}
          <div className="relative z-10 w-full max-w-[520px] bg-white dark:bg-[#15253E] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden max-h-[92vh] flex flex-col">
            {/* Header Modal */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 bg-[#5D3FD3] rounded-md flex items-center justify-center text-white overflow-hidden">
                  <LogoSTIM />
                </div>
                <span className="font-bold font-display text-gray-900 dark:text-white">
                  Susține STIM
                </span>
              </div>
              <button
                onClick={() => setIsDonationModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white p-1 rounded-lg transition-colors focus:outline-none"
                title="Închide"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Corp Modal cu Iframe */}
            <div className="overflow-y-auto p-2 md:p-4 flex justify-center">
              <iframe
                src="https://donorbox.org/embed/donation-stim?"
                name="donorbox"
                allowPaymentRequest="true"
                seamless="seamless"
                frameBorder="0"
                scrolling="no"
                height="800px"
                width="100%"
                style={{
                  maxWidth: '480px',
                  minWidth: '250px',
                  maxHeight: 'none',
                  border: 'none',
                  borderRadius: '8px'
                }}
                allow="payment"
                title="Donatii STIM"
              ></iframe>
            </div>
          </div>
        </div>
      )}
      {/* Despre Section */}
      <section id="about" className="py-20 bg-[#FEF9EF] dark:bg-[#0B1120]">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4 tech-border inline-block pb-4">Despre Asociația STIM</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold font-display text-[#5D3FD3]">Misiunea Noastră</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                STIM este o asociație non-profit dedicată promovării educației STEAM în România. Credem că viitorul aparține celor care înțeleg și aplică principiile științei, tehnologiei, ingineriei, artelor și matematicii într-un mod integrat și inovator.
              </p>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Prin programele noastre, conectăm studenții cu industria, oferim oportunități de dezvoltare practică și construim o comunitate diversă și incluzivă.
              </p>
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="bg-indigo-100 dark:bg-[#5D3FD3]/20 p-6 rounded-xl text-center border border-indigo-200 dark:border-[#5D3FD3]/30">
                  <span className="block text-3xl font-bold text-[#5D3FD3] mb-1">50+</span>
                  <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">Studenți implicați</span>
                </div>
                {/* <div className="bg-blue-100 dark:bg-blue-900/20 p-6 rounded-xl text-center border border-blue-200 dark:border-blue-800/30">
                  <span className="block text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">10+</span>
                  <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">Proiecte realizate</span>
                </div> */}
              </div>
            </div>
            <div className="bg-white dark:bg-[#15253E] p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-bold font-display text-gray-900 dark:text-white mb-6">Valorile Noastre</h3>
              <ul className="space-y-4">
                {['Interdisciplinaritate', 'Inovație și creativitate', 'Educație de calitate', 'Diversitate și incluziune', 'Impact social pozitiv'].map((val, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#89CFF0]"></span>
                    <span className="text-gray-700 dark:text-gray-200">{val}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Board Section */}
      <section className="py-20 bg-gray-50 dark:bg-[#0f1926]">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4">Consiliul Director</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">Echipa de conducere care ghidează viziunea și strategia asociației noastre</p>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            {boardMembers.map((member) => (
              <div key={member.name} className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)] bg-white dark:bg-[#15253E] rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 group text-center">
                <div className="relative w-28 h-28 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#5D3FD3] to-blue-400 p-1">
                    <Avatar name={member.name} image={member.image} />
                  </div>
                </div>
                <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white mb-1 group-hover:text-[#5D3FD3] transition-colors">{member.name}</h3>
                <p className="text-sm font-semibold text-[#5D3FD3] mb-3">{member.role}</p>
                {member.desc && <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{member.desc}</p>}
                {member.email && (
                  <a href={`mailto:${member.email}`} className="text-xs text-gray-400 hover:text-[#5D3FD3] transition-colors block mt-2 break-all">{member.email}</a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FIIRBots Section */}
      <section id="fiirbots" className="py-20 bg-[#FEF9EF] dark:bg-[#0B1120] overflow-hidden">
        <div className="max-w-screen-xl mx-auto px-4 text-center">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4 tech-border inline-block pb-4">Echipa FIIRBots</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mt-4">Susținem studenții pasionați din echipa de robotica FIIRBots!</p>
            <a href="https://fiirbots.ro" target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-[#5D3FD3] hover:text-[#4b32b0] font-medium">Vizitează site-ul echipei FIIRBots</a>
          </div>

          <div className="relative py-12 flex justify-center items-center">
            {/* Logo Container cu efecte */}
            <div className="relative w-64 h-64">
              <div className="absolute inset-0 bg-[#5D3FD3]/20 rounded-full blur-3xl animate-pulse"></div>
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <div className="transform hover:scale-110 transition-transform duration-500">
                  <LogoFiirbots />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="py-20 bg-gray-50 dark:bg-[#0f1926]">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4 tech-border inline-block pb-4">Proiectele Noastre</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mt-4">Inovații care conectează educația cu tehnologia viitorului</p>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {projects.map((project) => (
              <div key={project.title} className="flex-none w-full max-w-sm md:w-96 bg-white dark:bg-[#15253E] rounded-xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-700 group">
                <div className="h-48 overflow-hidden relative bg-gradient-to-br from-[#5D3FD3]/40 to-[#15253E]">
                  <div className="absolute inset-0 bg-[#5D3FD3]/20 group-hover:bg-[#5D3FD3]/0 transition-colors z-10"></div>
                  <img src={project.image} alt={project.title} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="p-6">
                  <div className="text-xs font-bold text-[#89CFF0] uppercase tracking-wider mb-2">{project.category}</div>
                  <h3 className="text-xl font-bold font-display text-gray-900 dark:text-white mb-3">{project.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{project.desc}</p>

                  <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-[#5D3FD3] font-semibold text-sm hover:underline flex items-center">
                    Detalii
                    <span className="material-icons text-sm ml-1">arrow_forward</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-[#FEF9EF] dark:bg-[#0B1120] relative">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4 tech-border inline-block pb-4">Contactează-ne</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mt-4">Hai să construim împreună viitorul educației STEAM în România</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="bg-white dark:bg-[#15253E] p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Trimite-ne un mesaj</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white" htmlFor="name">Nume complet</label>
                  <input
                    type="text" name="name" id="name" required
                    value={formData.name} onChange={handleChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#5D3FD3] focus:border-[#5D3FD3] block w-full p-3 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="Numele tău"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white" htmlFor="email">Email</label>
                  <input
                    type="email" name="email" id="email" required
                    value={formData.email} onChange={handleChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#5D3FD3] focus:border-[#5D3FD3] block w-full p-3 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="nume@exemplu.com"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white" htmlFor="subject">Subiect</label>
                  <input
                    type="text" name="subject" id="subject" required
                    value={formData.subject} onChange={handleChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#5D3FD3] focus:border-[#5D3FD3] block w-full p-3 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="Subiectul mesajului"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white" htmlFor="message">Mesaj</label>
                  <textarea
                    name="message" id="message" rows="4" required
                    value={formData.message} onChange={handleChange}
                    className="block p-3 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-[#5D3FD3] focus:border-[#5D3FD3] dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="Scrie mesajul tău aici..."
                  ></textarea>
                </div>
                <button type="submit" className="w-full text-white bg-[#5D3FD3] hover:bg-[#4b32b0] focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-3 text-center transition-colors">
                  Trimite mesajul
                </button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Informații de contact</h3>

              <div className="flex items-start space-x-4">
                <div className="bg-[#5D3FD3]/10 p-3 rounded-lg text-[#5D3FD3]">
                  <span className="material-icons">email</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Email</h4>
                  <a href={`mailto:${STIM.email}`} className="text-gray-600 dark:text-gray-400 hover:text-[#5D3FD3] transition-colors">{STIM.email}</a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-[#5D3FD3]/10 p-3 rounded-lg text-[#5D3FD3]">
                  <span className="material-icons">location_on</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Sediu</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{STIM.adresa}</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-[#5D3FD3]/10 p-3 rounded-lg text-[#5D3FD3]">
                  <span className="material-icons">business</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Sponsorizare prin D177</h4>
                  <a href={D177_HASH} className="text-gray-600 dark:text-gray-400 hover:text-[#5D3FD3] transition-colors text-sm">
                    Generează contractul de sponsorizare precompletat
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-[#5D3FD3]/10 p-3 rounded-lg text-[#5D3FD3]">
                  <span className="material-icons">assignment_turned_in</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Formular 230</h4>
                  <a href="https://formular230.ro/asociatia-stim-noi-suntem-viitorul" target="_blank" rel="noopener noreferrer" className="text-gray-600 dark:text-gray-400 hover:text-[#5D3FD3] transition-colors break-all text-sm">
                    https://formular230.ro/asociatia-stim-noi-suntem-viitorul
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-[#5D3FD3]/10 p-3 rounded-lg text-[#5D3FD3]">
                  <span className="material-icons">share</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Social Media</h4>
                  <div className="flex space-x-4 mt-2">
                    <a href="https://linkedin.com/company/asociatiastim" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors">
                      <span className="font-display font-bold">in</span>
                    </a>
                    <a href="https://instagram.com/asociatiastim" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-pink-600 text-white flex items-center justify-center hover:bg-pink-700 transition-colors">
                      <span className="font-display font-bold">ig</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-6 bg-[#15253E] rounded-xl text-white relative overflow-hidden">
                <div className="relative z-10 flex items-center space-x-3">
                  <div className="w-10 h-10 border-2 border-white rounded flex items-center justify-center font-display font-bold">
                    <LogoSTIM />
                  </div>
                  <span className="font-bold font-display text-lg">STIM - Noi suntem viitorul</span>
                </div>
                <div className="absolute right-0 bottom-0 opacity-10">
                  <svg height="100" viewBox="0 0 100 100" width="100">
                    <path d="M0 100 L100 0 L100 100 Z" fill="white"></path>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      </main>
      )}

      {/* Footer */}
      <footer className="bg-[#15253E] dark:bg-[#0B1120] text-gray-300 py-12 border-t border-gray-700">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-1">
              <a href="#home" className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 border border-white rounded flex items-center justify-center text-white font-display font-bold text-lg overflow-hidden">
                  <LogoSTIM />
                </div>
                <span className="text-xl font-bold text-white font-display">STIM</span>
              </a>
              <p className="text-sm text-gray-400 mb-4">
                Construim viitorul prin educație STEAM inovatoare și incluzivă pentru toți tinerii din România.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4 font-display">Linkuri rapide</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#about" className="hover:text-[#5D3FD3] transition-colors">Despre noi</a></li>
                <li><a href="#fiirbots" className="hover:text-[#5D3FD3] transition-colors">Echipa FIIRBots</a></li>
                <li><a href="#projects" className="hover:text-[#5D3FD3] transition-colors">Proiecte</a></li>
                <li><a href="#donate" className="hover:text-[#5D3FD3] transition-colors">Donează</a></li>
                <li><a href={D177_HASH} className="hover:text-[#5D3FD3] transition-colors">Sponsorizare D177</a></li>
                <li><a href="#contact" className="hover:text-[#5D3FD3] transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4 font-display">Proiecte</h3>
              <ul className="space-y-2 text-sm">
                {projects.map((p) => (
                  <li key={p.title}>
                    <a href="#projects" className="hover:text-[#5D3FD3] transition-colors">{p.title}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4 font-display">Urmărește-ne</h3>
              <div className="flex space-x-3">
                <a href="https://linkedin.com/company/asociatiastim" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-8 h-8 rounded-full bg-[#5D3FD3]/20 hover:bg-[#5D3FD3] flex items-center justify-center text-white transition-colors">
                  <span className="font-xs font-bold">in</span>
                </a>
                <a href="https://instagram.com/asociatiastim" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-8 h-8 rounded-full bg-[#5D3FD3]/20 hover:bg-[#5D3FD3] flex items-center justify-center text-white transition-colors">
                  <span className="font-xs font-bold">ig</span>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-12 pt-8 text-center text-xs text-gray-500 space-y-2">
            <p>{STIM.denumire} · CIF {STIM.cif} · {STIM.registru}</p>
            <p>{STIM.adresa}</p>
            <p>© {new Date().getFullYear()} STIM - Noi suntem viitorul. Toate drepturile rezervate.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;