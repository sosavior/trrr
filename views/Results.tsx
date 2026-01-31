import React, { useState } from 'react';
import { QuoteInput, QuoteAnalysis, ToneType } from '../types';

interface ResultsProps {
  input: QuoteInput;
  analysis: QuoteAnalysis;
  onNewQuote: () => void;
  onGetSecondOpinion: () => void;
  isLoadingSecondOpinion: boolean;
  onFeedback: (f: 'helpful' | 'not_helpful' | 'negotiated_success') => void;
  onShare: () => void;
  onRefer: () => void;
}

export const Results: React.FC<ResultsProps> = ({ 
  input, analysis, onNewQuote, onGetSecondOpinion, isLoadingSecondOpinion, onFeedback, onShare, onRefer 
}) => {
  const [selectedTone, setSelectedTone] = useState<ToneType>(ToneType.FIRM);
  
  // Use second opinion data if available
  const activeAnalysis = analysis.secondOpinion || analysis;
  const activeTemplate = activeAnalysis.negotiationTemplates.find(t => t.tone === selectedTone) || activeAnalysis.negotiationTemplates[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-20 space-y-16 animate-in fade-in duration-700">
      {/* Top Banner */}
      <div className="bg-navy-900 rounded-5xl p-12 text-white flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl border border-white/5 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
             <span className="px-3 py-1 bg-blue-500 rounded-full text-[10px] font-black uppercase tracking-widest">Market Verified</span>
             {analysis.secondOpinion && <span className="px-3 py-1 bg-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest">Scrutinized</span>}
          </div>
          <h2 className="text-5xl font-black tracking-tighter mb-2">Save ${activeAnalysis.savingsEstimate}</h2>
          <p className="text-slate-400 font-medium italic">"Based on {activeAnalysis.sources.length}+ local market benchmarks in {input.location}"</p>
        </div>
        <div className="flex gap-4 relative z-10">
          <button onClick={onShare} className="bg-blue-600 text-white px-8 py-4 rounded-full text-xs font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg">Share Result</button>
          <button onClick={onRefer} className="bg-white/10 text-white px-8 py-4 rounded-full text-xs font-black uppercase tracking-widest hover:bg-white/20 transition-all">Invite Friend</button>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Analysis Cards */}
          <div className="bg-white rounded-4xl p-12 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-black text-navy-900">
                {analysis.secondOpinion ? '🕵️ Scrutinized Audit' : '📊 Market Assessment'}
              </h3>
              <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${activeAnalysis.overpaymentPercent > 10 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                {activeAnalysis.fairnessRating}
              </span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Your Quote', val: `$${input.amount}` },
                { label: 'Market Avg', val: `$${activeAnalysis.marketMedian}` },
                { label: 'Variance', val: `${activeAnalysis.overpaymentPercent}%`, color: activeAnalysis.overpaymentPercent > 0 ? 'text-rose-600' : 'text-emerald-600' },
                { label: 'Fair Range', val: `$${activeAnalysis.fairRangeMin}-${activeAnalysis.fairRangeMax}`, color: 'text-emerald-600' }
              ].map((s, i) => (
                <div key={i} className="bg-slate-50 p-6 rounded-3xl text-center border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">{s.label}</p>
                  <p className={`text-xl font-black ${s.color || 'text-navy-900'}`}>{s.val}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 p-8 bg-blue-50/50 rounded-3xl border border-blue-100">
               <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3">AI Reasoning</h4>
               <p className="text-slate-600 font-medium leading-relaxed italic">"{activeAnalysis.analysisReasoning}"</p>
            </div>
          </div>

          {/* Negotiation Scripts */}
          <div className="bg-white rounded-4xl p-12 border border-slate-100 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
              <h3 className="text-2xl font-black text-navy-900">Negotiation Scripts</h3>
              <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
                {Object.values(ToneType).map(t => (
                  <button 
                    key={t}
                    onClick={() => setSelectedTone(t)}
                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedTone === t ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-slate-50 rounded-3xl p-10 border border-slate-100 group">
              <p className="text-xs font-black text-blue-600 mb-6 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                Subject: {activeTemplate.subject}
              </p>
              <div className="text-slate-700 whitespace-pre-line leading-[1.8] font-medium text-lg">
                {activeTemplate.message}
              </div>
              <button 
                onClick={() => { navigator.clipboard.writeText(activeTemplate.message); alert("Script copied to clipboard!"); }}
                className="mt-10 w-full py-5 rounded-2xl bg-white border-2 border-slate-100 text-xs font-black text-navy-900 uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm"
              >
                Copy to Clipboard
              </button>
            </div>
          </div>

          {/* Recommended Providers */}
          <div className="bg-white rounded-4xl p-12 border border-slate-100 shadow-sm">
             <h3 className="text-2xl font-black text-navy-900 mb-8">Better Value Alternatives</h3>
             <div className="grid md:grid-cols-2 gap-6">
                {activeAnalysis.recommendedProviders.map((p, i) => (
                  <div key={i} className="p-8 bg-slate-50 rounded-3xl border border-slate-100 hover:border-emerald-200 transition-colors">
                     <div className="flex justify-between items-start mb-4">
                        <h4 className="text-xl font-black text-navy-900">{p.name}</h4>
                        <span className="text-emerald-600 font-black text-xs">Save ${p.estimatedSavings}</span>
                     </div>
                     <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <span className="text-amber-400">★</span> {p.rating} ({p.reviewCount} reviews)
                     </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Verification Sources */}
          {activeAnalysis.sources && activeAnalysis.sources.length > 0 && (
            <div className="bg-slate-900 rounded-4xl p-12 text-white">
              <h3 className="text-xl font-black mb-6 flex items-center gap-3">
                <span className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-sm">🔗</span>
                Verified Market Sources
              </h3>
              <div className="flex flex-wrap gap-3">
                {activeAnalysis.sources.map((s, i) => (
                  <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className="bg-white/5 px-6 py-4 rounded-2xl text-xs font-bold text-slate-300 border border-white/10 hover:bg-white/10 transition-all">
                    {s.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-emerald-500 rounded-4xl p-10 text-white shadow-xl relative overflow-hidden">
            <h4 className="text-xl font-black mb-4 relative z-10">Did you save?</h4>
            <p className="text-emerald-50 text-sm font-medium mb-8 relative z-10">Successful negotiations help us improve local pricing data for everyone.</p>
            <button onClick={() => onFeedback('negotiated_success')} className="w-full py-5 bg-white text-emerald-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-50 shadow-lg transition-all relative z-10">I Saved Money! 💰</button>
            <div className="absolute -bottom-10 -right-10 text-9xl opacity-10">💸</div>
          </div>

          {!analysis.secondOpinion && (
            <button 
              onClick={onGetSecondOpinion}
              disabled={isLoadingSecondOpinion}
              className={`w-full py-8 rounded-3xl font-black text-xs uppercase tracking-widest transition-all border-4 flex flex-col items-center justify-center gap-2 ${isLoadingSecondOpinion ? 'bg-slate-100 border-slate-200 text-slate-400 animate-pulse' : 'bg-white border-blue-600 text-blue-600 hover:bg-blue-50'}`}
            >
              {isLoadingSecondOpinion ? 'Scrutinizing Local Market...' : (
                <>
                  <span className="text-lg">🕵️</span>
                  Get AI Second Opinion
                </>
              )}
            </button>
          )}

          <button onClick={onNewQuote} className="w-full py-6 bg-slate-100 rounded-3xl text-navy-900 font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">← Back to Form</button>
        </div>
      </div>
    </div>
  );
};