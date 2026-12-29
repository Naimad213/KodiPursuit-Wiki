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

**Next steps:** read the [KodiPursuit states](./states.md) a path can end in.
