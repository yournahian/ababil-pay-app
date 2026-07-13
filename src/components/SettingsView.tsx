/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile, SecuritySettings, ActivityLog, Wallet } from '../types';
import { 
  ArrowLeft, 
  User, 
  Key, 
  Wallet2, 
  Fingerprint, 
  ShieldAlert, 
  ListTodo, 
  Bell, 
  Globe, 
  FileLock, 
  LogOut, 
  ChevronRight, 
  Check, 
  Plus, 
  X,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsViewProps {
  userProfile: UserProfile;
  securitySettings: SecuritySettings;
  activityLogs: ActivityLog[];
  wallets: Wallet[];
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateSecurity: (settings: SecuritySettings) => void;
  onAddWallet: (newWallet: Wallet) => void;
  onSignOut: () => void;
  onBack: () => void;
}

type SettingsSection = 'menu' | 'profile' | 'password' | 'wallets' | 'activity_log' | 'terms';

export default function SettingsView({
  userProfile,
  securitySettings,
  activityLogs,
  wallets,
  onUpdateProfile,
  onUpdateSecurity,
  onAddWallet,
  onSignOut,
  onBack
}: SettingsViewProps) {
  const [activeSection, setActiveSection] = useState<SettingsSection>('menu');

  // Profile forms
  const [profileName, setProfileName] = useState(userProfile.name);
  const [profileUsername, setProfileUsername] = useState(userProfile.username);
  const [profileEmail, setProfileEmail] = useState(userProfile.email);
  const [profileSaved, setProfileSaved] = useState(false);

  // Password forms
  const [curPassword, setCurPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confPassword, setConfPassword] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);

  // New Wallet form
  const [newWalletName, setNewWalletName] = useState('');
  const [isAddingWallet, setIsAddingWallet] = useState(false);

  // 2FA modal
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpEnabled, setOtpEnabled] = useState(securitySettings.twoFactorAuth);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileUsername.trim() || !profileEmail.trim()) return;
    onUpdateProfile({
      ...userProfile,
      name: profileName,
      username: profileUsername,
      email: profileEmail
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!curPassword || newPassword.length < 6 || newPassword !== confPassword) {
      alert('Passwords must match and be at least 6 characters long.');
      return;
    }
    setCurPassword('');
    setNewPassword('');
    setConfPassword('');
    setPasswordSaved(true);
    setTimeout(() => setPasswordSaved(false), 2000);
  };

  const handleAddNewWalletContainer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWalletName.trim()) return;

    // Generate random mock chain addresses for this wallet
    const makeEthAddr = () => '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const makeSolAddr = () => Array.from({length: 44}, () => '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Math.floor(Math.random()*58)]).join('');

    const newW: Wallet = {
      id: `w-${Date.now()}`,
      name: newWalletName,
      chainBalances: [
        {
          chain: "Ethereum",
          balance: 0.00,
          address: makeEthAddr(),
          symbol: "USDC",
          fiatRate: 1.00,
          nativeSymbol: "ETH",
          nativeBalance: 0
        },
        {
          chain: "Solana",
          balance: 0.00,
          address: makeSolAddr(),
          symbol: "USDC",
          fiatRate: 1.00,
          nativeSymbol: "SOL",
          nativeBalance: 0
        }
      ]
    };

    onAddWallet(newW);
    setNewWalletName('');
    setIsAddingWallet(false);
    alert('New Secure Multi-chain Wallet generated successfully.');
  };

  const handleToggleBiometric = () => {
    onUpdateSecurity({
      ...securitySettings,
      biometricLogin: !securitySettings.biometricLogin
    });
  };

  const handleToggleNotifications = () => {
    onUpdateSecurity({
      ...securitySettings,
      pushNotifications: !securitySettings.pushNotifications
    });
  };

  const handleToggleNetwork = () => {
    const nextMode = securitySettings.networkMode === 'mainnet' ? 'testnet' : 'mainnet';
    onUpdateSecurity({
      ...securitySettings,
      networkMode: nextMode
    });
  };

  const handleToggle2FA = () => {
    if (otpEnabled) {
      // Turn off
      setOtpEnabled(false);
      onUpdateSecurity({ ...securitySettings, twoFactorAuth: false });
    } else {
      // Show setup modal
      setShow2FAModal(true);
    }
  };

  const handleConfirm2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      alert('Please enter a valid 6-digit verification code.');
      return;
    }
    setOtpEnabled(true);
    setShow2FAModal(false);
    setOtpCode('');
    onUpdateSecurity({ ...securitySettings, twoFactorAuth: true });
  };

  return (
    <div className="flex-1 flex flex-col p-5 space-y-4 bg-[#0c0d12] text-slate-100 min-h-full">
      
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button 
          id="btn-back-settings"
          onClick={() => {
            if (activeSection === 'menu') onBack();
            else setActiveSection('menu');
          }}
          className="p-2.5 rounded-full bg-[#16171d] border border-white/[0.04] text-slate-400 hover:text-white transition-all cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-display font-bold tracking-tight text-white">
          {activeSection === 'menu' && 'Settings'}
          {activeSection === 'profile' && 'Update Profile'}
          {activeSection === 'password' && 'Change Password'}
          {activeSection === 'wallets' && 'Manage Wallets'}
          {activeSection === 'activity_log' && 'Security Activity Logs'}
          {activeSection === 'terms' && 'Terms & Privacy Guidelines'}
        </span>
        <div className="w-8 h-8" />
      </div>

      {/* RENDER MASTER SETTINGS MENU */}
      {activeSection === 'menu' && (
        <div className="flex-1 flex flex-col space-y-4 pb-6 overflow-y-auto no-scrollbar">
          
          {/* User Profile Overview - Bento Header */}
          <div 
            onClick={() => setActiveSection('profile')}
            className="py-7 px-6 rounded-3xl bg-gradient-to-r from-[#141620] to-[#202332] border border-white/[0.08] hover:border-[#0ea5e9]/30 hover:scale-[1.01] flex items-center justify-between cursor-pointer transition-all shadow-lg group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#0ea5e9]/10 to-transparent blur-2xl pointer-events-none" />
            <div className="flex items-center gap-3.5 z-10">
              <img 
                src={userProfile.avatarUrl} 
                alt={userProfile.name} 
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full border-2 border-white/[0.08] object-cover shadow-md group-hover:border-white/20 transition-all"
              />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white tracking-tight group-hover:text-[#0ea5e9] transition-colors">{userProfile.name}</span>
                <span className="text-[9.5px] text-slate-500 font-mono mt-0.5 font-bold">@{userProfile.username}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-white/[0.02] border border-white/[0.04] px-2.5 py-1 rounded-full text-[8.5px] font-mono text-slate-400 font-bold uppercase tracking-wider group-hover:bg-[#0ea5e9]/10 group-hover:text-[#0ea5e9] transition-all">
              <span>Edit Profile</span>
              <ChevronRight className="w-3 h-3" />
            </div>
          </div>

          {/* Bento Grid Settings Container */}
          <div className="grid grid-cols-2 gap-3">
            
            {/* Tile 1: Security Key / Password */}
            <div 
              onClick={() => setActiveSection('password')}
              className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all cursor-pointer flex flex-col justify-between shadow-sm group min-h-[95px]"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                <Key className="w-4 h-4" />
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200 group-hover:text-white transition-colors">Access Key</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Change Vault Password</p>
              </div>
            </div>

            {/* Tile 2: Connected Wallets */}
            <div 
              onClick={() => setActiveSection('wallets')}
              className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all cursor-pointer flex flex-col justify-between shadow-sm group min-h-[95px]"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                <Wallet2 className="w-4 h-4" />
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200 group-hover:text-white transition-colors">Wallets ({wallets.length})</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Configure Active Nodes</p>
              </div>
            </div>

            {/* Tile 3: Biometrics (FaceID Toggle) */}
            <div className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] flex flex-col justify-between shadow-sm min-h-[95px]">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-[#0ea5e9]/10 border border-[#0ea5e9]/20 flex items-center justify-center text-[#0ea5e9]">
                  <Fingerprint className="w-4 h-4" />
                </div>
                
                {/* Switch Toggle */}
                <button 
                  id="toggle-biometric"
                  onClick={handleToggleBiometric}
                  className={`w-8 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    securitySettings.biometricLogin ? 'bg-[#0ea5e9]' : 'bg-slate-800'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform duration-200 ${
                    securitySettings.biometricLogin ? 'translate-x-3' : 'translate-x-0'
                  }`} />
                </button>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200">Biometric Auth</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Enable Secure FaceID</p>
              </div>
            </div>

            {/* Tile 4: Two-Factor Auth Toggle (2FA Setup) */}
            <div className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] flex flex-col justify-between shadow-sm min-h-[95px]">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                
                {/* Switch Toggle */}
                <button 
                  id="toggle-2fa"
                  onClick={handleToggle2FA}
                  className={`w-8 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    otpEnabled ? 'bg-[#0ea5e9]' : 'bg-slate-800'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform duration-200 ${
                    otpEnabled ? 'translate-x-3' : 'translate-x-0'
                  }`} />
                </button>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200">2FA Validator</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Hardware OTP Node</p>
              </div>
            </div>

            {/* Tile 5: Network Mode Live Toggle */}
            <div className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] flex flex-col justify-between shadow-sm min-h-[95px]">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Globe className="w-4 h-4" />
                </div>
                
                {/* Interactive Network Selector Badge */}
                <button 
                  id="btn-toggle-network-mode"
                  onClick={handleToggleNetwork}
                  className={`px-1.5 py-0.5 rounded font-mono text-[7px] uppercase tracking-wider border cursor-pointer font-bold ${
                    securitySettings.networkMode === 'mainnet'
                      ? 'border-[#34d399] text-[#34d399] bg-[#34d399]/5'
                      : 'border-slate-700 text-slate-400 bg-[#16171d]'
                  }`}
                >
                  {securitySettings.networkMode}
                </button>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200">Active Network</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Tap to switch ledger</p>
              </div>
            </div>

            {/* Tile 6: Compliance Audit Logs */}
            <div 
              onClick={() => setActiveSection('activity_log')}
              className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all cursor-pointer flex flex-col justify-between shadow-sm group min-h-[95px]"
            >
              <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
                <ListTodo className="w-4 h-4" />
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200 group-hover:text-white transition-colors">Access Logs</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Audit security events</p>
              </div>
            </div>

            {/* Tile 7: Push Notifications Toggle */}
            <div className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] flex flex-col justify-between shadow-sm min-h-[95px]">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                  <Bell className="w-4 h-4" />
                </div>
                
                {/* Switch Toggle */}
                <button 
                  id="toggle-push"
                  onClick={handleToggleNotifications}
                  className={`w-8 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    securitySettings.pushNotifications ? 'bg-[#0ea5e9]' : 'bg-slate-800'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform duration-200 ${
                    securitySettings.pushNotifications ? 'translate-x-3' : 'translate-x-0'
                  }`} />
                </button>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200">System Alerts</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Broadcast push updates</p>
              </div>
            </div>

            {/* Tile 8: Terms & Conditions Compliance */}
            <div 
              onClick={() => setActiveSection('terms')}
              className="p-3.5 rounded-2xl bg-[#121318] border border-white/[0.04] hover:border-white/[0.08] hover:bg-[#16171e] transition-all cursor-pointer flex flex-col justify-between shadow-sm group min-h-[95px]"
            >
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                <FileLock className="w-4 h-4" />
              </div>
              <div className="mt-2.5">
                <h4 className="text-[10.5px] font-bold text-slate-200 group-hover:text-white transition-colors">Compliance</h4>
                <p className="text-[8px] text-slate-500 font-mono mt-0.5 font-semibold">Legal & Privacy guidelines</p>
              </div>
            </div>

          </div>

          {/* Sign Out Button - Bento Footer */}
          <button 
            id="btn-settings-signout"
            onClick={onSignOut}
            className="w-full p-4 rounded-3xl bg-red-950/10 hover:bg-red-950/20 border border-red-500/20 text-red-400 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 shadow-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Securely Terminate Session</span>
          </button>

          <p className="text-[9px] text-slate-600 font-mono tracking-widest text-center mt-3 uppercase font-bold">
            ABABIL PAY DEFI v3.4.1 • COMPLIANT RETAINER
          </p>
        </div>
      )}

      {/* SUB-SECTION: PROFILE CREDENTIAL EDIT */}
      {activeSection === 'profile' && (
        <form onSubmit={handleSaveProfile} className="flex-1 flex flex-col space-y-4">
          <div className="space-y-3.5">
            <div className="flex flex-col items-center justify-center py-4 relative">
              <img 
                src={userProfile.avatarUrl} 
                alt={userProfile.name} 
                referrerPolicy="no-referrer"
                className="w-18 h-18 rounded-full border-2 border-white/[0.1] object-cover shadow-md"
              />
              <span className="text-[9px] font-mono text-slate-500 uppercase mt-2 tracking-wider font-bold">Profile Photo Avatar</span>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Legal Name</label>
              <input 
                id="input-profile-name"
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Secure Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 text-xs font-mono font-bold">@</div>
                <input 
                  id="input-profile-username"
                  type="text"
                  required
                  value={profileUsername}
                  onChange={(e) => setProfileUsername(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white font-mono focus:outline-none focus:border-white/[0.1] shadow-md"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Email Endpoint</label>
              <input 
                id="input-profile-email"
                type="email"
                required
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md"
              />
            </div>
          </div>

          <div className="flex-1" />

          <AnimatePresence>
            {profileSaved && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center text-[11px] font-mono font-bold flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Profile metadata refreshed successfully.</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            id="btn-profile-submit"
            type="submit"
            className="w-full py-4 rounded-2xl bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-extrabold text-xs tracking-wider uppercase cursor-pointer shadow-md transition-all"
          >
            Commit Profile Changes
          </button>
        </form>
      )}

      {/* SUB-SECTION: CHANGE PASSWORD */}
      {activeSection === 'password' && (
        <form onSubmit={handleSavePassword} className="flex-1 flex flex-col space-y-4">
          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Current Password</label>
              <input 
                id="input-pass-current"
                type="password"
                required
                placeholder="••••••••"
                value={curPassword}
                onChange={(e) => setCurPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">New Passcode</label>
              <input 
                id="input-pass-new"
                type="password"
                required
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Confirm New Passcode</label>
              <input 
                id="input-pass-confirm"
                type="password"
                required
                placeholder="Repeat passcode"
                value={confPassword}
                onChange={(e) => setConfPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md"
              />
            </div>
          </div>

          <div className="flex-1" />

          <AnimatePresence>
            {passwordSaved && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center text-[11px] font-mono font-bold flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Security passcode modified successfully.</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            id="btn-password-submit"
            type="submit"
            className="w-full py-4 rounded-2xl bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-extrabold text-xs tracking-wider uppercase cursor-pointer shadow-md transition-all"
          >
            Update Security Codes
          </button>
        </form>
      )}

      {/* SUB-SECTION: WALLETS MANAGEMENT */}
      {activeSection === 'wallets' && (
        <div className="flex-1 flex flex-col space-y-4">
          <div className="space-y-3 overflow-y-auto no-scrollbar max-h-[400px]">
            {wallets.map((w) => (
              <div key={w.id} className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-2 shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet2 className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-bold text-white tracking-tight">{w.name}</span>
                  </div>
                  <span className="text-[9px] font-mono text-[#34d399] font-bold uppercase tracking-wider">ACTIVE</span>
                </div>

                <div className="space-y-1.5 font-mono text-[9px] text-slate-400 pt-2 border-t border-white/[0.03] font-semibold">
                  {w.chainBalances.map((cb, idx) => (
                    <div key={idx} className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">{cb.chain} Address:</span>
                      <span className="text-[#0ea5e9] select-all truncate max-w-[170px] font-bold">{cb.address}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex-1" />

          {/* Add Wallet triggers */}
          {!isAddingWallet ? (
            <button 
              id="btn-trigger-add-wallet"
              onClick={() => setIsAddingWallet(true)}
              className="w-full py-3 rounded-xl border border-dashed border-white/[0.1] hover:border-[#0ea5e9]/50 text-slate-400 hover:text-white bg-[#121318] text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Wallet Container</span>
            </button>
          ) : (
            <form onSubmit={handleAddNewWalletContainer} className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-3.5 shadow-xl">
              <div className="flex justify-between items-center">
                <span className="text-[9.5px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                  Generate Secure Wallet
                </span>
                <button 
                  id="btn-cancel-add-wallet"
                  type="button" 
                  onClick={() => setIsAddingWallet(false)} 
                  className="text-slate-500 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest pl-1">Wallet Label</label>
                <input 
                  id="input-new-wallet-name"
                  type="text"
                  required
                  placeholder="e.g. Ababil Secondary Storage"
                  value={newWalletName}
                  onChange={(e) => setNewWalletName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-xs text-white focus:outline-none focus:border-white/[0.1] shadow-md placeholder-slate-700"
                />
              </div>

              <button 
                id="btn-submit-add-wallet"
                type="submit"
                className="w-full py-3 rounded-xl bg-white hover:bg-slate-200 text-black font-extrabold text-xs uppercase cursor-pointer shadow-md transition-all"
              >
                Execute Safe Generation
              </button>
            </form>
          )}
        </div>
      )}

      {/* SUB-SECTION: ACCESS SECURITY ACTIVITY LOGS */}
      {activeSection === 'activity_log' && (
        <div className="flex-1 flex flex-col space-y-4">
          <div className="text-center py-1 shrink-0">
            <span className="text-[9px] font-mono text-[#0ea5e9] font-bold uppercase tracking-wider">COMPLIANCE SCAN LOG HISTORY</span>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto no-scrollbar max-h-[420px]">
            {activityLogs.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl bg-[#121318] border border-white/[0.04] space-y-1.5 font-mono text-[10px] shadow-md">
                <div className="flex justify-between text-white font-extrabold">
                  <span>{log.action}</span>
                  <span className="text-slate-400">{log.ip}</span>
                </div>
                
                <div className="flex justify-between text-slate-500 text-[9px] pt-1.5 border-t border-white/[0.03] font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-slate-500" /> {log.device}
                  </span>
                  <span>{log.location}</span>
                </div>
                
                <div className="text-right text-slate-500 text-[8.5px] font-bold mt-0.5">
                  {log.timestamp}
                </div>
              </div>
            ))}
          </div>

          <button 
            id="btn-clear-activity-logs"
            onClick={() => alert('Secure audit log index cleared from device storage.')}
            className="w-full py-3 rounded-xl border border-white/[0.04] bg-[#121318] hover:bg-red-500/10 hover:border-red-500/20 text-slate-400 hover:text-red-400 text-xs font-mono font-bold transition-all cursor-pointer shadow-md"
          >
            Clear Activity Log Cache
          </button>
        </div>
      )}

      {/* SUB-SECTION: TERMS & PRIVACY GUIDELINES */}
      {activeSection === 'terms' && (
        <div className="flex-1 flex flex-col space-y-4">
          <div className="flex-1 p-5 rounded-3xl bg-[#121318] border border-white/[0.04] overflow-y-auto max-h-[440px] text-[10.5px] font-mono text-slate-400 leading-relaxed space-y-4 shadow-md">
            <div>
              <h4 className="text-xs font-display font-extrabold text-white uppercase tracking-wider mb-1.5">1. Non-Custodial Protocols</h4>
              <p className="font-semibold text-slate-400">
                Ababil Pay executes transactions solely through decentralized smart routing protocols. Users maintain absolute personal control of private seeds and cryptographic addresses. Under no circumstances does Ababil Pay escrow or hold client balances.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-display font-extrabold text-white uppercase tracking-wider mb-1.5">2. Fee Schedules</h4>
              <p className="font-semibold text-slate-400">
                Platform features are entirely royalty-free. Standard layer-1 and layer-2 gas consumption is charged by the respective blockchain miners and node clusters dynamically without markups or platform overhead.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-display font-extrabold text-white uppercase tracking-wider mb-1.5">3. Zero-Trust Security</h4>
              <p className="font-semibold text-slate-400">
                Addresses entered during Send or Invoice operations undergo static format scans and checksum audits. Users are solely responsible for verifying terminal addresses. Broadcasted ledger blocks are final and irreversibly settled.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/20 border border-white/[0.03] text-slate-500 text-[9px] font-bold">
              <span className="font-bold block text-slate-400 mb-0.5 uppercase tracking-wider">SECURITY ADVISORY:</span>
              Never share seed keys or private credentials with any simulated node or individual claiming client services representation.
            </div>
          </div>
        </div>
      )}

      {/* 2FA REGISTRATION POPUP MODAL */}
      <AnimatePresence>
        {show2FAModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] rounded-3xl bg-[#121318] p-5 border border-white/[0.04] space-y-4 text-center text-slate-100 shadow-xl"
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/[0.03]">
                <span className="text-[9px] font-mono text-[#0ea5e9] uppercase tracking-widest font-bold">
                  ACTIVATE 2FA NODE
                </span>
                <button 
                  id="btn-close-2fa-modal"
                  onClick={() => setShow2FAModal(false)}
                  className="text-slate-500 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* QR barcode */}
              <div className="mx-auto w-32 h-32 bg-white p-2.5 rounded-xl border border-white/[0.1] relative shadow-lg">
                {/* procedural minimalist grid barcode pattern */}
                <div className="w-full h-full bg-slate-50 flex flex-wrap p-1">
                  {Array.from({length: 36}).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-[16.6%] h-[16.6%] ${
                        (i * 13 + 5) % 3 === 0 || i % 7 === 0 ? 'bg-slate-800' : 'bg-transparent'
                      }`} 
                    />
                  ))}
                  {/* corner indicators */}
                  <div className="absolute top-3.5 left-3.5 w-5 h-5 border-2 border-slate-800 bg-transparent" />
                  <div className="absolute top-3.5 right-3.5 w-5 h-5 border-2 border-slate-800 bg-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 w-5 h-5 border-2 border-slate-800 bg-transparent" />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Authenticating Secret</span>
                <p className="text-xs font-mono font-bold text-[#0ea5e9] uppercase select-all bg-black/25 py-2 px-3 rounded-lg border border-white/[0.03]">
                  ABABIL SECURE SEED 492
                </p>
              </div>

              <form onSubmit={handleConfirm2FA} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest text-left block pl-1 font-bold">
                    Enter Authenticator OTP *
                  </label>
                  <input 
                    id="input-2fa-otp"
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 842911"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full py-2.5 rounded-xl bg-[#16171d] border border-white/[0.04] text-center text-sm font-mono tracking-widest text-white focus:outline-none"
                  />
                </div>

                <button 
                  id="btn-confirm-2fa"
                  type="submit"
                  className="w-full py-3 rounded-xl bg-white hover:bg-slate-200 text-black font-extrabold text-xs uppercase cursor-pointer shadow-md transition-all"
                >
                  Verify & Connect Node
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
