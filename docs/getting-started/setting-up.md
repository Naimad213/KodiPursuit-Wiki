---
slug: /setting-up
title: Setting up your robot
sidebar_label: Setting up
description: "Name your motors and odometry on the Driver Station, then describe your robot once in MyRobot."
keywords: [robot configuration, MyRobot, odometry pods, hub orientation]
---

Setting up means two things: naming your hardware on the Driver Station, and describing your robot once in `MyRobot`.

## Name your hardware {/* #name-your-hardware */}

Open the Robot Configuration on the Driver Station and give every device a name. The names below are only examples. Whatever you choose here is what you type in `MyRobot`.

| Device | Example name | Notes |
|---|---|---|
| 4 drive motors | `frontLeft`, `frontRight`, `backLeft`, `backRight` | |
| goBILDA Pinpoint | `pinpoint` | I2C device "goBILDA Pinpoint Odometry Computer" |
| Vertical (forward) dead wheel | `verticalEncoder` | Configured as a **motor** on the port the pod's encoder cable is plugged into |
| Horizontal (strafe) dead wheel | `horizontalEncoder` | Same: a motor entry on its encoder port |
| Control Hub IMU | `imu` | The default; change it with `.imuName("...")` |

You need the Pinpoint row, or the two dead wheel rows and the IMU row. Not both.

:::tip[Worked when]

The Driver Station shows the configuration as active with no red devices.

:::

## Describe your robot {/* #describe-your-robot */}

Everything about your robot is declared once, at the top of `MyRobot`, as plain constants objects. Your autonomous and your tuner never repeat it:

```java
public static DriveConstants driveConstants = new DriveConstants()
        .frontLeft("frontLeft", false)          // configuration name, reversed?  (reversals come from tuner test 1)
        .frontRight("frontRight", true)
        .backLeft("backLeft", false)
        .backRight("backRight", true);

public static PinpointConstants pinpointConstants = new PinpointConstants()
        .hardwareMapName("pinpoint")
        .forwardPodX(-84)                       // pod offsets in mm, see below
        .strafePodY(-168);

public static TwoWheelConstants twoWheelConstants = new TwoWheelConstants()
        .verticalEncoder("verticalEncoder")
        .horizontalEncoder("horizontalEncoder")
        .hubOrientation(RevHubOrientationOnRobot.LogoFacingDirection.UP,        // which way the hub's logo faces
                RevHubOrientationOnRobot.UsbFacingDirection.FORWARD)            // which way its USB ports face
        .encoderDirections(false, false)        // flip one if it counts backwards (tuner test 2)
        .podOffsets(0, -120);                   // pod offsets in mm, see below

public static KodiRobot.Builder builder(HardwareMap hardwareMap, Telemetry telemetry) {
    setConstants();                             // your tuned numbers, see Tuning
    return new KodiRobot.Builder(hardwareMap, telemetry)
            .drive(driveConstants)
            .localizer(pinpointConstants);      // or .localizer(twoWheelConstants)
}
```

That last line is the **only** choice you make between a Pinpoint and two dead wheels. If a name is wrong, `build()` does **not** crash: every problem is listed on telemetry and the follower does nothing until you fix them.

### Option A: goBILDA Pinpoint {/* #option-a-gobilda-pinpoint */}

`forwardPodX` (sideways offset of the forward pod, positive = left) and `strafePodY` (forward/back offset of the strafe pod, positive = forward) are where the pods sit relative to the point the robot turns around, matching `GoBildaPinpointDriver.setOffsets(x, y)`. Measure them in millimetres from the centre of the robot.

The Pinpoint's own axes are X forward / Y left, while KodiPursuit uses X right / Y forward, so `forwardIsX` defaults to `true` and converts position **and** velocity. If you mounted the Pinpoint rotated 90 degrees (+X pointing right) and tuner test 2 says the axes are swapped, set `.forwardIsX(false)` on the constants.

### Option B: two dead wheels and the Control Hub IMU {/* #option-b-two-dead-wheels-and-the-control-hub-imu */}

- **Hub orientation** is how the Control Hub is mounted on your robot. The IMU gives the heading and the pods give distance. If the heading goes the wrong way during the localization check, the orientation is wrong. It has no safe default, so leaving it out is reported as a problem.
- **Encoder directions:** the vertical pod must count up when the robot drives forward, the horizontal pod when it strafes right.
- **Pod offsets** are the **forward pod's sideways offset (positive = right of centre)** and the **strafe pod's forward offset (positive = in front of centre)**, in millimetres. Leave them at 0 only if both pods sit exactly on the centre of rotation. Otherwise turning in place makes the pose drift.
- **Ticks per mm:** `KodiConfig.TICKS_PER_MM` starts at **0** (the robot reports it and will not localize until you set it). goBILDA 4-bar pod with a 32 mm wheel: 19.894. For another wheel use `ticksPerRev / (pi * wheelDiameterMm)`.

:::tip[Worked when]

`robot.isOk()` is true, or the Driver Station lists exactly what is wrong in plain words.

:::

**Next steps:** [tune your robot](./tuning.mdx) or learn how to [create a pose](../guide/creating-a-pose.md).
