import React, { useState, useMemo } from 'react';
import { Activity, Layers, CheckCircle2, AlertTriangle, HelpCircle, Search, X } from 'lucide-react';
import { PcapLabConfig, PcapPacket } from '../../types/soc';
import { LabSolutionPanel, LabSolutionStep } from './LabSolutionPanel';

interface PcapLabProps {
  config: PcapLabConfig;
  alreadyPassed: boolean;
  onPass: () => void;
}

export const PcapLab: React.FC<PcapLabProps> = ({ config, alreadyPassed, onPass }) => {
  const [filterText, setFilterText] = useState('');
  const [protoFilter, setProtoFilter] = useState<'ALL' | 'DNS' | 'HTTP' | 'TCP' | 'TLS'>('ALL');
  const [selectedPacket, setSelectedPacket] = useState<PcapPacket>(config.packets[0]);
  const [openStreamId, setOpenStreamId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; message: string } | null>(
    alreadyPassed
      ? { kind: 'success', message: 'Analyse PCAP Wireshark déjà validée.' }
      : null
  );

  const solutionSteps = useMemo<LabSolutionStep[]>(
    () =>
      config.questions.map((q) => ({
        label: q.label,
        value: q.acceptedAnswers[0] || '',
        note: q.hint
      })),
    [config]
  );

  const filteredPackets = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return config.packets.filter((pkt) => {
      if (protoFilter !== 'ALL' && pkt.protocol !== protoFilter) return false;
      if (!q) return true;
      return (
        pkt.src.toLowerCase().includes(q) ||
        pkt.dst.toLowerCase().includes(q) ||
        pkt.protocol.toLowerCase().includes(q) ||
        pkt.info.toLowerCase().includes(q) ||
        pkt.payloadAscii.toLowerCase().includes(q)
      );
    });
  }, [config.packets, filterText, protoFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wrong = config.questions.filter((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return !q.acceptedAnswers.some((acc) => acc.toLowerCase() === val);
    });

    if (wrong.length > 0) {
      setFailedAttempts((n) => n + 1);
      setFeedback({
        kind: 'error',
        message: `Preuve PCAP inexacte pour "${wrong[0].label}". Filtrez les paquets DNS/HTTP et utilisez "Suivre le flux TCP".`
      });
      return;
    }

    setFeedback({
      kind: 'success',
      message: 'Investigation PCAP Wireshark validée : exfiltration HTTP et tunneling DNS prouvés.'
    });
    onPass();
  };

  const activeStream = openStreamId ? config.tcpStreams[openStreamId] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: Wireshark-style Packet Analyzer */}
      <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0D131F] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
            <Activity className="w-4 h-4 text-sky-400" />
            <span className="font-mono">{config.captureFile}</span>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {filteredPackets.length} / {config.packets.length} paquets
          </span>
        </div>

        {/* Display Filter Bar */}
        <div className="p-4 bg-[#0B0F17] border-b border-slate-800 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtre d’affichage Wireshark (ex: http, dns, post, 185.174, telemetry)..."
              className="w-full pl-10 pr-4 py-2 text-xs font-mono bg-[#111827] border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'DNS', 'HTTP', 'TCP', 'TLS'] as const).map((proto) => (
              <button
                key={proto}
                type="button"
                onClick={() => setProtoFilter(proto)}
                className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap ${
                  protoFilter === proto
                    ? 'bg-sky-600 text-white'
                    : 'bg-[#161E2E] text-slate-400 hover:text-slate-200'
                }`}
              >
                {proto === 'ALL' ? 'Tous' : proto}
              </button>
            ))}
          </div>
        </div>

        {/* Packet List Table */}
        <div className="overflow-x-auto max-h-[260px] overflow-y-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#0D131F] text-slate-400 border-b border-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2">No.</th>
                <th className="px-3 py-2">Temps</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Destination</th>
                <th className="px-3 py-2">Prot.</th>
                <th className="px-3 py-2">Info</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredPackets.map((pkt) => {
                const active = selectedPacket.no === pkt.no;
                return (
                  <tr
                    key={pkt.no}
                    onClick={() => setSelectedPacket(pkt)}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? 'bg-sky-950/50 text-slate-50'
                        : pkt.suspicious
                        ? 'bg-rose-950/15 hover:bg-rose-950/30 text-slate-200'
                        : 'hover:bg-slate-800/40 text-slate-300'
                    }`}
                  >
                    <td className="px-3 py-2 tabular-nums">{pkt.no}</td>
                    <td className="px-3 py-2 tabular-nums text-slate-400">{pkt.time}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{pkt.src}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{pkt.dst}</td>
                    <td className="px-3 py-2 font-semibold text-sky-300">{pkt.protocol}</td>
                    <td className="px-3 py-2 max-w-[240px] truncate">{pkt.info}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Packet Details & Payload Pane */}
        <div className="p-4 bg-[#080C12] border-t border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>Paquet #{selectedPacket.no} — Couches réseau ({selectedPacket.length} octets)</span>
            </div>
            {selectedPacket.streamId && config.tcpStreams[selectedPacket.streamId] && (
              <button
                type="button"
                onClick={() => setOpenStreamId(selectedPacket.streamId!)}
                className="px-3 py-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-md transition-colors whitespace-nowrap"
              >
                Suivre le flux TCP (Follow Stream)
              </button>
            )}
          </div>

          <ul className="space-y-1 text-xs font-mono text-slate-300">
            {selectedPacket.layers.map((layer, idx) => (
              <li key={idx} className="text-slate-300">
                ▸ {layer}
              </li>
            ))}
          </ul>

          <div>
            <div className="text-xs text-slate-500 mb-1">Payload ASCII décodé :</div>
            <pre className="p-3 bg-[#0E1420] border border-slate-800 rounded-lg text-xs font-mono text-sky-200 whitespace-pre-wrap break-all leading-relaxed">
              {selectedPacket.payloadAscii}
            </pre>
          </div>
        </div>

        {/* Follow TCP Stream Drawer */}
        {activeStream && (
          <div className="p-4 bg-[#0D1626] border-t border-sky-800/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-sky-300">{activeStream.title}</span>
              <button
                type="button"
                onClick={() => setOpenStreamId(null)}
                className="text-slate-400 hover:text-slate-100 p-1"
                aria-label="Fermer le flux TCP"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="p-3.5 bg-[#080C12] border border-slate-800 rounded-lg text-xs font-mono text-emerald-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {activeStream.content}
            </pre>
          </div>
        )}
      </div>

      {/* Right 5 columns: PCAP Report */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Rapport d’analyse PCAP</h3>
          <p className="text-sm text-slate-400 mt-1">{config.scenarioBrief}</p>
        </div>

        <div className="space-y-4">
          {config.questions.map((q) => (
            <div key={q.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`pcap-${q.id}`} className="text-xs font-medium text-slate-300">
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
                id={`pcap-${q.id}`}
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
          Valider l’analyse PCAP
        </button>
      </form>
    </div>
  );
};
