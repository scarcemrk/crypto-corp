import { ethers } from 'ethers';
import VestingEvent from '../models/VestingEvent.js';

const VESTING_ABI = [
  "event ScheduleCreated(address indexed beneficiary, uint256 amount, uint256 releaseTime)"
];

export const startIndexer = () => {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

  const vestingContract = new ethers.Contract(
    process.env.VESTING_ADDRESS,
    VESTING_ABI,
    provider
  );

  vestingContract.on('ScheduleCreated', async (beneficiary, amount, releaseTime, event) => {
    try {
      const txHash = event.log.transactionHash;
      const blockNumber = event.log.blockNumber;

      const exists = await VestingEvent.findOne({ txHash });
      if (exists) return;

      await VestingEvent.create({
        beneficiary: beneficiary.toLowerCase(),
        amount: amount.toString(),
        releaseTime: Number(releaseTime),
        txHash,
        blockNumber,
      });
    } catch (err) {
      console.error('Indexer error:', err.message);
    }
  });

  console.log('Vesting indexer started');
};