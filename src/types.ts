/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Chain = 'Ethereum' | 'Solana' | 'Polygon' | 'Arbitrum' | 'Optimism';

export interface ChainBalance {
  chain: Chain;
  balance: number; // e.g., 1500 USDC
  address: string; // Wallet address for this chain
  symbol: string;  // e.g., 'USDC', 'USDT'
  fiatRate: number; // USD per token
  nativeSymbol?: string; // e.g. ETH, SOL, MATIC
  nativeBalance?: number;
}

export interface Wallet {
  id: string;
  name: string; // e.g., "Main Vault", "Trading Bag", "Ababil Savings"
  chainBalances: ChainBalance[];
}

export type TxType = 'Send' | 'Receive' | 'Invoice' | 'Swap';
export type TxStatus = 'Completed' | 'Pending' | 'Failed';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number; // In USD / USDC
  recipientOrSender: string; // Wallet address or name
  walletId: string;
  walletName: string;
  chain: Chain;
  status: TxStatus;
  date: string; // ISO or readable date
  txHash: string;
}

export type InvoiceStatus = 'Paid' | 'Unpaid' | 'Overdue';

export interface Invoice {
  id: string;
  title: string;
  amount: number;
  payerAddress: string;
  payerName?: string;
  payeeAddress: string;
  status: InvoiceStatus;
  dueDate: string;
  createdDate: string;
  chain: Chain;
  walletId: string;
  memo?: string;
}

export interface UserProfile {
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  joinedDate: string;
}

export interface SecuritySettings {
  biometricLogin: boolean;
  twoFactorAuth: boolean;
  pushNotifications: boolean;
  networkMode: 'mainnet' | 'testnet';
}

export interface ActivityLog {
  id: string;
  action: string;
  device: string;
  location: string;
  timestamp: string;
  ip: string;
}
