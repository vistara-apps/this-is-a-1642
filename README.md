# ShipChain - Decentralized Delivery Platform

**Tagline:** Decentralized Delivery, On-Demand.

ShipChain is a marketplace connecting shippers with reliable, on-chain verified couriers for urgent and niche deliveries. Built on Base blockchain with smart contract escrow and tokenized incentives.

## 🚀 Features

### Core Features

1. **On-Demand Delivery Matching**
   - Shippers post delivery requests with package details and locations
   - Smart contract-based matching with verified couriers
   - Real-time availability and location-based matching

2. **Courier Reputation & Verification**
   - On-chain reputation system with delivery history
   - Rating and review system for trust building
   - Verified courier credentials and badges

3. **Smart Contract Escrow & Payout**
   - Immutable escrow contracts for secure payments
   - Automatic fund release upon delivery confirmation
   - GPS and proof-based delivery verification

4. **Tokenized Incentives ($SHIP)**
   - Earn SHIP tokens for completed deliveries
   - Bonus rewards for high ratings and referrals
   - Token utility for platform benefits and discounts

## 🛠 Technical Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Wagmi** + **RainbowKit** for wallet integration
- **Lucide React** for icons

### Blockchain
- **Base** blockchain (Ethereum L2)
- **Viem** for blockchain interactions
- **Smart Contracts** for escrow and token management

### APIs & Services
- **Privy** - User authentication and wallet management
- **Turnkey** - Secure wallet creation and transaction signing
- **Pinata** - IPFS storage for delivery proofs
- **OpenAI** - AI-powered courier matching (optional)
- **Stripe** - Fiat payment fallback

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── AppShell.tsx    # Main app layout
│   ├── Avatar.tsx      # User avatar component
│   ├── Button.tsx      # Button component
│   ├── Card.tsx        # Card component
│   ├── Input.tsx       # Input component
│   ├── MapDisplay.tsx  # Interactive map component
│   ├── RatingStars.tsx # Star rating component
│   ├── DeliveryListItem.tsx # Delivery item display
│   ├── Dashboard.tsx   # Main dashboard
│   ├── CreateDelivery.tsx # Delivery creation form
│   ├── CourierView.tsx # Courier interface
│   └── DeliveryManagement.tsx # Delivery management
├── contexts/           # React contexts
│   └── AppContext.tsx  # Global app state management
├── hooks/              # Custom React hooks
│   └── usePaymentContext.ts # Payment handling
├── services/           # External service integrations
│   ├── api.ts         # API service layer
│   └── contracts.ts   # Smart contract interactions
├── types/             # TypeScript type definitions
│   └── index.ts       # Core data models
├── App.tsx            # Main app component
├── main.tsx           # App entry point
└── index.css          # Global styles
```

## 🔧 Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vistara-apps/this-is-a-1642.git
   cd this-is-a-1642
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your API keys:
   ```env
   # Required for full functionality
   VITE_PRIVY_APP_ID=your_privy_app_id
   VITE_PINATA_API_KEY=your_pinata_api_key
   VITE_PINATA_SECRET_KEY=your_pinata_secret_key
   
   # Optional for enhanced features
   VITE_TURNKEY_API_KEY=your_turnkey_api_key
   VITE_OPENAI_API_KEY=your_openai_api_key
   VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 🔐 Smart Contracts

### Escrow Contract
- **Purpose**: Secure payment holding and release
- **Functions**: 
  - `createEscrow()` - Lock funds for delivery
  - `releaseEscrow()` - Release funds to courier
  - `refundEscrow()` - Refund to shipper if needed

### SHIP Token Contract
- **Purpose**: Platform utility and rewards token
- **Functions**:
  - `mint()` - Mint rewards to couriers
  - `transfer()` - Transfer tokens between users
  - `balanceOf()` - Check token balance

### Contract Addresses (Base Mainnet)
```
Escrow Contract: 0x1234567890123456789012345678901234567890
SHIP Token: 0x2345678901234567890123456789012345678901
USDC: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
```

## 🎯 User Flows

### Shipper Flow
1. Connect wallet via RainbowKit
2. Create delivery request with pickup/dropoff details
3. Set payment amount in USDC or SHIP tokens
4. Review and accept matched courier
5. Track delivery progress in real-time
6. Confirm delivery and release escrow payment
7. Rate and review courier performance

### Courier Flow
1. Connect wallet and set availability status
2. Browse available delivery requests
3. Accept delivery and receive escrow confirmation
4. Navigate to pickup location
5. Confirm package pickup with photo proof
6. Transport to dropoff location
7. Complete delivery with GPS/photo verification
8. Receive payment and SHIP token rewards

## 🏗 Architecture

### State Management
- **React Context** for global state
- **useReducer** for complex state updates
- **Local Storage** for persistence

### API Integration
- **Axios** for HTTP requests
- **Service Layer** pattern for API calls
- **Error Handling** with user-friendly messages

### Blockchain Integration
- **Viem** for type-safe contract interactions
- **Wagmi** hooks for wallet connection
- **Event Listening** for real-time updates

## 🎨 Design System

### Colors
- **Primary**: `hsl(240 7% 15%)`
- **Accent**: `hsl(220 80% 50%)`
- **Background**: `hsl(210 25% 97%)`
- **Surface**: `hsl(0 0% 100%)`

### Typography
- **Display**: `text-4xl font-bold`
- **Heading1**: `text-2xl font-bold`
- **Heading2**: `text-xl font-semibold`
- **Body**: `text-base font-normal leading-7`

### Components
- **12-column fluid grid** with 24px gutters
- **Consistent spacing** using 8px, 12px, 20px scale
- **Rounded corners** with 6px, 10px, 16px radius
- **Subtle shadows** for depth and hierarchy

## 🔒 Security Features

### Smart Contract Security
- **Escrow Protection**: Funds locked until delivery proof
- **Multi-signature**: Optional multi-sig for large deliveries
- **Time Locks**: Automatic refunds for failed deliveries

### Data Security
- **IPFS Storage**: Immutable delivery proof storage
- **Encrypted Communications**: Secure messaging between users
- **Wallet Security**: Non-custodial wallet integration

### Privacy
- **Minimal Data Collection**: Only essential delivery information
- **Pseudonymous**: Wallet addresses instead of personal data
- **Decentralized**: No central authority controlling data

## 🚀 Deployment

### Frontend Deployment
```bash
# Build the application
npm run build

# Deploy to your preferred hosting service
# (Vercel, Netlify, AWS S3, etc.)
```

### Smart Contract Deployment
1. Deploy contracts to Base network
2. Update contract addresses in environment variables
3. Verify contracts on BaseScan
4. Initialize token contracts with proper permissions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Join our Discord community
- Email: support@shipchain.app

## 🗺 Roadmap

### Phase 1 (Current)
- ✅ Core delivery matching
- ✅ Smart contract escrow
- ✅ Basic UI/UX
- ✅ Wallet integration

### Phase 2 (Next)
- 🔄 Mobile app development
- 🔄 Advanced courier verification
- 🔄 Multi-chain support
- 🔄 Insurance integration

### Phase 3 (Future)
- 📋 DAO governance
- 📋 Cross-border deliveries
- 📋 Enterprise partnerships
- 📋 AI-powered route optimization

---

**Built with ❤️ for the decentralized future of logistics**
