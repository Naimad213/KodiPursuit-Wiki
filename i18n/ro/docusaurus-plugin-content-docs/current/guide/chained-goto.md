---
slug: /chained-goto
title: Crearea unui goTo înlănțuit
sidebar_label: goTo înlănțuit
description: "Pune waypoint-uri în coadă cu goTo, pornește-le cu execute și alege între puncte de trecere și opriri precise."
keywords: ["goTo", "waypoint-uri", "înlănțuire trasee"]
---

Un traseu are trei faze, iar fiecare apel aparține exact uneia dintre ele.

## Coadă, pornire, urmărire {/* #queue-start-follow */}

1. **Coadă.** `goTo(...)` adaugă un waypoint într-o listă și returnează *același* `KodiPursuit`, deci `kodiPursuit.goTo(1, 2).goTo(3, 4)` este doar `kodiPursuit.goTo(1, 2); kodiPursuit.goTo(3, 4);` pe o singură linie. Încă nu se mișcă nimic. Un waypoint cu x sau y care nu este finit (NaN sau infinit) este ignorat.
2. **Pornire.** `execute()` ia toată lista, **o golește** (ca următorul lanț să înceapă curat) și pornește rularea. Revine imediat. Dacă rulează deja un traseu, `execute()` nu face nimic, iar punctele puse în coadă se pierd: așteaptă întâi `finished()` sau apelează `kill()`.
3. **Urmărire.** La fiecare 10 ms, un timer citește poziția robotului, alege un punct mai în față pe traseu, transformă eroarea în putere pentru motoare și verifică dacă waypoint-ul a fost atins. Între timp, OpMode-ul tău continuă să ruleze.

## Înlănțuie două waypoint-uri {/* #chain-two-waypoints */}

```java
bot.kodiPursuit
        .goTo(600, 0)            // queue: go to x = 600 mm, y = 0, keep the heading
        .goTo(600, 600, 90)      // queue: then to (600, 600) and finish facing 90 degrees
        .execute();              // start; returns immediately, the robot drives from a timer
```

## Cele două feluri de waypoint {/* #the-two-kinds-of-waypoint */}

| Apel | Fel | Robotul îl consideră atins când | Orientare |
|---|---|---|---|
| `goTo(x, y)` | **trecere** | este la mai puțin de `targetR` mm | păstrează ținta curentă |
| `goTo(x, y, degrees)` | **oprire precisă** | este la mai puțin de `toleranceXY` mm **și** `toleranceR` grade | se rotește la `degrees` |
| ultimul `goTo` al unui traseu | **oprire precisă**, întotdeauna | în limitele `toleranceXY` și `toleranceR` | ultimul unghi dat |

Punctele de trecere dau forma traseului fără oprire. La opririle precise, robotul încetinește și se așază.

**Pașii următori:** [urmărește traseul](./following-a-path.mdx) din OpMode-ul tău.
