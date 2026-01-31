import React, { useState, useRef } from 'react';
import { ServiceType, QuoteInput, User } from '../types';
import { SERVICE_OPTIONS } from '../constants';

interface QuoteFormProps {
  user: User | null;
  isPro?: boolean;
  onAnalyze: (input: QuoteInput) => Promise<void>;
  onLoginRequired: () => void;
  onUpgradeRequired: () => void;
}

export const QuoteForm: React.FC<QuoteFormProps> = ({ user, isPro, onAnalyze, onLoginRequired, onUpgradeRequired }) => {
  const [formData, setFormData] = useState<Partial<QuoteInput>>({
    serviceType: ServiceType.AUTO_REPAIR,
    location: '',
    amount: 0,
    description: '',
    imageUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return onLoginRequired();
    
    // Validate location is always required (AI needs it for market comparison)
    if (!formData.location || formData.location.trim() === '') {
      setError("Location is required for market comparison.");
      return;
    }
    
    // Require amount/desc unless an image is provided (the AI can extract them from images)
    if (!formData.imageUrl && (!formData.amount || formData.amount <= 0 || !formData.description || formData.description.trim() === '')) {
      setError("Please fill in all details or upload a photo of your quote.");
      return;
    }

    if (!isPro && user.quoteHistory.length >= 3) {
      return onUpgradeRequired();
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const input = { 
        ...formData, 
        location: formData.location.trim(),
        description: formData.description?.trim() || '',
        date: new Date().toISOString() 
      } as QuoteInput;
      await onAnalyze(input);
    } catch (err: any) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="bg-white rounded-5xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-navy-900 p-12 text-center relative">
          <h2 className="text-4xl font-black text-white tracking-tight mb-2">Quote Audit</h2>
          <p className="text-slate-400 font-medium italic">Scanning local labor markets in real-time...</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-16 space-y-12">
          {error && (
            <div className="bg-rose-50 text-rose-600 p-6 rounded-3xl text-sm font-bold border border-rose-100 animate-pulse">
              ⚠️ {error}
            </div>
          )}

          {/* New Image Upload Section */}
          <div className="space-y-4">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Optional: Scan Quote Image</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-4xl p-10 text-center cursor-pointer transition-all ${formData.imageUrl ? 'border-emerald-400 bg-emerald-50' : 'border-slate-100 bg-slate-50 hover:border-blue-300'}`}
            >
              {formData.imageUrl ? (
                <div className="flex flex-col items-center">
                  <img src={formData.imageUrl} className="h-32 rounded-xl mb-4 object-cover shadow-lg" alt="Quote preview" />
                  <p className="text-emerald-600 font-black text-xs uppercase">✓ Quote Scanned</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-4xl">📸</div>
                  <p className="text-sm font-bold text-slate-500">Drop quote photo here or click to scan</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">AI will extract pricing automatically</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*" 
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Service Category</label>
              <select 
                value={formData.serviceType}
                onChange={e => setFormData({...formData, serviceType: e.target.value as ServiceType})}
                className="w-full bg-slate-50 px-6 py-5 rounded-2xl border-2 border-slate-100 focus:border-blue-500 outline-none font-bold text-navy-900 appearance-none transition-all"
              >
                {SERVICE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location (Zip/City)</label>
              <input 
                type="text"
                placeholder="e.g. Los Angeles"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                className="w-full bg-slate-50 px-6 py-5 rounded-2xl border-2 border-slate-100 focus:border-blue-500 outline-none font-bold text-navy-900 transition-all"
              />
            </div>
          </div>

          <div className="space-y-4 text-center">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Amount Quoted</label>
            <div className="relative">
              <span className="absolute left-10 top-1/2 -translate-y-1/2 text-4xl font-black text-slate-300">$</span>
              <input 
                type="number"
                placeholder="0.00"
                value={formData.amount || ''}
                onChange={e => {
                  const value = parseFloat(e.target.value);
                  setFormData({...formData, amount: isNaN(value) ? 0 : value});
                }}
                className="w-full bg-white text-center py-6 text-6xl font-black text-navy-900 tracking-tighter outline-none focus:text-blue-600 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Details (Labor & Parts)</label>
            <textarea 
              rows={4}
              placeholder="List items like: 'Water heater replacement, labor included...'"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-slate-50 px-6 py-5 rounded-2xl border-2 border-slate-100 focus:border-blue-500 outline-none font-medium text-navy-900 resize-none transition-all"
            />
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-8 rounded-4xl font-black text-xl text-white shadow-2xl transition-all ${isSubmitting ? 'bg-slate-400 animate-pulse cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-95'}`}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-3">
                <span className="w-4 h-4 border-4 border-white border-t-transparent rounded-full animate-spin"></span>
                Auditing Market Data...
              </div>
            ) : 'Analyze Fair Price'}
          </button>
        </form>
      </div>
    </div>
  );
};