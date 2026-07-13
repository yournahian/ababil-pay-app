/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Wallet, Transaction, Invoice, UserProfile, SecuritySettings, ActivityLog } from './types';

export const initialUserProfile: UserProfile = {
  name: "Nabil El-Ababil",
  username: "nabil_ababil",
  email: "nabil@ababilpay.xyz",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop", // high-end professional avatar
  joinedDate: "October 2025"
};

export const initialSecuritySettings: SecuritySettings = {
  biometricLogin: true,
  twoFactorAuth: false,
  pushNotifications: true,
  networkMode: 'mainnet'
};

export const initialWallets: Wallet[] = [
  {
    id: "w-1",
    name: "My Wallet",
    chainBalances: [
      {
        chain: "Ethereum",
        balance: 14500.50,
        address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
        symbol: "USDC",
        fiatRate: 1.00,
        nativeSymbol: "ETH",
        nativeBalance: 1.84
      },
      {
        chain: "Solana",
        balance: 8250.00,
        address: "HN7cCSYV3V9U5Z6vA9Y68z8b2M4S9rG4YnL4T5v8m8S3",
        symbol: "USDC",
        fiatRate: 1.00,
        nativeSymbol: "SOL",
        nativeBalance: 42.50
      },
      {
        chain: "Polygon",
        balance: 4200.75,
        address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
        symbol: "USDC",
        fiatRate: 1.00,
        nativeSymbol: "POL",
        nativeBalance: 1250.00
      }
    ]
  }
];

export const initialTransactions: Transaction[] = [
  {
    id: "tx-1",
    type: "Send",
    amount: 1450.00,
    recipientOrSender: "0x892265753C4871c26295394996351240287f3854",
    walletId: "w-1",
    walletName: "My Wallet",
    chain: "Ethereum",
    status: "Completed",
    date: "2026-07-12T14:32:00-07:00",
    txHash: "0x3bc142abde81f5492d5cc78a2e411bcf03b221054b1d6248cfa103ef8211db4a"
  },
  {
    id: "tx-2",
    type: "Receive",
    amount: 5000.00,
    recipientOrSender: "0x3f5CE9FB3513C68F7A0c160eb3b1F210a69cc153",
    walletId: "w-1",
    walletName: "My Wallet",
    chain: "Arbitrum",
    status: "Completed",
    date: "2026-07-11T09:15:00-07:00",
    txHash: "0x8fa4c8521a0fbf37de892be12543b5936780c102b4d9ef67ba5e56e01a9df8e5"
  },
  {
    id: "tx-3",
    type: "Invoice",
    amount: 750.00,
    recipientOrSender: "Solaris Labs Inc.",
    walletId: "w-1",
    walletName: "My Wallet",
    chain: "Solana",
    status: "Completed",
    date: "2026-07-10T18:45:00-07:00",
    txHash: "5GzH1R8b2M4S9rG4YnL4T5v8m8S3HN7cCSYV3V9U5Z6vA9Y68z8b2M4S9rG4YnL4T5v8"
  },
  {
    id: "tx-4",
    type: "Send",
    amount: 2500.00,
    recipientOrSender: "0x0A92bc13d526295394996351240287f3854a89d2",
    walletId: "w-1",
    walletName: "My Wallet",
    chain: "Polygon",
    status: "Pending",
    date: "2026-07-13T02:40:00-07:00",
    txHash: "0xfa49e8976acde2046808726F8bAFAfE9F03bc142abde81f5492d5cc78a2e411b"
  },
  {
    id: "tx-5",
    type: "Swap",
    amount: 800.00,
    recipientOrSender: "USDC ➔ SOL Swap",
    walletId: "w-1",
    walletName: "My Wallet",
    chain: "Solana",
    status: "Completed",
    date: "2026-07-09T11:20:00-07:00",
    txHash: "3f5CE9FB3513C68F7A0c160eb3b1F210a69cc1535GzH1R8b2M4S9rG4YnL4T5v8m"
  },
  {
    id: "tx-6",
    type: "Send",
    amount: 320.00,
    recipientOrSender: "0x892265753C4871c26295394996351240287f3854",
    walletId: "w-1",
    walletName: "My Wallet",
    chain: "Ethereum",
    status: "Failed",
    date: "2026-07-08T16:10:00-07:00",
    txHash: "0xbcf03b221054b1d6248cfa103ef8211db4a0x3bc142abde81f5492d5cc78a2e411"
  }
];

export const initialInvoices: Invoice[] = [
  {
    id: "inv-1",
    title: "Vapor Design Studios Web Design",
    amount: 4500.00,
    payerAddress: "0x7A0c160eb3b1F210a69cc1533f5CE9FB3513C68F",
    payerName: "Vapor Design Studios",
    payeeAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    status: "Paid",
    dueDate: "2026-07-20",
    createdDate: "2026-07-10",
    chain: "Ethereum",
    walletId: "w-1",
    memo: "Deliverable 2: Final glassmorphism prototype templates & graphics."
  },
  {
    id: "inv-2",
    title: "Server Node Ingress Hosting",
    amount: 120.00,
    payerAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    payerName: "Nabil El-Ababil",
    payeeAddress: "0xC6e0932402b8Eb549F182046808726F8bAFAfE9F",
    status: "Unpaid",
    dueDate: "2026-07-18",
    createdDate: "2026-07-13",
    chain: "Arbitrum",
    walletId: "w-1",
    memo: "Monthly server hosting fee - Cluster 9"
  },
  {
    id: "inv-3",
    title: "Futuristic Avatar Asset Rendering",
    amount: 850.00,
    payerAddress: "HN7cCSYV3V9U5Z6vA9Y68z8b2M4S9rG4YnL4T5v8m8S3",
    payerName: "CyberMesh Studio",
    payeeAddress: "3B8rG6vA9Y68z8b2M4S9rG4YnL4T5v8m8S3HN7cCSYV3",
    status: "Paid",
    dueDate: "2026-07-05",
    createdDate: "2026-06-25",
    chain: "Solana",
    walletId: "w-1",
    memo: "Custom futuristic game avatar renders (Pack of 5)."
  },
  {
    id: "inv-4",
    title: "API Proxy Node Bandwidth",
    amount: 320.00,
    payerAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    payerName: "Nabil El-Ababil",
    payeeAddress: "0x892265753C4871c26295394996351240287f3854",
    status: "Overdue",
    dueDate: "2026-07-02",
    createdDate: "2026-06-20",
    chain: "Polygon",
    walletId: "w-1",
    memo: "Overlimit proxy request count of 3.2M requests"
  }
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: "log-1",
    action: "Authorized signature for transfer",
    device: "iPhone 17 Pro Max (iOS 19.4)",
    location: "Abu Dhabi, UAE",
    timestamp: "2026-07-13 02:40:12",
    ip: "194.170.12.9"
  },
  {
    id: "log-2",
    action: "WebAuthn Key registration",
    device: "MacBook Pro 16\" (macOS 16.2)",
    location: "Abu Dhabi, UAE",
    timestamp: "2026-07-12 18:22:04",
    ip: "194.170.12.9"
  },
  {
    id: "log-3",
    action: "Two-Factor authentication configured",
    device: "iPhone 17 Pro Max (iOS 19.4)",
    location: "Abu Dhabi, UAE",
    timestamp: "2026-07-12 11:05:49",
    ip: "194.170.12.9"
  },
  {
    id: "log-4",
    action: "Ababil Pay Node synced successfully",
    device: "Ababil Server Node",
    location: "Frankfurt, Germany",
    timestamp: "2026-07-11 00:00:15",
    ip: "46.165.2.143"
  }
];
