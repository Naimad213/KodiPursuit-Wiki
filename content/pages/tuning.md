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

## The ten tests

| # | Test | What to do / what it checks |
|---|---|---|
| **1** | **Motor directions** | Hold **Y / B / X / A** for front-left / front-right / back-left / back-right (0.3 power, so lift the robot). Telemetry shows each motor's power and current in amps. Flip `reversed` in `DriveConstants` for any wheel that spins backwards. With no button held, the sticks drive the robot. |
| **2** | **Localization check** | Push the robot forward, right, and counter-clockwise by hand. Confirms `+Y` = forward, `+X` = right, and CCW = heading up, and names the fix (`.forwardIsX(...)`, `.encoderDirections(...)`, or `.hubOrientation(...)`). |
| **3** | **Forward speed** | Drives forward and prints overshoot, cross-track drift, final error, and time, with plain advice (`vV`, `vA`, `vBr`). |
| **4** | **Strafe speed** | Drives sideways and prints `hV`, `hA`, `hBr` advice. |
| **5** | **Heading** | Turns 90° and prints `rV`, `rA`, `rBr` advice. |
| **6** | **Square + heading** | Press 1 drives a 600 mm square finishing turned 90° left; Press 2 turns 90° right back to your starting heading in the same quadrant (`targetR`, `targetT`). |
| **7** | **Glide calibration** | Coasts to a stop and suggests `glideDecelFwd` and `glideDecelStrafe` (`mm/s^2`). |
| **8** | **Self-check** | Runs pure-JVM sanity checks (no robot movement). |
| **9** | **Kalman velocity** | Streams live `rawSpeed` vs `filteredSpeed` so you can tune `kalmanQ` and `kalmanR`. |
| **10** | **Tolerance check** | Hops 400 mm forward + 45° and returns on the next press, measuring final error and settle time once the robot stops (`toleranceXY`, `toleranceR`). |

## Starter values

Set safe starter values in [KodiVisualizer](kodivisualiser-constants.html) under `KodiConfig`, then raise them one at a time:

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

Live edits are lost when the robot app restarts. Put your final values in `MyRobot.setConstants()` (which `MyRobot.builder(...)` calls automatically for your autonomous, TeleOp, and tuner), or keep every constant in one `PursuitConstants` class:

```java
package org.firstinspires.ftc.teamcode;

import com.kodivisualizer.Config;
import org.firstinspires.ftc.teamcode.kodi.utils.KodiConfig;

@Config
public final class PursuitConstants {

    private PursuitConstants() {}

    // 1. Strafe / Horizontal axis (X: +right)
    public static double hV  = 0.80;   // Max strafe power [0..1]
    public static double hA  = 0.80;   // Strafe acceleration ramp (power/s)
    public static double hBr = 200.0;  // Strafe arctan brake distance (mm)

    // 2. Forward / Vertical axis (Y: +forward)
    public static double vV  = 0.76;   // Max forward power [0..1]
    public static double vA  = 0.76;   // Forward acceleration ramp (power/s)
    public static double vBr = 320.0;  // Forward arctan brake distance (mm)

    // 3. Rotation / Heading axis (Theta: +CCW)
    public static double rV  = 1.00;   // Max turn power [0..1]
    public static double rA  = 1.00;   // Turn acceleration ramp (power/s)
    public static double rBr = 190.0;  // Turn arctan brake distance (deg)

    // 4. Tolerances & Pure Pursuit Lookahead
    public static double toleranceXY = 35.0;  // Arrival distance threshold (mm)
    public static double toleranceR  = 5.0;   // Arrival heading threshold (deg)
    public static double targetR     = 250.0; // Base lookahead & pass-through radius (mm)
    public static double targetT     = 1.8;   // Cross-track lookahead gain (keep >= 1.5)

    // 5. Safety Timeout
    public static double timeoutSec  = 6.0;   // Per-waypoint timeout in seconds (0 = disabled)

    // 6. Kalman Velocity Filter (active only when BOTH > 0)
    public static double kalmanQ = 0.10;      // Process noise (higher = reacts faster)
    public static double kalmanR = 1.00;      // Measurement noise (higher = smoother)

    // 7. Glide / Coast Prediction (for bot.near(...) early mechanism triggers)
    public static double glideDecelFwd    = 2000.0; // Forward coast deceleration (mm/s^2; 0 = off)
    public static double glideDecelStrafe = 3000.0; // Strafe coast deceleration (mm/s^2; 0 = off)

    // 8. Two-Wheel Odometry Scale (leave 0 if using goBILDA Pinpoint)
    public static double ticksPerMm = 0.0;    // e.g. 19.894 for goBILDA 4-bar 32 mm pod

    public static void apply() {
        KodiConfig.setPursuitConstants(
                hV, hA, hBr,
                vV, vA, vBr,
                rV, rA, rBr
        );
        KodiConfig.setTolerance(toleranceXY, toleranceR, targetR, targetT);
        KodiConfig.timeoutSec       = timeoutSec;
        KodiConfig.kalmanQ          = kalmanQ;
        KodiConfig.kalmanR          = kalmanR;
        KodiConfig.glideDecelFwd    = glideDecelFwd;
        KodiConfig.glideDecelStrafe = glideDecelStrafe;
        if (ticksPerMm > 0) {
            KodiConfig.TICKS_PER_MM = ticksPerMm;
        }
    }
}
```

Then inside `MyRobot.java`:

```java
public static void setConstants() {
    PursuitConstants.apply();
}
```

> **Note during live tuning:** `KodiConfig` is already marked with `@Config` in KodiVisualizer, and the follower reads `KodiConfig` every 10 ms while a path runs. Because `MyRobot.builder(...)` calls `setConstants()` every time you press **Init**, `PursuitConstants.apply()` overwrites `KodiConfig` at the next init. While tuning live between runs without redeploying, either edit **`KodiConfig`** in the **Config** tab (and comment out `PursuitConstants.apply()` until you finish tuning) or edit **`PursuitConstants`** before pressing **Init**, then paste your final numbers into `PursuitConstants.java` so they survive robot restarts.

**Next steps:** learn how to [create a pose](creating-a-pose.html).
