KodiVisualizer draws your robot on the BIOBUZZ field while your code runs, lets you change `@Config` values from a browser, and plans `goTo` paths for the KodiPursuit follower on the same field.

## Add it to your robot

You only need the Gradle dependency. You do not need to clone or import the KodiVisualizer repository.

Open `build.dependencies.gradle` and add one repository and one dependency:

```groovy
repositories {
    maven { url 'https://naimad213.github.io/KodiVisualiser/maven' }
}
dependencies {
    implementation 'io.github.naimad213:kodivisualizer:1.0.0'
}
```

Sync Gradle while your computer is connected to the internet (not the robot's Wi-Fi).

## 1. Change values live with `@Config`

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

If your project already uses FTC Dashboard's `@Config` (such as KodiPursuit's `KodiConfig`) or Panels' `@Configurable`, those classes show up automatically too. You can hide individual fields with Panels' `@IgnoreConfigurable`.

## 2. Send the robot's pose and telemetry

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

## 3. Open the dashboard and edit values

1. Deploy your code, connect your laptop to the robot's Wi-Fi, and open `http://192.168.43.1:8080/kodi`. The app connects to the robot automatically.
2. Open the **Config** tab and find your class.
3. Edit a value. It shows as saved only after the robot confirms it.
4. Your code reads the new value the next time it uses the field.

Change values inside your config objects rather than replacing the objects while an OpMode runs. An edit that lands on a replaced object is reported as failed.

You can also initialize, start, and stop OpModes from the bar under the top header, toggle light and dark themes (dark mode inverts the field tiles while keeping alliance colors), and mirror a planned path to the other alliance or other half of the field with one click.

## Change KodiPursuit's pursuit values

On the planner, place `goTo` waypoints on the field and watch how the pursuit follower drives them, with its lookahead, braking, and tolerances. Change any tuning value, such as `targetR` or `targetT`, and the simulated run updates. You can pull the robot's current pursuit values into the plan or push edited values back to the robot.

The simulation is a port of the follower's own classes. The simulated drive has no inertia, battery sag, or wheel slip, so a real robot lags behind it.

## Turn it off for matches

`KodiVisualizer.setEnabled(false)` stops the server and the web page, and the robot controller app remembers that until you call `setEnabled(true)`. Anyone on the robot's Wi-Fi can open the app and change values, as with FTC Dashboard. Turn it off or remove the dependency for matches, and read the current Competition Manual.

**Next steps:** try it without a robot in the [mock setup](kodivisualiser-mock.html).
