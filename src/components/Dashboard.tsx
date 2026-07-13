/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Wallet, Transaction } from '../types';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText, 
  History, 
  ChevronRight, 
  Copy, 
  Check, 
  Wallet2, 
  Coins, 
  ChevronDown, 
  Plane,
  ShoppingBag,
  Truck,
  TrendingUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  userProfile: {
    name: string;
    username: string;
    avatarUrl: string;
  };
  wallets: Wallet[];
  transactions: Transaction[];
  onNavigate: (screen: 'dashboard' | 'send' | 'receive' | 'invoice' | 'history' | 'settings') => void;
  networkMode: 'mainnet' | 'testnet';
}

export default function Dashboard({ userProfile, wallets, transactions, onNavigate, networkMode }: DashboardProps) {
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [expandedWallet, setExpandedWallet] = useState<string | null>("w-1");
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'EUR' | 'BDT'>('USD');

  // Rates relative to USD
  const currencyRates = {
    USD: { symbol: '$', rate: 1.0 },
    EUR: { symbol: '€', rate: 0.92 },
    BDT: { symbol: '৳', rate: 117.5 }
  };

  const { symbol, rate } = currencyRates[selectedCurrency];

  const formatValue = (val: number) => {
    return `${symbol}${(val * rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Calculate total balance in USD first, then convert
  const totalBalanceUSD = wallets.reduce((sum, wallet) => {
    const walletSum = wallet.chainBalances.reduce((wSum, chain) => wSum + (chain.balance * chain.fiatRate), 0);
    return sum + walletSum;
  }, 0);

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  // Modern vertical bar chart values
  const weeklyData = [
    { day: 'Mon', percentage: 48, label: '$240', color: '#818cf8' },
    { day: 'Tue', percentage: 76, label: '$380', color: '#34d399' },
    { day: 'Wed', percentage: 32, label: '$160', color: '#fb7185' },
    { day: 'Thu', percentage: 88, label: '$440', color: '#0ea5e9' },
    { day: 'Fri', percentage: 54, label: '$270', color: '#f59e0b' },
    { day: 'Sat', percentage: 22, label: '$110', color: '#a855f7' },
    { day: 'Sun', percentage: 68, label: '$340', color: '#ec4899' },
  ];

  // Category visual items
  const categoryData = [
    { id: 'cat-1', name: 'Travel', count: '5 events', amount: 320.00, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/10', icon: Plane },
    { id: 'cat-2', name: 'Shopping', count: '24 events', amount: 840.50, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10', icon: ShoppingBag },
    { id: 'cat-3', name: 'Delivery', count: '12 events', amount: 190.20, color: 'text-amber-400 bg-amber-500/10 border-amber-500/10', icon: Truck }
  ];

  const getChainIconColorClass = (chain: string) => {
    switch(chain) {
      case 'Ethereum': return 'text-indigo-400 bg-indigo-500/10 border border-indigo-500/20';
      case 'Solana': return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'Polygon': return 'text-pink-400 bg-pink-500/10 border border-pink-500/20';
      case 'Arbitrum': return 'text-sky-400 bg-sky-500/10 border border-sky-500/20';
      case 'Optimism': return 'text-rose-400 bg-rose-500/10 border border-rose-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border border-slate-500/20';
    }
  };

  const renderChainIcon = (chain: string) => {
    switch (chain) {
      case 'Ethereum':
        return (
          <div className="w-8 h-8 rounded-xl bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center shadow-inner">
            <svg viewBox="0 0 784 1277" className="w-4 h-4" fill="none">
              <path d="M392 0L383.5 28.5V868.5L392 877L784 646L392 0Z" fill="#8C8C8C" />
              <path d="M392 0L0 646L392 877V469.5V0Z" fill="#E5E5E5" />
              <path d="M392 956L387 962V1271.5L392 1277L784 725L392 956Z" fill="#4C4C4C" />
              <path d="M392 1277V956L0 725L392 1277Z" fill="#8C8C8C" />
              <path d="M392 877L784 646L392 469.5V877Z" fill="#141414" />
              <path d="M0 646L392 877V469.5L0 646Z" fill="#393939" />
            </svg>
          </div>
        );
      case 'Solana':
        return (
          <div className="w-8 h-8 rounded-xl bg-emerald-500/5 border border-emerald-500/15 flex items-center justify-center shadow-inner">
            <svg viewBox="0 0 448 512" className="w-3.5 h-3.5">
              <defs>
                <linearGradient id="solana-gradient-header" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#9945FF" />
                  <stop offset="100%" stopColor="#14F195" />
                </linearGradient>
              </defs>
              <path 
                d="M0 382.9h380.6l67.4-67.4H67.4z M448 129.1H67.4L0 196.5h380.6z M67.4 256h380.6l-67.4-67.4H0z" 
                fill="url(#solana-gradient-header)" 
              />
            </svg>
          </div>
        );
      case 'Polygon':
        return (
          <div className="w-8 h-8 rounded-xl bg-purple-500/5 border border-purple-500/15 flex items-center justify-center shadow-inner">
            <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M16.48 4.75a1.5 1.5 0 00-1.5 0l-2.48 1.43-2.48-1.43a1.5 1.5 0 00-1.5 0L4.54 7.05a1.5 1.5 0 00-.75 1.3v5.3a1.5 1.5 0 00.75 1.3l3.98 2.3a1.5 1.5 0 001.5 0l2.48-1.43 2.48 1.43a1.5 1.5 0 001.5 0l3.98-2.3a1.5 1.5 0 00.75-1.3v-5.3a1.5 1.5 0 00-.75-1.3l-3.98-2.3zm-6.46 9.43L8.5 15l-1.5-.87V12.4l1.5-.87 1.5.87v1.78zm5.98-3.46l-1.5.87-1.5-.87v-1.78l1.5-.87 1.5.87v1.78z"
                fill="#8247E5"
              />
            </svg>
          </div>
        );
      case 'Arbitrum':
        return (
          <div className="w-8 h-8 rounded-xl bg-blue-500/5 border border-blue-500/15 flex items-center justify-center shadow-inner">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
              <path d="M12 2L2 22h20L12 2z" fill="#12AAFF" />
              <path d="M12 6.5L4.5 20h15L12 6.5z" fill="#0070EB" />
              <path d="M12 11l-3.5 6.5h7L12 11z" fill="#002F6C" />
            </svg>
          </div>
        );
      case 'Optimism':
        return (
          <div className="w-8 h-8 rounded-xl bg-red-500/5 border border-red-500/15 flex items-center justify-center shadow-inner">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
              <circle cx="12" cy="12" r="10" fill="#FF0420" />
              <path d="M7 8h3.5a2.5 2.5 0 010 5H8.5v3H7V8zm1.5 1.5v2H10a1 1 0 000-2H8.5z M13 8h3a2.5 2.5 0 012.5 2.5v1a2.5 2.5 0 01-2.5 2.5h-1.5v3H13V8zm1.5 1.5v3h1.5a1 1 0 001-1v-1a1 1 0 00-1-1h-1.5z" fill="#FFFFFF" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-xl bg-[#1c1d24] border border-white/[0.04] flex items-center justify-center text-slate-400">
            <Wallet2 className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div id="dashboard-container" className="flex-1 p-5 space-y-5 pb-24 select-none bg-[#0c0d12]">
      
      {/* Welcome & Profile Row */}
      <div id="welcome-row" className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[9px] font-mono font-extrabold tracking-widest text-[#0ea5e9] uppercase">
            Welcome Back
          </span>
          <h2 className="text-xl font-display font-extrabold text-white tracking-tight mt-0.5">
            {userProfile.name}
          </h2>
        </div>

        {/* Profile Avatar with Glowing Border ring */}
        <div className="relative group cursor-pointer" onClick={() => onNavigate('settings')}>
          <div className="absolute inset-[-1.5px] rounded-full bg-gradient-to-tr from-[#0ea5e9] to-[#34d399] blur-[2px] opacity-80 group-hover:blur-[4px] transition-all" />
          <img 
            id="user-avatar-main"
            src={userProfile.avatarUrl} 
            alt={userProfile.name}
            referrerPolicy="no-referrer"
            className="w-10.5 h-10.5 rounded-full relative z-10 border border-white/10 object-cover"
          />
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0c0d12] z-20" />
        </div>
      </div>

      {/* Grid Bento Layout */}
      <div className="grid grid-cols-1 gap-4">
        
        {/* Bento Tile 1: Main Balance Card */}
        <div id="balance-card" className="relative overflow-hidden rounded-3xl bg-[#121318] border border-white/[0.04] p-5 shadow-xl">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#0ea5e9]/10 to-transparent blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start z-10 relative">
            <div className="flex flex-col">
              <span className="text-[9px] font-mono font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-[#0ea5e9]" />
                TOTAL NET BALANCE
              </span>
              <span className="text-3xl font-display font-black text-white mt-1 tracking-tight">
                {formatValue(totalBalanceUSD)}
              </span>
            </div>

            {/* Interactive Currency Selector Pills */}
            <div className="flex bg-[#1c1d24] rounded-full p-[3px] border border-white/[0.04] text-[9px] font-mono font-semibold text-slate-400">
              {(['EUR', 'USD', 'BDT'] as const).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setSelectedCurrency(curr)}
                  className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                    selectedCurrency === curr 
                      ? 'bg-white text-black font-bold shadow-sm' 
                      : 'hover:text-white'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {/* Active Node details */}
          <div className="mt-4 pt-3 border-t border-white/[0.03] flex items-center justify-between text-[9.5px] text-slate-500 font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-400">Mainnet Synced</span>
            </div>
            <div className="text-right flex items-center gap-1 font-bold">
              <span className="text-[#0ea5e9] uppercase">{networkMode} mode</span>
            </div>
          </div>
        </div>

        {/* Quick Actions Bento Block */}
        <div id="quick-action-grid" className="grid grid-cols-4 gap-2">
          <button 
            id="btn-nav-send"
            onClick={() => onNavigate('send')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all duration-200 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1c1d24] flex items-center justify-center border border-white/[0.04] group-hover:scale-105 transition-all text-white">
              <ArrowUpRight className="w-4.5 h-4.5 text-[#0ea5e9]" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-2 group-hover:text-white transition-all">Send</span>
          </button>

          <button 
            id="btn-nav-receive"
            onClick={() => onNavigate('receive')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all duration-200 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1c1d24] flex items-center justify-center border border-white/[0.04] group-hover:scale-105 transition-all text-white">
              <ArrowDownLeft className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-2 group-hover:text-white transition-all">Receive</span>
          </button>

          <button 
            id="btn-nav-invoice"
            onClick={() => onNavigate('invoice')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all duration-200 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1c1d24] flex items-center justify-center border border-white/[0.04] group-hover:scale-105 transition-all text-white">
              <FileText className="w-4.5 h-4.5 text-amber-400" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-2 group-hover:text-white transition-all">Invoice</span>
          </button>

          <button 
            id="btn-nav-history"
            onClick={() => onNavigate('history')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all duration-200 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1c1d24] flex items-center justify-center border border-white/[0.04] group-hover:scale-105 transition-all text-white">
              <History className="w-4.5 h-4.5 text-purple-400" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-2 group-hover:text-white transition-all">History</span>
          </button>
        </div>

        {/* Tile A: Weekly Usage Graph - STANDALONE BOX FOR MAXIMUM VISIBILITY */}
        <div id="weekly-visualization" className="p-5 rounded-3xl bg-[#121318] border border-white/[0.04] space-y-4 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase font-bold flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#0ea5e9]" />
              WEEKLY LEDGER USAGE
            </span>
            <span className="text-[9.5px] font-mono text-[#0ea5e9] font-bold">AVG: 61% ACCURACY</span>
          </div>

          {/* Dynamic Column Graph */}
          <div className="flex justify-between items-end h-[105px] pt-4 px-2 bg-black/10 rounded-2xl border border-white/[0.01]">
            {weeklyData.map((data, idx) => (
              <div key={idx} className="flex flex-col items-center group cursor-pointer flex-1">
                {/* Visual value hint on hover */}
                <span className="text-[8px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity mb-1 font-bold">
                  {data.percentage}%
                </span>
                <div className="w-3 bg-[#16171d] rounded-full h-16 relative overflow-hidden flex items-end shadow-inner">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${data.percentage}%` }}
                    transition={{ delay: idx * 0.04, duration: 0.6 }}
                    className="w-full rounded-full"
                    style={{ backgroundColor: data.color }}
                  />
                </div>
                <span className="text-[9.5px] text-slate-400 font-mono mt-2 font-bold uppercase">{data.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tile B: Spend Categories - STANDALONE SPENDING MODULES BOX */}
        <div id="category-scroller-section" className="p-5 rounded-3xl bg-[#121318] border border-white/[0.04] space-y-3.5 shadow-md">
          <div className="flex items-center justify-between border-b border-white/[0.02] pb-2.5">
            <span className="text-[9px] font-mono tracking-widest text-[#0ea5e9] uppercase font-bold">
              SPENDING MODULES
            </span>
            <span className="text-[8.5px] font-mono text-slate-500 font-bold uppercase tracking-wider">
              LEDGERS
            </span>
          </div>
          
          <div className="flex flex-col gap-2">
            {categoryData.map((cat) => {
              const CatIcon = cat.icon;
              return (
                <div 
                  key={cat.id} 
                  className="p-3.5 rounded-2xl border border-white/[0.02] bg-[#16171d] flex items-center justify-between hover:bg-[#1a1c24] hover:border-white/[0.05] transition-all duration-200 min-w-0"
                >
                  {/* Left: Icon, Name and Count */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`p-2.5 rounded-xl bg-black/30 shrink-0 ${cat.color.split(' ')[0]}`}>
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <p className="text-[11px] font-extrabold text-slate-100 truncate leading-tight">{cat.name}</p>
                      <p className="text-[8px] text-slate-500 font-mono font-bold mt-1 leading-none">{cat.count}</p>
                    </div>
                  </div>
                  
                  {/* Right: Amount */}
                  <div className="text-right shrink-0 ml-4">
                    <span className="text-[11.5px] font-mono font-black text-white">
                      {formatValue(cat.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bento Tile 3: Connected Wallets */}
        <div id="wallets-section" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase flex items-center gap-1.5 font-bold">
              <Wallet2 className="w-3.5 h-3.5 text-[#0ea5e9]" />
              CONNECTED WALLETS ({wallets.length})
            </span>
            <span className="text-[8px] font-mono text-slate-600 font-bold">TAP TO EXPAND</span>
          </div>

          <div className="space-y-2">
            {wallets.map((wallet) => {
              const isExpanded = expandedWallet === wallet.id;
              const walletTotalUSD = wallet.chainBalances.reduce((sum, chain) => sum + (chain.balance * chain.fiatRate), 0);
              
              return (
                <div 
                  key={wallet.id}
                  className="rounded-2xl bg-[#121318] border border-white/[0.04] overflow-hidden transition-all duration-300 shadow-md"
                >
                  {/* Wallet Header */}
                  <div 
                    onClick={() => setExpandedWallet(isExpanded ? null : wallet.id)}
                    className="p-3.5 flex items-center justify-between hover:bg-white/[0.01] cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#1c1d24] border border-white/[0.04] flex items-center justify-center text-slate-300">
                        <Wallet2 className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-extrabold text-white tracking-tight">{wallet.name}</span>
                        <span className="text-[9px] text-slate-500 font-mono font-bold mt-0.5">{wallet.chainBalances.length} Networks</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2.5">
                      <div className="text-right">
                        <span className="text-xs font-mono font-extrabold text-white">
                          {formatValue(walletTotalUSD)}
                        </span>
                        <p className="text-[8px] text-slate-500 font-mono uppercase tracking-wider font-semibold">BALANCE</p>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-white' : ''}`} />
                    </div>
                  </div>

                  {/* Chain Balances Expanded */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="border-t border-white/[0.02] bg-black/15"
                      >
                        {/* Horizontally Scrollable Chain Card Container */}
                        <div className="p-3.5 flex flex-row overflow-x-auto gap-3.5 no-scrollbar scroll-smooth">
                          {wallet.chainBalances.map((chain, cIdx) => (
                            <div 
                              key={`${wallet.id}-${chain.chain}-${cIdx}`}
                              className="w-[220px] shrink-0 p-3.5 rounded-2xl bg-[#16171d] border border-white/[0.03] flex flex-col justify-between h-[125px] shadow-lg relative group transition-all hover:border-white/[0.06]"
                            >
                              {/* Top Part: Icon + Chain name, Balance */}
                              <div className="flex items-start justify-between gap-1.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {renderChainIcon(chain.chain)}
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-[11px] font-extrabold text-slate-100 truncate">{chain.chain}</span>
                                    <span className="text-[8px] font-mono text-slate-500 font-bold uppercase tracking-wider leading-none mt-0.5">NETWORK</span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <span className="text-[11px] font-mono font-black text-white block">
                                    {formatValue(chain.balance)}
                                  </span>
                                  {chain.nativeBalance && (
                                    <span className="text-[8.5px] text-slate-400 font-mono font-bold block mt-0.5">
                                      {chain.nativeBalance} {chain.nativeSymbol}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              {/* Bottom Part: Short Address and Copy button */}
                              <div className="pt-2 border-t border-white/[0.03] flex items-center justify-between">
                                <span className="text-[9px] font-mono text-slate-400 font-semibold tracking-tight">
                                  {chain.address.substring(0, 6)}...{chain.address.substring(chain.address.length - 4)}
                                </span>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopy(chain.address);
                                  }}
                                  className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-slate-400 hover:text-white transition-all cursor-pointer border border-white/[0.02] flex items-center justify-center active:scale-90"
                                >
                                  {copiedAddress === chain.address ? (
                                    <span className="text-[8px] font-mono text-emerald-400 flex items-center gap-0.5 font-black">
                                      <Check className="w-2.5 h-2.5" /> COPIED
                                    </span>
                                  ) : (
                                    <Copy className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                                  )}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bento Tile 4: Recent Transactions */}
        <div id="recent-activity-section" className="space-y-3 pb-6">
          <div className="flex items-center justify-between px-1">
            <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase flex items-center gap-1.5 font-bold">
              <History className="w-3.5 h-3.5 text-[#0ea5e9]" />
              RECENT LEDGER ENTRIES
            </span>
            <button 
              id="link-view-all-history"
              onClick={() => onNavigate('history')}
              className="text-[9px] font-mono text-[#0ea5e9] hover:underline uppercase flex items-center gap-0.5 cursor-pointer font-extrabold"
            >
              <span>View All</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* List of recent transactions */}
          <div className="space-y-2">
            {transactions.slice(0, 3).map((tx) => {
              return (
                <div 
                  key={tx.id}
                  className="p-3 rounded-2xl bg-[#121318] border border-white/[0.04] flex items-center justify-between hover:bg-[#16171e] transition-all cursor-pointer"
                  onClick={() => onNavigate('history')}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center border ${
                      tx.status === 'Failed'
                        ? 'bg-red-500/10 border-red-500/20 text-red-400'
                        : tx.status === 'Pending'
                        ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                        : tx.type === 'Receive'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : tx.type === 'Send'
                        ? 'bg-sky-500/10 border-sky-500/20 text-sky-400'
                        : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                    }`}>
                      {tx.type === 'Send' && <ArrowUpRight className="w-4 h-4" />}
                      {tx.type === 'Receive' && <ArrowDownLeft className="w-4 h-4" />}
                      {tx.type === 'Invoice' && <FileText className="w-4 h-4" />}
                      {tx.type === 'Swap' && <TrendingUp className="w-4 h-4" />}
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">{tx.type}</span>
                        <span className="text-[9px] font-mono text-slate-500 font-bold">{tx.chain}</span>
                      </div>
                      <span className="text-[9px] text-slate-500 truncate max-w-[150px] mt-0.5 font-mono">
                        {tx.recipientOrSender.startsWith('0x') || tx.recipientOrSender.length > 25
                          ? `${tx.recipientOrSender.substring(0, 6)}...${tx.recipientOrSender.substring(tx.recipientOrSender.length - 4)}`
                          : tx.recipientOrSender
                        }
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <span className={`text-xs font-mono font-extrabold ${
                      tx.status === 'Failed' 
                        ? 'text-red-400 line-through' 
                        : tx.type === 'Receive' 
                        ? 'text-emerald-400' 
                        : 'text-slate-200'
                    }`}>
                      {tx.type === 'Receive' ? '+' : '-'}{formatValue(tx.amount)}
                    </span>
                    <span className="text-[8.5px] text-slate-500 font-mono mt-0.5">
                      {new Date(tx.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
