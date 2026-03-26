export const TOKEN_ADDRESS =
 process.env.NEXT_PUBLIC_TOKEN_ADDRESS ?? "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const NFT_ADDRESS =
 process.env.NEXT_PUBLIC_NFT_ADDRESS ?? "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
export const VESTING_ADDRESS =
 process.env.NEXT_PUBLIC_VESTING_ADDRESS ?? "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

export const VESTING_ABI = [
 "function claim() external",
 "function schedules(address, uint256) view returns (uint256, uint256, bool)",
];
