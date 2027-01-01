---
slug: /autonomous-usage
title: Autonomous usage
description: "A complete FTC autonomous with KodiPursuit, written as one plain switch with timers and mechanisms."
keywords: [FTC autonomous, state machine, switch]
---

Driving is only half of an autonomous. The follower runs from its own timer. Your mechanisms (intake, lift, claw) run from your OpMode loop, one `update()` per loop. `AutoTemplate` is a complete working example, written with a plain `switch`:

```java
MyRobot bot = new MyRobot(hardwareMap, telemetry);                  // all the setup
ElapsedTime timer = new ElapsedTime();
try {
    while (opModeInInit()) {
        bot.initLoop();                                             // shows problems while you wait
    }

    Step step = Step.GO_TO_PICKUP;
    if (opModeIsActive()) bot.kodiPursuit.goTo(600, 600, 90).execute(); // start driving; returns at once

    while (opModeIsActive() && step != Step.DONE) {
        bot.update();                                               // run the robot and the subsystems

        if (bot.kodiPursuit.status() == PathStatus.NOT_TUNED) continue;

        switch (step) {
            case GO_TO_PICKUP:
                if (bot.near(600, 600, 150)) bot.intake.collect();  // still gliding in
                if (bot.kodiPursuit.finished()) {
                    PathStatus st = bot.kodiPursuit.status();
                    if (st == PathStatus.NOT_TUNED) break;
                    if (st != PathStatus.FINISHED) {                 // timed out, lost or killed
                        bot.intake.stop();
                        step = Step.DONE;
                        break;
                    }
                    timer.reset();
                    step = Step.WAIT_FOR_PIECE;
                }
                break;

            case WAIT_FOR_PIECE:
                if (timer.seconds() > 1.5) {
                    bot.intake.stop();
                    bot.kodiPursuit.goTo(0, 1200, 0).execute();
                    step = Step.GO_TO_SCORE;
                }
                break;

            case GO_TO_SCORE:
                if (bot.kodiPursuit.finished()) {
                    PathStatus st = bot.kodiPursuit.status();
                    if (st == PathStatus.NOT_TUNED) break;
                    if (st != PathStatus.FINISHED) {                 // timed out, lost or killed
                        bot.intake.stop();
                        step = Step.DONE;
                        break;
                    }
                    bot.intake.eject();
                    timer.reset();
                    step = Step.RELEASE;
                }
                break;

            case RELEASE:
                if (timer.seconds() > 0.8) { bot.intake.stop(); step = Step.DONE; }
                break;

            case DONE:
                break;
        }
    }
} finally {
    bot.shutdown();                                                 // mechanisms off, then everything stops
}
```

Each `case` is one step: it says what to do while the step lasts and changes `step` when it is done. To change the auto, change the numbers or add a step (a new name in the `Step` enum and a new `case`).

If a drive ends in anything other than `FINISHED` (timed out, localization lost or killed), the auto stops the intake and ends. While the status is `NOT_TUNED`, no step runs.

**Waiting is a timer** (`ElapsedTime`), never `sleep()`. A sleeping OpMode cannot keep the robot, the telemetry or the stop button going.

`bot.near(x, y, radius)` is true once the robot is *about to stop* near a point, so a mechanism can start before the robot arrives.

What you should see: the robot drives to (600, 600) and turns to face 90 degrees. The intake starts while it is still gliding in. 1.5 s later the robot drives to (0, 1200), and the intake spits out for 0.8 s.

:::tip[Worked when]

The intake starts before the robot has fully stopped at the pickup and is stopped again at the end.

:::

**Next steps:** read about the [states](./states.md) a path can end in.
