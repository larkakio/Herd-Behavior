// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {DailyCheckIn} from "../src/DailyCheckIn.sol";

contract DeployDailyCheckIn is Script {
    function run() external {
        vm.startBroadcast();
        DailyCheckIn deployed = new DailyCheckIn();
        console2.log("DailyCheckIn:", address(deployed));
        vm.stopBroadcast();
    }
}
