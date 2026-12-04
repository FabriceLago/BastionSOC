import React, { useState } from 'react';
import { FileText, CheckCircle2, AlertTriangle, Download, Eye, ShieldAlert } from 'lucide-react';
import { INCIDENT_TICKET_SCENARIOS } from '../../data/advancedSocData';

interface IncidentTicketWriterViewProps {
  passedIds: string[];
  onPassTicket: (ticketId: string) => void;
}

interface TicketDraft {
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assets: string;
  defangedIocs: string;
  chronology: string;
  actionsAndReco: string;
}

interface RubricResult {
  score: number;
  passed: boolean;
  checks: Array<{ label: string; ok: boolean; detail: string }>;
}

const EMPTY_DRAFT: TicketDraft = {
  severity: 'MEDIUM',
  assets: '',
  defangedIocs: '',
  chronology: '',
  actionsAndReco: ''
};

export const IncidentTicketWriterView: React.FC<IncidentTicketWriterViewProps> = ({
  passedIds,
  onPassTicket
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const scenario = INCIDENT_TICKET_SCENARIOS[selectedIdx];
  const [drafts, setDrafts] = useState<Record<string, TicketDraft>>({});
  const [result, setResult] = useState<RubricResult | null>(null);
  const [showModel, setShowModel] = useState(false);

  const draft = drafts[scenario.id] || EMPTY_DRAFT;

  const updateDraft = (patch: Partial<TicketDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [scenario.id]: { ...(prev[scenario.id] || EMPTY_DRAFT), ...patch }
    }));
  };

  const selectScenario = (idx: number) => {
    setSelectedIdx(idx);
    setResult(null);
    setShowModel(false);
  };

  const buildMarkdownFromDraft = () => {
    return `# ${scenario.incidentCode} — ${scenario.title}

- **Destinataire** : ${scenario.audience}
- **Sévérité** : ${draft.severity}
- **Actifs & comptes impactés** : ${draft.assets.trim() || 'Non renseigné'}

## Chronologie 5W & Analyse
${draft.chronology.trim() || 'Non renseigné'}

## IOC Défangés
${draft.defangedIocs.trim() || 'Non renseigné'}

## Confinement & Recommandations
${draft.actionsAndReco.trim() || 'Non renseigné'}
`;
  };

  const handleEvaluate = () => {
    const combinedBody = `${draft.chronology}\n${draft.actionsAndReco}`.toLowerCase();
    const assetsLower = draft.assets.toLowerCase();
    const iocsLower = draft.defangedIocs.toLowerCase();

    const hasRawClickableUrl = /https?:\/\//i.test(draft.defangedIocs);
    const severityOk = draft.severity === scenario.expectedSeverity;
    const assetsOk = scenario.expectedAssets.every((a) => assetsLower.includes(a.toLowerCase()));
    const iocMatched = scenario.expectedDefangedIocs.some((ioc) =>
      iocsLower.includes(ioc.toLowerCase())
    );
    const iocSafeOk = iocMatched && !hasRawClickableUrl && iocsLower.includes('[.]');

    const checks: Array<{ label: string; ok: boolean; detail: string }> = [
      {
        label: 'Qualification de la sévérité',
        ok: severityOk,
        detail: severityOk
          ? `Sévérité ${scenario.expectedSeverity} conforme à l’impact.`
          : `Attendu : ${scenario.expectedSeverity} (actuellement ${draft.severity}).`
      },
      {
        label: 'Inventaire précis des actifs / comptes impactés',
        ok: assetsOk,
        detail: assetsOk
          ? 'Tous les actifs clés du dossier sont cités.'
          : `Actifs indispensables manquants : ${scenario.expectedAssets.join(', ')}.`
      },
      {
        label: 'Défangage strict des IOC (hxxp / [.]) sans lien cliquable',
        ok: iocSafeOk,
        detail: hasRawClickableUrl
          ? 'Danger : vous avez laissé une URL active http:// ou https:// dans les IOC ! Remplacez par hxxp:// et [.].'
          : iocSafeOk
          ? 'IOC correctement défangés et sécurisés pour diffusion.'
          : `Incluez au moins un IOC défangé avec [.] (ex: ${scenario.expectedDefangedIocs[0]}).`
      }
    ];

    for (const crit of scenario.requiredCriteria) {
      const ok = crit.patterns.some((p) => combinedBody.includes(p.toLowerCase()));
      checks.push({
        label: crit.label,
        ok,
        detail: ok
          ? 'Élément présent dans votre rédaction.'
          : 'Point clé absent ou trop vague pour le destinataire.'
      });
    }

    const passedCount = checks.filter((c) => c.ok).length;
    const score = Math.round((passedCount / checks.length) * 100);
    const passed = score >= 80 && iocSafeOk && severityOk;

    setResult({ score, passed, checks });
    if (passed) {
      onPassTicket(scenario.id);
    }
  };

  const handleExportMarkdown = () => {
    const content = buildMarkdownFromDraft();
    const safeName = scenario.incidentCode.replace(/[^a-zA-Z0-9_-]/g, '');
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rapport_${safeName}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 4 cols: Case list + Raw Evidence */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 bg-[#0D131F] border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Dossiers d’escalade &amp; RSSI</span>
            <span className="text-xs font-mono text-sky-400 tabular-nums">
              {passedIds.length}/{INCIDENT_TICKET_SCENARIOS.length}
            </span>
          </div>
          <div className="divide-y divide-slate-800/80">
            {INCIDENT_TICKET_SCENARIOS.map((sc, idx) => {
              const active = idx === selectedIdx;
              const done = passedIds.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => selectScenario(idx)}
                  className={`w-full text-left p-4 transition-colors block ${
                    active ? 'bg-sky-950/35' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-sky-400">{sc.incidentCode} · {sc.audience}</span>
                    {done && (
                      <span className="text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Validé
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-medium text-slate-100 mt-1">{sc.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="text-xs font-semibold text-slate-200">Preuves brutes du dossier</div>
          <p className="text-xs text-slate-300 leading-relaxed">{scenario.rawCaseContext}</p>
          <div className="bg-[#080C12] border border-slate-800 rounded-lg p-3 space-y-1.5 font-mono text-[11px] text-slate-300">
            {scenario.rawEvidenceLines.map((line, i) => (
              <div key={i} className="break-words">{line}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right 8 cols: Structured Report Editor */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-slate-400">
                {scenario.incidentCode} · Destinataire : {scenario.audience}
              </div>
              <h2 className="text-xl font-bold text-slate-50 mt-1">{scenario.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowModel((v) => !v)}
                className="px-3 py-1.5 text-xs text-sky-400 hover:text-sky-300 bg-[#0B0F17] border border-slate-800 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" />
                {showModel ? 'Masquer modèle' : 'Modèle Marc Delacroix'}
              </button>
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="px-3 py-1.5 text-xs text-slate-200 hover:text-white bg-[#0B0F17] border border-slate-700 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Exporter .md
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Sévérité qualifiée
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
                {(['MEDIUM', 'HIGH', 'CRITICAL'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => updateDraft({ severity: sev })}
                    className={`py-2 text-xs font-mono font-semibold rounded-md transition-colors ${
                      draft.severity === sev
                        ? sev === 'CRITICAL'
                          ? 'bg-rose-600 text-white'
                          : sev === 'HIGH'
                          ? 'bg-amber-600 text-white'
                          : 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Actifs, hôtes et comptes impactés
              </label>
              <input
                type="text"
                value={draft.assets}
                onChange={(e) => updateDraft({ assets: e.target.value })}
                placeholder="ex: WKS-COMPTA-19, BASTION\\s.martin"
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              IOC défangés (utilisez obligatoirement [.] et hxxp://)
            </label>
            <textarea
              rows={2}
              value={draft.defangedIocs}
              onChange={(e) => updateDraft({ defangedIocs: e.target.value })}
              placeholder="ex: 185[.]220[.]101[.]42 · hxxp://185[.]220[.]101[.]42/a.ps1"
              className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-lg text-sky-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Chronologie 5W (Qui, Quoi, Quand en UTC, Où, Comment / Impact)
            </label>
            <textarea
              rows={4}
              value={draft.chronology}
              onChange={(e) => updateDraft({ chronology: e.target.value })}
              placeholder="Rédigez une chronologie factuelle horodatée en UTC en distinguant faits observés et hypothèses..."
              className="w-full px-3.5 py-2.5 text-xs bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 leading-relaxed focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Actions de confinement déjà prises &amp; recommandations prioritaires
            </label>
            <textarea
              rows={4}
              value={draft.actionsAndReco}
              onChange={(e) => updateDraft({ actionsAndReco: e.target.value })}
              placeholder="1. Confinement immédiat déjà effectué... 2. Actions attendues du L2 / RSSI..."
              className="w-full px-3.5 py-2.5 text-xs bg-[#0B0F17] border border-slate-800 rounded-lg text-slate-100 leading-relaxed focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleEvaluate}
              className="px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              Soumettre à la relecture de Marc Delacroix
            </button>
            <span className="text-xs text-slate-500">
              Validation requise : ≥ 80% + sévérité exacte + IOC défangés
            </span>
          </div>

          {result && (
            <div className="space-y-4 pt-3 border-t border-slate-800">
              <div
                className={`p-4 rounded-lg border flex items-start justify-between gap-4 ${
                  result.passed
                    ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                }`}
              >
                <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                  {result.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="font-semibold">
                      {result.passed
                        ? 'Rapport validé par le Maître de Stage — Prêt pour escalade réelle'
                        : 'Rapport refusé en relecture — Corrigez les écarts ci-dessous'}
                    </div>
                    <p className="text-xs opacity-90">{scenario.mentorDebrief}</p>
                  </div>
                </div>
                <span className="font-mono font-bold text-lg tabular-nums shrink-0">
                  {result.score}%
                </span>
              </div>

              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg overflow-hidden">
                {result.checks.map((chk, idx) => (
                  <div key={idx} className="px-4 py-3 bg-[#0D131F] flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-medium text-slate-200">{chk.label}</div>
                      <div className="text-slate-400">{chk.detail}</div>
                    </div>
                    <span
                      className={`font-mono font-semibold shrink-0 inline-flex items-center gap-1 ${
                        chk.ok ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {chk.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                      {chk.ok ? 'OK' : 'À revoir'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showModel && (
            <div className="p-4 bg-[#0B0F17] border border-slate-700/80 rounded-lg space-y-2">
              <div className="text-xs font-semibold text-sky-400">
                Modèle de référence (format portfolio SOC)
              </div>
              <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                {scenario.modelReportMarkdown}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
