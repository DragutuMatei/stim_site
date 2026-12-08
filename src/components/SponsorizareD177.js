import React, { useMemo, useState } from 'react';
import { STIM } from '../data/stim';

const emptyCompany = {
  denumire: '',
  cui: '',
  regCom: '',
  sediu: '',
  reprezentant: '',
  functie: 'Administrator',
  email: '',
  telefon: '',
  suma: '',
  an: '',
};

const formatLei = (value) =>
  new Intl.NumberFormat('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value || 0);

const parseNumber = (value) => {
  if (value === '' || value === null || value === undefined) return 0;
  let text = String(value).replace(/\s/g, '');
  if (text.includes(',')) {
    // format românesc: 1.234.567,89
    text = text.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    // doar separatori de mii: 2.500.000
    text = text.replace(/\./g, '');
  }
  const n = parseFloat(text);
  return Number.isFinite(n) ? n : 0;
};

// Anul fiscal pentru care se mai poate depune D177: până la 25 iunie se depune pentru anul anterior.
const defaultFiscalYear = () => {
  const today = new Date();
  const year = today.getFullYear();
  const deadlineThisYear = new Date(year, 5, 25, 23, 59, 59);
  return today <= deadlineThisYear ? year - 1 : year;
};

const inputClass =
  'bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#5D3FD3] focus:border-[#5D3FD3] block w-full p-3 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white';
const labelClass = 'block mb-2 text-sm font-medium text-gray-900 dark:text-white';

const CopyField = ({ label, value, copyValue }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue || value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      // clipboard indisponibil (ex. http) - utilizatorul poate selecta manual textul
    }
  };

  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-1">{label}</div>
        <div className="text-gray-900 dark:text-white font-medium break-words select-all">{value}</div>
      </div>
      <button
        type="button"
        onClick={copy}
        className="flex-shrink-0 inline-flex items-center text-xs font-semibold text-[#5D3FD3] hover:text-[#4b32b0] px-2 py-1 rounded-md hover:bg-[#5D3FD3]/10 transition-colors"
        title={`Copiază ${label}`}
      >
        <span className="material-icons text-base mr-1">{copied ? 'check' : 'content_copy'}</span>
        {copied ? 'Copiat' : 'Copiază'}
      </button>
    </div>
  );
};

const Line = ({ value, placeholder = '....................................' }) => (
  <strong>{value && String(value).trim() ? value : placeholder}</strong>
);

const SponsorizareD177 = () => {
  const [calc, setCalc] = useState({ cifra: '', impozit: '', dejaScazut: '' });
  const [company, setCompany] = useState(() => ({ ...emptyCompany, an: String(defaultFiscalYear()) }));
  const [showDocument, setShowDocument] = useState(false);

  const fiscalYear = parseInt(company.an, 10) || defaultFiscalYear();
  const deadline = `25 iunie ${fiscalYear + 1}`;
  const ibanText = STIM.iban ? `${STIM.iban}${STIM.banca ? ` (${STIM.banca})` : ''}` : `se comunică la cerere, la ${STIM.email}`;

  const limits = useMemo(() => {
    const cifra = parseNumber(calc.cifra);
    const impozit = parseNumber(calc.impozit);
    const deja = parseNumber(calc.dejaScazut);
    const plafonCA = cifra * 0.0075;
    const plafonImpozit = impozit * 0.2;
    const plafon = Math.min(plafonCA, plafonImpozit);
    const disponibil = Math.max(0, plafon - deja);
    return { plafonCA, plafonImpozit, plafon, disponibil, hasData: cifra > 0 && impozit > 0 };
  }, [calc]);

  const handleCompany = (e) => setCompany({ ...company, [e.target.name]: e.target.value });
  const handleCalc = (e) => setCalc({ ...calc, [e.target.name]: e.target.value });

  const useCalculatedAmount = () => {
    if (limits.disponibil > 0) {
      setCompany({ ...company, suma: limits.disponibil.toFixed(2).replace('.', ',') });
    }
  };

  const generate = (e) => {
    e.preventDefault();
    setShowDocument(true);
    setTimeout(() => {
      const el = document.getElementById('d177-document');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const sumaText = company.suma ? `${formatLei(parseNumber(company.suma))} lei` : '';
  const today = new Date().toLocaleDateString('ro-RO');

  const mailtoLink = useMemo(() => {
    const subject = `Sponsorizare D177 - ${company.denumire || 'firmă'}`;
    const body = [
      'Bună ziua,',
      '',
      `Dorim să susținem Asociația STIM prin redirecționarea impozitului pe profit (Formularul 177) pentru anul fiscal ${fiscalYear}.`,
      '',
      `Denumire: ${company.denumire}`,
      `CUI: ${company.cui}`,
      `Nr. Reg. Com.: ${company.regCom}`,
      `Sediu: ${company.sediu}`,
      `Reprezentant legal: ${company.reprezentant} (${company.functie})`,
      `Email: ${company.email}`,
      `Telefon: ${company.telefon}`,
      `Suma estimată: ${sumaText}`,
      '',
      'Vă rugăm să ne transmiteți contractul de sponsorizare semnat.',
    ].join('\n');
    return `mailto:${STIM.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [company, fiscalYear, sumaText]);

  const steps = [
    { icon: 'calculate', title: 'Calculezi suma', text: 'Folosește calculatorul de mai jos pentru a afla cât poți redirecționa: cel mult 20% din impozitul pe profit, fără a depăși 0,75% din cifra de afaceri.' },
    { icon: 'edit_document', title: 'Generezi contractul', text: 'Completezi datele firmei și obții contractul de sponsorizare precompletat, plus toate datele STIM necesare pentru D177.' },
    { icon: 'draw', title: 'Semnăm contractul', text: `Ne trimiți contractul semnat la ${STIM.email}, iar noi ți-l returnăm semnat de asociație.` },
    { icon: 'send', title: 'Depui Formularul 177', text: `Depui D177 online la ANAF (SPV / e-guvernare.ro), semnat electronic, până la termenul declarației anuale 101 (de regulă ${deadline}).` },
  ];

  return (
    <>
      {/* Hero D177 */}
      <section className="relative pt-32 pb-16 overflow-hidden bg-[#15253E] dark:bg-[#0B1120]">
        <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#5D3FD3 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
        <div className="relative z-10 max-w-screen-xl mx-auto px-4 text-center lg:text-left">
          <a href="#home" className="no-print inline-flex items-center text-sm text-gray-300 hover:text-white mb-6 transition-colors">
            <span className="material-icons text-base mr-1">arrow_back</span>
            Înapoi la pagina principală
          </a>
          <div className="max-w-3xl space-y-6 animate-fade-in-up mx-auto lg:mx-0">
            <span className="px-3 py-1 bg-[#89CFF0]/20 text-[#89CFF0] text-xs font-bold uppercase rounded-full tracking-widest inline-block">Pentru companii · Formularul 177</span>
            <h1 className="text-4xl md:text-6xl font-extrabold font-display leading-tight text-white">
              Sponsorizează STIM <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-[#5D3FD3]">fără costuri pentru firmă</span>
            </h1>
            <p className="text-lg text-gray-300 font-light">
              Firmele plătitoare de impozit pe profit pot redirecționa până la 20% din impozitul datorat către o asociație. Banii pleacă oricum la buget, așa că pot ajunge direct în atelierele de robotică și proiectele STEAM pe care le susținem.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
              <a href="#d177-formular" className="inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white rounded-full bg-gradient-to-r from-[#5D3FD3] to-purple-600 hover:from-[#4b32b0] hover:to-purple-700 shadow-lg shadow-purple-500/30 transition-all hover:-translate-y-1">
                Generează contractul
                <span className="material-icons ml-2 text-sm">arrow_downward</span>
              </a>
              <a href="#d177-calculator" className="inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-white border border-gray-600 rounded-full hover:bg-white/10 transition-all">
                Calculează suma
              </a>
            </div>
          </div>
        </div>
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-[#5D3FD3] blur-[120px] opacity-20 rounded-full pointer-events-none"></div>
      </section>

      {/* Pași */}
      <section className="no-print py-20 bg-[#FEF9EF] dark:bg-[#0B1120]">
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4 tech-border inline-block pb-4">Cum funcționează</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="bg-white dark:bg-[#15253E] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#5D3FD3]/10 text-[#5D3FD3] flex items-center justify-center">
                    <span className="material-icons">{step.icon}</span>
                  </div>
                  <span className="font-display font-bold text-3xl text-gray-200 dark:text-gray-700">0{i + 1}</span>
                </div>
                <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8 max-w-2xl mx-auto">
            Suma nu este plătită de firmă: după aprobarea cererii, ANAF virează direct către STIM suma redirecționată din impozitul pe profit (termenul de soluționare este de 45 de zile).
          </p>
        </div>
      </section>

      {/* Calculator + date STIM */}
      <section id="d177-calculator" className="no-print py-20 bg-gray-50 dark:bg-[#0f1926]">
        <div className="max-w-screen-xl mx-auto px-4 grid lg:grid-cols-2 gap-12">
          <div className="bg-white dark:bg-[#15253E] p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold font-display text-gray-900 dark:text-white mb-2">Calculator sumă maximă</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Valorile pentru anul fiscal {fiscalYear}, în lei. Cifrele exacte le confirmă contabilul firmei.</p>
            <div className="space-y-5">
              <div>
                <label className={labelClass} htmlFor="cifra">Cifra de afaceri</label>
                <input id="cifra" name="cifra" inputMode="decimal" value={calc.cifra} onChange={handleCalc} className={inputClass} placeholder="ex. 2.500.000" />
              </div>
              <div>
                <label className={labelClass} htmlFor="impozit">Impozit pe profit datorat</label>
                <input id="impozit" name="impozit" inputMode="decimal" value={calc.impozit} onChange={handleCalc} className={inputClass} placeholder="ex. 80.000" />
              </div>
              <div>
                <label className={labelClass} htmlFor="dejaScazut">Sponsorizări deja scăzute din impozit în anul respectiv</label>
                <input id="dejaScazut" name="dejaScazut" inputMode="decimal" value={calc.dejaScazut} onChange={handleCalc} className={inputClass} placeholder="0" />
              </div>
            </div>

            <div className="mt-8 rounded-xl bg-indigo-50 dark:bg-[#5D3FD3]/15 border border-indigo-100 dark:border-[#5D3FD3]/30 p-5">
              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <div className="text-gray-500 dark:text-gray-400">0,75% din cifra de afaceri</div>
                  <div className="font-semibold text-gray-900 dark:text-white">{formatLei(limits.plafonCA)} lei</div>
                </div>
                <div>
                  <div className="text-gray-500 dark:text-gray-400">20% din impozitul pe profit</div>
                  <div className="font-semibold text-gray-900 dark:text-white">{formatLei(limits.plafonImpozit)} lei</div>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Poți redirecționa către STIM până la</div>
              <div className="text-3xl font-bold font-display text-[#5D3FD3]">{formatLei(limits.disponibil)} lei</div>
              {limits.hasData && limits.disponibil > 0 && (
                <button type="button" onClick={useCalculatedAmount} className="mt-3 text-sm font-semibold text-[#5D3FD3] hover:underline inline-flex items-center">
                  Folosește această sumă în contract
                  <span className="material-icons text-sm ml-1">arrow_downward</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white dark:bg-[#15253E] p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-bold font-display text-gray-900 dark:text-white mb-2">Datele STIM pentru D177</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Le găsești și în documentul generat, gata de copiat în secțiunea beneficiarului.</p>
              <CopyField label="Denumire beneficiar" value={STIM.denumire} />
              <CopyField label="Cod de identificare fiscală (CIF)" value={STIM.cif} />
              <CopyField label="Cont bancar (IBAN)" value={ibanText} copyValue={STIM.iban ? STIM.iban.replace(/\s/g, '') : ibanText} />
              <CopyField label="Sediu" value={STIM.adresa} />
              <CopyField label="Înregistrare" value={STIM.registru} />
              <CopyField label="Email" value={STIM.email} />
            </div>

            <div className="p-6 bg-[#15253E] rounded-xl text-white">
              <h4 className="font-bold font-display text-lg mb-3">Cine poate folosi D177</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex gap-2"><span className="material-icons text-base text-green-400">check_circle</span>Firmele plătitoare de impozit pe profit.</li>
                <li className="flex gap-2"><span className="material-icons text-base text-red-400">cancel</span>Nu se aplică microîntreprinderilor.</li>
                <li className="flex gap-2"><span className="material-icons text-base text-red-400">cancel</span>Nu se aplică dacă firma datorează impozitul minim pe cifra de afaceri (IMCA).</li>
                <li className="flex gap-2"><span className="material-icons text-base text-[#89CFF0]">event</span>Termen: până la termenul declarației anuale 101, de regulă 25 iunie a anului următor.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Formular date firmă */}
      <section id="d177-formular" className="no-print py-20 bg-[#FEF9EF] dark:bg-[#0B1120]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-gray-900 dark:text-white mb-4 tech-border inline-block pb-4">Datele firmei</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mt-4">Datele rămân în browserul tău și sunt folosite doar pentru a genera documentul.</p>
          </div>

          <form onSubmit={generate} className="bg-white dark:bg-[#15253E] p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="denumire">Denumirea firmei</label>
                <input id="denumire" name="denumire" required value={company.denumire} onChange={handleCompany} className={inputClass} placeholder="ex. EXEMPLU SRL" />
              </div>
              <div>
                <label className={labelClass} htmlFor="cui">CUI</label>
                <input id="cui" name="cui" required value={company.cui} onChange={handleCompany} className={inputClass} placeholder="ex. RO12345678" />
              </div>
              <div>
                <label className={labelClass} htmlFor="regCom">Nr. Registrul Comerțului</label>
                <input id="regCom" name="regCom" value={company.regCom} onChange={handleCompany} className={inputClass} placeholder="ex. J40/1234/2020" />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="sediu">Sediul social</label>
                <input id="sediu" name="sediu" required value={company.sediu} onChange={handleCompany} className={inputClass} placeholder="Localitate, stradă, număr, județ/sector" />
              </div>
              <div>
                <label className={labelClass} htmlFor="reprezentant">Reprezentant legal</label>
                <input id="reprezentant" name="reprezentant" required value={company.reprezentant} onChange={handleCompany} className={inputClass} placeholder="Nume și prenume" />
              </div>
              <div>
                <label className={labelClass} htmlFor="functie">Funcția</label>
                <input id="functie" name="functie" value={company.functie} onChange={handleCompany} className={inputClass} />
              </div>
              <div>
                <label className={labelClass} htmlFor="d177-email">Email</label>
                <input id="d177-email" type="email" name="email" value={company.email} onChange={handleCompany} className={inputClass} placeholder="nume@firma.ro" />
              </div>
              <div>
                <label className={labelClass} htmlFor="telefon">Telefon</label>
                <input id="telefon" name="telefon" value={company.telefon} onChange={handleCompany} className={inputClass} placeholder="07xx xxx xxx" />
              </div>
              <div>
                <label className={labelClass} htmlFor="suma">Suma redirecționată (lei)</label>
                <input id="suma" name="suma" inputMode="decimal" value={company.suma} onChange={handleCompany} className={inputClass} placeholder="ex. 10.000" />
              </div>
              <div>
                <label className={labelClass} htmlFor="an">Anul fiscal</label>
                <input id="an" name="an" type="number" min="2023" max="2100" value={company.an} onChange={handleCompany} className={inputClass} />
              </div>
            </div>
            <button type="submit" className="mt-8 w-full inline-flex items-center justify-center text-white bg-gradient-to-r from-[#5D3FD3] to-purple-600 hover:from-[#4b32b0] hover:to-purple-700 font-bold rounded-xl text-base px-5 py-4 shadow-lg shadow-purple-500/30 transition-all">
              <span className="material-icons mr-2">description</span>
              Generează contractul și datele pentru D177
            </button>
          </form>
        </div>
      </section>

      {/* Document generat */}
      {showDocument && (
        <section id="d177-document" className="py-16 bg-gray-50 dark:bg-[#0f1926]">
          <div className="max-w-4xl mx-auto px-4">
            <div className="no-print flex flex-col sm:flex-row gap-3 justify-center mb-8">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center px-6 py-3 text-sm font-bold text-white rounded-full bg-[#5D3FD3] hover:bg-[#4b32b0] shadow-md transition-colors">
                <span className="material-icons mr-2 text-base">picture_as_pdf</span>
                Descarcă PDF / Printează
              </button>
              <a href={mailtoLink} className="inline-flex items-center justify-center px-6 py-3 text-sm font-bold text-[#5D3FD3] rounded-full border border-[#5D3FD3] hover:bg-[#5D3FD3]/10 transition-colors">
                <span className="material-icons mr-2 text-base">mail</span>
                Trimite-ne datele pe email
              </a>
            </div>

            <article id="print-area" className="bg-white text-gray-900 rounded-2xl shadow-lg border border-gray-200 p-8 md:p-12 text-[15px] leading-relaxed font-serif">
              <h2 className="text-center text-xl font-bold uppercase mb-1">Contract de sponsorizare</h2>
              <p className="text-center text-sm mb-8">nr. ........ din {today}</p>

              <h3 className="font-bold uppercase mb-2">I. Părțile contractante</h3>
              <p className="mb-3">
                1. <Line value={company.denumire} />, cu sediul în <Line value={company.sediu} />, înregistrată la Registrul Comerțului sub nr. <Line value={company.regCom} />, CUI <Line value={company.cui} />, reprezentată legal prin <Line value={company.reprezentant} />, în calitate de <Line value={company.functie} />, denumită în continuare <strong>SPONSOR</strong>,
              </p>
              <p className="mb-3">și</p>
              <p className="mb-6">
                2. <strong>{STIM.denumire}</strong>, cu sediul în {STIM.adresa}, CIF <strong>{STIM.cif}</strong>, înscrisă în {STIM.registru}, cont IBAN <Line value={ibanText} />, reprezentată legal prin <strong>{STIM.reprezentant}</strong>, în calitate de {STIM.functieReprezentant}, denumită în continuare <strong>BENEFICIAR</strong>,
              </p>
              <p className="mb-6">au convenit încheierea prezentului contract de sponsorizare, în temeiul Legii nr. 32/1994 privind sponsorizarea, cu modificările și completările ulterioare, și al prevederilor Codului fiscal.</p>

              <h3 className="font-bold uppercase mb-2">II. Obiectul contractului</h3>
              <p className="mb-6">
                Obiectul contractului îl constituie sponsorizarea Beneficiarului cu suma de <Line value={sumaText} />, prin redirecționarea unei părți din impozitul pe profit datorat de Sponsor pentru anul fiscal <strong>{fiscalYear}</strong>, pe baza cererii depuse la ANAF prin Formularul 177. Suma va fi utilizată pentru susținerea activităților statutare ale Beneficiarului, în domeniul educației STEAM.
              </p>

              <h3 className="font-bold uppercase mb-2">III. Obligațiile părților</h3>
              <p className="mb-2">Sponsorul se obligă să depună la ANAF Formularul 177, completat cu datele Beneficiarului, până la termenul legal (de regulă {deadline}).</p>
              <p className="mb-6">Beneficiarul se obligă să utilizeze suma primită exclusiv pentru activitățile sale non-profit și să facă publică sponsorizarea, cu respectarea Legii nr. 32/1994, fără a aduce atingere imaginii Sponsorului.</p>

              <h3 className="font-bold uppercase mb-2">IV. Dispoziții finale</h3>
              <p className="mb-10">Prezentul contract a fost încheiat în două exemplare, câte unul pentru fiecare parte, și intră în vigoare la data semnării.</p>

              <div className="avoid-break grid grid-cols-2 gap-8 mb-12">
                <div>
                  <div className="font-bold">SPONSOR</div>
                  <div><Line value={company.denumire} /></div>
                  <div className="text-sm">prin <Line value={company.reprezentant} /></div>
                  <div className="mt-10 border-t border-gray-400 pt-1 text-xs text-gray-500">Semnătura</div>
                </div>
                <div>
                  <div className="font-bold">BENEFICIAR</div>
                  <div><strong>{STIM.denumire}</strong></div>
                  <div className="text-sm">prin {STIM.reprezentant}</div>
                  <div className="mt-10 border-t border-gray-400 pt-1 text-xs text-gray-500">Semnătura</div>
                </div>
              </div>

              <div className="page-break border-t-2 border-dashed border-gray-300 pt-8">
                <h2 className="text-center text-lg font-bold uppercase mb-6">Anexă - date pentru completarea Formularului 177</h2>
                <table className="w-full text-sm border-collapse mb-6">
                  <tbody>
                    <tr className="bg-gray-100"><td colSpan="2" className="p-2 font-bold uppercase">Contribuabil (sponsor)</td></tr>
                    <tr><td className="p-2 border border-gray-200 w-1/3">Denumire</td><td className="p-2 border border-gray-200"><Line value={company.denumire} /></td></tr>
                    <tr><td className="p-2 border border-gray-200">CUI</td><td className="p-2 border border-gray-200"><Line value={company.cui} /></td></tr>
                    <tr><td className="p-2 border border-gray-200">Anul fiscal</td><td className="p-2 border border-gray-200"><strong>{fiscalYear}</strong></td></tr>
                    <tr className="bg-gray-100"><td colSpan="2" className="p-2 font-bold uppercase">Entitatea beneficiară</td></tr>
                    <tr><td className="p-2 border border-gray-200">Denumire</td><td className="p-2 border border-gray-200"><strong>{STIM.denumire}</strong></td></tr>
                    <tr><td className="p-2 border border-gray-200">Cod de identificare fiscală</td><td className="p-2 border border-gray-200"><strong>{STIM.cif}</strong></td></tr>
                    <tr><td className="p-2 border border-gray-200">Cont bancar (IBAN)</td><td className="p-2 border border-gray-200"><strong>{ibanText}</strong></td></tr>
                    <tr><td className="p-2 border border-gray-200">Suma redirecționată</td><td className="p-2 border border-gray-200"><Line value={sumaText} /></td></tr>
                    <tr><td className="p-2 border border-gray-200">Contract de sponsorizare</td><td className="p-2 border border-gray-200">nr. ........ din {today}</td></tr>
                  </tbody>
                </table>
                <p className="text-sm text-gray-600">
                  Formularul 177 („Cerere privind redirecționarea impozitului pe profit”) se descarcă de pe site-ul ANAF, se completează cu datele de mai sus, se semnează cu certificat digital și se depune online prin SPV sau e-guvernare.ro până la {deadline}. Pentru întrebări: {STIM.email}.
                </p>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <section className="no-print py-10 bg-[#FEF9EF] dark:bg-[#0B1120]">
        <p className="max-w-3xl mx-auto px-4 text-center text-xs text-gray-500 dark:text-gray-400">
          Informațiile de pe această pagină au caracter orientativ. Plafonul exact și eligibilitatea firmei se stabilesc împreună cu contabilul, conform Codului fiscal în vigoare pentru anul fiscal respectiv.
        </p>
      </section>
    </>
  );
};

export default SponsorizareD177;
