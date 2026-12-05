import React, { useState, useMemo } from 'react';
import { Terminal, Radar, ClipboardCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { OSCP_PRIVESC_LAB, CEH_NMAP_LAB, ISO_AUDIT_LAB } from '../../data/advancedSocData';
import { LabSolutionPanel, LabSolutionStep } from '../labs/LabSolutionPanel';

interface CertPracticalLabsViewProps {
  passedIds: string[];
  onPassCertLab: (labId: string) => void;
}

type CertLabTab = 'oscp' | 'ceh' | 'iso';

export const CertPracticalLabsView: React.FC<CertPracticalLabsViewProps> = ({
  passedIds,
  onPassCertLab
}) => {
  const [activeLab, setActiveLab] = useState<CertLabTab>('oscp');

  // --- OSCP State ---
  const [cmdInput, setCmdInput] = useState('');
  const [terminalLines, setTerminalLines] = useState<Array<{ cmd: string; out: string }>>([
    {
      cmd: 'whoami && hostname',
      out: `${OSCP_PRIVESC_LAB.username}\n${OSCP_PRIVESC_LAB.hostname} (10.10.11.42)`
    }
  ]);
  const [oscpFlagInput, setOscpFlagInput] = useState('');
  const [oscpRemChoice, setOscpRemChoice] = useState<number | null>(null);
  const [oscpFailed, setOscpFailed] = useState(0);
  const [oscpMsg, setOscpMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // --- CEH Nmap State ---
  const [nmapRisks, setNmapRisks] = useState<Record<string, 'CRITIQUE' | 'MOYEN' | 'FAIBLE'>>({});
  const [cehAnswers, setCehAnswers] = useState<Record<string, number>>({});
  const [cehFailed, setCehFailed] = useState(0);
  const [cehMsg, setCehMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // --- ISO 27001 State ---
  const [isoVerdicts, setIsoVerdicts] = useState<
    Record<string, 'NC Majeure' | 'NC Mineure' | 'Observation' | 'Conforme'>
  >({});
  const [isoFailed, setIsoFailed] = useState(0);
  const [isoMsg, setIsoMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const oscpSolution = useMemo<LabSolutionStep[]>(
    () => [
      {
        label: '1. Énumérer les droits sudo puis exploiter GTFOBins (find)',
        value: 'sudo -l\nsudo /usr/bin/find . -exec /bin/sh \\;',
        note: 'www-data dispose de (root) NOPASSWD sur /usr/bin/find, permettant un shell root immédiat.'
      },
      {
        label: '2. Flag /root/proof.txt',
        value: OSCP_PRIVESC_LAB.expectedFlag
      },
      {
        label: '3. Remédiation Blue Team attendue',
        value: OSCP_PRIVESC_LAB.remediationQuestion.options[OSCP_PRIVESC_LAB.remediationQuestion.correctIndex],
        note: OSCP_PRIVESC_LAB.remediationQuestion.explanation
      }
    ],
    []
  );

  const cehSolution = useMemo<LabSolutionStep[]>(
    () => [
      ...CEH_NMAP_LAB.findings.map((f) => ({
        label: `Criticité — ${f.portLabel}`,
        value: f.correctRisk,
        note: f.rationale
      })),
      ...CEH_NMAP_LAB.questions.map((q) => ({
        label: q.prompt,
        value: q.options[q.correctIndex],
        note: q.explanation
      }))
    ],
    []
  );

  const isoSolution = useMemo<LabSolutionStep[]>(
    () =>
      ISO_AUDIT_LAB.auditItems.map((item, idx) => ({
        label: `0${idx + 1}. ${item.title} (${item.referenceControl})`,
        value: item.expectedVerdict,
        note: item.explanation
      })),
    []
  );

  const runOscpCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    let out = `bash: ${trimmed.split(' ')[0]}: commande non reconnue dans ce bac à sable (tapez "help").`;

    const exact = Object.prototype.hasOwnProperty.call(OSCP_PRIVESC_LAB.commands, trimmed)
      ? OSCP_PRIVESC_LAB.commands[trimmed]
      : null;

    if (exact) {
      out = exact;
    } else {
      const matchedExploit = OSCP_PRIVESC_LAB.exploitPatterns.find((p) =>
        trimmed.toLowerCase().includes(p.match.toLowerCase())
      );
      if (matchedExploit) {
        out = matchedExploit.output;
      }
    }

    setTerminalLines((prev) => [...prev, { cmd: trimmed, out }]);
    setCmdInput('');
  };

  const validateOscp = () => {
    const flagOk = oscpFlagInput.trim() === OSCP_PRIVESC_LAB.expectedFlag;
    const remOk = oscpRemChoice === OSCP_PRIVESC_LAB.remediationQuestion.correctIndex;
    if (flagOk && remOk) {
      setOscpMsg({
        ok: true,
        text: 'Mini-labo OSCP validé : élévation root prouvée via GTFOBins (sudo find) et remédiation moindre privilège exacte.'
      });
      onPassCertLab(OSCP_PRIVESC_LAB.id);
    } else {
      setOscpFailed((n) => n + 1);
      setOscpMsg({
        ok: false,
        text: !flagOk
          ? 'Flag /root/proof.txt incorrect. Lancez sudo -l puis exploitez le binaire autorisé (ex: sudo /usr/bin/find . -exec /bin/sh \\;).'
          : 'Le flag est exact, mais la remédiation Blue Team sélectionnée est incorrecte.'
      });
    }
  };

  const validateCeh = () => {
    const allRisksOk = CEH_NMAP_LAB.findings.every((f) => nmapRisks[f.id] === f.correctRisk);
    const allQOk = CEH_NMAP_LAB.questions.every((q) => cehAnswers[q.id] === q.correctIndex);
    if (allRisksOk && allQOk) {
      setCehMsg({
        ok: true,
        text: 'Mini-labo CEH validé : surface d’attaque Nmap correctement priorisée (Redis 6379 + Samba SMBv1 en critique).'
      });
      onPassCertLab(CEH_NMAP_LAB.id);
    } else {
      setCehFailed((n) => n + 1);
      setCehMsg({
        ok: false,
        text: !allRisksOk
          ? 'Revoyez la criticité d’au moins un port exposé (pensez aux services sans authentification ou protocoles obsolètes).'
          : 'Une des questions techniques Nmap / CEH est incorrecte.'
      });
    }
  };

  const validateIso = () => {
    const correctCount = ISO_AUDIT_LAB.auditItems.filter(
      (item) => isoVerdicts[item.id] === item.expectedVerdict
    ).length;
    if (correctCount === ISO_AUDIT_LAB.auditItems.length) {
      setIsoMsg({
        ok: true,
        text: `Mini-labo ISO 27001:2022 validé : vos ${ISO_AUDIT_LAB.auditItems.length} qualifications d’audit (NC Majeure, NC Mineure, Conforme) sont irréprochables.`
      });
      onPassCertLab(ISO_AUDIT_LAB.id);
    } else {
      setIsoFailed((n) => n + 1);
      setIsoMsg({
        ok: false,
        text: `${correctCount}/${ISO_AUDIT_LAB.auditItems.length} qualifications exactes. Rappel ISO 19011 : une défaillance systémique ou l’absence d’une clause centrale (9.2/9.3 ou SoA erronée) est une NC Majeure ; un écart isolé est une NC Mineure.`
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Lab Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            id: 'oscp' as const,
            labId: OSCP_PRIVESC_LAB.id,
            badge: 'OSCP (OffSec)',
            title: 'Énumération & PrivEsc Linux',
            icon: <Terminal className="w-4 h-4" />
          },
          {
            id: 'ceh' as const,
            labId: CEH_NMAP_LAB.id,
            badge: 'CEH (EC-Council)',
            title: 'Analyse Scan Nmap & Risques',
            icon: <Radar className="w-4 h-4" />
          },
          {
            id: 'iso' as const,
            labId: ISO_AUDIT_LAB.id,
            badge: 'ISO 27001:2022 (PECB)',
            title: 'Audit SoA & Non-Conformités',
            icon: <ClipboardCheck className="w-4 h-4" />
          }
        ].map((item) => {
          const active = activeLab === item.id;
          const done = passedIds.includes(item.labId);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveLab(item.id)}
              className={`p-4 rounded-xl border text-left transition-colors ${
                active
                  ? 'bg-sky-950/35 border-sky-500/70'
                  : 'bg-[#111827] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-sky-400 inline-flex items-center gap-1.5">
                  {item.icon}
                  {item.badge}
                </span>
                {done && (
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Validé
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold text-slate-100 mt-1.5">{item.title}</div>
            </button>
          );
        })}
      </div>

      {/* LAB 1: OSCP LINUX PRIVESC */}
      {activeLab === 'oscp' && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <div className="text-xs font-mono text-sky-400">{OSCP_PRIVESC_LAB.certBadge}</div>
            <h2 className="text-xl font-bold text-slate-50 mt-1">{OSCP_PRIVESC_LAB.title}</h2>
            <p className="text-sm text-slate-300 mt-1">{OSCP_PRIVESC_LAB.brief}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Commandes rapides :</span>
            {OSCP_PRIVESC_LAB.commandsHint.map((hint) => (
              <button
                key={hint}
                type="button"
                onClick={() => runOscpCommand(hint)}
                className="px-2.5 py-1 font-mono bg-[#0B0F17] border border-slate-800 hover:border-sky-600 text-sky-300 rounded-md"
              >
                {hint}
              </button>
            ))}
          </div>

          <div className="bg-[#080C12] border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-3 max-h-72 overflow-y-auto">
            {terminalLines.map((entry, idx) => (
              <div key={idx} className="space-y-1">
                <div className="text-emerald-400">
                  {OSCP_PRIVESC_LAB.username}@{OSCP_PRIVESC_LAB.hostname}:~$ {entry.cmd}
                </div>
                <pre className="text-slate-200 whitespace-pre-wrap leading-relaxed">{entry.out}</pre>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runOscpCommand(cmdInput);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="Saisissez une commande Linux (ex: sudo -l ou exploit GTFOBins)..."
              className="flex-1 px-3.5 py-2.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg whitespace-nowrap"
            >
              Exécuter
            </button>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4 border-t border-slate-800">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                1. Flag contenu dans /root/proof.txt
              </label>
              <input
                type="text"
                value={oscpFlagInput}
                onChange={(e) => setOscpFlagInput(e.target.value)}
                placeholder="OSCP{...}"
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                2. {OSCP_PRIVESC_LAB.remediationQuestion.prompt}
              </div>
              <div className="space-y-2">
                {OSCP_PRIVESC_LAB.remediationQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setOscpRemChoice(idx)}
                    className={`w-full text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors ${
                      oscpRemChoice === idx
                        ? 'bg-sky-950/40 border-sky-500 text-sky-100'
                        : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={validateOscp}
            className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors"
          >
            Valider le mini-labo OSCP
          </button>

          {oscpMsg && (
            <div
              className={`p-4 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                oscpMsg.ok
                  ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
              }`}
            >
              {oscpMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{oscpMsg.text}</span>
            </div>
          )}

          <LabSolutionPanel failedAttempts={oscpFailed} steps={oscpSolution} />
        </div>
      )}

      {/* LAB 2: CEH NMAP */}
      {activeLab === 'ceh' && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-6">
          <div>
            <div className="text-xs font-mono text-sky-400">{CEH_NMAP_LAB.certBadge}</div>
            <h2 className="text-xl font-bold text-slate-50 mt-1">{CEH_NMAP_LAB.title}</h2>
            <p className="text-sm text-slate-300 mt-1">{CEH_NMAP_LAB.brief}</p>
          </div>

          <div className="bg-[#080C12] border border-slate-800 rounded-lg p-4 space-y-2">
            <div className="text-xs font-mono text-emerald-400">$ {CEH_NMAP_LAB.scanCommand}</div>
            <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
              {CEH_NMAP_LAB.rawNmapOutput}
            </pre>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-100">
              1. Classez le niveau de risque de chaque port exposé
            </h3>
            <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg overflow-hidden">
              {CEH_NMAP_LAB.findings.map((f) => (
                <div
                  key={f.id}
                  className="p-4 bg-[#0D131F] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono font-semibold text-slate-100">{f.portLabel}</div>
                    <div className="text-xs text-slate-400">{f.service}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(['CRITIQUE', 'MOYEN', 'FAIBLE'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setNmapRisks((prev) => ({ ...prev, [f.id]: level }))}
                        className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md border transition-colors ${
                          nmapRisks[f.id] === level
                            ? level === 'CRITIQUE'
                              ? 'bg-rose-600 border-rose-500 text-white'
                              : level === 'MOYEN'
                              ? 'bg-amber-600 border-amber-500 text-white'
                              : 'bg-sky-600 border-sky-500 text-white'
                            : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-100">2. Vérification technique CEH</h3>
            {CEH_NMAP_LAB.questions.map((q) => (
              <div key={q.id} className="space-y-2">
                <div className="text-xs sm:text-sm text-slate-200 font-medium">{q.prompt}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCehAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      className={`p-3 text-left text-xs rounded-lg border transition-colors ${
                        cehAnswers[q.id] === idx
                          ? 'bg-sky-950/40 border-sky-500 text-sky-100'
                          : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={validateCeh}
            className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors"
          >
            Valider l’audit Nmap CEH
          </button>

          {cehMsg && (
            <div
              className={`p-4 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                cehMsg.ok
                  ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
              }`}
            >
              {cehMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{cehMsg.text}</span>
            </div>
          )}

          <LabSolutionPanel failedAttempts={cehFailed} steps={cehSolution} />
        </div>
      )}

      {/* LAB 3: ISO 27001:2022 SOA & NON-CONFORMITY AUDIT */}
      {activeLab === 'iso' && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="space-y-1">
            <div className="text-xs font-mono text-sky-400">{ISO_AUDIT_LAB.certBadge}</div>
            <h2 className="text-xl font-bold text-slate-50">{ISO_AUDIT_LAB.title}</h2>
            <p className="text-sm text-slate-300">{ISO_AUDIT_LAB.brief}</p>
            <div className="text-xs font-mono text-slate-400 pt-1">{ISO_AUDIT_LAB.organizationContext}</div>
          </div>

          <div className="space-y-4">
            {ISO_AUDIT_LAB.auditItems.map((item, idx) => (
              <div key={item.id} className="p-5 bg-[#0D131F] border border-slate-800 rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-100">
                    0{idx + 1}. {item.title}
                  </div>
                  <span className="text-xs font-mono text-sky-400">{item.referenceControl}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.evidence}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {(['NC Majeure', 'NC Mineure', 'Observation', 'Conforme'] as const).map((verdict) => (
                    <button
                      key={verdict}
                      type="button"
                      onClick={() => setIsoVerdicts((prev) => ({ ...prev, [item.id]: verdict }))}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                        isoVerdicts[item.id] === verdict
                          ? verdict === 'NC Majeure'
                            ? 'bg-rose-600 border-rose-500 text-white'
                            : verdict === 'NC Mineure'
                            ? 'bg-amber-600 border-amber-500 text-white'
                            : verdict === 'Conforme'
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-sky-600 border-sky-500 text-white'
                          : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {verdict}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={validateIso}
            className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors"
          >
            Soumettre le rapport d’audit ISO 27001
          </button>

          {isoMsg && (
            <div
              className={`p-4 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 ${
                isoMsg.ok
                  ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
              }`}
            >
              {isoMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{isoMsg.text}</span>
            </div>
          )}

          <LabSolutionPanel failedAttempts={isoFailed} steps={isoSolution} />
        </div>
      )}
    </div>
  );
};
