// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {DailyCheckIn} from "../src/DailyCheckIn.sol";

contract DailyCheckInTest is Test {
    DailyCheckIn internal c;
    address internal alice = address(0xA11ce);

    function setUp() public {
        c = new DailyCheckIn();
    }

    function test_checkIn_happy() public {
        vm.prank(alice);
        vm.expectEmit(true, true, true, true);
        emit DailyCheckIn.CheckedIn(alice, block.timestamp / 1 days);
        c.checkIn();
        assertEq(c.lastCheckDay(alice), block.timestamp / 1 days);
    }

    function test_RevertWhen_doubleSameDay() public {
        vm.startPrank(alice);
        c.checkIn();
        vm.expectRevert(DailyCheckIn.AlreadyCheckedInToday.selector);
        c.checkIn();
        vm.stopPrank();
    }

    function test_checkIn_nextDay() public {
        vm.prank(alice);
        c.checkIn();
        uint256 nextMidnight = ((block.timestamp / 1 days) + 1) * 1 days;
        vm.warp(nextMidnight);
        vm.prank(alice);
        c.checkIn();
        assertEq(c.lastCheckDay(alice), block.timestamp / 1 days);
    }

    function test_RevertWhen_valueSent() public {
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        vm.expectRevert(DailyCheckIn.ValueNotZero.selector);
        c.checkIn{value: 1 wei}();
    }
}
