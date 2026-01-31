import React from 'react';

interface HomeProps {
  onStart: () => void;
}

export const Home: React.FC<HomeProps> = ({ onStart }) => {
  return (
    <div className="relative overflow-hidden bg-white">
      {/* Hero Section */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-widest mb-8">
                <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
                AI-Powered Negotiation Assistant
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-navy-900 tracking-tighter mb-8 leading-[0.9]">
                Don't Overpay <br className="hidden md:block"/> for Services
              </h1>
              <p className="text-xl text-slate-500 mb-12 leading-relaxed font-medium max-w-2xl mx-auto lg:mx-0">
                Stop guessing. Our AI analyzes your quotes instantly against real local market data to ensure you get the fairest price possible.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start">
                <button 
                  onClick={onStart}
                  className="bg-blue-600 text-white px-12 py-6 rounded-2xl text-xl font-black transition-all hover:bg-blue-700 hover:scale-105 shadow-xl shadow-blue-200"
                >
                  Check My Quote
                </button>
                <button 
                  onClick={onStart}
                  className="bg-white border-2 border-slate-100 text-navy-900 px-12 py-6 rounded-2xl text-xl font-black transition-all hover:border-blue-200 hover:bg-slate-50"
                >
                  Upload Now
                </button>
              </div>

              <div className="mt-12 flex flex-wrap justify-center lg:justify-start gap-8 opacity-60">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  <span className="text-emerald-500">✓</span> 24/7 Analysis
                </div>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  <span className="text-emerald-500">✓</span> Secure & Private
                </div>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  <span className="text-emerald-500">✓</span> Local Market Rates
                </div>
              </div>
            </div>

            {/* Visual Example: Brake Pad Analysis Card */}
            <div className="flex-1 w-full max-w-xl">
              <div className="bg-slate-50 rounded-[3rem] p-8 md:p-12 border border-slate-100 shadow-2xl relative rotate-2 transform hover:rotate-0 transition-transform duration-700">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Service Professional</p>
                    <h3 className="text-2xl font-black text-navy-900">Brake Pad Analysis</h3>
                  </div>
                  <span className="bg-emerald-100 text-emerald-600 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">Verified</span>
                </div>

                <div className="space-y-8">
                  <div className="flex justify-between items-end border-b border-slate-200 pb-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Quote</p>
                      <p className="text-4xl font-black text-navy-900">$550.00</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-widest mb-1 text-emerald-600">Fair Range</p>
                      <p className="text-2xl font-black text-emerald-600">$320 - $410</p>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-100 italic text-slate-500 font-medium text-sm leading-relaxed">
                    "This quote is 35% above market average in Philadelphia. High probability of successful negotiation."
                  </div>

                  <div className="pt-4">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-4">AI Negotiation Script</p>
                    <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-2">Firm Tone</p>
                      <p className="font-bold leading-relaxed">
                        "I've researched local rates for this service and $550 is significantly above average. Can you explain the labor discrepancy or match the $410 rate?"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Decorative floating elements */}
                <div className="absolute -top-6 -right-6 w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-3xl shadow-xl shadow-emerald-100 rotate-12">💰</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-slate-50 py-32">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24">
            <h2 className="text-4xl font-black text-navy-900 mb-6">Precision Analysis You Can Trust</h2>
            <p className="text-slate-500 font-medium max-w-2xl mx-auto">
              We combine advanced AI logic with real-world pricing indices to give you the upper hand.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              { 
                icon: '⚡', 
                title: 'AI-Powered Insights', 
                desc: 'Instantly check if you\'re being overcharged based on local market rates using our advanced AI engine.' 
              },
              { 
                icon: '📝', 
                title: 'Negotiation Scripts', 
                desc: 'Get AI-generated scripts to help you negotiate a better deal with confidence. Never back down again.' 
              },
              { 
                icon: '📊', 
                title: 'Verified Data', 
                desc: 'Based on local data (e.g., Philadelphia Averages) and historical service pricing across thousands of providers.' 
              }
            ].map((f, i) => (
              <div key={i} className="bg-white p-12 rounded-[2.5rem] border border-slate-100 hover:shadow-2xl transition-all group">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  {f.icon}
                </div>
                <h3 className="text-xl font-black text-navy-900 mb-4">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sectors Section */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-navy-900 mb-16">Empowering users across all service sectors</h2>
          <div className="flex flex-wrap justify-center gap-12">
            {[
              { label: 'Auto Repair', icon: '🚗' },
              { label: 'Plumbing', icon: '🔧' },
              { label: 'HVAC', icon: '❄️' },
              { label: 'Moving', icon: '📦' },
              { label: 'Cleaning', icon: '✨' },
              { label: 'Electrical', icon: '⚡' }
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center gap-4 group cursor-default">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  {s.icon}
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-navy-900">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-navy-900 py-32 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-10 tracking-tight">
            Ready to stop overpaying?
          </h2>
          <button 
            onClick={onStart}
            className="bg-blue-600 text-white px-16 py-8 rounded-[2rem] text-2xl font-black hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/20"
          >
            Upload Your Quote Now
          </button>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/10 blur-[120px] rounded-full"></div>
      </section>
    </div>
  );
};