---
slug: /subsystems-and-telemetry
title: Subsisteme, telemetrie și siguranță
sidebar_label: Subsisteme și telemetrie
description: "Scrie mecanismele ca subsisteme, alege nivelul de putere al motoarelor, trimite telemetrie la 10 Hz și află ce oprește robotul."
keywords: ["subsistem FTC", "telemetrie", "cădere de tensiune", "oprire de urgență"]
---

`KodiRobot` coordonează mecanismele, puterea bateriei, telemetria și oprirea de urgență într-o singură buclă.

## Scrie un subsistem {/* #write-a-subsystem */}

Extinde `KodiSubsystem` pentru fiecare mecanism și dă-i un `subsystemId()` unic de la `0` la `15` (cel mai mic rulează primul în `Scheduler`):

```java
public final class Intake extends KodiSubsystem {
    private final KodiMotor motor;
    private double targetPower = 0;

    public Intake(KodiRobot robot) {
        motor = robot.motor(RobotConfig.HardwareNames.INTAKE,
                RobotConfig.IntakeConstants.REVERSED,
                MotorTier.AUXILIARY);
    }

    @Override public int subsystemId() { return 0; }
    public void collect() { targetPower = RobotConfig.IntakeConstants.COLLECT_POWER; }
    public void stop() { targetPower = 0; }

    @Override public void writeActuators() { motor.setPower(targetPower); }
}
```

Acest exemplu este prescurtat. `Intake`-ul real setează puterea în `compute(dt)` și apelează `motor.flush(dt)` în `writeActuators()`.

Înregistrează subsistemele o singură dată cu `robot.add(intake)` în `MyRobot`. Fiecare `robot.update()` rulează `Scheduler` cel mult o dată la 5 ms, în trei faze cu ordine fixă pentru toate subsistemele: `readSensors(dt)`, `compute(dt)` și `writeActuators()`. Dacă un subsistem aruncă o eroare, celelalte rulează mai departe, iar eroarea apare pe telemetrie ca `Subsystem errors: ...`. Pentru teste unitare doar în JVM, fără hardware, folosește `KodiMotor.detached()`.

### Niveluri de putere (`MotorTier`) {/* #power-tiers-motortier */}

`PowerBudgeter` scalează puterea motoarelor după tensiunea bateriei și `MotorTier`:

| Nivel | Comportament la căderea tensiunii |
|---|---|
| `CRITICAL` | Compensat după tensiune (`12.0 / max(V_batt, 9.0)`), nu este oprit niciodată. |
| `DRIVETRAIN` | Scade treptat sub `10.6 V`, până la `0.55` la cădere puternică. |
| `AUXILIARY` | Se oprește la `0` sub `9.6 V`, revine la `10.2 V`. |

## Telemetrie la 10 Hz {/* #telemetry-at-10-hz */}

Telemetria de pe Driver Station este lentă, așa că `bot.update()` nu trimite nimic și ține bucla rapidă. Când o vrei, pentru testare sau depanare, apelează `bot.updateWithTelemetry()` sau dă propriile linii lui `bot.update(myLines)`. În ambele cazuri se trimite de cel mult 10 ori pe secundă:

```java
Runnable myLines = () -> {                       // make it once, before the loop
    bot.robot.addInt("Pieces", 3);
    bot.robot.addDouble("Speed (mm/s)", bot.robot.speed(), 0);   // value, number of decimals
    bot.robot.addData("Intake", bot.intake.getPower());
};

while (opModeIsActive()) {
    bot.update(myLines);                         // runs myLines only when a 100 ms frame is due
}
```

În `initLoop()`, `robot.initLoop()` afișează la 10 Hz starea localizării, câmpurile `NOT TUNED` și problemele de configurare.

## Siguranță {/* #safety */}

- **Permisiv implicit:** `KodiRobot.Builder` adună dispozitivele lipsă și argumentele greșite, le afișează pe telemetrie și returnează un urmăritor sigur care nu face nimic (`NullPursuit`). Apelează `.strict()` pe builder ca să arunce în schimb `KodiConfigException`.
- **`emergencyStop()`:** oprește traseul activ, blochează apelurile `execute()` viitoare, oprește șasiul, pune fiecare `KodiMotor` pe zero și blochează `robot.update()`.
- **`OpModeGuard`:** rulează automat `shutdown()` dacă OpMode-ul se termină din butonul Stop, din pierderea conexiunii sau dintr-o excepție netratată.

**Pașii următori:** schimbă valorile în timp real în [KodiVisualizer](../kodivisualizer/kodivisualiser-constants.md).
