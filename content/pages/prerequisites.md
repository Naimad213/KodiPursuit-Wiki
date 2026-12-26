KodiPursuit has a short list of requirements. Check each one before you install.

## Drivetrain

A **mecanum** drivetrain with four drive motors. No other drivetrain is supported.

## Position sensing

You need one of these two setups:

- A **goBILDA Pinpoint** odometry computer.
- **Two dead wheels** (one vertical, one horizontal) and the **Control Hub IMU**.

No other localizer is supported. You choose between them later with one line in `MyRobot`, so you do not need to decide before you install.

## Software

- **Android Studio.** KodiPursuit is used from an FTC project in Android Studio.
- **FTC SDK 12.**
- **KodiVisualizer.** Add [KodiVisualizer](kodivisualiser-constants.html) in `build.dependencies.gradle` to edit `KodiConfig` values live and watch your robot on the field.

**Next steps:** go to [Installation](installation.html).
