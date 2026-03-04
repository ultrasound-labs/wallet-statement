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

export async function getBalanceAtBlock(
  tokenAddress: string,
  accountAddress: string,
  blockNumber: number,
): Promise<bigint> {
  const result = await provider.callContract(
    {
      contractAddress: tokenAddress,
      entrypoint: 'balanceOf',
      calldata: CallData.compile({ account: accountAddress }),
    },
    blockNumber,
  );
  // balanceOf returns Uint256 as two felts: [low, high]
  const low = BigInt(result[0]);
  const high = BigInt(result[1]);
  return low + (high << 128n);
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
