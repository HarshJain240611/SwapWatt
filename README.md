# ⚡ SwapWatt — Peer-to-Peer Energy Trading Platform

SwapWatt is a decentralized **peer-to-peer (P2P) energy trading platform** designed to enable individuals and communities to trade surplus renewable energy directly with one another.

The platform simulates real-world **smart-meter integration** to monitor energy generation and consumption. When a user generates more energy than they consume, the system identifies the excess as **surplus energy**, which can then be offered to other users through a decentralized marketplace.

SwapWatt supports both **fixed-price energy trading and surplus-energy auctions**, allowing energy producers to choose how they want to sell their excess power. Buyers can browse available energy offers, purchase surplus electricity, or participate in auctions by placing competitive bids.

The project leverages **Stellar blockchain and Soroban smart contracts** to implement transparent and secure trading logic. Users can connect their Stellar wallets, interact with energy offers and auctions, and manage blockchain-based transactions directly through the platform.

---

## 🌟 Live Project

**Application:**
Add your deployed Vercel URL here.

**GitHub Repository:**
https://github.com/HarshJain240611/SwapWatt

---

## 🔐 Stellar & Soroban Contract

SwapWatt uses a **Soroban smart contract deployed on the Stellar Testnet**.

### Contract Details

| Property       | Value                                                      |
| -------------- | ---------------------------------------------------------- |
| Blockchain     | Stellar                                                    |
| Network        | Testnet                                                    |
| Smart Contract | Soroban                                                    |
| Contract ID    | `CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2` |

### Contract ID

```text
CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2
```

### Environment Configuration

Create a `.env` file in the frontend project:

```env
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_SOROBAN_CONTRACT_ID=CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2
```

> **Security:** The Soroban Contract ID is public. Never commit private keys, wallet secret keys, seed phrases, or API secrets to GitHub.

---

## 🌱 How SwapWatt Works

```text
Energy Generation
       ↓
Simulated Smart Meter
       ↓
Energy Consumption
       ↓
Calculate Surplus
       ↓
Create Energy Offer
       ↓
 ┌───────────────┐
 │               │
 ▼               ▼
Fixed Price    Auction
Trading        Trading
 │               │
 └───────┬───────┘
         ↓
Soroban Smart Contract
         ↓
Stellar Testnet
         ↓
Transaction Confirmation
```

### Process

1. **Generate Energy** — The simulated smart meter generates energy-production data.
2. **Track Consumption** — The system monitors simulated household energy consumption.
3. **Calculate Surplus** — Excess generation is calculated as available surplus energy.
4. **Create an Offer** — Producers can list surplus energy at a fixed price.
5. **Create an Auction** — Producers can alternatively auction surplus energy.
6. **Buy or Bid** — Consumers can purchase available energy or compete through auctions.
7. **Smart Contract Settlement** — Soroban enforces the configured trading rules.
8. **Blockchain Record** — Relevant transactions are recorded on the Stellar network.

---

## ✨ Key Features

### ⚡ Simulated Smart Meter

Simulates household energy generation and consumption.

### ☀️ Surplus Energy Detection

Automatically calculates:

```text
Surplus Energy =
Energy Generated - Energy Consumed
```

### 🤝 Peer-to-Peer Marketplace

Allows energy producers and consumers to interact directly through the platform.

### 💰 Fixed-Price Trading

Producers can list surplus energy at a predefined price.

### 🔨 Surplus Energy Auctions

Producers can create auctions and allow consumers to submit competitive bids.

### 👛 Stellar Wallet Integration

Supports Stellar-compatible wallets through StellarWalletsKit.

Features include:

* Connect wallet
* Disconnect wallet
* Wallet selection
* Connected address display
* Transaction signing
* Transaction status
* Error handling

### 🔐 Soroban Smart Contract

The smart contract handles important trading and auction logic.

### 📊 Energy Dashboard

Displays:

* Energy generation
* Energy consumption
* Available surplus
* Active offers
* Completed trades
* Auctions
* Bids
* Transaction activity

### 📜 Transaction History

Users can view their blockchain-related trading activity.

### 🛡️ Transaction Validation

Validates:

* Energy offers
* Purchases
* Bids
* Balances
* Auction status
* Transaction state

---

## 🔄 Trading Model

```text
                 ┌─────────────────┐
                 │   Energy User   │
                 └────────┬────────┘
                          │
                          ▼
                 ┌─────────────────┐
                 │ Simulated Smart │
                 │      Meter      │
                 └────────┬────────┘
                          │
                          ▼
                 ┌─────────────────┐
                 │   Generation    │
                 │       vs        │
                 │   Consumption   │
                 └────────┬────────┘
                          │
                          ▼
                    Surplus Energy
                          │
                          ▼
                 ┌─────────────────┐
                 │    SwapWatt     │
                 │   Marketplace   │
                 └────────┬────────┘
                          │
                 ┌────────┴────────┐
                 │                 │
                 ▼                 ▼
          ┌─────────────┐   ┌─────────────┐
          │ Fixed Price │   │   Auction   │
          │   Trading   │   │   Trading   │
          └──────┬──────┘   └──────┬──────┘
                 │                 │
                 └────────┬────────┘
                          ▼
                 ┌─────────────────┐
                 │     Soroban     │
                 │ Smart Contract  │
                 └────────┬────────┘
                          │
                          ▼
                 ┌─────────────────┐
                 │ Stellar Testnet │
                 └─────────────────┘
```

---

## 🎯 Problem Statement

Traditional energy markets are largely centralized, requiring consumers to purchase electricity through established utility providers.

At the same time, users who generate renewable energy, such as through rooftop solar panels, may produce more electricity than they immediately consume.

SwapWatt explores a decentralized alternative where surplus energy can be exchanged within a community.

By combining simulated smart-meter technology with blockchain-based trading, the project demonstrates how a transparent peer-to-peer energy marketplace could operate.

---

## 💡 Project Goals

The primary goals of SwapWatt are to:

* Demonstrate decentralized peer-to-peer energy trading.
* Simulate smart-meter-based energy monitoring.
* Provide a transparent energy marketplace.
* Enable competitive surplus-energy auctions.
* Use blockchain technology to enforce trading rules.
* Encourage local renewable-energy utilization.
* Demonstrate the practical use of Stellar and Soroban.
* Provide a foundation for future real-world energy-market applications.

---

## 🏗️ Technology Stack

| Technology            | Purpose                    |
| --------------------- | -------------------------- |
| React                 | Frontend application       |
| TypeScript            | Type-safe development      |
| Tailwind CSS          | UI styling                 |
| Stellar               | Blockchain network         |
| Soroban               | Smart contracts            |
| Rust                  | Smart contract development |
| StellarWalletsKit     | Wallet integration         |
| Simulated Smart Meter | Energy data generation     |
| Vercel                | Frontend deployment        |

---

## 📁 Project Structure

```text
SwapWatt/
│
├── contracts/
│   └── swapwatt/
│       ├── src/
│       └── Cargo.toml
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── contracts/
│   ├── services/
│   ├── utils/
│   └── App.tsx
│
├── public/
│
├── .env.example
├── package.json
├── README.md
└── tsconfig.json
```

> The exact structure may differ depending on the current implementation.

---

## ⚙️ Environment Variables

Create a `.env` file:

```env
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_SOROBAN_CONTRACT_ID=CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2
```

For Vercel, add the same variables under:

```text
Project
→ Settings
→ Environment Variables
```

Then redeploy the application.

---

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/HarshJain240611/SwapWatt.git
```

```bash
cd SwapWatt
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create `.env`:

```env
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_SOROBAN_CONTRACT_ID=CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2
```

### 4. Start development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🔗 Stellar Configuration

### Network

```text
Stellar Testnet
```

### Soroban Contract

```text
CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2
```

### Contract Environment Variable

```text
NEXT_PUBLIC_SOROBAN_CONTRACT_ID
```

---

## 🧠 Smart Contract Logic

The SwapWatt Soroban contract is designed to support energy-market operations such as:

```text
Create Energy Offer
        ↓
Set Energy Amount
        ↓
Set Price
        ↓
Publish Offer
        ↓
Buyer Purchases
        ↓
Validate Transaction
        ↓
Settle Trade
```

For auctions:

```text
Create Auction
      ↓
Set Energy Amount
      ↓
Set Starting Price
      ↓
Accept Bids
      ↓
Compare Bids
      ↓
Close Auction
      ↓
Select Winning Bid
      ↓
Settle Transaction
```

---

## 👛 Wallet Flow

```text
Connect Stellar Wallet
        ↓
Select Wallet
        ↓
Display Wallet Address
        ↓
Create / Buy / Bid
        ↓
Build Transaction
        ↓
Simulate Transaction
        ↓
Request Wallet Signature
        ↓
Submit Transaction
        ↓
Wait for Confirmation
        ↓
Display Result
```

---

## 🛡️ Security

SwapWatt follows these principles:

* Private keys are never stored.
* Wallet secret keys are never requested.
* Sensitive credentials are kept in environment variables.
* Smart-contract operations require appropriate authorization.
* User-friendly blockchain errors are displayed.
* Personal information is not intended to be stored directly on-chain.

---

## 🧪 Testing

Test the following functionality before deployment:

### Wallet

* [x] Connect wallet
* [ ] Disconnect wallet
* [ ] Display wallet address
* [ ] Handle rejected transactions
* [ ] Handle insufficient balance

### Energy Trading

* [ ] Generate energy
* [ ] Calculate consumption
* [ ] Calculate surplus
* [ ] Create offer
* [ ] Purchase offer
* [ ] View transaction

### Auctions

* [ ] Create auction
* [ ] Place bid
* [ ] Validate bid
* [ ] Close auction
* [ ] Determine winning bid

### Blockchain

* [ ] Contract ID configured correctly
* [ ] Correct Stellar network selected
* [ ] Transaction simulation succeeds
* [ ] Wallet signing works
* [ ] Transaction confirmation works

---

## 🚀 Deployment

SwapWatt can be deployed using Vercel.

### Required Vercel Environment Variables

```text
NEXT_PUBLIC_STELLAR_NETWORK=testnet

NEXT_PUBLIC_SOROBAN_CONTRACT_ID=
CDCHF5GAMIYPYT3H7F5GQUIQGA7L2A57V6OKYZMHAFXOIC5LWR4GL2E2
```

After adding or changing environment variables:

**Redeploy the application.**

---

## 🌍 Future Scope

SwapWatt can be extended with:

* Real IoT smart-meter integration
* Live energy-generation data
* Automated energy pricing
* AI-based energy-demand forecasting
* Dynamic auction pricing
* Community-based microgrids
* Carbon-footprint tracking
* Renewable-energy certificates
* Mobile application
* Real-world utility integration
* Automated surplus-energy trading
* Energy consumption prediction
* Community energy rewards

---

## 🌱 Real-World Vision

SwapWatt aims to demonstrate how blockchain technology could support more transparent and community-oriented energy markets.

The long-term vision is to enable communities to:

```text
Generate
   ↓
Monitor
   ↓
Share
   ↓
Trade
   ↓
Settle
   ↓
Track
```

renewable energy through decentralized infrastructure.

---

## 🏆 Why Stellar?

Stellar provides a fast and efficient blockchain infrastructure suitable for applications involving digital asset transfers and payments.

Soroban enables developers to build programmable smart contracts that can enforce application-specific business logic.

SwapWatt uses these technologies to demonstrate how decentralized infrastructure can be combined with simulated renewable-energy data.

---

## 📌 Project Status

```text
Project: SwapWatt
Category: Web3 / Energy / Blockchain
Blockchain: Stellar
Smart Contracts: Soroban
Network: Stellar Testnet
Status: Prototype
```

---

## 👨‍💻 Author

**Harsh Jain**

GitHub:

https://github.com/HarshJain240611

Project Repository:

https://github.com/HarshJain240611/SwapWatt

---

## ⚠️ Disclaimer

SwapWatt is an educational/prototype project demonstrating peer-to-peer energy trading using simulated smart-meter data.

It does not represent an actual electricity distribution system and does not replace regulated electricity utilities or real-world smart-meter infrastructure.

The Stellar deployment uses the **Testnet** for development and demonstration purposes.

---

# ⚡ SwapWatt

**Generate. Trade. Share.**

Built with ❤️ using **Stellar + Soroban + Web3**
