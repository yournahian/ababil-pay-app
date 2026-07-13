/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Invoice, Wallet, Chain, InvoiceStatus } from '../types';
import { 
  ArrowLeft, 
  Plus, 
  FileText, 
  Search, 
  X, 
  AlertCircle, 
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InvoicesViewProps {
  invoices: Invoice[];
  wallets: Wallet[];
  onCreateInvoice: (newInvoice: Invoice) => void;
  onBack: () => void;
}

export default function InvoicesView({ invoices, wallets, onCreateInvoice, onBack }: InvoicesViewProps) {
  const [filter, setFilter] = useState<'all' | 'Paid' | 'Unpaid' | 'Overdue'>('all');
  const [search, setSearch] = useState('');
  
  // Create Invoice State
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id || '');
  const [selectedChain, setSelectedChain] = useState<Chain>('Ethereum');
  const [payerName, setPayerName] = useState('');
  const [payerAddress, setPayerAddress] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [memo, setMemo] = useState('');

  // Selected invoice for detail view modal
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Filter invoices
  const filteredInvoices = invoices.filter(inv => {
    const matchesFilter = filter === 'all' || inv.status === filter;
    const matchesSearch = inv.title.toLowerCase().includes(search.toLowerCase()) || 
                          (inv.payerName && inv.payerName.toLowerCase().includes(search.toLowerCase())) ||
                          inv.id.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0 || !payerAddress.trim() || !dueDate) {
      alert('Please fill out all required fields with valid parameters.');
      return;
    }

    const activeWallet = wallets.find(w => w.id === selectedWalletId);
    const payeeAddress = activeWallet?.chainBalances.find(c => c.chain === selectedChain)?.address || '0x742d35Cc6634...';

    const newInvoice: Invoice = {
      id: `inv-${Date.now().toString().slice(-4)}`,
      title,
      amount: parsedAmount,
      payerAddress,
      payerName: payerName.trim() ? payerName.trim() : undefined,
      payeeAddress,
      status: 'Unpaid',
      dueDate,
      createdDate: new Date().toISOString().split('T')[0],
      chain: selectedChain,
      walletId: selectedWalletId,
      memo: memo.trim() ? memo.trim() : undefined
    };

    onCreateInvoice(newInvoice);
    
    // Reset form
    setTitle('');
    setAmount('');
    setPayerName('');
    setPayerAddress('');
    setDueDate('');
    setMemo('');
    setIsCreating(false);
  };

  const getStatusBadge = (status: InvoiceStatus) => {
    switch(status) {
      case 'Paid':
        return 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10';
      case 'Unpaid':
        return 'border-amber-500/20 text-amber-400 bg-amber-500/10';
      case 'Overdue':
        return 'border-red-500/20 text-red-400 bg-red-500/10';
      default:
        return 'border-slate-800 text-slate-400 bg-slate-900/40';
    }
  };

  return (
    <div className="flex-1 flex flex-col p-5 space-y-4 bg-[#0c0d12] text-slate-100 min-h-full">
      
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button 
          id="btn-back-invoices"
          onClick={isCreating ? () => setIsCreating(false) : onBack}
          className="p-2.5 rounded-full bg-[#16171d] border border-white/[0.04] text-slate-400 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-display font-bold tracking-tight text-white">
          {isCreating ? 'Generate USDC Invoice' : 'Invoices'}
        </span>
        
        {!isCreating ? (
          <button 
            id="btn-new-invoice-trigger"
            onClick={() => setIsCreating(true)}
            className="p-2 rounded-full bg-white border border-white text-black hover:bg-slate-200 transition-all cursor-pointer shadow-md"
          >
            <Plus className="w-4.5 h-4.5" />
          </button>
        ) : (
          <div className="w-8 h-8" />
        )}
      </div>

      {/* RENDER INVOICE CREATION FORM */}
      {isCreating ? (
        <form onSubmit={handleCreate} className="flex-1 flex flex-col space-y-4 pb-6 overflow-y-auto no-scrollbar">
          <div className="p-4 rounded-2xl bg-indigo-950/10 border border-indigo-500/10 text-center flex flex-col items-center shadow-md">
            <Sparkles className="w-6 h-6 text-indigo-400 mb-1.5 animate-pulse" />
            <h4 className="text-xs font-bold text-white">Decentralized Billing Wizard</h4>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Generate compliant on-chain bills instantly</p>
          </div>

          <div className="space-y-3.5">
            {/* Invoice Title */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Invoice Item / Title *</label>
              <input 
                id="invoice-form-title"
                type="text"
                placeholder="e.g. Smart Contract Audit"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
              />
            </div>

            {/* Amount & Chain Selection row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Amount (USDC) *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-[11px] font-mono font-bold">$</div>
                  <input 
                    id="invoice-form-amount"
                    type="number"
                    placeholder="0.00"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white font-mono focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Payment Chain *</label>
                <select 
                  id="invoice-form-chain"
                  value={selectedChain}
                  onChange={(e) => setSelectedChain(e.target.value as Chain)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-slate-300 font-mono focus:outline-none shadow-md"
                >
                  <option value="Ethereum">Ethereum</option>
                  <option value="Solana">Solana</option>
                  <option value="Polygon">Polygon</option>
                  <option value="Arbitrum">Arbitrum</option>
                  <option value="Optimism">Optimism</option>
                </select>
              </div>
            </div>

            {/* Destination Wallet */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Deposit Wallet Target</label>
              <select
                id="invoice-form-wallet"
                value={selectedWalletId}
                onChange={(e) => setSelectedWalletId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-slate-300 font-mono focus:outline-none shadow-md"
              >
                {wallets.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>

            {/* Payer details */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Payer / Client Name</label>
              <input 
                id="invoice-form-payer-name"
                type="text"
                placeholder="e.g. Apex Corporation Ltd."
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
              />
            </div>

            {/* Payer Wallet Address */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Payer Address/DNS *</label>
              <input 
                id="invoice-form-payer-address"
                type="text"
                placeholder="0x... or Solana Base58 Address"
                required
                value={payerAddress}
                onChange={(e) => setPayerAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white font-mono focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
              />
            </div>

            {/* Due date */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Due Date *</label>
              <input 
                id="invoice-form-duedate"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-slate-300 font-mono focus:outline-none shadow-md"
              />
            </div>

            {/* Memo */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Invoice Memo / Notes</label>
              <textarea 
                id="invoice-form-memo"
                rows={2}
                placeholder="Include payment descriptions, deliverables or compliance codes..."
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white resize-none focus:outline-none shadow-md placeholder-slate-700"
              />
            </div>
          </div>

          <button 
            id="btn-invoice-submit"
            type="submit"
            className="w-full py-4 mt-2 rounded-2xl bg-white hover:bg-slate-200 text-black font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <FileText className="w-4 h-4 text-black" />
            <span>Generate & Record Invoice</span>
          </button>
        </form>
      ) : (
        /* RENDER INVOICES GENERAL VIEW */
        <div className="flex-1 flex flex-col space-y-4">
          
          {/* Search & Filter Row */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                id="input-invoice-search"
                type="text"
                placeholder="Search billing items or clients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
              />
            </div>

            {/* Status filters */}
            <div className="flex items-center gap-1.5">
              {(['all', 'Paid', 'Unpaid', 'Overdue'] as const).map((st) => (
                <button
                  key={st}
                  id={`btn-filter-invoice-${st}`}
                  onClick={() => setFilter(st)}
                  className={`flex-1 py-1.5 rounded-lg border text-[9px] font-mono tracking-wide font-bold uppercase cursor-pointer transition-all ${
                    filter === st
                      ? 'border-white text-black bg-white'
                      : 'border-white/[0.04] text-slate-500 bg-[#121318] hover:text-slate-300 hover:border-white/[0.08]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* List of Invoices */}
          <div className="flex-1 space-y-2.5 overflow-y-auto no-scrollbar max-h-[460px]">
            {filteredInvoices.length === 0 ? (
              <div className="py-12 text-center text-slate-600 text-xs font-mono font-semibold">
                No invoices match search filter criteria.
              </div>
            ) : (
              filteredInvoices.map((inv) => (
                <div 
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv)}
                  className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] flex items-center justify-between cursor-pointer transition-all duration-200 shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#1c1d24] border border-white/[0.04] flex items-center justify-center text-slate-400">
                      <FileText className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white line-clamp-1 max-w-[170px] tracking-tight">{inv.title}</span>
                      <p className="text-[9px] text-slate-500 font-mono font-semibold uppercase mt-0.5">
                        {inv.payerName ? inv.payerName : `${inv.payerAddress.substring(0, 6)}...${inv.payerAddress.slice(-4)}`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <span className="text-xs font-mono font-bold text-white">
                      ${inv.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-mono border font-bold mt-1.5 ${getStatusBadge(inv.status)}`}>
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* DETAILED INVOICE MODAL OVERLAY */}
      <AnimatePresence>
        {selectedInvoice && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedInvoice(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] rounded-3xl bg-[#121318] p-5 border border-white/[0.04] space-y-4 shadow-xl text-slate-100"
            >
              {/* Modal Title header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.03]">
                <span className="text-[9px] font-mono text-[#0ea5e9] uppercase tracking-widest font-bold">
                  INVOICE DETAIL {selectedInvoice.id}
                </span>
                <button 
                  id="btn-invoice-modal-close"
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Amount block */}
              <div className="text-center py-4 bg-black/20 rounded-2xl border border-white/[0.03]">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Requested Sum</span>
                <p className="text-2xl font-display font-extrabold text-white mt-1">
                  ${selectedInvoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-slate-500 text-sm">USDC</span>
                </p>
                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-mono border font-bold mt-2.5 ${getStatusBadge(selectedInvoice.status)}`}>
                  {selectedInvoice.status}
                </span>
              </div>

              {/* Information lists */}
              <div className="space-y-3 font-mono text-[10.5px]">
                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Item Label</span>
                  <span className="text-slate-200 font-sans font-bold mt-0.5">{selectedInvoice.title}</span>
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Payer account</span>
                  <span className="text-[#0ea5e9] break-all leading-normal mt-0.5 font-bold">{selectedInvoice.payerAddress}</span>
                  {selectedInvoice.payerName && (
                    <span className="text-slate-400 font-sans text-[9px] mt-0.5">({selectedInvoice.payerName})</span>
                  )}
                </div>

                <div className="flex flex-col">
                  <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Payee target</span>
                  <span className="text-slate-300 break-all leading-normal mt-0.5 font-semibold">{selectedInvoice.payeeAddress}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-white/[0.03] pt-2.5">
                  <div className="flex flex-col">
                    <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Created</span>
                    <span className="text-slate-300 mt-0.5 font-bold">{selectedInvoice.createdDate}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 uppercase text-[8px] tracking-wider font-bold">Due date</span>
                    <span className="text-white font-extrabold mt-0.5">{selectedInvoice.dueDate}</span>
                  </div>
                </div>

                {selectedInvoice.memo && (
                  <div className="p-2.5 rounded-xl bg-black/10 border border-white/[0.03] mt-2 flex flex-col">
                    <span className="text-slate-500 uppercase text-[8px] tracking-wider mb-0.5 font-bold font-mono">Memo / Description</span>
                    <span className="text-slate-300 font-sans leading-relaxed text-[10px]">{selectedInvoice.memo}</span>
                  </div>
                )}
              </div>

              <button 
                id="btn-invoice-modal-dismiss"
                onClick={() => setSelectedInvoice(null)}
                className="w-full py-2.5 rounded-xl bg-[#16171d] hover:bg-[#20222a] text-xs text-slate-300 hover:text-white cursor-pointer font-bold border border-white/[0.04] transition-all"
              >
                Close Receipt Overview
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
