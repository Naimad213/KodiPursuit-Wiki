Once a path is queued, `execute()` starts it. Your OpMode then loops while the robot drives:

```java
MyRobot bot = new MyRobot(hardwareMap, telemetry);       // builds the robot from your constants
waitForStart();

bot.follower
        .goTo(600, 0)
        .goTo(600, 600, 90)
        .execute();

while (opModeIsActive() && bot.follower.busy()) {
    bot.update();                // run the robot and print telemetry at 10 Hz; no sleep() or idle() needed
}
bot.shutdown();                  // always last: stops the motors and the odometry timer
```

> **Worked when:** the robot drives the L and stops within the tolerance.

## What the robot does every 10 ms

```sim
```

- **Follow point F.** The robot R is projected onto the line through the previous waypoint A and the target B, giving P. F lies `targetR + targetT * d` further along the segment, where `d` is the distance from R to the line. Far from the line the lookahead is longer, which pulls the robot back faster. Within `targetR` of B (or when F would pass B) it steers at B itself.
- **Speed.** Forward, strafe and rotation each have their own profile: power ramps up at `*A` per second to at most `*V`, and inside the brake distance `*Br` (mm, degrees for rotation) it follows an arctan curve down to zero.
- **Safety.** The path ends and the motors stop on a per-waypoint `timeoutSec`, if the localization is lost or unhealthy, on `kill()`, or at once as `NOT_TUNED` when a value that must be above 0 is still 0.

## Ask the follower what it is doing

| Call | Answers | Blocks? |
|---|---|---|
| `busy()` | Is a path running right now? | no |
| `finished()` | The opposite of `busy()`: nothing is running (done, stopped, timed out, or never started) | no |
| `nearTarget(radiusMm)` | Is the robot **about to stop** within `radiusMm` of the path's **last** waypoint? | no |
| `status()` | The path's [state](states.html) | no |
| `waypointIndex()` | Which waypoint it is chasing (-1 before the first run) | no |
| `kill()` | Stops the path and the robot now | briefly |
| `shutdown()` | `kill()` plus stops the odometry timer; `robot.shutdown()` calls it for you | briefly |

`nearTarget` looks at where the robot would coast to if the power were cut now, so it turns true a little *before* arrival. That is what lets a mechanism start early:

```java
bot.follower.goTo(400, 0).goTo(900, 500, 90).execute();

while (opModeIsActive() && bot.follower.busy()) {
    bot.update();
    if (bot.follower.nearTarget(200)) bot.intake.collect();     // start the intake while still gliding in
}
// here status() tells you why it ended: FINISHED is the good one
```

**Next steps:** put it together in [autonomous usage](autonomous-usage.html).
