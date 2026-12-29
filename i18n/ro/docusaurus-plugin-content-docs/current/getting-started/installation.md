---
slug: /installation
title: Instalare
description: "Adaugă KodiPursuit și KodiVisualizer în proiectul tău FTC cu Gradle, în Android Studio, apoi copiază cele șase șabloane."
keywords: ["Gradle", "JitPack", "Android Studio", "instalare FTC"]
---

KodiPursuit se instalează într-un singur fel: cu Gradle, în Android Studio.

## Adaugă dependența {/* #add-the-dependency */}

Deschide `build.dependencies.gradle` și adaugă KodiPursuit în blocul `dependencies { }`:

```groovy
implementation 'com.github.Naimad213:KodiPursuit:2.2.0'
```

KodiPursuit vine de pe JitPack. Dacă blocul `allprojects { repositories { } }` din `build.gradle`-ul principal nu are o linie JitPack, adaug-o:

```groovy
maven { url = 'https://jitpack.io' }
```

Ca să reglezi valorile `KodiConfig` în timp real și să îți vezi robotul pe teren, adaugă [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md) în `build.dependencies.gradle`. Ai nevoie doar de depozitul și dependența de mai jos. Nu trebuie să clonezi nimic. Șablonul `RobotConfig` importă adnotarea ei `@Config`, deci proiectul nu se compilează fără ea:

```groovy
repositories {
    maven { url 'https://naimad213.github.io/KodiVisualiser/maven' }
}
dependencies {
    implementation 'io.github.naimad213:kodivisualizer:2.1.0'
}
```

## Sincronizează Gradle {/* #sync-gradle */}

Apoi sincronizează Gradle: apasă „Sync Now” în bannerul albastru care a apărut, sau apasă pe elefantul Gradle din colțul din dreapta sus al Android Studio.

## Copiază șabloanele {/* #copy-the-templates */}

La final, copiază aceste șase fișiere din `TeamCode/src/main/java/org/firstinspires/ftc/teamcode/templates/`, din depozitul `KodiPursuit`, în pachetul tău TeamCode și șterge `@Disabled` din OpMode-uri:

| Fișier | Ce este |
|---|---|
| `MyRobot` | Toată configurarea într-un singur loc: constantele tale, subsistemele, ecranul de init, telemetria. |
| `RobotConfig` | Numele, sensurile și puterile mecanismelor tale. |
| `Intake` | Un intake cu un motor, folosit de autonomia de exemplu. |
| `AutoTemplate` | O autonomie de exemplu, un `switch` cu câte un `case` pentru fiecare pas. |
| `TunerTemplate` | OpMode-ul de reglare. |
| `TeleOpTemplate` | Un TeleOp orientat pe teren, vezi [TeleOp](../guide/teleop.md). |

:::tip[A mers dacă]

Proiectul se sincronizează și `import org.firstinspires.ftc.teamcode.kodi.wrappers.KodiRobot;` este recunoscut.

:::

**Pașii următori:** deschide [Configurarea robotului](./setting-up.md).
