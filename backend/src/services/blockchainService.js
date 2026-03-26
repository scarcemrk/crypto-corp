import { ethers } from 'ethers';

const getWallet = () => {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
  return new ethers.Wallet(process.env.PRIVATE_KEY, provider);
};

const NFT_ABI = [
  "function mintNft(address recipient, string calldata tokenURI) external"
];

const VESTING_ABI = [
  {
    name: 'createSchedule',
    type: 'function',
    inputs: [
      { name: 'beneficiary', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'releaseTime', type: 'uint256' }
    ],
    outputs: []
  }
];

export const mintNft = async (wallet, ipfsHash) => {
  const adminWallet = getWallet();
  const nftContract = new ethers.Contract(
    process.env.NFT_ADDRESS,
    NFT_ABI,
    adminWallet
  );

  const tx = await nftContract.mintNft(wallet, `ipfs://${ipfsHash}`);
  await tx.wait();
  return tx.hash;
};

export const createVestingSchedule = async (wallet, amount) => {
  const adminWallet = getWallet();
  const vestingContract = new ethers.Contract(
    process.env.VESTING_ADDRESS,
    VESTING_ABI,
    adminWallet
  );

  const parsedAmount = ethers.parseEther(amount.toString());
  const releaseTime = Math.floor(Date.now() / 1000) + 86400;

  const tx = await vestingContract.createSchedule(
    wallet,
    parsedAmount,
    releaseTime
  );

  await tx.wait();
  return tx.hash;
};