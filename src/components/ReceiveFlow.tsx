/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Wallet, Chain, ChainBalance } from '../types';
import { 
  ArrowLeft, 
  Copy, 
  Check, 
  Share2, 
  Wallet2, 
  Coins, 
  Info,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReceiveFlowProps {
  wallets: Wallet[];
  onBack: () => void;
}

export default function ReceiveFlow({ wallets, onBack }: ReceiveFlowProps) {
  // Setup initial selection to first wallet and first chain
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id || '');
  const [selectedChainName, setSelectedChainName] = useState<Chain>(
    wallets[0]?.chainBalances[0]?.chain || 'Ethereum'
  );

  const [copied, setCopied] = useState(false);
  const [requestAmount, setRequestAmount] = useState('');
  const [showRequestInput, setShowRequestInput] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const activeWallet = wallets.find(w => w.id === selectedWalletId);
  const activeChainBalance = activeWallet?.chainBalances.find(c => c.chain === selectedChainName);

  const handleCopy = () => {
    if (!activeChainBalance) return;
    navigator.clipboard.writeText(activeChainBalance.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2500);
  };

  const handleWalletChange = (walletId: string) => {
    setSelectedWalletId(walletId);
    const wallet = wallets.find(w => w.id === walletId);
    if (wallet && wallet.chainBalances.length > 0) {
      // Keep chain selection if new wallet supports it, else take the first one
      const supportsChain = wallet.chainBalances.some(c => c.chain === selectedChainName);
      if (!supportsChain) {
        setSelectedChainName(wallet.chainBalances[0].chain);
      }
    }
  };

  // Helper to generate a procedural vector QR-like pattern based on address characters
  const renderProceduralQR = (address: string) => {
    if (!address) return null;
    
    // Hash some characteristics of the address to draw different layouts
    const blocks: boolean[][] = [];
    const hashStr = address + requestAmount;
    let charIdx = 0;
    
    for (let r = 0; r < 14; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < 14; c++) {
        // Corner squares (standard QR finder patterns)
        const isFinderPattern = 
          (r < 4 && c < 4) || // Top-left
          (r < 4 && c >= 10) || // Top-right
          (r >= 10 && c < 4); // Bottom-left
          
        if (isFinderPattern) {
          // Render finder borders/centers
          const isBorder = r === 0 || r === 3 || c === 0 || c === 3 || 
                           r === 13 || r === 10 || (c === 0 && r >= 10) || (c === 3 && r >= 10) ||
                           c === 13 || c === 10 || (r === 0 && c >= 10) || (r === 3 && c >= 10);
          row.push(!isBorder);
        } else {
          // Procedural pseudo-random dots
          const charCode = hashStr.charCodeAt(charIdx % hashStr.length) || 0;
          row.push((charCode + r * c) % 2 === 0);
          charIdx++;
        }
      }
      blocks.push(row);
    }

    return (
      <svg viewBox="0 0 140 140" className="w-full h-full text-[#0c0d12]">
        {/* Render grid pixels */}
        {blocks.map((row, rIdx) => 
          row.map((active, cIdx) => (
            <rect 
              key={`${rIdx}-${cIdx}`}
              x={cIdx * 10}
              y={rIdx * 10}
              width={8.5}
              height={8.5}
              rx={1.5}
              className={`${active ? 'fill-[#0c0d12]' : 'fill-slate-100/50'}`}
            />
          ))
        )}
        {/* Central badge */}
        <rect x="52" y="52" width="36" height="36" rx="8" className="fill-white stroke-slate-200 stroke-2" />
        <path d="M70 60l6 3v6c0 4-6 7-6 7s-6-3-6-7v-6l6-3z" className="fill-slate-100 stroke-[#0c0d12] stroke-[1.5]" />
      </svg>
    );
  };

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

  return (
    <div className="flex-1 flex flex-col p-5 space-y-5 bg-[#0c0d12] text-slate-100 min-h-full">
      
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button 
          id="btn-back-receive"
          onClick={onBack}
          className="p-2.5 rounded-full bg-[#16171d] border border-white/[0.04] text-slate-400 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-display font-bold tracking-tight text-white">
          Receive Asset
        </span>
        <div className="w-8 h-8" />
      </div>

      {/* Select Wallet Selector */}
      <div className="space-y-2">
        <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest pl-1 font-bold">
          Select Destination Wallet
        </label>
        
        <div className="grid grid-cols-3 gap-1.5">
          {wallets.map((w) => (
            <button
              key={w.id}
              id={`btn-receive-wallet-${w.id}`}
              onClick={() => handleWalletChange(w.id)}
              className={`p-2.5 rounded-xl text-center border text-[10px] font-bold transition-all cursor-pointer truncate ${
                selectedWalletId === w.id
                  ? 'border-white bg-white text-black'
                  : 'border-white/[0.04] text-slate-400 bg-[#121318] hover:text-white hover:border-white/[0.08]'
              }`}
            >
              <span className="truncate block max-w-full">{w.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Select Chain selector based on active wallet chains */}
      {activeWallet && (
        <div className="space-y-2">
          <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest pl-1 font-bold">
            Select Routing Network
          </label>
          
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {activeWallet.chainBalances.map((chain) => (
              <button
                key={chain.chain}
                id={`btn-receive-chain-${chain.chain}`}
                onClick={() => setSelectedChainName(chain.chain)}
                className={`px-3 py-1.5 rounded-full border text-[10px] font-mono tracking-wide font-bold transition-all cursor-pointer shrink-0 ${
                  selectedChainName === chain.chain
                    ? 'border-white text-white bg-white/5'
                    : 'border-white/[0.04] text-slate-500 bg-[#121318] hover:text-slate-300'
                }`}
              >
                {chain.chain}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* RENDER QR-CODE DETAILS CARD */}
      {activeChainBalance && activeWallet && (
        <div className="flex-1 flex flex-col space-y-4">
          
          <div className="relative rounded-3xl bg-[#121318] border border-white/[0.04] p-6 overflow-hidden shadow-xl text-center flex flex-col items-center">
            
            <div className="flex items-center gap-1.5 mb-5 px-3 py-1 rounded-full border border-white/[0.03] bg-black/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono text-[#0ea5e9] font-bold uppercase tracking-wider">
                {activeWallet.name} • {activeChainBalance.chain}
              </span>
            </div>

            {/* Ambient Pulsing Radar Circles behind the QR code */}
            <div className="absolute top-[110px] w-48 h-48 flex items-center justify-center pointer-events-none z-0">
              <motion.div 
                className="absolute w-40 h-40 rounded-full border border-[#0ea5e9]/30 bg-[#0ea5e9]/5"
                animate={{ scale: [1, 1.45], opacity: [0.5, 0] }}
                transition={{ repeat: Infinity, duration: 2.4, ease: "easeOut" }}
              />
              <motion.div 
                className="absolute w-40 h-40 rounded-full border border-emerald-500/20 bg-emerald-500/3"
                animate={{ scale: [1, 1.8], opacity: [0.3, 0] }}
                transition={{ repeat: Infinity, duration: 2.4, delay: 1.2, ease: "easeOut" }}
              />
            </div>

            {/* Clean QR Area wrapper - White box for contrast */}
            <div className="relative p-4 rounded-2xl bg-white mb-5 w-[170px] h-[170px] flex items-center justify-center shadow-lg z-10 overflow-hidden">
              {/* Laser sweep animation line */}
              <motion.div 
                className="absolute left-1 right-1 h-[2px] bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]"
                animate={{ top: ['4%', '96%', '4%'] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              />

              {/* tech focus marks */}
              <div className="absolute top-1 left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-[#0ea5e9]/40" />
              <div className="absolute top-1 right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-[#0ea5e9]/40" />
              <div className="absolute bottom-1 left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-[#0ea5e9]/40" />
              <div className="absolute bottom-1 right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-[#0ea5e9]/40" />

              {renderProceduralQR(activeChainBalance.address)}
            </div>

            {/* Request Amount Display details if set */}
            {requestAmount && parseFloat(requestAmount) > 0 && (
              <div className="mb-4 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 inline-flex items-center gap-1.5 shadow-sm">
                <Coins className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-mono font-bold text-emerald-300">
                  Requesting: ${parseFloat(requestAmount).toFixed(2)} USDC
                </span>
              </div>
            )}

            {/* Address box with quick copy option */}
            <div className="w-full p-3.5 rounded-2xl bg-[#16171d] border border-white/[0.03] text-left font-mono space-y-1">
              <span className="text-[8.5px] text-slate-500 uppercase tracking-widest block font-bold">
                USDC deposit address ({activeChainBalance.symbol})
              </span>
              <p className="text-xs text-slate-200 break-all leading-relaxed select-all">
                {activeChainBalance.address}
              </p>
              
              <div className="pt-2.5 mt-1 border-t border-white/[0.03] flex items-center justify-between">
                <button 
                  id="btn-receive-copy"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-[10px] text-slate-300 hover:text-white font-bold transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Address Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>

                <button 
                  id="btn-receive-share"
                  onClick={handleShare}
                  className="flex items-center gap-1.5 text-[10px] text-slate-500 hover:text-slate-300 font-semibold transition-all cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{shareSuccess ? 'Link Prepared!' : 'Share'}</span>
                </button>
              </div>
            </div>

            {/* Address network warning disclaimer */}
            <div className="mt-4 flex items-start gap-1.5 text-left max-w-[280px]">
              <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
              <p className="text-[9px] text-slate-500 font-mono leading-normal font-semibold">
                Only transfer <strong className="text-slate-300">USDC</strong> on the <strong className="text-slate-300">{activeChainBalance.chain}</strong> network. Sending other tokens or using a mismatching network results in irrecoverable loss.
              </p>
            </div>
          </div>

          {/* Interactive Toggle for "Request specific amount" */}
          <div className="space-y-2">
            {!showRequestInput ? (
              <button 
                id="btn-toggle-request-amount"
                onClick={() => setShowRequestInput(true)}
                className="w-full py-2.5 rounded-xl border border-white/[0.04] bg-[#121318] hover:border-white/[0.08] text-[11px] text-slate-400 font-mono font-bold cursor-pointer transition-all shadow-md"
              >
                + Request Specific Amount
              </button>
            ) : (
              <div className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[9.5px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                    Request Amount
                  </span>
                  <button 
                    id="btn-cancel-request-amount"
                    onClick={() => {
                      setShowRequestInput(false);
                      setRequestAmount('');
                    }}
                    className="text-[9.5px] font-mono text-slate-400 hover:text-white cursor-pointer font-bold"
                  >
                    Cancel
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <DollarSign className="w-3.5 h-3.5" />
                  </div>
                  <input 
                    id="input-request-amount"
                    type="number"
                    placeholder="0.00"
                    value={requestAmount}
                    onChange={(e) => setRequestAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white font-mono focus:outline-none focus:border-white/[0.1] shadow-inner"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
