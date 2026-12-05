import React, { useState, useMemo } from 'react';
import { Mail, FileCode2, Paperclip, ShieldAlert, CheckCircle2, AlertTriangle, HelpCircle, Eye } from 'lucide-react';
import { PhishingLabConfig } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface PhishingLabProps {
  config: PhishingLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const PhishingLab: React.FC<PhishingLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'headers' | 'attachment'>('preview');
  const [revealLink, setRevealLink] = useState(false);
  const [scannedSandbox, setScannedSandbox] = useState(alreadyPassed);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedActions, setSelectedActions] = useState<string[]>(
    alreadyPassed
      ? config.requiredActions.filter((a) => a.shouldSelect).map((a) => a.id)
      : []
  );
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Analyse Phishing et confinement déjà validés.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const steps: LabSolutionStep[] = config.questions.map((q) => ({
      label: q.label,
      value: q.acceptedAnswers[0] || '',
      note: q.hint
    }));
    const expectedActions = config.requiredActions.filter((a) => a.shouldSelect);
    if (expectedActions.length > 0) {
      steps.push({
        label: 'Actions de confinement SOC L1 à cocher uniquement',
        value: expectedActions.map((a) => `• ${a.label}`).join('\n'),
        note: 'Ne jamais répondre à l’expéditeur malveillant et ne jamais classer un spoofing/macro en faux positif.'
      });
    }
    return steps;
  }, [config]);

  const toggleAction = (id: string) => {
    setSelectedActions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const wrongQuestions = config.questions.filter((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return !q.acceptedAnswers.some((acc) => acc.toLowerCase() === val);
    });

    if (wrongQuestions.length > 0) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `IOC inexact sur "${wrongQuestions[0].label}". Vérifiez les en-têtes bruts, le lien inspecté et la sandbox.`
      });
      return;
    }

    const expectedIds = config.requiredActions
      .filter((a) => a.shouldSelect)
      .map((a) => a.id)
      .sort();
    const chosenIds = [...selectedActions].sort();

    if (
      expectedIds.length !== chosenIds.length ||
      expectedIds.some((id, idx) => id !== chosenIds[idx])
    ) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message:
          'Actions de confinement incorrectes. Un SOC L1 ne répond jamais à l’attaquant et ne clôture jamais un spoofing en faux positif. Revoyez vos cases cochées.'
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Triage Phishing complet et mesures de confinement conformes aux procédures SOC L1.'
    });
    onPass();
  };

  const { email } = config;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: Email Security Gateway Console */}
      <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Mail className="w-4 h-4 text-sky-400" />
            <span>Console d’inspection Email (SEG)</span>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#161E2E] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'preview' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Corps &amp; Liens
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('headers')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'headers' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              En-têtes SMTP bruts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('attachment')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'attachment' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pièce jointe &amp; Sandbox
            </button>
          </div>
        </div>

        {/* Auth summary strip */}
        <div className="px-5 py-3 bg-[#0B0F17] border-b border-slate-800/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono">
          <span className="text-slate-400">
            SPF : <strong className="text-rose-400">ÉCHEC ({email.spf})</strong>
          </span>
          <span className="text-slate-400">
            DKIM : <strong className="text-amber-400">ABSENT ({email.dkim})</strong>
          </span>
          <span className="text-slate-400">
            DMARC : <strong className="text-rose-400">ÉCHEC ({email.dmarc})</strong>
          </span>
          <span className="text-slate-400">
            IP Relais : <strong className="text-slate-200">{email.originIp}</strong>
          </span>
        </div>

        <div className="p-5">
          {activeTab === 'preview' && (
            <div className="space-y-5">
              <div className="space-y-1.5 pb-4 border-b border-slate-800 text-sm">
                <h4 className="text-base font-semibold text-slate-100">{email.subject}</h4>
                <div className="text-xs text-slate-400 space-y-1 font-mono">
                  <div>De : {email.fromDisplay} &lt;{email.fromAddress}&gt;</div>
                  <div>À : {email.toAddress}</div>
                  <div>Reply-To : <span className="text-amber-300">{email.replyTo}</span></div>
                  <div>Return-Path : <span className="text-rose-300">{email.returnPath}</span></div>
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                {email.bodyParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {/* Link inspector */}
              <div className="p-4 bg-[#0B0F17] border border-slate-800 rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-400">Bouton / Lien dans l’email (ne pas cliquer en production)</div>
                    <div className="text-sm font-medium text-sky-400 underline mt-0.5">
                      {email.ctaText} ({email.ctaDisplayedUrl})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealLink(true)}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspecter la cible HTML
                  </button>
                </div>

                {revealLink && (
                  <div className="pt-3 border-t border-slate-800 text-xs font-mono space-y-1">
                    <div className="text-slate-400">Attribut href réel détecté (défangé) :</div>
                    <div className="text-rose-400 break-all">
                      {email.ctaActualUrl
                        .replace(/^https:\/\//i, 'hxxps://')
                        .replace(/^http:\/\//i, 'hxxp://')
                        .replace(/\./g, '[.]')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'headers' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <FileCode2 className="w-4 h-4 text-sky-400" />
                <span>Lisez les lignes Received de bas en haut pour identifier le premier relais SMTP.</span>
              </div>
              <pre className="p-4 bg-[#080C12] border border-slate-800 rounded-lg text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {email.rawHeaders}
              </pre>
            </div>
          )}

          {activeTab === 'attachment' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#0B0F17] border border-slate-800 rounded-lg flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Paperclip className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-slate-100 font-mono">
                      {email.attachment.filename}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Taille : {email.attachment.size} · Document Office avec macros (.docm)
                    </div>
                    <div className="text-xs font-mono text-slate-500 mt-1 break-all">
                      SHA-256 : {email.attachment.sha256}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setScannedSandbox(true)}
                  className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors whitespace-nowrap"
                >
                  Analyser en Sandbox / Threat Intel
                </button>
              </div>

              {scannedSandbox && (
                <div className="p-4 bg-rose-950/25 border border-rose-800/60 rounded-lg space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-rose-300">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Verdict Sandbox : MALVEILLANT</span>
                  </div>
                  <div className="text-xs font-mono text-slate-200">
                    Détections VirusTotal : <span className="text-rose-300">{email.attachment.vtDetections}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-300 bg-[#080C12] p-3 rounded border border-slate-800">
                    {email.attachment.sandboxBehavior}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right 5 columns: IOC Extraction & Containment */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Extraction d’IOC &amp; Confinement</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`phish-${q.id}`} className="text-xs font-medium text-slate-300">
                  {q.label}
                </label>
                <button
                  type="button"
                  onClick={() => setShowHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="text-xs text-slate-400 hover:text-sky-400 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Indice
                </button>
              </div>
              <input
                id={`phish-${q.id}`}
                type="text"
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder={q.placeholder}
                className="w-full px-3.5 py-2 text-sm font-mono bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
              {showHints[q.id] && <p className="text-xs text-sky-300/90">{q.hint}</p>}
            </div>
          ))}
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-800">
          <div className="text-xs font-semibold text-slate-200">
            Décisions de confinement SOC L1 (sélectionnez uniquement les bonnes actions)
          </div>
          {config.requiredActions.map((act) => {
            const checked = selectedActions.includes(act.id);
            return (
              <label
                key={act.id}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors text-xs ${
                  checked
                    ? 'bg-sky-950/30 border-sky-700/70 text-slate-100'
                    : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAction(act.id)}
                  className="mt-0.5 accent-sky-500"
                />
                <span className="leading-relaxed">{act.label}</span>
              </label>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-lg border text-sm flex items-start gap-2.5 ${
              feedback.kind === 'success'
                ? 'bg-emerald-950/35 border-emerald-800/60 text-emerald-200'
                : 'bg-rose-950/35 border-rose-800/60 text-rose-200'
            }`}
          >
            {feedback.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <LabSolutionPanel failedAttempts={failedAttempts} steps={solutionSteps} />

        <button
          type="submit"
          className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          Valider le triage Phishing
        </button>
      </form>
    </div>
  );
};
