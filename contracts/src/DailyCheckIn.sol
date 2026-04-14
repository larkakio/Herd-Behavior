// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice One check-in per address per UTC calendar day. No ETH accepted.
/// @dev Stores `day + 1` so day 0 is distinguishable from "never checked in".
contract DailyCheckIn {
    error ValueNotZero();
    error AlreadyCheckedInToday();

    /// @dev 0 = never; else value is `calendarDay + 1`
    mapping(address => uint256) private lastDayPlusOne;

    event CheckedIn(address indexed user, uint256 day);

    function lastCheckDay(address user) external view returns (uint256) {
        uint256 v = lastDayPlusOne[user];
        return v == 0 ? 0 : v - 1;
    }

    function checkIn() external payable {
        if (msg.value != 0) revert ValueNotZero();
        uint256 day = block.timestamp / 1 days;
        uint256 stored = lastDayPlusOne[msg.sender];
        if (stored != 0 && stored - 1 == day) revert AlreadyCheckedInToday();
        lastDayPlusOne[msg.sender] = day + 1;
        emit CheckedIn(msg.sender, day);
    }
}
