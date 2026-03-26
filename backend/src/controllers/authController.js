import User from '../models/User.js';
import { uploadMetadata } from '../services/ipfsService.js';
import { mintNft, createVestingSchedule } from '../services/blockchainService.js';

export const signup = async (req, res) => {
 const { wallet, email, name, tokenId } = req.body;

 try {
  // Step 1: Save user to MongoDB
  const user = new User({
   wallet: wallet.toLowerCase(),
   email,
   name,
   tokenId
  });
  await user.save();

  try {
   // Step 2: Upload metadata to IPFS
   const ipfsHash = await uploadMetadata({
    name,
    wallet: wallet.toLowerCase(),
    email,
    tokenId
   });
   user.ipfsHash = ipfsHash;
   await user.save();

   try {
    // Step 3: Mint NFT
    const nftTxHash = await mintNft(wallet, ipfsHash);
    user.nftMinted = true;
    await user.save();

    try {
     // Step 4: Create vesting schedule
     const vestingTxHash = await createVestingSchedule(wallet, '1000');
     user.vestingCreated = true;
     await user.save();

     res.status(201).json({
      success: true,
      user,
      nftTxHash,
      vestingTxHash
     });
    } catch (error) {
     console.error('Vesting creation failed:', error.message);
     await User.deleteOne({ wallet: wallet.toLowerCase() });
     throw error;
    }
   } catch (error) {
    console.error('NFT mint failed:', error.message);
    await User.deleteOne({ wallet: wallet.toLowerCase() });
    throw error;
   }
  } catch (error) {
   console.error('IPFS upload failed:', error.message);
   await User.deleteOne({ wallet: wallet.toLowerCase() });
   throw error;
  }
 } catch (error) {
  console.error('Signup error:', error.message);
  res.status(500).json({ error: error.message });
 }
};

export const login = async (req, res) => {
 const { wallet } = req.body;

 try {
  const user = await User.findOne({ wallet: wallet.toLowerCase() });

  if (!user) {
   return res.status(404).json({ error: 'User not found' });
  }

  res.status(200).json({ success: true, user });
 } catch (error) {
  console.error('Login error:', error.message);
  res.status(500).json({ error: error.message });
 }
};
