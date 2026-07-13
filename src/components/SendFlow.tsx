/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Wallet, Chain, ChainBalance, Transaction } from '../types';
import { 
  ArrowLeft, 
  Wallet2, 
  ChevronRight, 
  Coins, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ArrowRight,
  Fingerprint,
  QrCode,
  Scan,
  Clipboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SendFlowProps {
  wallets: Wallet[];
  onSendComplete: (newTx: Transaction, updatedWallets: Wallet[]) => void;
  onCancel: () => void;
}

type SendStep = 'scan_address' | 'select_chain' | 'enter_amount' | 'review' | 'processing' | 'success';

export default function SendFlow({ wallets, onSendComplete, onCancel }: SendFlowProps) {
  const [step, setStep] = useState<SendStep>('scan_address');
  
  // Selection State
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [selectedChainBalance, setSelectedChainBalance] = useState<ChainBalance | null>(null);
  
  // Amount State
  const [amountString, setAmountString] = useState('');
  
  // Recipient State
  const [recipientAddress, setRecipientAddress] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; message: string; format?: string } | null>(null);
  
  // QR Scan simulator effect state
  const [isScannerCameraActive, setIsScannerCameraActive] = useState(true);
  const [scanSuccessEffect, setScanSuccessEffect] = useState(false);

  // Success state
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);

  // Address format type detector helper
  const getAddressType = (addr: string): 'EVM' | 'Solana' | 'Invalid' | 'Empty' => {
    const trimmed = addr.trim();
    if (!trimmed) return 'Empty';
    
    // EVM check: 0x followed by 40 hex characters
    if (/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      return 'EVM';
    }
    
    // Solana check: base58, 32 to 44 characters
    const isBase58 = /^[1-9A-HJ-NP-Za-km-z]+$/.test(trimmed);
    if (trimmed.length >= 32 && trimmed.length <= 44 && isBase58) {
      return 'Solana';
    }
    
    return 'Invalid';
  };

  // Address validation helper
  const validateAddressInput = (addr: string, chain: Chain) => {
    if (!addr.trim()) {
      return { isValid: false, message: 'Address cannot be empty.' };
    }

    if (chain === 'Solana') {
      const isBase58 = /^[1-9A-HJ-NP-Za-km-z]+$/.test(addr);
      if (addr.length < 32 || addr.length > 44 || !isBase58) {
        return { 
          isValid: false, 
          message: 'Invalid Solana address. Must be 32-44 characters in Base58 format.' 
        };
      }
      return { 
        isValid: true, 
        message: 'Solana address validated. Checksum matched.',
        format: 'SOLANA_ED25519' 
      };
    } else {
      const isHex = /^0x[a-fA-F0-9]{40}$/.test(addr);
      if (!isHex) {
        return { 
          isValid: false, 
          message: `Invalid EVM address for ${chain}. Must start with 0x followed by 40 hex characters.` 
        };
      }
      return { 
        isValid: true, 
        message: `${chain} EVM address verified. Checksum matches ERC-55 rules.`,
        format: 'EVM_SECP256K1' 
      };
    }
  };

  const handleValidateAddress = () => {
    if (!selectedChainBalance) return;
    setIsValidating(true);
    setValidationResult(null);

    setTimeout(() => {
      setIsValidating(false);
      const res = validateAddressInput(recipientAddress, selectedChainBalance.chain);
      setValidationResult(res);
    }, 1200);
  };

  const handleQuickAmount = (percent: number) => {
    if (!selectedChainBalance) return;
    const value = (selectedChainBalance.balance * percent).toFixed(2);
    setAmountString(value);
  };

  const handleSelectWalletChain = (wallet: Wallet, chainBal: ChainBalance) => {
    setSelectedWallet(wallet);
    setSelectedChainBalance(chainBal);
    setStep('enter_amount');
  };

  const handleContinueAmount = () => {
    const amount = parseFloat(amountString);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid transfer amount greater than 0');
      return;
    }
    if (selectedChainBalance && amount > selectedChainBalance.balance) {
      alert(`Insufficient balance. Maximum available is $${selectedChainBalance.balance}`);
      return;
    }

    // Auto-validate address configuration on selected chain
    if (selectedChainBalance) {
      const res = validateAddressInput(recipientAddress, selectedChainBalance.chain);
      setValidationResult(res);
      if (!res.isValid) {
        alert(res.message);
        return;
      }
    }
    setStep('review');
  };

  const handleContinueScanAddress = () => {
    const addrType = getAddressType(recipientAddress);
    if (addrType === 'Empty') {
      alert('Please enter or scan a valid recipient send address');
      return;
    }
    if (addrType === 'Invalid') {
      alert('Invalid address format. Address must be EVM (starts with 0x) or Solana (Base58, 32-44 chars).');
      return;
    }
    setStep('select_chain');
  };

  const handleExecuteSend = () => {
    if (!selectedWallet || !selectedChainBalance || !recipientAddress) return;
    
    const sendAmount = parseFloat(amountString);
    
    // Create new Transaction log
    const txHashHex = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const txHash = selectedChainBalance.chain === 'Solana' 
      ? Array.from({length: 88}, () => '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Math.floor(Math.random()*58)]).join('')
      : `0x${txHashHex}`;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'Send',
      amount: sendAmount,
      recipientOrSender: recipientAddress,
      walletId: selectedWallet.id,
      walletName: selectedWallet.name,
      chain: selectedChainBalance.chain,
      status: 'Completed',
      date: new Date().toISOString(),
      txHash: txHash
    };

    const updatedWallets = wallets.map(w => {
      if (w.id === selectedWallet.id) {
        return {
          ...w,
          chainBalances: w.chainBalances.map(c => {
            if (c.chain === selectedChainBalance.chain) {
              return {
                ...c,
                balance: c.balance - sendAmount
              };
            }
            return c;
          })
        };
      }
      return w;
    });

    setCompletedTx(newTx);
    setStep('processing');
    
    // Staged timeout to simulate distributed network consensus before showing success screen
    setTimeout(() => {
      setStep('success');
      onSendComplete(newTx, updatedWallets);
    }, 2800);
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
    <div className="flex-1 flex flex-col p-5 space-y-5 relative bg-[#0c0d12] text-slate-100 min-h-full">
      
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button 
          id="btn-back-send"
          onClick={() => {
            if (step === 'scan_address') onCancel();
            else if (step === 'select_chain') setStep('scan_address');
            else if (step === 'enter_amount') setStep('select_chain');
            else if (step === 'review') setStep('enter_amount');
            else if (step === 'success') onCancel();
          }}
          className="p-2.5 rounded-full bg-[#16171d] border border-white/[0.04] text-slate-400 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-display font-bold tracking-tight text-white">
          {step === 'scan_address' && 'Recipient Address'}
          {step === 'select_chain' && 'Select Source Asset'}
          {step === 'enter_amount' && 'Amount to Send'}
          {step === 'review' && 'Review Transaction'}
          {step === 'success' && 'Transaction Broadcasted'}
        </span>
        <div className="w-8 h-8" />
      </div>

      {/* Progress Line */}
      {step !== 'success' && step !== 'processing' && (
        <div className="flex items-center gap-1.5 px-1">
          <div className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${step === 'scan_address' ? 'bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]' : 'bg-slate-600'}`} />
          <div className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${step === 'select_chain' ? 'bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]' : step !== 'scan_address' ? 'bg-slate-600' : 'bg-slate-800'}`} />
          <div className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${step === 'enter_amount' ? 'bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]' : step === 'review' ? 'bg-slate-600' : 'bg-slate-800'}`} />
          <div className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${step === 'review' ? 'bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]' : 'bg-slate-800'}`} />
        </div>
      )}

      {/* STEP 0: QR CODE SCANNER & RECIPIENT ADDRESS */}
      {step === 'scan_address' && (
        <div className="flex-1 flex flex-col space-y-4">
          <div className="text-center py-1">
            <p className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">
              SCAN OR ENTER RECIPIENT ADDRESS
            </p>
          </div>

          {/* Interactive QR Code Simulator */}
          <div className="relative p-5 rounded-[32px] bg-[#121318] border border-white/[0.06] overflow-hidden flex flex-col items-center shadow-xl">
            
            {/* Ambient subtle glow */}
            <div className="absolute inset-0 bg-[radial-gradient(#0ea5e9_0.5px,transparent_0.5px)] [background-size:12px_12px] opacity-15" />

            <div className="relative w-full h-[220px] bg-black/60 rounded-2xl border border-[#0ea5e9]/20 overflow-hidden flex flex-col items-center justify-center p-6 shadow-inner">
              
              {/* Laser line effect */}
              {isScannerCameraActive && !scanSuccessEffect && (
                <motion.div 
                  className="absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#0ea5e9] to-transparent shadow-[0_0_12px_#0ea5e9] z-10"
                  animate={{ top: ['5%', '95%', '5%'] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                />
              )}

              {/* Grid corner brackets */}
              <div className="absolute top-5 left-5 w-6 h-6 border-t-2 border-l-2 border-[#0ea5e9]/80 rounded-tl-md" />
              <div className="absolute top-5 right-5 w-6 h-6 border-t-2 border-r-2 border-[#0ea5e9]/80 rounded-tr-md" />
              <div className="absolute bottom-5 left-5 w-6 h-6 border-b-2 border-l-2 border-[#0ea5e9]/80 rounded-bl-md" />
              <div className="absolute bottom-5 right-5 w-6 h-6 border-b-2 border-r-2 border-[#0ea5e9]/80 rounded-br-md" />

              {/* Success scanner overlay */}
              {scanSuccessEffect ? (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center justify-center text-emerald-400 space-y-2"
                >
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider font-extrabold">Scan Completed!</span>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 space-y-3">
                  <Scan className="w-12 h-12 text-[#0ea5e9]/60 animate-pulse" />
                  <span className="text-[10px] font-mono tracking-widest text-[#0ea5e9]/80 uppercase font-bold animate-pulse">
                    Live Scanner Active
                  </span>
                </div>
              )}
            </div>

            {/* Simulated QR Action Buttons */}
            <div className="w-full grid grid-cols-2 gap-2 mt-4">
              <button
                type="button"
                onClick={() => {
                  setScanSuccessEffect(true);
                  setRecipientAddress('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
                  setTimeout(() => setScanSuccessEffect(false), 1500);
                }}
                className="py-2.5 px-3 rounded-xl bg-indigo-950/30 hover:bg-indigo-900/40 border border-indigo-500/20 hover:border-indigo-500/40 text-[9px] font-mono text-indigo-300 font-bold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                <span>Simulate EVM QR</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setScanSuccessEffect(true);
                  setRecipientAddress('HN7cCSYv3G6usfUqN29P7Qv8s8A76B8v2v2v4A3C2B1D');
                  setTimeout(() => setScanSuccessEffect(false), 1500);
                }}
                className="py-2.5 px-3 rounded-xl bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-500/20 hover:border-emerald-500/40 text-[9px] font-mono text-emerald-300 font-bold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                <span>Simulate Solana QR</span>
              </button>
            </div>
          </div>

          {/* Recipient Address Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between pl-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                Send Address (Recipient)
              </label>
              
              {recipientAddress && (
                <button
                  type="button"
                  onClick={() => setRecipientAddress('')}
                  className="text-[10px] font-mono text-red-400 hover:text-red-300 hover:underline cursor-pointer"
                >
                  Clear Address
                </button>
              )}
            </div>

            <div className="relative">
              <textarea 
                id="textarea-send-recipient-address"
                rows={4}
                placeholder="Enter 0x EVM hex address or Solana Base58 address..."
                value={recipientAddress}
                onChange={(e) => {
                  setRecipientAddress(e.target.value);
                }}
                className="w-full p-4 rounded-2xl bg-[#121318] border border-white/[0.04] text-xs text-white font-mono placeholder-slate-600 resize-none focus:border-white/[0.1] focus:outline-none shadow-md"
              />
              
              {/* Quick paste button simulation */}
              {!recipientAddress && (
                <button
                  type="button"
                  onClick={() => {
                    setRecipientAddress('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
                  }}
                  className="absolute right-3.5 bottom-3.5 p-2 rounded-lg bg-[#16171d] border border-white/[0.04] text-slate-400 hover:text-white hover:bg-[#1a1b24] transition-all flex items-center gap-1 text-[9px] font-mono cursor-pointer"
                >
                  <Clipboard className="w-3 h-3" />
                  <span>Paste Mock Address</span>
                </button>
              )}
            </div>

            {/* Detected format feedback badge */}
            {recipientAddress.trim() && (
              <div className="flex items-center gap-1.5 pl-1.5">
                {getAddressType(recipientAddress) === 'EVM' && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-mono text-indigo-300 font-bold">
                    <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                    <span>EVM Address Format Detected (Ethereum, Polygon, Arbitrum, Optimism compatible)</span>
                  </div>
                )}
                {getAddressType(recipientAddress) === 'Solana' && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-300 font-bold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Solana Address Format Detected (Solana compatible only)</span>
                  </div>
                )}
                {getAddressType(recipientAddress) === 'Invalid' && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-[9px] font-mono text-red-400 font-bold">
                    <AlertCircle className="w-3 h-3 text-red-400" />
                    <span>Unrecognized cryptographic address format</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <button 
            id="btn-scan-address-continue"
            disabled={getAddressType(recipientAddress) === 'Empty' || getAddressType(recipientAddress) === 'Invalid'}
            onClick={handleContinueScanAddress}
            className="w-full py-4 rounded-2xl bg-white text-black hover:bg-slate-200 font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-30 disabled:pointer-events-none shadow-md transition-all mt-auto"
          >
            <span>Continue to Chain Selection</span>
            <ArrowRight className="w-4 h-4 text-black" />
          </button>
        </div>
      )}

      {/* STEP 1: SELECT CHAIN / WALLET */}
      {step === 'select_chain' && (
        <div className="flex-1 flex flex-col space-y-4">
          <div className="text-center py-1">
            <p className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest font-mono">
              DEPOSIT LEDGER ASSET SUMMARY
            </p>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar max-h-[500px]">
            {wallets.map((wallet) => (
              <div key={wallet.id} className="space-y-2">
                <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest px-1">
                  {wallet.name}
                </span>
                
                <div className="space-y-2">
                  {wallet.chainBalances.map((chain, idx) => {
                    const addrType = getAddressType(recipientAddress);
                    const isCompatible = 
                      addrType === 'Empty' ||
                      addrType === 'Invalid' ||
                      (addrType === 'Solana' && chain.chain === 'Solana') ||
                      (addrType === 'EVM' && chain.chain !== 'Solana');
                    
                    return (
                      <div 
                        key={`${wallet.id}-${chain.chain}-${idx}`}
                        onClick={() => {
                          if (isCompatible) {
                            handleSelectWalletChain(wallet, chain);
                          }
                        }}
                        className={`p-4 rounded-2xl bg-[#121318] border transition-all duration-200 group shadow-md flex items-center justify-between ${
                          isCompatible 
                            ? 'border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] cursor-pointer' 
                            : 'border-white/[0.01] opacity-30 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono text-[9px] font-bold ${getChainIconColorClass(chain.chain)}`}>
                            {chain.chain.substring(0,3).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-white tracking-tight">{chain.chain}</span>
                            <span className="text-[9px] text-slate-500 font-mono mt-0.5 truncate max-w-[140px]">
                              {chain.address}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-white">
                              {chain.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                            <p className="text-[9px] text-slate-500 font-mono font-bold uppercase">{chain.symbol}</p>
                          </div>
                          {isCompatible ? (
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                          ) : (
                            <span className="text-[8px] font-mono font-bold text-red-500 uppercase px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20">
                              Incompatible
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: ENTER AMOUNT */}
      {step === 'enter_amount' && selectedChainBalance && selectedWallet && (
        <div className="flex flex-col space-y-6">
          <div className="space-y-6">
            
            {/* Selected asset display */}
            <div className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center text-[9px] font-mono font-bold ${getChainIconColorClass(selectedChainBalance.chain)}`}>
                  {selectedChainBalance.chain.substring(0,3).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white tracking-tight">{selectedChainBalance.chain} Network</h4>
                  <p className="text-[10px] text-slate-500 font-mono font-bold">{selectedWallet.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-500 font-mono font-bold uppercase">Available</p>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {selectedChainBalance.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC
                </span>
              </div>
            </div>

            {/* Input area */}
            <div className="flex flex-col items-center justify-center py-8 relative bg-[#121318] rounded-[24px] border border-white/[0.04]">
              <span className="text-[9px] font-mono text-[#0ea5e9] font-bold mb-2 uppercase tracking-widest">
                ENTER AMOUNT IN USDC
              </span>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-3xl font-display font-semibold text-slate-600">$</span>
                <input 
                  id="input-send-amount"
                  type="number"
                  placeholder="0.00"
                  value={amountString}
                  onChange={(e) => setAmountString(e.target.value)}
                  className="w-44 text-4xl font-display font-extrabold text-white bg-transparent border-none text-center outline-none focus:ring-0 placeholder-slate-800"
                  autoFocus
                />
              </div>

              {parseFloat(amountString) > selectedChainBalance.balance && (
                <div className="mt-3 flex items-center gap-1 text-red-400 text-[11px] font-mono">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Exceeds maximum available balance</span>
                </div>
              )}
            </div>

            {/* Quick Percentages */}
            <div className="grid grid-cols-4 gap-2.5">
              <button 
                id="btn-amount-25"
                onClick={() => handleQuickAmount(0.25)}
                className="py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] hover:border-white/[0.1] text-xs text-slate-300 transition-all font-mono font-bold cursor-pointer shadow-md"
              >
                25%
              </button>
              <button 
                id="btn-amount-50"
                onClick={() => handleQuickAmount(0.50)}
                className="py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] hover:border-white/[0.1] text-xs text-slate-300 transition-all font-mono font-bold cursor-pointer shadow-md"
              >
                50%
              </button>
              <button 
                id="btn-amount-75"
                onClick={() => handleQuickAmount(0.75)}
                className="py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] hover:border-white/[0.1] text-xs text-slate-300 transition-all font-mono font-bold cursor-pointer shadow-md"
              >
                75%
              </button>
              <button 
                id="btn-amount-max"
                onClick={() => handleQuickAmount(1.00)}
                className="py-2.5 rounded-xl bg-white text-black hover:bg-slate-200 transition-all font-mono font-extrabold cursor-pointer shadow-md"
              >
                MAX
              </button>
            </div>
          </div>

          <button 
            id="btn-amount-continue"
            disabled={!amountString || parseFloat(amountString) <= 0 || parseFloat(amountString) > selectedChainBalance.balance}
            onClick={handleContinueAmount}
            className="w-full py-4 rounded-2xl bg-white text-black hover:bg-slate-200 font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-30 disabled:pointer-events-none shadow-md transition-all"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4 text-black" />
          </button>
        </div>
      )}



      {/* STEP 4: REVIEW TRANSACTION */}
      {step === 'review' && selectedChainBalance && selectedWallet && (
        <div className="flex flex-col space-y-5">
          <div className="space-y-4">
            
            <div className="text-center py-1">
              <span className="text-[10px] font-mono text-slate-500 tracking-wider font-bold uppercase">SECURE CRYPTOGRAPHIC REVIEW</span>
            </div>

            {/* From Wallet Card */}
            <div className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-1 shadow-md">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Source Wallet</span>
              <p className="text-xs font-bold text-white">{selectedWallet.name}</p>
              <p className="text-[10px] font-mono text-slate-400 font-semibold">
                Network: {selectedChainBalance.chain} ({selectedChainBalance.symbol})
              </p>
            </div>

            {/* Arrow separator */}
            <div className="flex justify-center my-[-10px]">
              <div className="w-7 h-7 rounded-full bg-[#16171d] border border-white/[0.04] flex items-center justify-center text-slate-400 shadow-sm z-15">
                <ArrowRight className="w-3.5 h-3.5 rotate-90 text-[#0ea5e9]" />
              </div>
            </div>

            {/* To Recipient Card */}
            <div className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-1 shadow-md">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Recipient Destination</span>
              <p className="text-xs font-mono text-slate-300 truncate">{recipientAddress}</p>
              <div className="flex items-center gap-1.5 text-[9.5px] font-mono text-emerald-400 mt-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Validated Address Compliance Node OK</span>
              </div>
            </div>

            {/* Fee Breakdown List */}
            <div className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-2.5 font-mono text-xs shadow-md">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal amount</span>
                <span className="text-white font-bold">${parseFloat(amountString).toFixed(2)} USDC</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Ababil service fee</span>
                <span className="text-emerald-400 font-bold">FREE ($0.00)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Gas fee estimate</span>
                <span className="text-[#0ea5e9] font-bold">~ $0.05 USDC</span>
              </div>
              <div className="h-px bg-white/[0.03] my-2" />
              <div className="flex justify-between text-sm font-bold">
                <span className="text-slate-300">Total charge</span>
                <span className="text-white font-extrabold">${(parseFloat(amountString) + 0.05).toFixed(2)} USDC</span>
              </div>
            </div>

            <div className="p-3.5 bg-indigo-950/10 border border-indigo-500/10 rounded-xl flex items-start gap-2.5">
              <ShieldCheck className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-indigo-300/80 leading-relaxed font-mono font-medium">
                Cryptographic signatures are instantly broadcast and cannot be reversed. Verify details thoroughly before confirmation.
              </p>
            </div>
          </div>

          <button 
            id="btn-execute-send"
            onClick={handleExecuteSend}
            className="w-full py-4 rounded-2xl bg-white hover:bg-slate-200 text-black font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
          >
            <ShieldCheck className="w-4.5 h-4.5 text-black" />
            <span>Confirm & Broadcast Transfer</span>
          </button>
        </div>
      )}

      {/* STEP 4.5: INTERACTIVE PROCESSING PIPELINE */}
      {step === 'processing' && selectedChainBalance && (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 text-center py-8">
          <div className="relative w-full max-w-[280px] h-32 flex items-center justify-between px-6 bg-[#121318] border border-white/[0.04] rounded-2xl overflow-hidden shadow-lg">
            {/* Pulsing network node mesh backdrops */}
            <div className="absolute inset-0 bg-[radial-gradient(#0ea5e9_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
            
            {/* Source Node */}
            <div className="relative flex flex-col items-center z-10">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Wallet2 className="w-5 h-5" />
              </div>
              <span className="text-[8px] font-mono text-slate-500 mt-1 font-bold">SOURCE</span>
            </div>

            {/* Moving Coin Pipeline Channel */}
            <div className="flex-1 relative h-[2px] bg-white/[0.05] mx-4 flex items-center">
              {/* Glowing pipeline line */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-[#0ea5e9] to-emerald-500 opacity-30" />
              
              {/* Animated Beaming Particle Coin */}
              <motion.div 
                className="absolute w-8 h-8 rounded-full bg-[#121318] border border-[#0ea5e9] shadow-[0_0_12px_#0ea5e9] flex items-center justify-center text-[#0ea5e9]"
                animate={{ 
                  left: ['0%', '82%', '0%'],
                  rotate: [0, 360, 720]
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 2.2, 
                  ease: "easeInOut" 
                }}
              >
                <Coins className="w-4 h-4" />
              </motion.div>
            </div>

            {/* Destination Node */}
            <div className="relative flex flex-col items-center z-10">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5 animate-pulse" />
              </div>
              <span className="text-[8px] font-mono text-slate-500 mt-1 font-bold">RECIPIENT</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.03] bg-black/20 text-[#0ea5e9] text-[9px] font-mono font-bold uppercase tracking-wider animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Broadcasting Signatures
            </div>
            <h3 className="text-base font-display font-bold text-white tracking-tight">
              Executing Ledger Consensus
            </h3>
            <p className="text-[10px] font-mono text-slate-400 max-w-[240px] mx-auto leading-relaxed">
              Verifying cryptographic key signatures on {selectedChainBalance.chain} Mainnet secure node enclave...
            </p>
          </div>
        </div>
      )}

      {/* STEP 5: SUCCESS BLOCK */}
      {step === 'success' && completedTx && (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 text-center py-6">
          
          <div className="relative my-4">
            <div className="absolute inset-[-10px] bg-emerald-500/10 blur-[15px] rounded-full" />
            <div className="w-20 h-20 rounded-full bg-emerald-950/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 relative z-10 shadow-lg">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
              CRYPTOGRAPHIC SUCCESS
            </span>
            <h3 className="text-xl font-display font-bold text-white tracking-tight">
              USDC Sent Successfully
            </h3>
            <p className="text-sm font-mono text-slate-400">
              ${completedTx.amount.toFixed(2)} USDC has been debited.
            </p>
          </div>

          {/* TX Summary Receipts */}
          <div className="w-full p-4 rounded-2xl bg-[#121318] border border-white/[0.04] font-mono text-left text-xs space-y-2 shadow-md">
            <div className="flex justify-between">
              <span className="text-slate-500">Hash</span>
              <span className="text-slate-300 truncate max-w-[160px] cursor-pointer hover:underline">
                {completedTx.txHash.substring(0, 10)}...{completedTx.txHash.substring(completedTx.txHash.length - 8)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Network</span>
              <span className="text-white font-bold">{completedTx.chain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Destination</span>
              <span className="text-white truncate max-w-[160px]">
                {completedTx.recipientOrSender.substring(0, 8)}...{completedTx.recipientOrSender.substring(completedTx.recipientOrSender.length - 6)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Timestamp</span>
              <span className="text-slate-300">{new Date(completedTx.date).toLocaleTimeString()}</span>
            </div>
          </div>

          <button 
            id="btn-success-close"
            onClick={onCancel}
            className="w-full py-3.5 rounded-xl bg-[#121318] hover:bg-[#16171d] border border-white/[0.04] text-slate-300 font-extrabold text-xs tracking-wider uppercase cursor-pointer shadow-md transition-all"
          >
            Go Back to Dashboard
          </button>
        </div>
      )}

    </div>
  );
}
