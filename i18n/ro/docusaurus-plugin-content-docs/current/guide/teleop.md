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

## Testează întoarcerea la start {/* #test-the-drive-back */}

Verifică asta înainte să te bazezi pe butonul A. Folosește valori de urmărire reglate și eliberează terenul, pentru că robotul se întoarce fără să ocolească nimic.

1. Marchează pe podea, cu bandă, poziția și direcția robotului, apoi apasă Init și play. Acel loc este (0, 0), cu orientarea 0.
2. Condu robotul în altă parte, lasă joystick-urile libere și apasă A.
3. Așteaptă până când `Auto driving` este false, apoi compară robotul cu marcajul.
4. Repetă de 5 ori din acea poziție, apoi din alte câteva.

| Ce vezi | Ce ajustezi |
|---|---|
| Telemetria arată aproape `0, 0, 0`, dar robotul nu este pe marcaj | Citirea poziției este greșită. Rulează testul 2 din tuner, apoi verifică decalajele roților, iar la două roți și `TICKS_PER_MM`. |
| Trece de start sau se întoarce spre el | Crește `vBr` / `hBr` (`rBr` pentru orientare) sau scade `vV` / `hV` (`rV`). |
| Se termină cu `FINISHED`, dar nu destul de aproape | Scade `toleranceXY` / `toleranceR`, apoi verifică-le cu testul 10 din tuner. |
| Se termină cu `TIMED_OUT` | Crește `timeoutSec` sau `toleranceXY` / `toleranceR`. |

**Pașii următori:** citește despre [stările KodiPursuit](./states.md) în care se poate termina un traseu.
