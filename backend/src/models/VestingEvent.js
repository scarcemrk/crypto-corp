import mongoose from 'mongoose';

const vestingEventSchema = new mongoose.Schema(
 {
  beneficiary: {
   type: String,
   required: true,
   lowercase: true
  },
  amount: {
   type: String,
   required: true
  },
  releaseTime: {
   type: Number,
   required: true
  },
  txHash: {
   type: String,
   required: true,
   unique: true
  },
  blockNumber: {
   type: Number,
   required: true
  }
 },
 { timestamps: true }
);

export default mongoose.model('VestingEvent', vestingEventSchema);
