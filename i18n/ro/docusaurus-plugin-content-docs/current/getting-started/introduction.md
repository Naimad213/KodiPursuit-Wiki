---
slug: /introduction
title: Introducere
description: "KodiPursuit este un urmăritor de traseu pure pursuit pentru roboți FTC cu șasiu mecanum. Vezi cum se deplasează, cum frânează și cu ce hardware merge."
keywords: ["pure pursuit", "bibliotecă FTC", "urmărire traseu"]
---

KodiPursuit este un urmăritor de traseu pure pursuit pentru roboți FTC, făcut să fie ușor de citit și rapid de reglat. Îți descrii hardware-ul o singură dată, rulezi un singur OpMode de reglare și conduci.

:::note[Unități]

**Unități peste tot: milimetri și grade.** Orientarea este pozitivă în sens antiorar, de la 0 la 360. La orientarea 0: **+X este dreapta robotului, +Y este înainte.** Robotul începe un OpMode la (0, 0), cu orientarea 0.

:::

## Cum se deplasează {/* #how-it-drives */}

Traseul tău este o listă de waypoint-uri unite prin linii drepte. Nu folosește spline-uri sau curbe: urmăritorul are nevoie doar de direcția liniei dintre două waypoint-uri.

La fiecare 10 ms, urmăritorul face trei lucruri:

- Găsește cel mai apropiat punct de pe linia curentă.
- Țintește un punct aflat puțin mai departe pe acea linie (lookahead). Cu cât robotul e mai departe de linie, cu atât lookahead-ul e mai lung, ceea ce îl aduce înapoi mai repede.
- Transformă ținta în putere pentru roți.

## Cum frânează {/* #how-it-slows-down */}

Fiecare axă (înainte, lateral, rotație) are propriul profil de mișcare. Puterea crește cu o accelerație stabilită până la o viteză maximă. În interiorul distanței de frânare, puterea coboară la zero pe o curbă arctangentă. Curba este lină, așa că robotul ajunge ușor la țintă și nu își taie puterea în ultimul moment.

## Cu ce funcționează {/* #what-it-works-with */}

- Un șasiu mecanum.
- Un goBILDA Pinpoint, sau două roți de odometrie și IMU-ul din Control Hub.
- Android Studio, pe FTC SDK 12.

Nimic din bibliotecă nu doarme. Urmăritorul și odometria rulează din timere, iar buclele OpMode-ului tău nu apelează niciodată `sleep()`.

**Pașii următori:** citește [Cerințele](./prerequisites.md) înainte să începi.

## Credite și contact {/* #credits-and-contact */}

- Baza de pure pursuit este adaptată după arhitectura lui Soiu Cristian-Ionuț ([@xKristee29](https://github.com/xKristee29)) din [KodiFTC2025-2026](https://github.com/xKristee29/KodiFTC2025-2026).
- Pedro Pathing a inspirat stilul de reglare (un OpMode cu un meniu de teste care îți spune ce să schimbi) și ideea de a declara șasiul și localizatorul o singură dată, ca obiecte simple de constante. Nu este folosit cod Pedro.
- goBILDA a făcut calculatorul de odometrie Pinpoint. Biblioteca folosește driverul care vine cu FTC SDK.
- Kodikas Robotics, echipa FTC #24032: contact@kodikas.site, Instagram team_kodikas, Facebook Kodikas Robotics.
