There is one way to install KodiPursuit: with Gradle in Android Studio.

## Add the dependency

Open `build.dependencies.gradle` and add KodiPursuit to your `dependencies { }` block:

```groovy
implementation 'com.github.Naimad213:KodiPursuit:2.2.0'
```

KodiPursuit comes from JitPack. If the `allprojects { repositories { } }` block in your root `build.gradle` has no JitPack line, add it:

```groovy
maven { url = 'https://jitpack.io' }
```

To tune `KodiConfig` values live and watch your robot on the field, add [KodiVisualizer](kodivisualiser-constants.html) in `build.dependencies.gradle` (you only need the Gradle repository and dependency below—you do not need to clone the repository):

```groovy
repositories {
    maven { url 'https://naimad213.github.io/KodiVisualiser/maven' }
}
dependencies {
    implementation 'io.github.naimad213:kodivisualizer:2.1.0'
}
```

## Sync Gradle

Next, perform a Gradle sync by pressing "Sync Now" in the blue banner that has appeared, or by clicking on the Gradle elephant at the top right corner of Android Studio.

## Copy the templates

Lastly, copy these six files from `TeamCode/src/main/java/org/firstinspires/ftc/teamcode/templates/` in the `KodiPursuit` repository into your own TeamCode package, and delete `@Disabled` from the OpModes:

| File | What it is |
|---|---|
| `MyRobot` | All the setup in one place: your constants, the subsystems, the init screen, telemetry. |
| `RobotConfig` | The names, directions and powers of your mechanisms. |
| `Intake` | A one-motor intake, used by the sample auto. |
| `AutoTemplate` | A sample autonomous, one `switch` with one `case` per step. |
| `TunerTemplate` | The tuner OpMode. |
| `TeleOpTemplate` | A field-centric TeleOp, see [TeleOp](teleop.html). |

> **Worked when:** the project syncs and `import org.firstinspires.ftc.teamcode.kodi.wrappers.KodiRobot;` resolves.

**Next steps:** open [Setting up your robot](setting-up.html).
