---
slug: /installation
title: Installation
description: "Add KodiPursuit and KodiVisualizer to your FTC project with Gradle in Android Studio, then copy the six templates."
keywords: [Gradle, JitPack, Android Studio, FTC install]
---

There is one way to install KodiPursuit: with Gradle in Android Studio.

## Add the dependency {/* #add-the-dependency */}

Open `build.dependencies.gradle` and add KodiPursuit to your `dependencies { }` block:

```groovy
implementation 'com.github.Naimad213:KodiPursuit:2.3.1'
```

KodiPursuit comes from JitPack. If the `allprojects { repositories { } }` block in your root `build.gradle` has no JitPack line, add it:

```groovy
maven { url = 'https://jitpack.io' }
```

To tune `KodiConfig` values live and watch your robot on the field, add [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md) in `build.dependencies.gradle`. You only need the repository and dependency below. You do not need to clone anything. The `RobotConfig` template imports its `@Config` annotation, so the project does not compile without it:

```groovy
repositories {
    maven { url 'https://naimad213.github.io/KodiVisualiser/maven' }
}
dependencies {
    implementation 'io.github.naimad213:kodivisualizer:2.1.1'
}
```

## Sync Gradle {/* #sync-gradle */}

Next, perform a Gradle sync by pressing "Sync Now" in the blue banner that has appeared, or by clicking on the Gradle elephant at the top right corner of Android Studio.

## Copy the templates {/* #copy-the-templates */}

Lastly, copy these six files from `TeamCode/src/main/java/org/firstinspires/ftc/teamcode/templates/` in the `KodiPursuit` repository into your own TeamCode package, and delete `@Disabled` from the OpModes:

| File | What it is |
|---|---|
| `MyRobot` | All the setup in one place: your constants, the subsystems, the init screen, telemetry. |
| `RobotConfig` | The names, directions and powers of your mechanisms. |
| `Intake` | A one-motor intake, used by the sample auto. |
| `AutoTemplate` | A sample autonomous, one `switch` with one `case` per step. |
| `TunerTemplate` | The tuner OpMode. |
| `TeleOpTemplate` | A field-centric TeleOp, see [TeleOp](../guide/teleop.md). |

:::tip[Worked when]

The project syncs and `import org.firstinspires.ftc.teamcode.kodi.wrappers.KodiRobot;` resolves.

:::

**Next steps:** open [Setting up your robot](./setting-up.md).
