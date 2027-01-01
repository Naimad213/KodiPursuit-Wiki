---
slug: /states
title: Stările KodiPursuit
description: "Ce înseamnă fiecare PathStatus, cum îl citești cu kodiPursuit.status() și ce faci pentru fiecare fel în care se termină un traseu."
keywords: ["PathStatus", "NOT_TUNED", "TIMED_OUT"]
---

`kodiPursuit.status()` îți spune cum merge un traseu sau cum s-a terminat. Returnează un `PathStatus`, una dintre aceste șapte stări:

| Stare | Ce înseamnă |
|---|---|
| `IDLE` | Încă nu a fost pornit nimic. |
| `RUNNING` | Se urmărește un traseu. |
| `FINISHED` | Robotul a ajuns la ultimul waypoint. Acesta este finalul bun. |
| `TIMED_OUT` | Un waypoint a durat mai mult decât `timeoutSec`, așa că traseul s-a oprit. |
| `LOCALIZATION_LOST` | Poziția robotului nu a mai putut fi citită sau nu a venit una nouă timp de aproximativ 250 ms, așa că motoarele au fost oprite. |
| `KILLED` | Traseul a fost oprit cu `kill()` sau de o eroare. |
| `NOT_TUNED` | O valoare de urmărire care trebuie să fie peste 0 este încă 0, așa că robotul a refuzat să se miște. |

## Citește starea {/* #read-the-state */}

```java
while (opModeIsActive() && bot.kodiPursuit.busy()) {
    bot.update();
}

if (bot.kodiPursuit.status() == PathStatus.FINISHED) {
    // arrived: start the next step
}
```

`busy()` este true cât rulează un traseu. `finished()` este opusul: nu rulează nimic, oricare ar fi motivul. Folosește `status()` când ai nevoie de motiv.

## Ce faci pentru fiecare final {/* #what-to-do-for-each-ending */}

- `FINISHED`: mergi mai departe.
- `TIMED_OUT`: crește `timeoutSec` sau `toleranceXY`, sau verifică de ce s-a blocat robotul. Vezi [Depanare](../troubleshooting.md).
- `LOCALIZATION_LOST`: firul de execuție al odometriei s-a oprit sau Pinpoint-ul s-a pierdut, iar urmăritorul a oprit motoarele.
- `NOT_TUNED`: setează peste 0 valorile listate de Driver Station, în KodiVisualizer, la `KodiConfig`.
- `KILLED`: cineva a apelat `kill()` sau o eroare a încheiat traseul. `kodiPursuit.printTelemetry()` arată eroarea pe telemetrie (iar `KodiPathing.getLastError()` o păstrează, dacă faci cast la `bot.kodiPursuit`).

**Pașii următori:** schimbă acele valori în timp real în [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md).
