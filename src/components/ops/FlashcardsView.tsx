import React, { useState, useMemo } from 'react';
import { RotateCw, CheckCircle2, BookMarked, Layers } from 'lucide-react';
import { FLASHCARD_DECK } from '../../data/socOpsData';
import { CERTIFICATION_TRACKS } from '../../data/certifications';

interface FlashcardsViewProps {
  masteredIds: string[];
  missedCertQuestionIds: string[];
  onToggleMastered: (cardId: string) => void;
}

interface UnifiedCard {
  id: string;
  deck: string;
  front: string;
  back: string;
  mnemonic: string;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  masteredIds,
  missedCertQuestionIds,
  onToggleMastered
}) => {
  const [selectedDeck, setSelectedDeck] = useState<string>('Tous');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<'flashcards' | 'cheatsheet'>('flashcards');

  // Build smart error cards automatically from any missed certification exam questions
  const missedCertCards: UnifiedCard[] = useMemo(() => {
    const result: UnifiedCard[] = [];
    CERTIFICATION_TRACKS.forEach((track) => {
      track.questions.forEach((q) => {
        if (missedCertQuestionIds.includes(q.id)) {
          result.push({
            id: `err-${q.id}`,
            deck: 'Erreurs d’examens',
            front: `[${track.code} · ${q.domain}] ${q.prompt}`,
            back: `Réponse attendue : ${q.options[q.correctIndex]}`,
            mnemonic: q.explanation
          });
        }
      });
    });
    return result;
  }, [missedCertQuestionIds]);

  const allCards: UnifiedCard[] = useMemo(
    () => [...missedCertCards, ...FLASHCARD_DECK],
    [missedCertCards]
  );

  const decks = useMemo(() => {
    const base = [
      'Tous',
      'Windows Event IDs',
      'Ports & Réseau',
      'MITRE ATT&CK',
      'Cloud AWS / Azure / GCP'
    ];
    if (missedCertCards.length > 0) {
      base.splice(1, 0, 'Erreurs d’examens');
    }
    return base;
  }, [missedCertCards.length]);

  const filteredCards = useMemo(() => {
    if (selectedDeck === 'Tous') return allCards;
    return allCards.filter((c) => c.deck === selectedDeck);
  }, [allCards, selectedDeck]);

  const safeIndex = Math.min(cardIndex, Math.max(0, filteredCards.length - 1));
  const activeCard = filteredCards[safeIndex];

  const handleSelectDeck = (deck: string) => {
    setSelectedDeck(deck);
    setCardIndex(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-lg">
          {decks.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleSelectDeck(d)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedDeck === d ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {d === 'Erreurs d’examens' ? `Erreurs d’examens (${missedCertCards.length})` : d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#111827] border border-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('flashcards')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'flashcards' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Flashcards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cheatsheet')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'cheatsheet' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            Fiche Mémo
          </button>
        </div>
      </div>

      {viewMode === 'flashcards' && activeCard ? (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Paquet : <strong className="text-slate-200">{activeCard.deck}</strong>
            </span>
            <span className="font-mono tabular-nums">
              Carte {safeIndex + 1} / {filteredCards.length} · Maîtrisées : {masteredIds.length}/{allCards.length}
            </span>
          </div>

          {/* Interactive Flip Card */}
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full text-left bg-[#111827] hover:bg-[#141D2E] border border-slate-700/80 rounded-xl p-8 min-h-[250px] flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-sky-400">
                {flipped ? 'Réponse & Mémo terrain' : 'Question de révision'}
              </span>
              <span className="inline-flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                Cliquer pour retourner
              </span>
            </div>

            <div className="py-6 space-y-3">
              {!flipped ? (
                <h3 className="text-xl sm:text-2xl font-bold text-slate-50 leading-snug">
                  {activeCard.front}
                </h3>
              ) : (
                <>
                  <p className="text-base font-medium text-slate-100 leading-relaxed">
                    {activeCard.back}
                  </p>
                  <div className="p-3.5 bg-[#0B0F17] border border-slate-800 rounded-lg text-xs text-sky-300 leading-relaxed">
                    <strong>Astuce mémorisation : </strong>
                    {activeCard.mnemonic}
                  </div>
                </>
              )}
            </div>

            <div className="text-xs text-slate-500">
              {masteredIds.includes(activeCard.id)
                ? 'Statut : Carte marquée comme maîtrisée'
                : 'Statut : En cours de révision'}
            </div>
          </button>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i > 0 ? i - 1 : filteredCards.length - 1));
                setFlipped(false);
              }}
              className="px-4 py-2 text-xs font-medium bg-[#111827] hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-lg whitespace-nowrap"
            >
              Carte précédente
            </button>

            <button
              type="button"
              onClick={() => onToggleMastered(activeCard.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                masteredIds.includes(activeCard.id)
                  ? 'bg-emerald-950/40 border-emerald-700 text-emerald-200'
                  : 'bg-[#0B0F17] border-slate-700 text-slate-200 hover:border-emerald-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {masteredIds.includes(activeCard.id) ? 'Maîtrisée' : 'Marquer comme maîtrisée'}
            </button>

            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % filteredCards.length);
                setFlipped(false);
              }}
              className="px-4 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg whitespace-nowrap"
            >
              Carte suivante
            </button>
          </div>
        </div>
      ) : (
        /* Full Scannable Cheat Sheet Table */
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 bg-[#0D131F] border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">
              Fiche Mémo Rapide ({selectedDeck})
            </h3>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {filteredCards.length} entrées
            </span>
          </div>
          <div className="divide-y divide-slate-800/80">
            {filteredCards.map((c) => (
              <div key={c.id} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-4 space-y-1">
                  <div className="text-xs text-sky-400">{c.deck}</div>
                  <div className="text-sm font-semibold text-slate-100">{c.front}</div>
                </div>
                <div className="md:col-span-8 space-y-1.5">
                  <div className="text-sm text-slate-200 leading-relaxed">{c.back}</div>
                  <div className="text-xs font-mono text-slate-400">{c.mnemonic}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
