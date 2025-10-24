import { NextRequest, NextResponse } from 'next/server';
import { ethers } from 'ethers';

export async function POST(request: NextRequest) {
  try {
    const { hash } = await request.json();

    if (!hash || typeof hash !== 'string' || !/^[a-f0-9]{64}$/i.test(hash)) {
      return NextResponse.json(
        { error: 'Invalid hash provided (must be 64 hex characters)' },
        { status: 400 }
      );
    }

    const rpcUrl = process.env.SEPOLIA_RPC_URL;
    const privateKey = process.env.SEPOLIA_PRIVATE_KEY;

    if (!rpcUrl || !privateKey) {
      return NextResponse.json(
        { error: 'Blockchain configuration missing' },
        { status: 500 }
      );
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);

    // Create transaction with hash in data field
    const tx = await wallet.sendTransaction({
      to: wallet.address, // Self-transaction
      value: 0,
      data: '0x' + hash,
    });

    await tx.wait();

    // Determine explorer URL based on network
    let explorerUrl = '';
    const network = await provider.getNetwork();

    if (network.chainId === 11155111n) {
      explorerUrl = `https://sepolia.etherscan.io/tx/${tx.hash}`;
    } else if (network.chainId === 80002n) {
      explorerUrl = `https://amoy.polygonscan.com/tx/${tx.hash}`;
    } else {
      explorerUrl = `https://etherscan.io/tx/${tx.hash}`;
    }

    return NextResponse.json({
      txHash: tx.hash,
      explorerUrl,
      blockNumber: tx.blockNumber,
      timestamp: Date.now(),
    });
  } catch (error: any) {
    console.error('Blockchain anchor error:', error);
    return NextResponse.json(
      { error: 'Failed to anchor to blockchain', details: error.message },
      { status: 500 }
    );
  }
}
