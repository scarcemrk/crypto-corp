// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract OrganizationToken is ERC20 {
    constructor(uint256 totalSupply) ERC20("CryptoCorp Token", "CCT") {
        _mint(msg.sender, totalSupply);
    }
}
