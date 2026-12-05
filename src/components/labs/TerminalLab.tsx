import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Terminal, CheckCircle2, AlertTriangle, HelpCircle, Play, ShieldCheck } from 'lucide-react';
import { TerminalLabConfig } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface TerminalLabProps {
  config: TerminalLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'sys' | 'ok' | 'err';
  text: string;
}

export const TerminalLab: React.FC<TerminalLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 1,
      kind: 'sys',
      text: `Connexion SSH établie sur ${config.hostname} (${config.username}@${config.hostname}). Tapez "help" pour lister les commandes d'investigation.`
    }
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [completedActions, setCompletedActions] = useState<string[]>(
    alreadyPassed && config.requiredActionId ? [config.requiredActionId] : []
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Laboratoire déjà validé. Vous pouvez rejouer la simulation à tout moment.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(() => {
    const steps: LabSolutionStep[] = [];
    if (config.requiredActionId) {
      const actionPattern = config.dynamicPatterns?.find((p) => p.actionId === config.requiredActionId);
      steps.push({
        label: config.requiredActionLabel || 'Commande serveur obligatoire à exécuter dans le terminal',
        value: actionPattern?.match || config.requiredActionLabel || 'Action terminal requise',
        note: actionPattern?.output
      });
    }
    config.questions.forEach((q) => {
      steps.push({
        label: q.label,
        value: q.acceptedAnswers[0] || '',
        note: q.hint
      });
    });
    return steps;
  }, [config]);

  const MAX_CMD_LENGTH = 200;
  const MAX_HISTORY = 50;
  const MAX_LINES = 120;

  const outputEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextLineIdRef = useRef<number>(2);

  const allocLineId = () => {
    const id = nextLineIdRef.current;
    nextLineIdRef.current += 1;
    return id;
  };

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim().slice(0, MAX_CMD_LENGTH);
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev].slice(0, MAX_HISTORY));
    setHistIdx(-1);

    if (trimmed === 'clear') {
      setLines([]);
      setInput('');
      return;
    }

    const promptLine: TermLine = {
      id: allocLineId(),
      kind: 'cmd',
      text: `${config.username}@${config.hostname}:~$ ${trimmed}`
    };

    // Check dynamic patterns first (actions like iptables / userdel)
    const normalized = trimmed.replace(/\s+/g, ' ');
    const dynMatch = config.dynamicPatterns?.find(
      (p) => normalized.toLowerCase() === p.match.toLowerCase()
    );

    const hasExactOwnCmd = Object.prototype.hasOwnProperty.call(config.commands, normalized);

    let outLine: TermLine;
    if (dynMatch) {
      if (dynMatch.actionId) {
        setCompletedActions((prev) =>
          prev.includes(dynMatch.actionId!) ? prev : [...prev, dynMatch.actionId!]
        );
      }
      outLine = {
        id: allocLineId(),
        kind: dynMatch.actionId ? 'ok' : 'err',
        text: dynMatch.output
      };
    } else if (hasExactOwnCmd) {
      outLine = {
        id: allocLineId(),
        kind: 'out',
        text: config.commands[normalized]
      };
    } else {
      // Safe case-insensitive own-property lookup (blocks Object.prototype keys like constructor/toString/__proto__)
      const matchingKey = Object.keys(config.commands).find(
        (k) => k.toLowerCase() === normalized.toLowerCase()
      );
      if (matchingKey) {
        outLine = {
          id: allocLineId(),
          kind: 'out',
          text: config.commands[matchingKey]
        };
      } else {
        outLine = {
          id: allocLineId(),
          kind: 'err',
          text: `bash: ${trimmed}: commande non reconnue dans ce périmètre de labo. Tapez "help" pour voir les outils disponibles.`
        };
      }
    }

    setLines((prev) => [...prev, promptLine, outLine].slice(-MAX_LINES));
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(histIdx + 1, history.length - 1);
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistIdx(-1);
        setInput('');
      }
    }
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();

    if (config.requiredActionId && !completedActions.includes(config.requiredActionId)) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `Refus du Maître de Stage : vous n'avez pas encore exécuté l'action de confinement dans le terminal (${config.requiredActionLabel}). Un rapport sans action sur le serveur ne suffit pas.`
      });
      return;
    }

    const wrongQuestions = config.questions.filter((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return !q.acceptedAnswers.some((acc) => acc.toLowerCase() === val);
    });

    if (wrongQuestions.length > 0) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `Rapport incomplet ou inexact (${wrongQuestions.length} champ(s) erroné(s) : "${wrongQuestions[0].label}"). Retournez dans le terminal, vérifiez vos preuves et corrigez.`
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Rapport d’investigation et confinement serveur validés. Le module suivant est débloqué.'
    });
    onPass();
  };

  const actionDone = !config.requiredActionId || completedActions.includes(config.requiredActionId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: Live Linux Terminal */}
      <div className="lg:col-span-7 flex flex-col bg-[#080C12] border border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-[#111827] border-b border-slate-800">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-200">
            <Terminal className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="font-mono">{config.username}@{config.hostname}</span>
            <span className="text-slate-500">·</span>
            <span className="text-xs text-slate-400">Session SSH interactive</span>
          </div>
          <button
            type="button"
            onClick={() => setLines([])}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            Effacer
          </button>
        </div>

        {/* Quick commands helper bar for zero-to-hero intuitiveness */}
        <div className="px-4 py-2.5 bg-[#0D131F] border-b border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Commandes rapides :</span>
          {config.availableCommandsHint.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                executeCommand(cmd);
                inputRef.current?.focus();
              }}
              className="px-2.5 py-1 text-xs font-mono text-slate-300 bg-[#151E2E] hover:bg-slate-800 border border-slate-700/70 rounded-md transition-colors whitespace-nowrap"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Terminal output area */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 h-[420px] overflow-y-auto font-mono text-xs sm:text-[13px] leading-relaxed space-y-2 cursor-text"
        >
          {lines.map((line) => (
            <pre
              key={line.id}
              className={`whitespace-pre-wrap break-words ${
                line.kind === 'cmd'
                  ? 'text-sky-300 font-medium'
                  : line.kind === 'ok'
                  ? 'text-emerald-400'
                  : line.kind === 'err'
                  ? 'text-rose-400'
                  : line.kind === 'sys'
                  ? 'text-slate-400'
                  : 'text-slate-200'
              }`}
            >
              {line.text}
            </pre>
          ))}
          <div ref={outputEndRef} />
        </div>

        {/* Terminal input line */}
        <div className="flex items-center gap-2 px-4 py-3 bg-[#0D131F] border-t border-slate-800">
          <span className="font-mono text-xs sm:text-sm text-sky-400 shrink-0">
            {config.username}@{config.hostname}:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            maxLength={MAX_CMD_LENGTH}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Saisissez une commande Linux (ex: ss -tunap)..."
            className="flex-1 bg-transparent text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={() => executeCommand(input)}
            className="px-3 py-1.5 text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Exécuter
          </button>
        </div>
      </div>

      {/* Right 5 columns: Investigation Report & Containment Verification */}
      <form
        onSubmit={handleSubmitReport}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Rapport d’investigation SOC</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        {/* Live Action Gate */}
        {config.requiredActionId && (
          <div
            className={`p-3.5 rounded-lg border text-sm flex items-start gap-3 ${
              actionDone
                ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                : 'bg-amber-950/25 border-amber-800/50 text-amber-200'
            }`}
          >
            {actionDone ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-medium">
                {actionDone ? 'Action serveur validée' : 'Action serveur obligatoire'}
              </div>
              <p className="text-xs opacity-90 mt-0.5">{config.requiredActionLabel}</p>
            </div>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`term-${q.id}`} className="text-xs font-medium text-slate-300">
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
                id={`term-${q.id}`}
                type="text"
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder={q.placeholder}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#0B0F17] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
              {showHints[q.id] && (
                <p className="text-xs text-sky-300/90 pt-0.5">{q.hint}</p>
              )}
            </div>
          ))}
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
          Soumettre le rapport au Maître de Stage
        </button>
      </form>
    </div>
  );
};
