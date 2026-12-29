---
slug: /prerequisites
title: Prerequisites
description: "What you need before you install KodiPursuit: a mecanum drivetrain, a goBILDA Pinpoint or two dead wheels, Android Studio and FTC SDK 12."
keywords: [mecanum, goBILDA Pinpoint, dead wheels, FTC SDK 12]
---

KodiPursuit has a short list of requirements. Check each one before you install.

## Drivetrain {/* #drivetrain */}

A **mecanum** drivetrain with four drive motors. No other drivetrain is supported.

## Position sensing {/* #position-sensing */}

You need one of these two setups:

- A **goBILDA Pinpoint** odometry computer.
- **Two dead wheels** (one vertical, one horizontal) and the **Control Hub IMU**.

No other localizer is supported. You choose between them later with one line in `MyRobot`, so you do not need to decide before you install.

## Software {/* #software */}

- **Android Studio.** KodiPursuit is used from an FTC project in Android Studio.
- **FTC SDK 12.**
- **KodiVisualizer.** Add [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md) in `build.dependencies.gradle` to edit `KodiConfig` values live and watch your robot on the field.

**Next steps:** go to [Installation](./installation.md).
