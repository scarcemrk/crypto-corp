// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {OrganizationToken} from "../src/OrganizationToken.sol";
import {OrganizationNFT} from "../src/OrganizationNFT.sol";
import {VestingContract} from "../src/VestingContract.sol";

contract CorpTest is Test {
    OrganizationToken token;
    OrganizationNFT nft;
    VestingContract vesting;

    address owner = address(this);
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    uint256 constant TOTAL_SUPPLY = 1_000_000 * 1e18;
    uint256 constant VEST_AMOUNT = 1_000 * 1e18;

    function setUp() public {
        token = new OrganizationToken(TOTAL_SUPPLY);
        nft = new OrganizationNFT();
        vesting = new VestingContract(address(token));
        token.approve(address(vesting), TOTAL_SUPPLY);
    }

    // ─── ERC20 ───────────────────────────────────────────────

    function test_TokenTotalSupply() public view {
        assertEq(token.totalSupply(), TOTAL_SUPPLY);
    }

    function test_TokenMintedToDeployer() public view {
        assertEq(token.balanceOf(owner), TOTAL_SUPPLY);
    }

    function test_TokenMetadata() public view {
        assertEq(token.name(), "CryptoCorp Token");
        assertEq(token.symbol(), "CCT");
    }

    // ─── ERC721 ──────────────────────────────────────────────

    function test_MintNFT() public {
        nft.mintNft(alice, "ipfs://metadata1");
        assertEq(nft.ownerOf(0), alice);
        assertEq(nft.tokenURI(0), "ipfs://metadata1");
    }

    function test_MintNFTAutoIncrement() public {
        nft.mintNft(alice, "ipfs://metadata1");
        nft.mintNft(bob, "ipfs://metadata2");
        assertEq(nft.ownerOf(0), alice);
        assertEq(nft.ownerOf(1), bob);
    }

    function test_MintNFT_OnlyOwner() public {
        vm.prank(alice);
        vm.expectRevert();
        nft.mintNft(alice, "ipfs://metadata1");
    }

    // ─── Vesting ─────────────────────────────────────────────

    function test_CreateSchedule() public {
        uint256 releaseTime = block.timestamp + 1 days;
        vm.expectEmit(true, false, false, true);
        emit VestingContract.ScheduleCreated(alice, VEST_AMOUNT, releaseTime);
        vesting.createSchedule(alice, VEST_AMOUNT, releaseTime);

        assertEq(token.balanceOf(address(vesting)), VEST_AMOUNT);
    }

    function test_CreateSchedule_OnlyOwner() public {
        vm.prank(alice);
        vm.expectRevert();
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp + 1 days);
    }

    function test_CreateSchedule_InvalidReleaseTime() public {
        vm.expectRevert();
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp - 1);
    }

    function test_CreateSchedule_ZeroAmount() public {
        vm.expectRevert();
        vesting.createSchedule(alice, 0, block.timestamp + 1 days);
    }

    function test_CreateSchedule_ZeroAddress() public {
        vm.expectRevert();
        vesting.createSchedule(
            address(0),
            VEST_AMOUNT,
            block.timestamp + 1 days
        );
    }

    function test_Claim() public {
        uint256 releaseTime = block.timestamp + 1 days;
        vesting.createSchedule(alice, VEST_AMOUNT, releaseTime);

        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(alice);
        vesting.claim();

        assertEq(token.balanceOf(alice), VEST_AMOUNT);
        assertEq(token.balanceOf(address(vesting)), 0);
    }

    function test_Claim_BeforeRelease() public {
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp + 1 days);

        vm.prank(alice);
        vm.expectRevert("Nothing to claim");
        vesting.claim();
    }

    function test_Claim_Twice() public {
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp + 1 days);
        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(alice);
        vesting.claim();

        vm.prank(alice);
        vm.expectRevert("Nothing to claim");
        vesting.claim();
    }

    function test_Claim_MultipleSchedules() public {
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp + 1 days);
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp + 2 days);

        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(alice);
        vesting.claim();

        assertEq(token.balanceOf(alice), VEST_AMOUNT);

        vm.warp(block.timestamp + 1 days);

        vm.prank(alice);
        vesting.claim();

        assertEq(token.balanceOf(alice), VEST_AMOUNT * 2);
    }

    function test_Claim_OnlyBeneficiary() public {
        vesting.createSchedule(alice, VEST_AMOUNT, block.timestamp + 1 days);
        vm.warp(block.timestamp + 1 days + 1);

        vm.prank(bob);
        vm.expectRevert("Nothing to claim");
        vesting.claim();
    }
}
