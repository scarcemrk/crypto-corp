import axios from 'axios';

const IMAGE_URI = 'ipfs://bafybeibs3lf3re6yanzg2x6z6fhh73r6t2wjoir5dzz2jdvnnjjud2gvla';

export const uploadMetadata = async ({ name, wallet, email, tokenId }) => {
 try {
  const metadata = {
   pinataContent: {
    name: 'CryptoCorp Member Badge',
    description: 'Official membership badge for CryptoCorp users',
    image: IMAGE_URI,
    attributes: [
     { trait_type: 'Member Name', value: name },
     { trait_type: 'Wallet', value: wallet },
     { trait_type: 'Member Since', value: new Date().toISOString() },
     { trait_type: 'Organization', value: 'CryptoCorp' }
    ]
   },
   pinataMetadata: {
    name: `CryptoCorp-Member-${wallet}`
   }
  };

  const response = await axios.post(
   'https://api.pinata.cloud/pinning/pinJSONToIPFS',
   metadata,
   {
    headers: {
     'pinata_api_key': process.env.PINATA_API_KEY,
     'pinata_secret_api_key': process.env.PINATA_SECRET_KEY
    }
   }
  );

  return response.data.IpfsHash;
 } catch (error) {
  console.error('IPFS upload error:', error.message);
  throw error;
 }
};
