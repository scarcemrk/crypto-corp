// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {
    ERC721URIStorage
} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract OrganizationNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    event NFTMinted(address indexed recipient, uint256 tokenId);

    constructor() ERC721("CryptoCorp NFT", "CCNFT") Ownable(msg.sender) {}

    function mintNft(
        address recipient,
        string calldata tokenURI
    ) external onlyOwner {
        uint256 tokenId = _nextTokenId;
        _nextTokenId = tokenId + 1;

        _mint(recipient, tokenId);
        _setTokenURI(tokenId, tokenURI);
        emit NFTMinted(recipient, tokenId);
    }
}
