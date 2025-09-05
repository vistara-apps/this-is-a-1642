// Smart contract integration for ShipChain
import { 
  createPublicClient, 
  createWalletClient, 
  http, 
  parseEther, 
  formatEther,
  getContract,
  Address,
  Hash
} from 'viem';
import { base } from 'viem/chains';
import { EscrowContract, DeliveryProof } from '../types';

// Contract ABIs (simplified for demo)
const ESCROW_ABI = [
  {
    inputs: [
      { name: '_deliveryId', type: 'string' },
      { name: '_courier', type: 'address' },
      { name: '_token', type: 'address' },
      { name: '_amount', type: 'uint256' }
    ],
    name: 'createEscrow',
    outputs: [],
    stateMutability: 'payable',
    type: 'function'
  },
  {
    inputs: [
      { name: '_deliveryId', type: 'string' },
      { name: '_proofHash', type: 'string' }
    ],
    name: 'releaseEscrow',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: '_deliveryId', type: 'string' }],
    name: 'refundEscrow',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'deliveryId', type: 'string' }],
    name: 'escrows',
    outputs: [
      { name: 'shipper', type: 'address' },
      { name: 'courier', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'token', type: 'address' },
      { name: 'status', type: 'uint8' },
      { name: 'createdAt', type: 'uint256' }
    ],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

const SHIP_TOKEN_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'mint',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'transferFrom',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

const USDC_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'transfer',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

// Contract addresses (these would be deployed contracts)
const CONTRACTS = {
  ESCROW: '0x1234567890123456789012345678901234567890' as Address,
  SHIP_TOKEN: '0x2345678901234567890123456789012345678901' as Address,
  USDC: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as Address, // Base USDC
};

class ContractService {
  private publicClient;
  private walletClient;

  constructor() {
    this.publicClient = createPublicClient({
      chain: base,
      transport: http()
    });
  }

  setWalletClient(walletClient: any) {
    this.walletClient = walletClient;
  }

  // Escrow Contract Functions
  async createEscrow(
    deliveryId: string,
    courierAddress: Address,
    tokenAddress: Address,
    amount: string
  ): Promise<{ hash: Hash; contractAddress: Address }> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const escrowContract = getContract({
      address: CONTRACTS.ESCROW,
      abi: ESCROW_ABI,
      client: this.walletClient
    });

    const amountWei = parseEther(amount);
    
    const hash = await escrowContract.write.createEscrow([
      deliveryId,
      courierAddress,
      tokenAddress,
      amountWei
    ], {
      value: tokenAddress === '0x0000000000000000000000000000000000000000' ? amountWei : 0n
    });

    return {
      hash,
      contractAddress: CONTRACTS.ESCROW
    };
  }

  async releaseEscrow(deliveryId: string, proofHash: string): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const escrowContract = getContract({
      address: CONTRACTS.ESCROW,
      abi: ESCROW_ABI,
      client: this.walletClient
    });

    return await escrowContract.write.releaseEscrow([deliveryId, proofHash]);
  }

  async refundEscrow(deliveryId: string): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const escrowContract = getContract({
      address: CONTRACTS.ESCROW,
      abi: ESCROW_ABI,
      client: this.walletClient
    });

    return await escrowContract.write.refundEscrow([deliveryId]);
  }

  async getEscrowDetails(deliveryId: string): Promise<EscrowContract | null> {
    try {
      const escrowContract = getContract({
        address: CONTRACTS.ESCROW,
        abi: ESCROW_ABI,
        client: this.publicClient
      });

      const result = await escrowContract.read.escrows([deliveryId]);
      
      if (!result || result[0] === '0x0000000000000000000000000000000000000000') {
        return null;
      }

      return {
        contractAddress: CONTRACTS.ESCROW,
        deliveryId,
        shipper: result[0],
        courier: result[1],
        amount: formatEther(result[2]),
        token: result[3],
        status: this.mapEscrowStatus(result[4]),
        createdAt: new Date(Number(result[5]) * 1000),
      };
    } catch (error) {
      console.error('Error fetching escrow details:', error);
      return null;
    }
  }

  private mapEscrowStatus(status: number): 'created' | 'funded' | 'released' | 'refunded' {
    switch (status) {
      case 0: return 'created';
      case 1: return 'funded';
      case 2: return 'released';
      case 3: return 'refunded';
      default: return 'created';
    }
  }

  // SHIP Token Functions
  async mintShipTokens(to: Address, amount: string): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const shipContract = getContract({
      address: CONTRACTS.SHIP_TOKEN,
      abi: SHIP_TOKEN_ABI,
      client: this.walletClient
    });

    const amountWei = parseEther(amount);
    return await shipContract.write.mint([to, amountWei]);
  }

  async getShipTokenBalance(address: Address): Promise<string> {
    const shipContract = getContract({
      address: CONTRACTS.SHIP_TOKEN,
      abi: SHIP_TOKEN_ABI,
      client: this.publicClient
    });

    const balance = await shipContract.read.balanceOf([address]);
    return formatEther(balance);
  }

  async transferShipTokens(to: Address, amount: string): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const shipContract = getContract({
      address: CONTRACTS.SHIP_TOKEN,
      abi: SHIP_TOKEN_ABI,
      client: this.walletClient
    });

    const amountWei = parseEther(amount);
    const from = await this.walletClient.getAddresses();
    
    return await shipContract.write.transferFrom([from[0], to, amountWei]);
  }

  // USDC Functions
  async getUsdcBalance(address: Address): Promise<string> {
    const usdcContract = getContract({
      address: CONTRACTS.USDC,
      abi: USDC_ABI,
      client: this.publicClient
    });

    const balance = await usdcContract.read.balanceOf([address]);
    // USDC has 6 decimals
    return (Number(balance) / 1e6).toString();
  }

  async approveUsdc(spender: Address, amount: string): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const usdcContract = getContract({
      address: CONTRACTS.USDC,
      abi: USDC_ABI,
      client: this.walletClient
    });

    // USDC has 6 decimals
    const amountWei = BigInt(Math.floor(parseFloat(amount) * 1e6));
    return await usdcContract.write.approve([spender, amountWei]);
  }

  async transferUsdc(to: Address, amount: string): Promise<Hash> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    const usdcContract = getContract({
      address: CONTRACTS.USDC,
      abi: USDC_ABI,
      client: this.walletClient
    });

    // USDC has 6 decimals
    const amountWei = BigInt(Math.floor(parseFloat(amount) * 1e6));
    return await usdcContract.write.transfer([to, amountWei]);
  }

  // Utility Functions
  async waitForTransaction(hash: Hash): Promise<any> {
    return await this.publicClient.waitForTransactionReceipt({ hash });
  }

  async getTransactionStatus(hash: Hash): Promise<'pending' | 'success' | 'reverted'> {
    try {
      const receipt = await this.publicClient.getTransactionReceipt({ hash });
      return receipt.status === 'success' ? 'success' : 'reverted';
    } catch (error) {
      return 'pending';
    }
  }

  // Reward Distribution
  async distributeRewards(
    deliveryId: string,
    courierAddress: Address,
    baseReward: string,
    bonusReward?: string
  ): Promise<{ baseHash?: Hash; bonusHash?: Hash }> {
    const results: { baseHash?: Hash; bonusHash?: Hash } = {};

    try {
      // Mint base SHIP token reward
      if (baseReward && parseFloat(baseReward) > 0) {
        results.baseHash = await this.mintShipTokens(courierAddress, baseReward);
      }

      // Mint bonus reward if applicable
      if (bonusReward && parseFloat(bonusReward) > 0) {
        results.bonusHash = await this.mintShipTokens(courierAddress, bonusReward);
      }

      return results;
    } catch (error) {
      console.error('Error distributing rewards:', error);
      throw error;
    }
  }

  // Gas Estimation
  async estimateGas(
    contractAddress: Address,
    functionName: string,
    args: any[],
    value?: bigint
  ): Promise<bigint> {
    if (!this.walletClient) {
      throw new Error('Wallet not connected');
    }

    // This is a simplified gas estimation
    // In practice, you'd use the specific contract and function
    return await this.publicClient.estimateGas({
      account: (await this.walletClient.getAddresses())[0],
      to: contractAddress,
      value: value || 0n,
      data: '0x' // Would be encoded function call
    });
  }

  // Event Listening
  async watchEscrowEvents(deliveryId: string, callback: (event: any) => void) {
    // This would set up event listeners for escrow contract events
    // Implementation depends on your specific event handling needs
    console.log(`Watching events for delivery ${deliveryId}`);
  }
}

export const contractService = new ContractService();
export default contractService;
