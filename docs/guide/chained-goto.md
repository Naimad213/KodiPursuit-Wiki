---
slug: /chained-goto
title: Creating a chained goTo
sidebar_label: Chained goTo
description: "Queue waypoints with goTo, start them with execute, and choose between pass-through points and precision stops."
keywords: [goTo, waypoints, path chaining]
---

A path has three phases, and each call belongs to exactly one of them.

## Queue, start, follow {/* #queue-start-follow */}

1. **Queue.** `goTo(...)` adds a waypoint to a list and returns the *same* `KodiPursuit`, so `kodiPursuit.goTo(1, 2).goTo(3, 4)` is just `kodiPursuit.goTo(1, 2); kodiPursuit.goTo(3, 4);` on one line. Nothing moves yet. A waypoint with a non-finite x or y (NaN or infinity) is ignored.
2. **Start.** `execute()` takes the whole list, **empties it** (so the next chain starts clean) and starts the run. It returns at once. If a path is already running, `execute()` does nothing and the points you queued are dropped: wait for `finished()` first, or call `kill()`.
3. **Follow.** Every 10 ms a timer reads the robot's position, picks a point ahead on the path, turns the error into motor power and checks whether the waypoint was reached. Your OpMode keeps running meanwhile.

## Chain two waypoints {/* #chain-two-waypoints */}

```java
bot.kodiPursuit
        .goTo(600, 0)            // queue: go to x = 600 mm, y = 0, keep the heading
        .goTo(600, 600, 90)      // queue: then to (600, 600) and finish facing 90 degrees
        .execute();              // start; returns immediately, the robot drives from a timer
```

## The two kinds of waypoint {/* #the-two-kinds-of-waypoint */}

| Call | Kind | The robot counts it as reached when | Heading |
|---|---|---|---|
| `goTo(x, y)` | **pass-through** | it is within `targetR` mm | keeps the current target |
| `goTo(x, y, degrees)` | **precision stop** | it is within `toleranceXY` mm **and** `toleranceR` degrees | turns to `degrees` |
| the last `goTo` of a path | **precision stop**, always | within `toleranceXY` and `toleranceR` | the last angle given |

Pass-through points are for shaping the route without stopping. Precision stops are where the robot slows down and settles.

**Next steps:** [follow the path](./following-a-path.mdx) from your OpMode.
