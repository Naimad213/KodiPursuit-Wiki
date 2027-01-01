---
slug: /teleop
title: TeleOp
description: "Field-centric driving with the same MyRobot: the TeleOpTemplate controls and the one call to use in your own TeleOp."
keywords: [FTC TeleOp, field-centric drive, mecanum]
---

`TeleOpTemplate` is manual driving for the same `MyRobot`. Copy it with the other templates (see [Installation](../getting-started/installation.md)), delete `@Disabled`, and select **Kodi TeleOp** on the Driver Station.

## Controls {/* #controls */}

On gamepad 1:

| Control | What it does |
|---|---|
| Left stick | Drives field-centric: forward is always the way the robot faced when odometry started. |
| Right stick X | Turns (right = clockwise). |
| Right bumper | The intake collects while held. |
| Left bumper | The intake ejects while held. |
| A, sticks at rest | Drives by itself back to (0, 0) facing 0. |
| Any stick while it drives itself | Cancels the path and gives you the robot back. |

Stick values under 0.1 count as 0. The drive back to the start needs tuned pursuit values. Manual driving does not.

## In your own TeleOp {/* #in-your-own-teleop */}

Manual driving is one call:

```java
bot.robot.driveFieldCentric(x, y, turn);
```

It does nothing while a path is running.

## Test the drive back to the start {/* #test-the-drive-back */}

Check this before you rely on the A button. Use tuned pursuit values and clear the floor, because the robot drives back without avoiding anything.

1. Mark the robot's position and direction on the floor with tape, then press Init and play. That spot is (0, 0) facing 0.
2. Drive somewhere else, let go of the sticks and press A.
3. Wait until `Auto driving` is false, then compare the robot with the mark.
4. Repeat 5 times from that position, then from several others.

| You see | What to adjust |
|---|---|
| Telemetry reads close to `0, 0, 0`, but the robot is off the mark | The position reading is wrong. Run tuner test 2, then check the pod offsets, and `TICKS_PER_MM` with two wheels. |
| It drives past the start, or swings back | Raise `vBr` / `hBr` (`rBr` for the heading), or lower `vV` / `hV` (`rV`). |
| It ends `FINISHED`, but not close enough | Lower `toleranceXY` / `toleranceR`, then check them with tuner test 10. |
| It ends `TIMED_OUT` | Raise `timeoutSec`, or `toleranceXY` / `toleranceR`. |

**Next steps:** read the [KodiPursuit states](./states.md) a path can end in.
