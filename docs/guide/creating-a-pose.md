---
slug: /creating-a-pose
title: Creating a pose
description: "How positions and headings work in KodiPursuit: the field frame, coordinates, tolerances and the Point class."
keywords: [FTC pose, field coordinates, heading]
---

A pose is a position and a heading. In KodiPursuit it is a `Point`: `x` and `y` in millimetres, and `theta` in degrees.

## The field frame {/* #the-field-frame */}

- Units are **millimetres and degrees**.
- Heading is counter-clockwise positive, 0 to 360.
- At heading 0, **+X is the robot's right** and **+Y is forward**.
- The robot starts an OpMode at (0, 0) facing 0. Every position is measured from there.

## Choosing coordinates and tolerances {/* #choosing-coordinates-and-tolerances */}

**Coordinates.** The spot and direction the robot has when it is built is (0, 0, 0). From there +X is right, +Y is forward, and headings are degrees counter-clockwise. Measure every point from that starting pose. `.startPose(...)`, or the five-argument `new MyRobot(hardwareMap, telemetry, x, y, heading)`, only places the robot on the KodiVisualizer field. It does not change the coordinates you drive to.

**When a waypoint counts.** A pass-through point (no heading, not the last) is passed once the robot is within `targetR`. A point with a heading, and the last point of a path, finish within `toleranceXY` **and** `toleranceR`. The path ends the first time the robot is inside them, so it may still coast a little. Tuner test 10 measures where it really comes to rest.

**How tight.** While testing, start loose (for example 30 mm and 3 degrees) so paths end reliably. For a match, tighten only as far as the task needs and test 10 still passes. Tighter values take longer and can end in `TIMED_OUT`.

**Tip.** Keep your points in one class that KodiVisualizer can edit, so you can change them between runs without rebuilding. It needs `com.kodivisualizer.Config` and `public static`, non-`final` fields:

```java
@Config
public static class AutoPoints {
    public static double PICKUP_X = 600, PICKUP_Y = 600, PICKUP_HEADING = 90;
}
```

## Make a pose {/* #make-a-pose */}

```java
Point start = new Point(0, 0, 0);       // x, y in mm, theta in degrees
Point pickup = new Point(600, 600, 90); // 600 mm right, 600 mm forward, turned to 90 degrees
Point passThrough = new Point(400, 0);  // no theta: keep the current heading target
```

A `Point` made without `theta` has a `theta` of `NaN`, which means "keep the current heading target".

## Read the robot's pose {/* #read-the-robots-pose */}

The robot knows where it is. Ask it for its pose, and for its speed and predicted stop point:

```java
Point p = bot.robot.pose();       // p.x and p.y in mm, p.theta in degrees
MotionState m = bot.robot.motion(); // pose, raw and filtered velocity in mm/s, predicted stop
```

Poses print on telemetry as `(120.5, -30.0, 90.0 deg)`.

## Use a pose in a path {/* #use-a-pose-in-a-path */}

You do not hand a `Point` to the follower. You give it the numbers:

| Call | What it means |
|---|---|
| `goTo(x, y)` | Go to this position and keep the current heading target. |
| `goTo(x, y, degrees)` | Go to this position and turn to this heading. |

The next page shows how to put several of them in a row: [creating a chained goTo](./chained-goto.md).
