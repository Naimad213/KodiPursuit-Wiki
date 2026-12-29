---
slug: /introduction
title: Introduction
description: "KodiPursuit is a pure-pursuit path follower for FTC robots with a mecanum drivetrain. See how it drives, how it slows down and what it works with."
keywords: [pure pursuit, FTC library, path follower]
---

KodiPursuit is a pure-pursuit path follower for FTC robots, built to be easy to read and quick to tune. You describe your hardware once, run one tuner OpMode, and drive.

:::note[Units]

**Units everywhere: millimetres and degrees.** Heading is counter-clockwise positive, 0 to 360. At heading 0: **+X is the robot's right, +Y is forward.** The robot starts an OpMode at (0, 0) facing 0.

:::

## How it drives {/* #how-it-drives */}

Your path is a list of waypoints joined by straight lines. It uses no splines or curved paths: the follower only needs the direction of the line between each pair of waypoints.

Every 10 ms the follower does three things:

- It finds the closest point on the current line.
- It aims at a lookahead point a little further along that line. The farther the robot is from the line, the longer the lookahead, which pulls it back faster.
- It turns that aim into wheel power.

## How it slows down {/* #how-it-slows-down */}

Each axis (forward, strafe, rotation) has its own motion profile. Power ramps up at a set acceleration to a top speed. Inside the brake distance, the power follows an arctan curve down to zero. The arctan curve is smooth, so the robot eases into its target and does not cut its power at the last moment.

## What it works with {/* #what-it-works-with */}

- A mecanum drivetrain.
- A goBILDA Pinpoint, or two dead wheels and the Control Hub IMU.
- Android Studio, on FTC SDK 12.

Nothing in the library sleeps. The follower and the odometry run from timers, and your OpMode loops never call `sleep()`.

**Next steps:** read the [Prerequisites](./prerequisites.md) before you start.

## Credits and contact {/* #credits-and-contact */}

- The pure-pursuit foundation is adapted from the architecture by Soiu Cristian-Ionut ([@xKristee29](https://github.com/xKristee29)) in [KodiFTC2025-2026](https://github.com/xKristee29/KodiFTC2025-2026).
- Pedro Pathing inspired the tuning style (one OpMode with a menu of tests that tells you what to change) and the idea of declaring your drivetrain and localizer once as plain constants objects. No Pedro code is used.
- goBILDA made the Pinpoint odometry computer. The library uses the driver that ships with the FTC SDK.
- Kodikas Robotics, FTC team #24032: contact@kodikas.site, Instagram team_kodikas, Facebook Kodikas Robotics.
