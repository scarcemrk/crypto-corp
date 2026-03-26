import VestingEvent from '../models/VestingEvent.js';

export const getVestingByWallet = async (req, res) => {
 const { wallet } = req.params;

 try {
  const vesting = await VestingEvent.findOne({
   beneficiary: wallet.toLowerCase()
  });

  if (!vesting) {
   return res.status(404).json({ error: 'No vesting found for wallet' });
  }

  res.status(200).json({ success: true, vesting });
 } catch (error) {
  console.error('Get vesting error:', error.message);
  res.status(500).json({ error: error.message });
 }
};

export const getTotalVested = async (req, res) => {
 try {
  const result = await VestingEvent.aggregate([
   {
    $group: {
     _id: null,
     totalAmount: {
      $sum: { $toDecimal: '$amount' }
     },
     count: { $sum: 1 }
    }
   }
  ]);

  const { totalAmount, count } = result[0] || { totalAmount: 0, count: 0 };

  res.status(200).json({
   success: true,
   totalAmount: totalAmount.toString(),
   count
  });
 } catch (error) {
  console.error('Get total vested error:', error.message);
  res.status(500).json({ error: error.message });
 }
};
