---
slug: /teleop
title: "TeleOp: condus manual"
sidebar_label: TeleOp
description: "Condus orientat pe teren cu același MyRobot: comenzile din TeleOpTemplate și singurul apel de folosit în propriul TeleOp."
keywords: ["TeleOp FTC", "condus orientat pe teren", "mecanum"]
---

`TeleOpTemplate` este condusul manual pentru același `MyRobot`. Copiază-l împreună cu celelalte șabloane (vezi [Instalare](../getting-started/installation.md)), șterge `@Disabled` și alege **Kodi TeleOp** pe Driver Station.

## Comenzi {/* #controls */}

Pe gamepad 1:

| Control | Ce face |
|---|---|
| Joystick stânga | Conduce orientat pe teren: înainte este mereu direcția în care era robotul când a pornit odometria. |
| Joystick dreapta, X | Rotește (dreapta = în sens orar). |
| Bumper dreapta | Intake-ul colectează cât este ținut apăsat. |
| Bumper stânga | Intake-ul scoate cât este ținut apăsat. |
| A, cu joystick-urile libere | Robotul se întoarce singur la (0, 0), cu orientarea 0. |
| Orice joystick cât robotul se deplasează singur | Anulează traseul și îți dă robotul înapoi. |

Valorile de joystick sub 0.1 contează ca 0. Întoarcerea la start are nevoie de valori de urmărire reglate. Condusul manual nu.

## În propriul TeleOp {/* #in-your-own-teleop */}

Condusul manual este un singur apel:

```java
bot.robot.driveFieldCentric(x, y, turn);
```

Nu face nimic cât rulează un traseu.

**Pașii următori:** citește despre [stările KodiPursuit](./states.md) în care se poate termina un traseu.
