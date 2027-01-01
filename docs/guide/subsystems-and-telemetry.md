---
slug: /subsystems-and-telemetry
title: Subsystems, telemetry and safety
sidebar_label: Subsystems and telemetry
description: "Write mechanisms as subsystems, pick a motor power tier, send telemetry at 10 Hz and know what stops the robot."
keywords: [FTC subsystem, telemetry, brownout, emergency stop]
---

`KodiRobot` coordinates your mechanisms, battery power, telemetry, and emergency shutdown in one loop.

## Write a subsystem {/* #write-a-subsystem */}

Extend `KodiSubsystem` for each mechanism and give it a unique `subsystemId()` from `0` to `15` (lowest runs first in the `Scheduler`):

```java
public final class Intake extends KodiSubsystem {
    private final KodiMotor motor;
    private double targetPower = 0;

    public Intake(KodiRobot robot) {
        motor = robot.motor(RobotConfig.HardwareNames.INTAKE,
                RobotConfig.IntakeConstants.REVERSED,
                MotorTier.AUXILIARY);
    }

    @Override public int subsystemId() { return 0; }
    public void collect() { targetPower = RobotConfig.IntakeConstants.COLLECT_POWER; }
    public void stop() { targetPower = 0; }

    @Override public void writeActuators() { motor.setPower(targetPower); }
}
```

This sample is shortened. The real `Intake` sets the power in `compute(dt)` and calls `motor.flush(dt)` in `writeActuators()`.

Register subsystems once with `robot.add(intake)` in `MyRobot`. Each `robot.update()` ticks `Scheduler` at most every 5 ms in three deterministic phases across all subsystems: `readSensors(dt)`, `compute(dt)`, and `writeActuators()`. If a subsystem throws, the rest keep running, and the error shows on telemetry as `Subsystem errors: ...`. For pure-JVM unit tests without hardware, use `KodiMotor.detached()`.

### Power tiers (`MotorTier`) {/* #power-tiers-motortier */}

`PowerBudgeter` scales motor power based on battery voltage and `MotorTier`:

| Tier | Behaviour under voltage sag |
|---|---|
| `CRITICAL` | Voltage-compensated (`12.0 / max(V_batt, 9.0)`), never shed. |
| `DRIVETRAIN` | Scales smoothly below `10.6 V` down to `0.55` during brownout. |
| `AUXILIARY` | Sheds to `0` below `9.6 V`, recovers at `10.2 V`. |

## Telemetry at 10 Hz {/* #telemetry-at-10-hz */}

Driver Station telemetry is slow, so `bot.update()` sends none and keeps the loop fast. When you want it, for testing or debugging, call `bot.updateWithTelemetry()`, or pass your own lines to `bot.update(myLines)`. Either way it goes out at most 10 times a second:

```java
Runnable myLines = () -> {                       // make it once, before the loop
    bot.robot.addInt("Pieces", 3);
    bot.robot.addDouble("Speed (mm/s)", bot.robot.speed(), 0);   // value, number of decimals
    bot.robot.addData("Intake", bot.intake.getPower());
};

while (opModeIsActive()) {
    bot.update(myLines);                         // runs myLines only when a 100 ms frame is due
}
```

In `initLoop()`, `robot.initLoop()` prints localization status, any `NOT TUNED` fields, and setup problems at 10 Hz.

## Safety {/* #safety */}

- **Lenient by default:** `KodiRobot.Builder` collects missing devices or bad arguments and lists them on telemetry while returning a safe no-op follower (`NullPursuit`). Call `.strict()` on the builder to throw `KodiConfigException` instead.
- **`emergencyStop()`:** Kills the active path, locks out future `execute()` calls, stops the drive, zeroes every `KodiMotor`, and blocks `robot.update()`.
- **`OpModeGuard`:** Automatically runs `shutdown()` if the OpMode ends via the Stop button, lost connection, or an uncaught exception.

**Next steps:** change values live in [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md).
