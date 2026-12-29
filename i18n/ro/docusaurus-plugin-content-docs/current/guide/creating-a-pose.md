---
slug: /creating-a-pose
title: Crearea unei poziții
description: "Cum funcționează pozițiile și orientările în KodiPursuit: sistemul de axe, coordonatele, toleranțele și clasa Point."
keywords: ["poziție FTC", "coordonate teren", "orientare"]
---

O poziție (pose) înseamnă un loc și o orientare. În KodiPursuit este un `Point`: `x` și `y` în milimetri, iar `theta` în grade.

## Sistemul de axe {/* #the-field-frame */}

- Unitățile sunt **milimetri și grade**.
- Orientarea este pozitivă în sens antiorar, de la 0 la 360.
- La orientarea 0, **+X este dreapta robotului** și **+Y este înainte**.
- Robotul începe un OpMode la (0, 0), cu orientarea 0. Orice poziție se măsoară de acolo.

## Alegerea coordonatelor și a toleranțelor {/* #choosing-coordinates-and-tolerances */}

**Coordonate.** Locul și direcția robotului în momentul în care este construit sunt (0, 0, 0). De acolo, +X este dreapta, +Y este înainte, iar orientările sunt în grade, în sens antiorar. Măsoară fiecare punct din acea poziție de start. `.startPose(...)`, sau constructorul cu cinci argumente `new MyRobot(hardwareMap, telemetry, x, y, heading)`, doar așază robotul pe terenul din KodiVisualizer. Nu schimbă coordonatele spre care trimiți robotul.

**Când se consideră atins un waypoint.** Un punct de trecere (fără orientare și care nu este ultimul) este depășit când robotul ajunge la mai puțin de `targetR`. Un punct cu orientare, ca și ultimul punct al unui traseu, se încheie în limitele `toleranceXY` **și** `toleranceR`. Traseul se termină prima dată când robotul intră în ele, deci mai poate aluneca puțin. Testul 10 din tuner măsoară unde se oprește cu adevărat.

**Cât de strânse.** Cât testezi, începe larg (de exemplu 30 mm și 3 grade), ca traseele să se termine sigur. Pentru meci, strânge doar cât are nevoie sarcina și cât testul 10 încă trece. Valorile mai strânse durează mai mult și se pot termina cu `TIMED_OUT`.

**Sfat.** Ține punctele într-o singură clasă pe care KodiVisualizer o poate modifica, ca să le schimbi între rulări fără recompilare. Are nevoie de `com.kodivisualizer.Config` și de câmpuri `public static`, fără `final`:

```java
@Config
public static class AutoPoints {
    public static double PICKUP_X = 600, PICKUP_Y = 600, PICKUP_HEADING = 90;
}
```

## Creează o poziție {/* #make-a-pose */}

```java
Point start = new Point(0, 0, 0);       // x, y in mm, theta in degrees
Point pickup = new Point(600, 600, 90); // 600 mm right, 600 mm forward, turned to 90 degrees
Point passThrough = new Point(400, 0);  // no theta: keep the current heading target
```

Un `Point` creat fără `theta` are `theta` egal cu `NaN`, adică „păstrează orientarea țintă curentă”.

## Citește poziția robotului {/* #read-the-robots-pose */}

Robotul știe unde se află. Întreabă-l care îi sunt poziția, viteza și punctul de oprire prezis:

```java
Point p = bot.robot.pose();       // p.x and p.y in mm, p.theta in degrees
MotionState m = bot.robot.motion(); // pose, raw and filtered velocity in mm/s, predicted stop
```

Pozițiile apar pe telemetrie ca `(120.5, -30.0, 90.0 deg)`.

## Folosește o poziție într-un traseu {/* #use-a-pose-in-a-path */}

Nu dai urmăritorului un `Point`. Îi dai numerele:

| Apel | Ce înseamnă |
|---|---|
| `goTo(x, y)` | Mergi la această poziție și păstrează orientarea țintă curentă. |
| `goTo(x, y, degrees)` | Mergi la această poziție și rotește-te la această orientare. |

Pagina următoare arată cum pui mai multe la rând: [crearea unui goTo înlănțuit](./chained-goto.md).
