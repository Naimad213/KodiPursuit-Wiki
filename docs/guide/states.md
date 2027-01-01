---
slug: /states
title: KodiPursuit states
description: "What each PathStatus means, how to read it with kodiPursuit.status(), and what to do for each way a path can end."
keywords: [PathStatus, NOT_TUNED, TIMED_OUT]
---

`kodiPursuit.status()` tells you how a path is going, or how it ended. It returns a `PathStatus`, one of these seven states:

| State | What it means |
|---|---|
| `IDLE` | Nothing has been started yet. |
| `RUNNING` | A path is being followed. |
| `FINISHED` | The robot reached the last waypoint. This is the good ending. |
| `TIMED_OUT` | A waypoint took longer than `timeoutSec`, so the path stopped. |
| `LOCALIZATION_LOST` | The robot's position became unreadable, or no new one came for about 250 ms, so the motors were stopped. |
| `KILLED` | The path was stopped with `kill()`, or by an error. |
| `NOT_TUNED` | A pursuit value that must be above 0 is still 0, so the robot refused to move. |

## Read the state {/* #read-the-state */}

```java
while (opModeIsActive() && bot.kodiPursuit.busy()) {
    bot.update();
}

if (bot.kodiPursuit.status() == PathStatus.FINISHED) {
    // arrived: start the next step
}
```

`busy()` is true while a path runs. `finished()` is the opposite: nothing is running, whatever the reason. Use `status()` when you need the reason.

## What to do for each ending {/* #what-to-do-for-each-ending */}

- `FINISHED`: carry on.
- `TIMED_OUT`: raise `timeoutSec` or `toleranceXY`, or check why the robot got stuck. See [Troubleshooting](../troubleshooting.md).
- `LOCALIZATION_LOST`: the odometry thread died or the Pinpoint was lost, and the follower stopped the motors.
- `NOT_TUNED`: set the values the Driver Station lists above 0 in KodiVisualizer under `KodiConfig`.
- `KILLED`: someone called `kill()`, or an error ended the path. `kodiPursuit.printTelemetry()` shows the error on telemetry (and `KodiPathing.getLastError()` holds it if you cast `bot.kodiPursuit`).

**Next steps:** change those values live in [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md).
