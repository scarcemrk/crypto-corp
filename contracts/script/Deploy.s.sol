// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {console2} from "forge-std/console2.sol";
import {OrganizationToken} from "../src/OrganizationToken.sol";
import {OrganizationNFT} from "../src/OrganizationNFT.sol";
import {VestingContract} from "../src/VestingContract.sol";

contract Deploy is Script {
    uint256 constant TOTAL_SUPPLY = 1_000_000 * 1e18;

    function run() external {
        uint256 deployerKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerKey);

        vm.startBroadcast(deployerKey);

        OrganizationToken token = new OrganizationToken(TOTAL_SUPPLY);
        OrganizationNFT nft = new OrganizationNFT();
        VestingContract vesting = new VestingContract(address(token));

        token.approve(address(vesting), TOTAL_SUPPLY);

        vm.stopBroadcast();

        console2.log("Token:  ", address(token));
        console2.log("NFT:    ", address(nft));
        console2.log("Vesting:", address(vesting));
        console2.log("Deployer:", deployer);
    }
}
