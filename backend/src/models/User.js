import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
 {
  wallet: {
   type: String,
   required: true,
   unique: true,
   lowercase: true
  },
  email: {
   type: String,
   required: true,
   unique: true
  },
  name: {
   type: String,
   required: true
  },
  tokenId: {
   type: Number
  },
  ipfsHash: {
   type: String
  },
  imageHash: {
   type: String
  },
  nftMinted: {
   type: Boolean,
   default: false
  },
  vestingCreated: {
   type: Boolean,
   default: false
  }
 },
 { timestamps: true }
);

export default mongoose.model('User', userSchema);
