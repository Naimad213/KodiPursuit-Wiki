---
slug: /setting-up
title: Configurarea robotului
sidebar_label: Configurare
description: "Dă nume motoarelor și odometriei pe Driver Station, apoi descrie-ți robotul o singură dată în MyRobot."
keywords: ["configurare robot", "MyRobot", "roți de odometrie", "orientarea hubului"]
---

Configurarea înseamnă două lucruri: să dai nume hardware-ului pe Driver Station și să îți descrii robotul o singură dată în `MyRobot`.

## Dă nume hardware-ului {/* #name-your-hardware */}

Deschide Robot Configuration pe Driver Station și dă un nume fiecărui dispozitiv. Numele de mai jos sunt doar exemple. Ce alegi aici scrii și în `MyRobot`.

| Dispozitiv | Exemplu de nume | Observații |
|---|---|---|
| 4 motoare de tracțiune | `frontLeft`, `frontRight`, `backLeft`, `backRight` | |
| goBILDA Pinpoint | `pinpoint` | Dispozitiv I2C „goBILDA Pinpoint Odometry Computer” |
| Roată de odometrie verticală (înainte) | `verticalEncoder` | Configurată ca **motor** pe portul în care intră cablul encoderului |
| Roată de odometrie orizontală (lateral) | `horizontalEncoder` | La fel: o intrare de motor pe portul encoderului ei |
| IMU-ul din Control Hub | `imu` | Numele implicit; îl schimbi cu `.imuName("...")` |

Ai nevoie de rândul cu Pinpoint, sau de cele două rânduri cu roți de odometrie și rândul cu IMU. Nu de amândouă variantele.

:::tip[A mers dacă]

Driver Station arată configurația ca activă, fără dispozitive cu roșu.

:::

## Descrie-ți robotul {/* #describe-your-robot */}

Tot ce ține de robotul tău se declară o singură dată, la începutul lui `MyRobot`, ca obiecte simple de constante. Autonomia și tunerul nu le mai repetă:

```java
public static DriveConstants driveConstants = new DriveConstants()
        .frontLeft("frontLeft", false)          // configuration name, reversed?  (reversals come from tuner test 1)
        .frontRight("frontRight", true)
        .backLeft("backLeft", false)
        .backRight("backRight", true);

public static PinpointConstants pinpointConstants = new PinpointConstants()
        .hardwareMapName("pinpoint")
        .forwardPodX(-84)                       // pod offsets in mm, see below
        .strafePodY(-168);

public static TwoWheelConstants twoWheelConstants = new TwoWheelConstants()
        .verticalEncoder("verticalEncoder")
        .horizontalEncoder("horizontalEncoder")
        .hubOrientation(RevHubOrientationOnRobot.LogoFacingDirection.UP,        // which way the hub's logo faces
                RevHubOrientationOnRobot.UsbFacingDirection.FORWARD)            // which way its USB ports face
        .encoderDirections(false, false)        // flip one if it counts backwards (tuner test 2)
        .podOffsets(0, -120);                   // pod offsets in mm, see below

public static KodiRobot.Builder builder(HardwareMap hardwareMap, Telemetry telemetry) {
    setConstants();                             // your tuned numbers, see Tuning
    return new KodiRobot.Builder(hardwareMap, telemetry)
            .drive(driveConstants)
            .localizer(pinpointConstants);      // or .localizer(twoWheelConstants)
}
```

Ultima linie este **singura** alegere pe care o faci între Pinpoint și două roți de odometrie. Dacă un nume este greșit, `build()` **nu** se oprește cu eroare: fiecare problemă apare pe telemetrie, iar urmăritorul nu face nimic până nu le rezolvi.

### Varianta A: goBILDA Pinpoint {/* #option-a-gobilda-pinpoint */}

`forwardPodX` (decalajul lateral al roții de înainte, pozitiv = stânga) și `strafePodY` (decalajul înainte/înapoi al roții laterale, pozitiv = înainte) arată unde stau roțile față de punctul în jurul căruia se rotește robotul, la fel ca `GoBildaPinpointDriver.setOffsets(x, y)`. Măsoară-le în milimetri, din centrul robotului.

Axele proprii ale Pinpoint-ului sunt X înainte / Y stânga, iar KodiPursuit folosește X dreapta / Y înainte. De aceea `forwardIsX` este implicit `true` și convertește poziția **și** viteza. Dacă ai montat Pinpoint-ul rotit cu 90 de grade (+X spre dreapta) și testul 2 din tuner spune că axele sunt inversate, pune `.forwardIsX(false)` pe constante.

### Varianta B: două roți de odometrie și IMU-ul din Control Hub {/* #option-b-two-dead-wheels-and-the-control-hub-imu */}

- **Orientarea hubului** arată cum este montat Control Hub-ul pe robot. IMU-ul dă orientarea, roțile dau distanța. Dacă orientarea crește în sens greșit la verificarea localizării, orientarea hubului este greșită. Nu există o valoare implicită sigură, așa că lipsa ei este raportată ca problemă.
- **Sensurile encoderelor:** roata verticală trebuie să numere în sus când robotul merge înainte, iar cea orizontală când merge lateral la dreapta.
- **Decalajele roților** sunt **decalajul lateral al roții de înainte (pozitiv = la dreapta centrului)** și **decalajul înainte al roții laterale (pozitiv = în fața centrului)**, în milimetri. Lasă-le la 0 doar dacă ambele roți stau exact pe centrul de rotație. Altfel, poziția deviază când robotul se rotește pe loc.
- **Ticks pe mm:** `KodiConfig.TICKS_PER_MM` pornește de la **0** (robotul raportează asta și nu se localizează până nu îl setezi). Pentru roata goBILDA cu 4 bare și diametru de 32 mm: 19.894. Pentru altă roată folosește `ticksPerRev / (pi * wheelDiameterMm)`.

:::tip[A mers dacă]

`robot.isOk()` este true, sau Driver Station îți spune exact, pe înțeles, ce nu este în regulă.

:::

**Pașii următori:** [reglează-ți robotul](./tuning.mdx) sau învață cum să [creezi o poziție](../guide/creating-a-pose.md).
