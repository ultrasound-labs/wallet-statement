import { provider } from './starknetProvider.js';

// Starknet mainnet genesis approximate values
const GENESIS_TIMESTAMP = 1637069048; // Nov 16, 2021
const GENESIS_BLOCK = 0;

export async function findBlockByDate(targetDate: Date): Promise<{
  blockNumber: number;
  timestamp: number;
}> {
  const targetTimestamp = Math.floor(targetDate.getTime() / 1000);

  const latestBlock = await provider.getBlock('latest');
  const latestNumber = latestBlock.block_number;
  const latestTimestamp = latestBlock.timestamp;

  // If target is after latest block, return latest
  if (targetTimestamp >= latestTimestamp) {
    return {
      blockNumber: latestNumber,
      timestamp: latestTimestamp,
    };
  }

  // If target is before genesis, return genesis
  if (targetTimestamp <= GENESIS_TIMESTAMP) {
    return { blockNumber: GENESIS_BLOCK, timestamp: GENESIS_TIMESTAMP };
  }

  // Use interpolation to estimate a good starting midpoint
  const timeRange = latestTimestamp - GENESIS_TIMESTAMP;
  const blockRange = latestNumber - GENESIS_BLOCK;
  const timeOffset = targetTimestamp - GENESIS_TIMESTAMP;
  const estimatedBlock = Math.floor(
    GENESIS_BLOCK + (timeOffset / timeRange) * blockRange,
  );

  let low = GENESIS_BLOCK;
  let high = latestNumber;

  // Start search near the estimate to reduce iterations
  const margin = Math.floor(blockRange * 0.01); // 1% margin
  low = Math.max(GENESIS_BLOCK, estimatedBlock - margin);
  high = Math.min(latestNumber, estimatedBlock + margin);

  // Verify bounds are valid — expand if needed
  let lowBlock = await provider.getBlock(low);
  if (lowBlock.timestamp > targetTimestamp) {
    low = GENESIS_BLOCK;
  }
  let highBlock = await provider.getBlock(high);
  if (highBlock.timestamp <= targetTimestamp) {
    high = latestNumber;
  }

  // Binary search for the last block with timestamp <= target
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2);
    const block = await provider.getBlock(mid);

    if (block.timestamp <= targetTimestamp) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  const finalBlock = await provider.getBlock(low);
  return {
    blockNumber: finalBlock.block_number,
    timestamp: finalBlock.timestamp,
  };
}
