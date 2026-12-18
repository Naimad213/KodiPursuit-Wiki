**Every pursuit value starts at 0 on purpose** (`hV`, `hA`, `vV`, `vA`, `rV`, `rA`, `targetR`, `targetT`, `toleranceXY`, `toleranceR`). Until all ten are above 0, the follower refuses to drive, ends immediately with `NOT_TUNED`, and lists the missing values on telemetry.

## Run the tuner

`TunerTemplate` extends `KodiTuner` and builds the robot from `MyRobot.builder(hardwareMap, telemetry)`. Remove `@Disabled`, select **Kodi Tuner** on the Driver Station, and use **Gamepad 1**:

| Control | Action |
|---|---|
| `D-pad Up / Down` | Choose a test |
| `A` | Start the selected test |
| `BACK` | Return to the menu |
| `START` | Emergency stop (kills the path, zeroes every motor, ends the OpMode) |

Bind your gamepads during init before pressing Start (note that `START + A` binds Gamepad 1 in the FTC SDK, so don't press `START` once running unless you mean to stop).

## The nine tests

| # | Test | What to do / what it checks |
|---|---|---|
| **1** | **Motor directions** | Spins each wheel one at a time. Flip `reversed` in `DriveConstants` for any wheel that spins backwards. |
| **2** | **Localization check** | Push the robot forward, right, and counter-clockwise by hand. Confirms `+Y` = forward, `+X` = right, and CCW = heading up, and names the fix (`.forwardIsX(...)`, `.encoderDirections(...)`, or `.hubOrientation(...)`). |
| **3** | **Forward speed** | Drives forward and prints overshoot, cross-track drift, and time, with plain advice (`vV`, `vA`, `vBr`). |
| **4** | **Strafe speed** | Drives sideways and prints `hV`, `hA`, `hBr` advice. |
| **5** | **Heading** | Turns 90° and prints `rV`, `rA`, `rBr` advice. |
| **6** | **Square + heading** | Drives a 600 mm square finishing turned 90° to tune `targetR` and `targetT`. |
| **7** | **Glide calibration** | Coasts to a stop and suggests `glideDecelFwd` and `glideDecelStrafe` (`mm/s^2`). |
| **8** | **Self-check** | Runs pure-JVM sanity checks (no robot movement). |
| **9** | **Kalman velocity** | Streams live `rawSpeed` vs `filteredSpeed` so you can tune `kalmanQ` and `kalmanR`. |

## Starter values

Set safe starter values in [KodiVisualizer](kodivisualiser-constants.html) (or FTC Dashboard) under `KodiConfig`, then raise them one at a time:

| Parameter | Starter | Typical mid-size robot | What it controls |
|---|---|---|---|
| `vV`, `hV`, `rV` | `0.2` | `0.7`, `0.7`, `0.3` | Max power per axis `[0..1]` |
| `vA`, `hA`, `rA` | `0.5` | `1.0`, `1.0`, `0.5` | Acceleration ramp (`power/s`) |
| `vBr`, `hBr`, `rBr` | `300`, `300`, `30` | `300`, `300`, `30` | Arctan brake distance (`mm`, `deg`) |
| `targetR`, `targetT` | `250`, `2.0` | `350`, `1.5` | Lookahead radius (`mm`) and cross-track gain |
| `toleranceXY`, `toleranceR` | `30`, `3` | `30`, `3` | Precision arrival threshold (`mm`, `deg`) |
| `timeoutSec` | `0` | `10` | Per-waypoint timeout (`0` disables) |
| `kalmanQ`, `kalmanR` | `0`, `0` | `0.1`, `1.0` | Velocity filter noise (active when both `> 0`) |
| `glideDecelFwd`, `glideDecelStrafe` | `0`, `0` | `2000`, `3000` | Coast deceleration (`mm/s^2`; `0` = predicted stop equals current pose) |

## Save your numbers in code

Live edits are lost when the robot app restarts. Copy your final values into the top of your OpMode (or `MyRobot`):

```java
KodiConfig.setPursuitConstants(
        0.7, 1.0, 300,   // hV, hA, hBr
        0.7, 1.0, 300,   // vV, vA, vBr
        0.3, 0.5, 30);   // rV, rA, rBr
KodiConfig.setTolerance(30, 3, 350, 1.5);   // toleranceXY, toleranceR, targetR, targetT
KodiConfig.timeoutSec = 10;
KodiConfig.kalmanQ = 0.1;
KodiConfig.kalmanR = 1.0;
KodiConfig.glideDecelFwd = 2000;
KodiConfig.glideDecelStrafe = 3000;
```

If you use two dead wheels, also set `KodiConfig.TICKS_PER_MM = 19.894;` (or `ticksPerRev / (pi * wheelDiameterMm)`).

**Next steps:** learn how to [create a pose](creating-a-pose.html).
