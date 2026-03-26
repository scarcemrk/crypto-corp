// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {
    ReentrancyGuard
} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {
    SafeERC20
} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract VestingContract is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    struct Schedule {
        uint256 amount;
        uint256 releaseTime;
        bool claimed;
    }

    IERC20 public immutable TOKEN;
    mapping(address => Schedule[]) public schedules;

    event ScheduleCreated(
        address indexed beneficiary,
        uint256 amount,
        uint256 releaseTime
    );
    event TokensClaimed(address indexed user, uint256 amount);

    constructor(address tokenAddress) Ownable(msg.sender) {
        require(tokenAddress != address(0), "Invalid token");
        TOKEN = IERC20(tokenAddress);
    }

    function createSchedule(
        address beneficiary,
        uint256 amount,
        uint256 releaseTime
    ) external onlyOwner {
        require(beneficiary != address(0), "Invalid beneficiary");
        require(amount > 0, "Invalid amount");
        require(releaseTime > block.timestamp, "Invalid release time");

        TOKEN.safeTransferFrom(msg.sender, address(this), amount);
        schedules[beneficiary].push(
            Schedule({amount: amount, releaseTime: releaseTime, claimed: false})
        );

        emit ScheduleCreated(beneficiary, amount, releaseTime);
    }

    function claim() external nonReentrant {
        Schedule[] storage userSchedules = schedules[msg.sender];
        uint256 len = userSchedules.length;
        uint256 claimAmount;

        for (uint256 i = 0; i < len; ++i) {
            Schedule storage schedule = userSchedules[i];
            if (!schedule.claimed && schedule.releaseTime <= block.timestamp) {
                schedule.claimed = true;
                claimAmount += schedule.amount;
            }
        }

        require(claimAmount > 0, "Nothing to claim");
        TOKEN.safeTransfer(msg.sender, claimAmount);
        emit TokensClaimed(msg.sender, claimAmount);
    }

    function getSchedules(
        address user
    ) external view returns (Schedule[] memory) {
        return schedules[user];
    }

    function getClaimableAmount(address user) external view returns (uint256) {
        Schedule[] storage userSchedules = schedules[user];
        uint256 len = userSchedules.length;
        uint256 claimAmount;

        for (uint256 i = 0; i < len; ++i) {
            Schedule storage schedule = userSchedules[i];
            if (!schedule.claimed && schedule.releaseTime <= block.timestamp) {
                claimAmount += schedule.amount;
            }
        }

        return claimAmount;
    }
}
