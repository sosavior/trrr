"use client";

import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { Home } from '../views/Home';
import { QuoteForm } from '../views/QuoteForm';
import { Results } from '../views/Results';
import { History } from '../views/History';
import { Login } from '../views/Login';
import { Upgrade } from '../views/Upgrade';
import { ViewState, User, QuoteInput, QuoteAnalysis } from '../types';
import { analyzeQuote } from '../services/geminiService';

export default function App() {
  const [view, setView] = useState<ViewState>('HOME');
  const [user, setUser] = useState<User | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<{ input: QuoteInput; analysis: QuoteAnalysis } | null>(null);
  const [isRequestingSecondOpinion, setIsRequestingSecondOpinion] = useState(false);

  // Initialize user from storage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('fairprice_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  }, []);

  // Sync user to storage
  useEffect(() => {
    if (user) {
      try {
        localStorage.setItem('fairprice_user', JSON.stringify(user));
      } catch (error) {
        console.error('Failed to save user data:', error);
      }
    }
  }, [user]);

  const handleLogin = (email: string) => {
    const newUser: User = {
      email,
      isPro: false,
      quoteHistory: [],
      referrals: 0,
      shares: 0,
      negotiationSuccessCount: 0
    };
    setUser(newUser);
    setView('HOME');
  };

  // Check if user has temporary Pro status
  const isUserPro = !!(user?.isPro || (user?.isTempPro && user?.tempProUntil && new Date() < new Date(user.tempProUntil)));

  const handleAudit = async (input: QuoteInput) => {
    // Add unique ID to input
    const inputWithId = { ...input, id: Date.now().toString(), date: new Date().toISOString() };
    const analysis = await analyzeQuote(inputWithId);
    const updatedUser = user ? {
      ...user,
      quoteHistory: [{ input: inputWithId, analysis }, ...user.quoteHistory]
    } : null;
    
    if (updatedUser) setUser(updatedUser);
    setCurrentAnalysis({ input: inputWithId, analysis });
    setView('RESULTS');
  };

  const handleSecondOpinion = async () => {
    if (!currentAnalysis) return;
    setIsRequestingSecondOpinion(true);
    try {
      const res = await analyzeQuote(currentAnalysis.input, true);
      const updatedAnalysis = { ...currentAnalysis.analysis, secondOpinion: res };
      setCurrentAnalysis({ ...currentAnalysis, analysis: updatedAnalysis });
      
      if (user) {
        const updatedHistory = user.quoteHistory.map(h => 
          h.input.id === currentAnalysis.input.id ? { ...h, analysis: updatedAnalysis } : h
        );
        setUser({ ...user, quoteHistory: updatedHistory });
      }
    } catch (e) {
      alert("Market scrutiny failed. Please check your connection.");
    } finally {
      setIsRequestingSecondOpinion(false);
    }
  };

  const renderView = () => {
    switch (view) {
      case 'HOME': return <Home onStart={() => setView('FORM')} />;
      case 'FORM': return (
        <QuoteForm 
          user={user}
          isPro={isUserPro}
          onAnalyze={(input) => handleAudit(input)} 
          onLoginRequired={() => setView('LOGIN')}
          onUpgradeRequired={() => setView('UPGRADE')}
        />
      );
      case 'RESULTS': return currentAnalysis && (
        <Results 
          input={currentAnalysis.input} 
          analysis={currentAnalysis.analysis} 
          onNewQuote={() => setView('FORM')}
          onGetSecondOpinion={handleSecondOpinion}
          isLoadingSecondOpinion={isRequestingSecondOpinion}
          onFeedback={(f) => {
            if (!user) return;
            const isSuccess = f === 'negotiated_success';
            if (isSuccess) {
              const newCount = user.negotiationSuccessCount + 1;
              let updatedUser = { ...user, negotiationSuccessCount: newCount };
              
              // Reward after 20 successful negotiations
              if (newCount === 20 && !user.isPro) {
                const until = new Date();
                until.setDate(until.getDate() + 7);
                updatedUser = {
                  ...updatedUser,
                  isTempPro: true,
                  tempProUntil: until.toISOString()
                };
                alert("🏆 MASTER NEGOTIATOR! You've unlocked 1 week of FREE Pro access!");
              } else {
                alert("Feedback recorded! You are making the market more transparent.");
              }
              setUser(updatedUser);
            } else {
              alert("Feedback recorded! Thank you for helping the community.");
            }
          }}
          onShare={() => alert("Shared! Your community impact score has increased.")}
          onRefer={() => alert("Referral link copied!")}
        />
      );
      case 'HISTORY': return user && (
        <History 
          user={user}
          history={user.quoteHistory} 
          onViewDetails={(item) => { setCurrentAnalysis(item); setView('RESULTS'); }} 
        />
      );
      case 'LOGIN': return <Login onLogin={handleLogin} />;
      case 'UPGRADE': return <Upgrade onUpgrade={() => { if(user) setUser({ ...user, isPro: true }); setView('HOME'); }} onBack={() => setView('FORM')} />;
      default: return <Home onStart={() => setView('FORM')} />;
    }
  };

  return (
    <Layout 
      activeView={view} 
      onNavigate={setView} 
      isLoggedIn={!!user} 
      isPro={isUserPro}
      onLogout={() => { 
        setUser(null); 
        try {
          localStorage.removeItem('fairprice_user');
        } catch (error) {
          console.error('Failed to clear user data:', error);
        }
        setView('HOME'); 
      }}
    >
      {renderView()}
    </Layout>
  );
}