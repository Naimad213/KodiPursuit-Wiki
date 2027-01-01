---
slug: /autonomous-usage
title: Folosirea în autonomie
description: "O autonomie FTC completă cu KodiPursuit, scrisă ca un singur switch simplu, cu timere și mecanisme."
keywords: ["autonomie FTC", "mașină de stări", "switch"]
---

Condusul este doar jumătate din autonomie. Urmăritorul rulează din propriul timer. Mecanismele tale (intake, lift, clește) rulează din bucla OpMode-ului, cu un `update()` la fiecare trecere. `AutoTemplate` este un exemplu complet și funcțional, scris cu un `switch` simplu:

```java
MyRobot bot = new MyRobot(hardwareMap, telemetry);                  // all the setup
ElapsedTime timer = new ElapsedTime();
try {
    while (opModeInInit()) {
        bot.initLoop();                                             // shows problems while you wait
    }

    Step step = Step.GO_TO_PICKUP;
    if (opModeIsActive()) bot.kodiPursuit.goTo(600, 600, 90).execute(); // start driving; returns at once

    while (opModeIsActive() && step != Step.DONE) {
        bot.update();                                               // run the robot and the subsystems

        if (bot.kodiPursuit.status() == PathStatus.NOT_TUNED) continue;

        switch (step) {
            case GO_TO_PICKUP:
                if (bot.near(600, 600, 150)) bot.intake.collect();  // still gliding in
                if (bot.kodiPursuit.finished()) {
                    PathStatus st = bot.kodiPursuit.status();
                    if (st == PathStatus.NOT_TUNED) break;
                    if (st != PathStatus.FINISHED) {                 // timed out, lost or killed
                        bot.intake.stop();
                        step = Step.DONE;
                        break;
                    }
                    timer.reset();
                    step = Step.WAIT_FOR_PIECE;
                }
                break;

            case WAIT_FOR_PIECE:
                if (timer.seconds() > 1.5) {
                    bot.intake.stop();
                    bot.kodiPursuit.goTo(0, 1200, 0).execute();
                    step = Step.GO_TO_SCORE;
                }
                break;

            case GO_TO_SCORE:
                if (bot.kodiPursuit.finished()) {
                    PathStatus st = bot.kodiPursuit.status();
                    if (st == PathStatus.NOT_TUNED) break;
                    if (st != PathStatus.FINISHED) {                 // timed out, lost or killed
                        bot.intake.stop();
                        step = Step.DONE;
                        break;
                    }
                    bot.intake.eject();
                    timer.reset();
                    step = Step.RELEASE;
                }
                break;

            case RELEASE:
                if (timer.seconds() > 0.8) { bot.intake.stop(); step = Step.DONE; }
                break;

            case DONE:
                break;
        }
    }
} finally {
    bot.shutdown();                                                 // mechanisms off, then everything stops
}
```

Fiecare `case` este un pas: spune ce se face cât durează pasul și schimbă `step` când s-a terminat. Ca să modifici autonomia, schimbă numerele sau adaugă un pas (un nume nou în enum-ul `Step` și un `case` nou).

Dacă o deplasare se termină altfel decât cu `FINISHED` (timp depășit, localizare pierdută sau oprire), autonomia oprește intake-ul și se încheie. Cât starea este `NOT_TUNED`, nu rulează niciun pas.

**Așteptarea se face cu un timer** (`ElapsedTime`), niciodată cu `sleep()`. Un OpMode care doarme nu poate ține în funcțiune robotul, telemetria sau butonul de stop.

`bot.near(x, y, radius)` este true când robotul este *pe cale să se oprească* lângă un punct, deci un mecanism poate porni înainte ca robotul să ajungă.

Ce ar trebui să vezi: robotul merge la (600, 600) și se rotește la 90 de grade. Intake-ul pornește cât robotul încă alunecă spre punct. După 1.5 s, robotul merge la (0, 1200), iar intake-ul scoate piesa timp de 0.8 s.

:::tip[A mers dacă]

Intake-ul pornește înainte ca robotul să se oprească complet la preluare și este oprit din nou la final.

:::

**Pașii următori:** citește despre [stările](./states.md) în care se poate termina un traseu.
