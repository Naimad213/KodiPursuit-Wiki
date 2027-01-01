---
slug: /kodivisualiser-constants
title: Modifying constants in KodiVisualizer
sidebar_label: Changing constants
description: "Change @Config values from the browser while your FTC robot runs, watch its pose on the field and drive it with a controller."
keywords: ["FTC dashboard", "live tuning", "@Config"]
---

KodiVisualizer draws your robot on the BIOBUZZ field while your code runs, lets you change `@Config` values from a browser, and plans `goTo` paths for the KodiPursuit follower on the same field.

## Add it to your robot {/* #add-it-to-your-robot */}

You only need the Gradle dependency. You do not need to clone or import the KodiVisualizer repository.

Open `build.dependencies.gradle` and add one repository and one dependency:

```groovy
repositories {
    maven { url 'https://naimad213.github.io/KodiVisualiser/maven' }
}
dependencies {
    implementation 'io.github.naimad213:kodivisualizer:2.1.1'
}
```

Sync Gradle while your computer is connected to the internet (not the robot's Wi-Fi).

## 1. Change values live with `@Config` {/* #1-change-values-live-with-config */}

Put `@Config` on any class whose tuning values you want to adjust from the browser while an OpMode is running. Every `public static` non-`final` field appears in the app's **Config** tab so you can change it on the fly without redeploying:

```java
import com.kodivisualizer.Config;

@Config
public class DriveTuning {
    public static double kP = 0.1;   // editable live in the browser
    public static boolean fieldCentric = true;
    public static int[] liftPositions = {0, 400, 900};
}
```

Supported types are `boolean`, `byte`, `short`, `int`, `long`, `float`, `double`, their boxed types, `String`, enums, arrays of these, and your own objects with public fields (up to four levels deep). `char` and library collections such as lists are skipped, and the robot log explains why.

If another library in your project uses Panels' `@Configurable` or another `@Config` annotation, those classes show up automatically too. You can hide individual fields with Panels' `@IgnoreConfigurable`.

## 2. Send the robot's pose and telemetry {/* #2-send-the-robots-pose-and-telemetry */}

If you use `KodiRobot` (via `MyRobot`), `robot.update()` already sends `poseFromStart`, `rawSpeed`, `filteredSpeed`, and `pathStatus`, and calls `KodiVisualizer.update()` for you. Just set `.startPose(900, 300, 90)` on `KodiRobot.Builder`:

```java
new KodiRobot.Builder(hardwareMap, telemetry)
        .drive(driveConstants)
        .localizer(pinpointConstants)
        .startPose(900, 300, 90);
```

If you use the lower-level classes without `KodiRobot`, call `startAt` once at init and `poseFromStart` + `update` once per loop:

```java
KodiVisualizer.startAt(900, 300, 90);
```

```java
Point p = bot.robot.pose();                    // KodiPursuit: mm and degrees
KodiVisualizer.poseFromStart(p.x, p.y, p.theta);
KodiVisualizer.put("lift", lift.position());
KodiVisualizer.update();
```

If you use a different follower with field coordinates, call `KodiVisualizer.pose(x, y, headingRadians)` instead.

`update()` sends your telemetry and lets your loop see values edited in the app. Java only guarantees that for a plain field if your loop calls `KodiVisualizer.update()`, or if the field is `volatile`.

## 3. Open the dashboard and edit values {/* #3-open-the-dashboard-and-edit-values */}

1. Deploy your code, connect your laptop to the robot's Wi-Fi, and open `http://192.168.43.1:8080/kodi`. The app connects to the robot automatically.
2. Open the **Config** tab and find your class.
3. Edit a value. It shows as saved only after the robot confirms it.
4. Your code reads the new value the next time it uses the field.

The robot forgets live edits when it restarts. The **Your values** card in the **Config** tab keeps every changed value in your browser and writes it as Java. Press **Copy code** and paste it into `setConstants()`.

Change values inside your config objects rather than replacing the objects while an OpMode runs. An edit that lands on a replaced object is reported as failed.

You can also initialize, start, and stop OpModes from the bar under the top header, toggle light and dark themes (dark mode inverts the field tiles while keeping alliance colours), and mirror a planned path to the other alliance or other half of the field with one click.

## Change KodiPursuit's pursuit values {/* #change-kodipursuits-pursuit-values */}

On the planner, place `goTo` waypoints on the field and watch how the pursuit follower drives them, with its lookahead, braking, and tolerances. Change any tuning value, such as `targetR` or `targetT`, and the simulated run updates. Plan values and the robot's values can be copied either way.

The simulation is a port of the follower's own classes. The simulated drive has no inertia, battery sag, or wheel slip, so a real robot lags behind it.

## Drive with a controller from the browser {/* #drive-with-a-controller-from-the-browser */}

A game controller on your computer can stand in for gamepad 1 or 2 of the OpMode, in the pit and on the bench. It does not replace the Driver Station or its stop button, so keep the Driver Station within reach. It is not for matches.

1. Lift the robot so its wheels are off the ground until you know what the sticks do.
2. Pair the controller with the computer by Bluetooth, or plug it in, and press a button on it. Browsers hide a controller until then.
3. Next to the OpMode buttons choose Gamepad 1 or 2 and press **Use controller**. You turn it on each time. The app never does it by itself.
4. Let go of the sticks and buttons once. Nothing moves before that, and it is needed again whenever an OpMode is initialized, started or stopped.

The controller turns off when the app's window loses focus, when the controller disconnects, when the connection ends, and when the robot takes more than half a second to answer. After any of these, press **Use controller** again.

- A toggle your robot code remembers, such as an intake that one press turns on, keeps running until you press Stop.
- Unplug the gamepads at the Driver Station first. One that is active there wins on its own number.
- Use Chrome or Edge. The robot serves the app over plain `http`, where Firefox turns controllers off.

## Other tabs {/* #other-tabs */}

- **Tune** loads the tuner's test paths (forward, strafe, turn, square), shows overshoot and drift with the same hints the on-robot tuner prints, and records a run from the robot. To record, send the speeds with `KodiVisualizer.put("rawSpeed", ...)` and `KodiVisualizer.put("filteredSpeed", ...)`, in mm/s.
- **Geometry** shows how the follower picks the point it steers at.
- **Telemetry** shows the values you send with `KodiVisualizer.put(...)`.

You can also draw the path your code is following with `KodiVisualizer.path(...)` (field coordinates) or `KodiVisualizer.pathFromStart(...)`.

## Limits {/* #limits */}

Not in this version: curved paths, other seasons' fields (BIOBUZZ only), other path followers and obstacle checks. OnBot Java classes are not supported, and the layout needs a laptop or tablet.

## Turn it off for matches {/* #turn-it-off-for-matches */}

`KodiVisualizer.setEnabled(false)` stops the server and the web page, and the robot controller app remembers that until you call `setEnabled(true)`. Anyone on the robot's Wi-Fi can open the app and change values. Turn it off for matches, and read the current Competition Manual. If you remove the dependency instead, also delete every `@Config` and its import from your code.

**Next steps:** try it without a robot in the [mock setup](./kodivisualiser-mock.md).
