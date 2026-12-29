---
slug: /prerequisites
title: Cerințe
description: "Ce îți trebuie înainte să instalezi KodiPursuit: șasiu mecanum, goBILDA Pinpoint sau două roți de odometrie, Android Studio și FTC SDK 12."
keywords: ["mecanum", "goBILDA Pinpoint", "roți de odometrie", "FTC SDK 12"]
---

KodiPursuit are o listă scurtă de cerințe. Verifică-le pe fiecare înainte de instalare.

## Șasiu {/* #drivetrain */}

Un șasiu **mecanum** cu patru motoare de tracțiune. Niciun alt tip de șasiu nu este suportat.

## Determinarea poziției {/* #position-sensing */}

Ai nevoie de una dintre aceste două configurații:

- Un calculator de odometrie **goBILDA Pinpoint**.
- **Două roți de odometrie** (una verticală, una orizontală) și **IMU-ul din Control Hub**.

Niciun alt localizator nu este suportat. Alegi între ele mai târziu, cu o singură linie în `MyRobot`, deci nu trebuie să te hotărăști înainte de instalare.

## Software {/* #software */}

- **Android Studio.** KodiPursuit se folosește dintr-un proiect FTC din Android Studio.
- **FTC SDK 12.**
- **KodiVisualizer.** Adaugă [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md) în `build.dependencies.gradle` ca să modifici valorile `KodiConfig` în timp real și să îți vezi robotul pe teren.

**Pașii următori:** mergi la [Instalare](./installation.md).
