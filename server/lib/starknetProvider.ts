import { RpcProvider, CallData } from 'starknet';

const provider = new RpcProvider({
  nodeUrl: 'https://rpc.starknet.lava.build',
});

export async function getBlockByNumber(blockNumber: number) {
  return provider.getBlock(blockNumber);
}

export async function getLatestBlock() {
  return provider.getBlock('latest');
}

async function callBalanceOf(
  tokenAddress: string,
  accountAddress: string,
  blockNumber: number,
  entrypoint: string,
): Promise<bigint> {
  const result = await provider.callContract(
    {
      contractAddress: tokenAddress,
      entrypoint,
      calldata: CallData.compile({ account: accountAddress }),
    },
    blockNumber,
  );
  const low = BigInt(result[0]);
  const high = BigInt(result[1]);
  return low + (high << 128n);
}

export async function getBalanceAtBlock(
  tokenAddress: string,
  accountAddress: string,
  blockNumber: number,
): Promise<bigint> {
  // Try camelCase first (ERC20), fall back to snake_case (Cairo native)
  try {
    return await callBalanceOf(tokenAddress, accountAddress, blockNumber, 'balanceOf');
  } catch {
    return await callBalanceOf(tokenAddress, accountAddress, blockNumber, 'balance_of');
  }
}

export async function convertToAssets(
  vTokenAddress: string,
  shares: bigint,
  blockNumber: number,
): Promise<bigint> {
  const result = await provider.callContract(
    {
      contractAddress: vTokenAddress,
      entrypoint: 'convert_to_assets',
      calldata: CallData.compile({
        shares: { low: (shares & ((1n << 128n) - 1n)).toString(), high: (shares >> 128n).toString() },
      }),
    },
    blockNumber,
  );
  const low = BigInt(result[0]);
  const high = BigInt(result[1]);
  return low + (high << 128n);
}

export { provider };
