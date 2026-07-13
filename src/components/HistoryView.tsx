/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Chain, TxType } from '../types';
import { 
  ArrowLeft, 
  Search, 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText, 
  TrendingUp, 
  Check, 
  Copy, 
  X, 
  Calendar, 
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HistoryViewProps {
  transactions: Transaction[];
  onBack: () => void;
}

export default function HistoryView({ transactions, onBack }: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<'All' | TxType>('All');
  const [activeChain, setActiveChain] = useState<'All' | Chain>('All');
  
  // Selected transaction detail view modal
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Filter logic
  const filteredTxs = transactions.filter(tx => {
    const matchesSearch = tx.recipientOrSender.toLowerCase().includes(search.toLowerCase()) ||
                          tx.txHash.toLowerCase().includes(search.toLowerCase()) ||
                          tx.walletName.toLowerCase().includes(search.toLowerCase());
    const matchesType = activeType === 'All' || tx.type === activeType;
    const matchesChain = activeChain === 'All' || tx.chain === activeChain;

    return matchesSearch && matchesType && matchesChain;
  });

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  const getTxTypeStyle = (type: TxType, status: string) => {
    const commonClass = "w-4.5 h-4.5";
    if (status === 'Failed') {
      return {
        icon: <X className={`${commonClass} text-red-400`} />,
        bg: "bg-red-500/10 border-red-500/20 text-red-400"
      };
    }
    switch(type) {
      case 'Send': 
        return {
          icon: <ArrowUpRight className={`${commonClass} text-[#0ea5e9]`} />,
          bg: "bg-[#0ea5e9]/10 border-blue-500/20 text-[#0ea5e9]"
        };
      case 'Receive': 
        return {
          icon: <ArrowDownLeft className={`${commonClass} text-emerald-400`} />,
          bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
        };
      case 'Invoice': 
        return {
          icon: <FileText className={`${commonClass} text-indigo-400`} />,
          bg: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
        };
      case 'Swap': 
        return {
          icon: <TrendingUp className={`${commonClass} text-amber-400`} />,
          bg: "bg-amber-500/10 border-amber-500/20 text-amber-400"
        };
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'Completed': return 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10';
      case 'Pending': return 'border-amber-500/20 text-amber-400 bg-amber-500/10';
      case 'Failed': return 'border-red-500/20 text-red-400 bg-red-500/10';
      default: return 'border-slate-800 text-slate-400 bg-slate-900/40';
    }
  };

  return (
    <div className="flex-1 flex flex-col p-5 space-y-4 bg-[#0c0d12] text-slate-100 min-h-full">
      
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button 
          id="btn-back-history"
          onClick={onBack}
          className="p-2.5 rounded-full bg-[#16171d] border border-white/[0.04] text-slate-400 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-display font-bold tracking-tight text-white">
          Cryptographic Ledger
        </span>
        <div className="w-8 h-8" />
      </div>

      {/* Filter Section */}
      <div className="space-y-3 shrink-0">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            id="input-history-search"
            type="text"
            placeholder="Search address, wallet, or TX hash..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
          />
        </div>

        {/* Transaction Type Filters */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['All', 'Send', 'Receive', 'Invoice', 'Swap'] as const).map((t) => (
            <button
              key={t}
              id={`btn-filter-history-type-${t}`}
              onClick={() => setActiveType(t)}
              className={`px-3 py-1.5 rounded-full border text-[9.5px] font-mono tracking-wide font-bold transition-all uppercase shrink-0 cursor-pointer ${
                activeType === t
                  ? 'border-white text-black bg-white'
                  : 'border-white/[0.04] text-slate-500 bg-[#121318] hover:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Network Chain Filters */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['All', 'Ethereum', 'Solana', 'Polygon', 'Arbitrum', 'Optimism'] as const).map((c) => (
            <button
              key={c}
              id={`btn-filter-history-chain-${c}`}
              onClick={() => setActiveChain(c)}
              className={`px-2.5 py-1.5 rounded-lg border text-[9px] font-mono tracking-wide font-bold transition-all shrink-0 cursor-pointer ${
                activeChain === c
                  ? 'border-white text-black bg-white'
                  : 'border-white/[0.04] text-slate-500 bg-[#121318] hover:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions List */}
      <div className="flex-1 space-y-2.5 overflow-y-auto no-scrollbar max-h-[460px]">
        {filteredTxs.length === 0 ? (
          <div className="py-12 text-center text-slate-600 text-xs font-mono font-semibold">
            No cryptographic transactions match the filters.
          </div>
        ) : (
          filteredTxs.map((tx) => {
            const style = getTxTypeStyle(tx.type, tx.status);
            return (
              <div 
                key={tx.id}
                onClick={() => setSelectedTx(tx)}
                className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] flex items-center justify-between cursor-pointer shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center border ${style?.bg}`}>
                    {style?.icon}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white tracking-tight">{tx.type}</span>
                      <span className="text-[9.5px] font-mono text-[#0ea5e9] font-bold">• {tx.chain}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5 truncate max-w-[150px]">
                      {tx.recipientOrSender.startsWith('0x') || tx.recipientOrSender.length > 25
                        ? `${tx.recipientOrSender.substring(0, 6)}...${tx.recipientOrSender.slice(-4)}`
                        : tx.recipientOrSender
                      }
                    </span>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end">
                  <span className={`text-xs font-mono font-bold ${
                    tx.status === 'Failed' 
                      ? 'text-red-400 line-through' 
                      : tx.type === 'Receive' 
                      ? 'text-emerald-400' 
                      : 'text-slate-200'
                  }`}>
                    {tx.type === 'Receive' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DETAIL MODAL OVERLAY */}
      <AnimatePresence>
        {selectedTx && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedTx(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] rounded-3xl bg-[#121318] p-5 border border-white/[0.04] space-y-4 shadow-xl text-slate-100"
            >
              {/* Modal title */}
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.03]">
                <span className="text-[9px] font-mono text-[#0ea5e9] uppercase tracking-widest font-bold">
                  TX RECEIPT {selectedTx.id.toUpperCase()}
                </span>
                <button 
                  id="btn-history-modal-close"
                  onClick={() => setSelectedTx(null)}
                  className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Amount visual display */}
              <div className="text-center py-4 bg-black/20 rounded-2xl border border-white/[0.03]">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Transfer Amount</span>
                <p className="text-2xl font-display font-extrabold text-white mt-1">
                  {selectedTx.type === 'Receive' ? '+' : '-'}${selectedTx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-slate-500 text-sm">USDC</span>
                </p>
                <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-mono border font-bold mt-2.5 ${getStatusBadgeColor(selectedTx.status)}`}>
                  {selectedTx.status}
                </span>
              </div>

              {/* Technical breakdown list */}
              <div className="space-y-3 font-mono text-[10.5px]">
                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Source Wallet Container</span>
                  <span className="text-slate-200 font-sans font-bold mt-0.5">{selectedTx.walletName}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Network / Router</span>
                  <span className="text-slate-300 font-bold mt-0.5">{selectedTx.chain} Block-Mesh</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">
                    {selectedTx.type === 'Receive' ? 'Sender' : 'Recipient'} Address
                  </span>
                  <span className="text-[#0ea5e9] break-all leading-normal mt-0.5 font-bold">{selectedTx.recipientOrSender}</span>
                </div>

                <div className="flex flex-col border-t border-white/[0.03] pt-2.5">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Transaction hash</span>
                  <div className="flex items-center justify-between mt-0.5 gap-2">
                    <span className="text-slate-300 break-all leading-normal max-w-[80%] font-bold">{selectedTx.txHash}</span>
                    <button 
                      onClick={() => handleCopyHash(selectedTx.txHash)}
                      className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
                    >
                      {copiedHash ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col border-t border-white/[0.03] pt-2.5">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Broadcast Timestamp</span>
                  <div className="flex items-center gap-1.5 text-slate-300 mt-0.5 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(selectedTx.date).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button 
                  id="btn-history-modal-explorer"
                  onClick={() => alert(`Redirecting to mock ${selectedTx.chain} explorer for transaction ${selectedTx.txHash.slice(0, 10)}...`)}
                  className="flex-1 py-2.5 rounded-xl border border-white/[0.04] hover:border-white/[0.08] text-slate-300 transition-all text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm bg-white/5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Explorer</span>
                </button>
                <button 
                  id="btn-history-modal-dismiss"
                  onClick={() => setSelectedTx(null)}
                  className="flex-1 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-black font-extrabold text-xs cursor-pointer shadow-md transition-all"
                >
                  Close Receipt
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
