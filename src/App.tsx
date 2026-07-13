/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import SendFlow from './components/SendFlow';
import ReceiveFlow from './components/ReceiveFlow';
import InvoicesView from './components/InvoicesView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';

import { 
  initialUserProfile, 
  initialSecuritySettings, 
  initialWallets, 
  initialTransactions, 
  initialInvoices, 
  initialActivityLogs 
} from './data';

import { Wallet, Transaction, Invoice, UserProfile, SecuritySettings, ActivityLog } from './types';
import { 
  Lock, 
  Fingerprint, 
  ShieldCheck, 
  Coins, 
  Sparkles, 
  Smartphone, 
  Settings as SettingsIcon,
  Home,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  Clock,
  LayoutGrid,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Screen = 'dashboard' | 'send' | 'receive' | 'invoice' | 'history' | 'settings';

export default function App() {
  // Navigation & Screen View State
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');

  // Global Interactive Data States
  const [userProfile, setUserProfile] = useState<UserProfile>(initialUserProfile);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(initialSecuritySettings);
  const [wallets, setWallets] = useState<Wallet[]>(initialWallets);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initialActivityLogs);

  // Lockscreen Auth States
  const [isLocked, setIsLocked] = useState(true);
  const [pin, setPin] = useState('');
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  
  // Secure Auth State Machine
  const [authPhase, setAuthPhase] = useState<'welcome_auth' | 'setup_pin' | 'locked'>('welcome_auth');
  const [registeredPin, setRegisteredPin] = useState<string>(''); // Starts empty so they must set it!
  const [registeredEmail, setRegisteredEmail] = useState<string>('');
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signup'); // Default to Signup as requested: "first a sign up and sign in page open"

  // Custom Login Methods state (Email, Gmail)
  const [authMethod, setAuthMethod] = useState<'pin' | 'mail' | 'gmail'>('pin');
  const [emailAddress, setEmailAddress] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [isMailSubmitting, setIsMailSubmitting] = useState(false);
  const [selectedGmailAccount, setSelectedGmailAccount] = useState<string | null>(null);

  // Backup of wallets when mainnet/testnet is toggled
  const [mainnetWallets, setMainnetWallets] = useState<Wallet[]>(initialWallets);
  const [testnetWallets, setTestnetWallets] = useState<Wallet[]>([
    {
      id: "w-t1",
      name: "Ababil Testnet Playground",
      chainBalances: [
        {
          chain: "Ethereum",
          balance: 10000.00,
          address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
          symbol: "USDC",
          fiatRate: 1.00,
          nativeSymbol: "ETH",
          nativeBalance: 10.00
        },
        {
          chain: "Solana",
          balance: 10000.00,
          address: "HN7cCSYV3V9U5Z6vA9Y68z8b2M4S9rG4YnL4T5v8m8S3",
          symbol: "USDC",
          fiatRate: 1.00,
          nativeSymbol: "SOL",
          nativeBalance: 100.00
        }
      ]
    }
  ]);

  // Synchronize dynamic balances on network mode toggles
  useEffect(() => {
    if (securitySettings.networkMode === 'mainnet') {
      setWallets(mainnetWallets);
    } else {
      setWallets(testnetWallets);
    }
  }, [securitySettings.networkMode]);

  const handleUpdateProfile = (updated: UserProfile) => {
    setUserProfile(updated);
  };

  const handleUpdateSecurity = (updated: SecuritySettings) => {
    setSecuritySettings(updated);
  };

  const handleAddWallet = (newWallet: Wallet) => {
    if (securitySettings.networkMode === 'mainnet') {
      const updated = [...mainnetWallets, newWallet];
      setMainnetWallets(updated);
      setWallets(updated);
    } else {
      const updated = [...testnetWallets, newWallet];
      setTestnetWallets(updated);
      setWallets(updated);
    }
  };

  const handleSendComplete = (newTx: Transaction, updatedWallets: Wallet[]) => {
    // Add transaction
    setTransactions([newTx, ...transactions]);

    // Update appropriate wallet caches
    if (securitySettings.networkMode === 'mainnet') {
      setMainnetWallets(updatedWallets);
      setWallets(updatedWallets);
    } else {
      setTestnetWallets(updatedWallets);
      setWallets(updatedWallets);
    }

    // Append security action
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      action: `Transferred $${newTx.amount.toFixed(2)} USDC on ${newTx.chain}`,
      device: "iPhone 17 Pro Max (iOS 19.4)",
      location: "Abu Dhabi, UAE",
      timestamp: new Date().toLocaleString(),
      ip: "194.170.12.9"
    };
    setActivityLogs([newLog, ...activityLogs]);

    // Switch screen back
    setCurrentScreen('dashboard');
  };

  const handleCreateInvoice = (newInvoice: Invoice) => {
    setInvoices([newInvoice, ...invoices]);
    
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      action: `Generated invoice: ${newInvoice.title}`,
      device: "iPhone 17 Pro Max (iOS 19.4)",
      location: "Abu Dhabi, UAE",
      timestamp: new Date().toLocaleString(),
      ip: "194.170.12.9"
    };
    setActivityLogs([newLog, ...activityLogs]);
  };

  const handleSignOut = () => {
    setIsLocked(true);
    setPin('');
    // Route back to the secure PIN entry view
    setAuthPhase('locked');
    setCurrentScreen('dashboard');
  };

  // Lockscreen Keypad Dialer
  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      
      // Setup PIN Mode
      if (authPhase === 'setup_pin') {
        // Allow typing, user will submit via "Initialize Secure Enclave"
        return;
      }

      // Unlock with PIN Mode
      if (authPhase === 'locked') {
        const pinToMatch = registeredPin || '1234';
        if (newPin === pinToMatch) {
          setIsBiometricScanning(true);
          setTimeout(() => {
            setIsBiometricScanning(false);
            setIsLocked(false);
            setPin('');
            const newLog: ActivityLog = {
              id: `log-${Date.now()}`,
              action: "PIN Security Key Verification Success",
              device: "iPhone 17 Pro Max (iOS 19.4)",
              location: "Abu Dhabi, UAE",
              timestamp: new Date().toLocaleString(),
              ip: "194.170.12.9"
            };
            setActivityLogs([newLog, ...activityLogs]);
          }, 800);
        } else if (newPin.length === 4) {
          // Wrong PIN entered! Clear with delay
          setTimeout(() => {
            setFailedAttempts(prev => prev + 1);
            setPin('');
          }, 500);
        }
      }
    }
  };

  const handleClearPin = () => {
    setPin('');
  };

  const handleBiometricUnlock = () => {
    setIsBiometricScanning(true);
    
    setTimeout(() => {
      setIsBiometricScanning(false);
      setIsLocked(false);
      setPin('');
      
      const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        action: "Biometric Key (FaceID) Auth Success",
        device: "iPhone 17 Pro Max (iOS 19.4)",
        location: "Abu Dhabi, UAE",
        timestamp: new Date().toLocaleString(),
        ip: "194.170.12.9"
      };
      setActivityLogs([newLog, ...activityLogs]);
    }, 1200); // scan delay
  };

  return (
    <div className="w-full min-h-screen bg-[#06070a] text-slate-100 font-sans overflow-hidden flex flex-col items-center justify-center relative select-none">
      <div className="w-full max-w-md h-screen md:h-[880px] md:w-[396px] md:aspect-[9/20] md:rounded-[36px] md:border md:border-white/[0.04] md:shadow-[0_24px_60px_rgba(0,0,0,0.8)] bg-[#0c0d12] overflow-hidden flex flex-col relative">
        <AnimatePresence mode="wait">
        {isLocked ? (
          /* =========================================================
             PREMIUM ZERO-TRUST AUTHENTICATION & LOCK SCREEN STATE MACHINE
             ========================================================= */
          <motion.div 
            key="lock-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between p-6 bg-[#0c0d12] text-slate-100 relative h-full select-none overflow-y-auto no-scrollbar"
          >
            {/* Header branding */}
            <div className="text-center pt-2 space-y-1 z-10 shrink-0">
              <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#16171d] border border-white/[0.04] shadow-lg mb-1">
                <Smartphone className="w-6 h-6 text-[#0ea5e9] animate-pulse" />
              </div>
              <h1 className="text-xl font-display font-extrabold tracking-tight text-white">
                Ababil Pay
              </h1>
              <p className="text-[9.5px] font-mono tracking-widest text-[#0ea5e9] uppercase font-bold">
                SECURE VAULT NODE
              </p>
            </div>

            {/* Dynamic state-machine panels */}
            <div className="my-auto py-4 z-10">
              
              {/* PHASE 1: WELCOME AUTH (EMAIL OR GMAIL SIGN UP / SIGN IN) */}
              {authPhase === 'welcome_auth' && (
                <div className="space-y-4 max-w-[280px] mx-auto">
                  
                  {/* Signup vs Signin Tab Toggle */}
                  <div className="flex bg-[#121318] p-1 rounded-xl border border-white/[0.04] mb-3">
                    <button 
                      onClick={() => setAuthTab('signup')}
                      className={`flex-1 py-1.5 text-[9px] font-mono tracking-wider rounded-lg transition-all cursor-pointer font-bold uppercase ${
                        authTab === 'signup' ? 'bg-white text-black font-extrabold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Sign Up
                    </button>
                    <button 
                      onClick={() => setAuthTab('signin')}
                      className={`flex-1 py-1.5 text-[9px] font-mono tracking-wider rounded-lg transition-all cursor-pointer font-bold uppercase ${
                        authTab === 'signin' ? 'bg-white text-black font-extrabold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Sign In
                    </button>
                  </div>

                  <div className="bg-[#121318] p-4.5 rounded-2xl border border-white/[0.04] space-y-3.5 shadow-xl">
                    <div className="text-center space-y-1 pb-1">
                      <h3 className="text-xs font-extrabold text-white">
                        {authTab === 'signup' ? 'Create Secure Decentralized Account' : 'Authenticate Security Credentials'}
                      </h3>
                      <p className="text-[9px] text-slate-500 font-mono">
                        {authTab === 'signup' ? 'Setup your non-custodial crypto ledger' : 'Unlock your secure enclave container'}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <label className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">Email Address</label>
                        <input 
                          type="email" 
                          placeholder="nahinnahian7@gmail.com"
                          value={emailAddress}
                          onChange={(e) => setEmailAddress(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-[#0ea5e9]/40 placeholder-slate-700 font-mono transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">Password</label>
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          value={emailPassword}
                          onChange={(e) => setEmailPassword(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-[#0ea5e9]/40 placeholder-slate-700 font-mono transition-colors"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (!emailAddress.includes('@') || emailPassword.length < 4) {
                            alert('Please enter a valid email address and password (minimum 4 characters).');
                            return;
                          }
                          setIsMailSubmitting(true);
                          setTimeout(() => {
                            setIsMailSubmitting(false);
                            setRegisteredEmail(emailAddress);
                            
                            // If sign in and already has a pin set, go straight to unlock pin. Else, setup pin.
                            if (authTab === 'signin' && registeredPin) {
                              setAuthPhase('locked');
                            } else {
                              setAuthPhase('setup_pin');
                            }
                            
                            // Log event
                            const newLog: ActivityLog = {
                              id: `log-${Date.now()}`,
                              action: `Email Authorization Complete (${emailAddress})`,
                              device: "iPhone 17 Pro Max (iOS 19.4)",
                              location: "Abu Dhabi, UAE",
                              timestamp: new Date().toLocaleString(),
                              ip: "194.170.12.9"
                            };
                            setActivityLogs([newLog, ...activityLogs]);
                          }, 1000);
                        }}
                        disabled={isMailSubmitting}
                        className="w-full mt-2 py-2.5 rounded-xl bg-[#0ea5e9] hover:bg-[#0ea5e9]/90 text-white text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-lg"
                      >
                        {isMailSubmitting ? (
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <span>{authTab === 'signup' ? 'Create Vault Node' : 'Unlock Account'}</span>
                        )}
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-white/[0.04]" />
                      <span className="flex-shrink mx-3 text-[8.5px] font-mono text-slate-600 font-bold uppercase">OR SSO METHOD</span>
                      <div className="flex-grow border-t border-white/[0.04]" />
                    </div>

                    {/* Gmail Button */}
                    <button
                      onClick={() => {
                        setIsMailSubmitting(true);
                        setTimeout(() => {
                          setIsMailSubmitting(false);
                          setRegisteredEmail('nahinnahian7@gmail.com');
                          
                          if (authTab === 'signin' && registeredPin) {
                            setAuthPhase('locked');
                          } else {
                            setAuthPhase('setup_pin');
                          }

                          const newLog: ActivityLog = {
                            id: `log-${Date.now()}`,
                            action: "Google SSO OAuth Connection Complete (nahinnahian7@gmail.com)",
                            device: "iPhone 17 Pro Max (iOS 19.4)",
                            location: "Abu Dhabi, UAE",
                            timestamp: new Date().toLocaleString(),
                            ip: "194.170.12.9"
                          };
                          setActivityLogs([newLog, ...activityLogs]);
                        }, 1000);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] hover:bg-white/[0.02] text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer group"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span className="text-slate-300 group-hover:text-white text-[10px] font-bold uppercase tracking-wider">Connect with Gmail</span>
                    </button>

                  </div>
                </div>
              )}

              {/* PHASE 2: SETUP PIN OR BIOMETRICS */}
              {authPhase === 'setup_pin' && (
                <div className="space-y-4 max-w-[280px] mx-auto text-center">
                  <div className="space-y-1">
                    <h3 className="text-xs font-extrabold text-white">Create Security Access PIN</h3>
                    <p className="text-[9px] text-slate-500 font-mono">Set a custom 4-digit bypass code for your enclaves</p>
                  </div>

                  {/* Passcode dots display */}
                  <div className="flex justify-center items-center gap-4 py-2">
                    {[0, 1, 2, 3].map((idx) => (
                      <div 
                        key={idx}
                        className={`w-3.5 h-3.5 rounded-full border transition-all duration-300 ${
                          pin.length > idx 
                            ? 'bg-[#0ea5e9] border-[#0ea5e9] scale-110 shadow-[0_0_8px_#0ea5e9]' 
                            : 'bg-transparent border-slate-700'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="bg-[#121318] p-4 rounded-2xl border border-white/[0.04] space-y-3">
                    {/* Visual Keypad */}
                    <div className="grid grid-cols-3 gap-2.5 max-w-[210px] mx-auto">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                        <button
                          key={num}
                          onClick={() => handleKeyPress(num)}
                          className="w-10 h-10 rounded-full bg-[#16171d] border border-white/[0.03] text-sm font-bold text-white hover:bg-[#20222a] flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-md"
                        >
                          {num}
                        </button>
                      ))}
                      
                      <button
                        onClick={handleClearPin}
                        className="w-10 h-10 rounded-full text-[8.5px] font-mono text-slate-500 hover:text-white font-bold flex items-center justify-center cursor-pointer transition-all"
                      >
                        CLR
                      </button>

                      <button
                        onClick={() => handleKeyPress('0')}
                        className="w-10 h-10 rounded-full bg-[#16171d] border border-white/[0.03] text-sm font-bold text-white hover:bg-[#20222a] flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-md"
                      >
                        0
                      </button>

                      <div className="w-10 h-10" />
                    </div>

                    <div className="border-t border-white/[0.04] pt-2 flex items-center justify-between px-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Enable FaceID Bypass</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <button
                      onClick={() => {
                        if (pin.length !== 4) {
                          alert('Please enter a 4-digit Security PIN.');
                          return;
                        }
                        setRegisteredPin(pin);
                        setIsLocked(false);
                        setPin('');
                        
                        // Append pin setup log
                        const newLog: ActivityLog = {
                          id: `log-${Date.now()}`,
                          action: "Access Credentials & PIN Setup Success",
                          device: "iPhone 17 Pro Max (iOS 19.4)",
                          location: "Abu Dhabi, UAE",
                          timestamp: new Date().toLocaleString(),
                          ip: "194.170.12.9"
                        };
                        setActivityLogs([newLog, ...activityLogs]);
                      }}
                      className="w-full mt-1.5 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-black text-[9.5px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
                    >
                      Initialize Secure Enclave
                    </button>
                  </div>
                </div>
              )}

              {/* PHASE 3: SECURE PIN UNLOCK SCREEN (SUBSEQUENT LOGINS) */}
              {authPhase === 'locked' && (
                <div className="space-y-4 max-w-[280px] mx-auto text-center">
                  
                  {isBiometricScanning ? (
                    <div className="flex flex-col items-center justify-center space-y-4 py-8">
                      <div className="relative">
                        <div className="absolute inset-[-8px] border border-[#0ea5e9]/40 rounded-full animate-ping pointer-events-none" />
                        <div className="w-16 h-16 rounded-full bg-[#16171d] border border-white/[0.08] flex items-center justify-center text-[#0ea5e9] shadow-md">
                          <Fingerprint className="w-8 h-8 animate-pulse" />
                        </div>
                      </div>
                      <div className="text-center space-y-1">
                        <p className="text-xs font-mono text-[#0ea5e9] font-semibold animate-pulse">Scanning biometric credentials...</p>
                        <p className="text-[9px] text-slate-500 font-mono">Verifying keys with hardware Secure Enclave</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <h3 className="text-xs font-extrabold text-white">Security Bypass Key Required</h3>
                        <p className="text-[9px] text-slate-500 font-mono">Enter your registered PIN passcode to unlock container</p>
                      </div>

                      {/* Passcode dots display */}
                      <div className="flex justify-center items-center gap-4 py-1">
                        {[0, 1, 2, 3].map((idx) => (
                          <div 
                            key={idx}
                            className={`w-3.5 h-3.5 rounded-full border transition-all duration-300 ${
                              pin.length > idx 
                                ? 'bg-white border-white scale-110 shadow-[0_0_8px_rgba(255,255,255,0.8)]' 
                                : 'bg-transparent border-slate-700'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="bg-[#121318] p-4 rounded-2xl border border-white/[0.04] space-y-3.5">
                        {/* 10-Key Dialer */}
                        <div className="grid grid-cols-3 gap-2.5 max-w-[210px] mx-auto">
                          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                            <button
                              key={num}
                              onClick={() => handleKeyPress(num)}
                              className="w-10 h-10 rounded-full bg-[#16171d] border border-white/[0.03] text-sm font-bold text-white hover:bg-[#20222a] flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-md"
                            >
                              {num}
                            </button>
                          ))}
                          
                          <button
                            onClick={handleClearPin}
                            className="w-10 h-10 rounded-full text-[8.5px] font-mono text-slate-500 hover:text-white font-bold flex items-center justify-center cursor-pointer transition-all"
                          >
                            CLR
                          </button>

                          <button
                            onClick={() => handleKeyPress('0')}
                            className="w-10 h-10 rounded-full bg-[#16171d] border border-white/[0.03] text-sm font-bold text-white hover:bg-[#20222a] flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-md"
                          >
                            0
                          </button>

                          <button
                            onClick={handleBiometricUnlock}
                            className="w-10 h-10 rounded-full bg-[#16171d] border border-white/[0.03] text-[#0ea5e9] hover:bg-[#20222a] flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-md"
                          >
                            <Fingerprint className="w-4.5 h-4.5" />
                          </button>
                        </div>

                        {/* Switch account back option */}
                        <button
                          onClick={() => {
                            setAuthPhase('welcome_auth');
                            setPin('');
                          }}
                          className="text-[8.5px] font-mono text-slate-400 hover:text-white font-bold uppercase tracking-wider underline block mx-auto pt-1 cursor-pointer"
                        >
                          Switch Account / Sign Out
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Bottom compliance details */}
            <div className="space-y-1 pb-1 shrink-0 z-30">
              <div className="text-center">
                <span className="text-[8.5px] text-slate-600 font-mono tracking-widest uppercase font-bold">
                  Ababil Pay Security Node • Zero-Trust Verified
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          /* =========================================================
             MAIN INTERACTIVE APP SHELL
             ========================================================= */
          <motion.div 
            key="app-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between h-full relative"
          >
            {/* Content view screen */}
            <div className="flex-1 flex flex-col relative overflow-hidden bg-[#0c0d12]">
              
              {/* Testnet Watermark Banner */}
              {securitySettings.networkMode === 'testnet' && (
                <div className="bg-gradient-to-r from-indigo-950/90 to-cyan-950/95 py-1.5 px-3 text-center text-[9px] font-mono font-bold text-[#0ea5e9] uppercase tracking-widest shrink-0 border-b border-white/[0.04] flex items-center justify-center gap-1.5 z-40">
                  <Coins className="w-3.5 h-3.5 text-[#0ea5e9] animate-pulse" />
                  <span>TESTNET COMPLIANCE NODE ACTIVE — BALANCES FAUCETED</span>
                </div>
              )}

              {/* Dynamic screen routing with page transition animations */}
              <AnimatePresence>
                {currentScreen === 'dashboard' && (
                  <motion.div
                    key="dashboard"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.94, 0.6, 1] }}
                    className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-24 bg-[#0c0d12]"
                  >
                    <Dashboard 
                      userProfile={userProfile}
                      wallets={wallets}
                      transactions={transactions}
                      onNavigate={setCurrentScreen}
                      networkMode={securitySettings.networkMode}
                    />
                  </motion.div>
                )}

                {currentScreen === 'send' && (
                  <motion.div
                    key="send"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.94, 0.6, 1] }}
                    className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-24 bg-[#0c0d12]"
                  >
                    <SendFlow 
                      wallets={wallets}
                      onSendComplete={handleSendComplete}
                      onCancel={() => setCurrentScreen('dashboard')}
                    />
                  </motion.div>
                )}

                {currentScreen === 'receive' && (
                  <motion.div
                    key="receive"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.94, 0.6, 1] }}
                    className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-24 bg-[#0c0d12]"
                  >
                    <ReceiveFlow 
                      wallets={wallets}
                      onBack={() => setCurrentScreen('dashboard')}
                    />
                  </motion.div>
                )}

                {currentScreen === 'invoice' && (
                  <motion.div
                    key="invoice"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.94, 0.6, 1] }}
                    className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-24 bg-[#0c0d12]"
                  >
                    <InvoicesView 
                      invoices={invoices}
                      wallets={wallets}
                      onCreateInvoice={handleCreateInvoice}
                      onBack={() => setCurrentScreen('dashboard')}
                    />
                  </motion.div>
                )}

                {currentScreen === 'history' && (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.94, 0.6, 1] }}
                    className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-24 bg-[#0c0d12]"
                  >
                    <HistoryView 
                      transactions={transactions}
                      onBack={() => setCurrentScreen('dashboard')}
                    />
                  </motion.div>
                )}

                {currentScreen === 'settings' && (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.94, 0.6, 1] }}
                    className="absolute inset-0 flex flex-col overflow-y-auto no-scrollbar pb-24 bg-[#0c0d12]"
                  >
                    <SettingsView 
                      userProfile={userProfile}
                      securitySettings={securitySettings}
                      activityLogs={activityLogs}
                      wallets={wallets}
                      onUpdateProfile={handleUpdateProfile}
                      onUpdateSecurity={handleUpdateSecurity}
                      onAddWallet={handleAddWallet}
                      onSignOut={handleSignOut}
                      onBack={() => setCurrentScreen('dashboard')}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Persistent Mobile Bottom Tab Bar */}
            <div id="bottom-tabs-nav" className="absolute bottom-0 inset-x-0 h-[74px] bg-[#121318]/90 backdrop-blur-md border-t border-white/[0.04] flex items-center justify-around px-2 z-45 overflow-hidden shadow-[0_-8px_30px_rgba(0,0,0,0.4)]">
              <button 
                id="tab-home"
                onClick={() => setCurrentScreen('dashboard')}
                className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer transition-all ${
                  currentScreen === 'dashboard' ? 'text-white scale-105' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Home className="w-[18px] h-[18px]" />
                <span className="text-[8px] font-mono mt-1 tracking-widest uppercase font-semibold">Home</span>
              </button>

              {/* Swapped Tab 2: Receive */}
              <button 
                id="tab-receive"
                onClick={() => setCurrentScreen('receive')}
                className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer transition-all ${
                  currentScreen === 'receive' ? 'text-white scale-105' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <ArrowDownLeft className="w-[18px] h-[18px]" />
                <span className="text-[8px] font-mono mt-1 tracking-widest uppercase font-semibold">Receive</span>
              </button>

              {/* Glowing Center Swapped Tab 3 Action: Send */}
              <div className="flex-1 flex flex-col items-center justify-center relative -top-2">
                <button 
                  id="tab-center-action"
                  onClick={() => setCurrentScreen('send')}
                  className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-[#0ea5e9] to-emerald-400 flex items-center justify-center shadow-lg active:scale-95 transition-all hover:brightness-110 cursor-pointer"
                >
                  <div className="bg-[#0c0d12] w-full h-full rounded-full flex items-center justify-center text-white">
                    <ArrowUpRight className="w-5 h-5 text-[#0ea5e9] animate-pulse" />
                  </div>
                </button>
                <span className="text-[8px] font-mono mt-1 text-slate-400 tracking-widest uppercase font-bold">Send</span>
              </div>

              <button 
                id="tab-invoice"
                onClick={() => setCurrentScreen('invoice')}
                className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer transition-all ${
                  currentScreen === 'invoice' ? 'text-white scale-105' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <FileText className="w-[18px] h-[18px]" />
                <span className="text-[8px] font-mono mt-1 tracking-widest uppercase font-semibold">Invoice</span>
              </button>

              <button 
                id="tab-settings"
                onClick={() => setCurrentScreen('settings')}
                className={`flex flex-col items-center justify-center flex-1 py-1 cursor-pointer transition-all ${
                  currentScreen === 'settings' ? 'text-white scale-105' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <SettingsIcon className="w-[18px] h-[18px]" />
                <span className="text-[8px] font-mono mt-1 tracking-widest uppercase font-semibold">Settings</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
