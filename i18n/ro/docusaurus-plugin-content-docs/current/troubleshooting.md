---
slug: /troubleshooting
title: Depanare
description: "Găsește ce vezi pe robot sau în KodiVisualizer, de ce se întâmplă și cum rezolvi."
keywords: ["probleme robot FTC", "deviația odometriei", "NOT TUNED"]
---

Găsește în coloana din stânga ce vezi. Coloana din mijloc spune de ce, iar cea din dreapta spune ce să faci.

## KodiPursuit {/* #kodipursuit */}

| Ce vezi | Cauza probabilă | Rezolvare |
|---|---|---|
| „Could not find the ... named 'x'” pe telemetrie | Numele nu se potrivește cu Robot Configuration | Corectează numele sau configurația |
| O roată se învârte invers | Sensul motorului | Pune `reversed` pe `true` pentru acea roată în `DriveConstants` |
| X și Y sunt inversate, sau înainte este X | Axele Pinpoint | `.forwardIsX(true)` (implicit) sau `.forwardIsX(false)` pe `PinpointConstants` |
| Orientarea crește în sens greșit (două roți) | Orientarea Control Hub-ului | Corectează direcțiile logo / USB în `.hubOrientation(...)` |
| Distanța scade în loc să crească | Sensul encoderului | `.encoderDirections(...)` pe `TwoWheelConstants` |
| Poziția deviază la rotirea pe loc | Decalajele roților de odometrie | Măsoară-le și setează `.forwardPodX(...)` și `.strafePodY(...)` pe `PinpointConstants`, sau `.podOffsets(x, y)` pe `TwoWheelConstants` |
| Depășește ținta | Distanță de frânare prea scurtă | Crește `vBr` / `hBr` / `rBr` sau scade `vV` |
| Taie prea mult colțurile | Lookahead prea lung | Scade `targetR` |
| `NOT TUNED: set ...` și robotul nu se mișcă | Valorile de urmărire sunt încă 0 | Setează valorile listate peste 0 în KodiVisualizer (`KodiConfig`) |
| „TICKS_PER_MM is 0” (două roți) | Scala encoderului nu a fost setată | Setează `KodiConfig.TICKS_PER_MM` pentru roțile tale |
| Traseul se termină cu `TIMED_OUT` | Un waypoint a durat mai mult decât `timeoutSec`, sau toleranța este prea strânsă | Crește `timeoutSec` sau `toleranceXY` |
| `Subsystem id N is already used by ...` | Două subsisteme au același id | Dă fiecăruia propriul id de la 0 la 15 (cel mai mic rulează primul) |
| Oprirea prezisă sare | Viteza brută este zgomotoasă | Setează `kalmanQ` și `kalmanR` peste 0 (încearcă 0.1 și 1), apoi verifică testul 9 din tuner |
| `cannot find symbol ... follower` după o actualizare | `follower` a fost redenumit după 2.2.0 | Folosește `bot.kodiPursuit` și `robot.kodiPursuit()` |
| Telemetria a dispărut după o actualizare | `bot.update()` nu mai trimite telemetrie | Folosește `bot.updateWithTelemetry()` sau `bot.update(myLines)` |
| Traseul se termină cu `LOCALIZATION_LOST` | Poziția nu a putut fi citită sau nu a venit una nouă timp de aproximativ 250 ms | Verifică firele Pinpoint-ului sau ale encoderelor și rulează testul 2 din tuner. Repornește OpMode-ul dacă nu revine |
| `Subsystem errors: ...` pe telemetrie | Unul dintre subsistemele tale a aruncat o eroare | Citește ultima eroare din mesaj și repară acel subsistem |
| Tunerul s-a oprit cu `KodiTuner EMERGENCY STOP` | A fost apăsat START (sau START + A la asocierea unui gamepad) | Asociază gamepad-urile în timpul init-ului, apoi rulează din nou OpMode-ul |

## KodiVisualizer {/* #kodivisualizer */}

| Ce vezi | Cauza probabilă | Rezolvare |
|---|---|---|
| Pagina nu se încarcă | Aplicația robotului nu a fost repornită după instalare, sau nu ești pe Wi-Fi-ul ei | Repornește aplicația și conectează-te la Wi-Fi-ul robotului |
| Pornește deconectată pe `localhost:5173` | Prima vizită în modul local nu se conectează automat. După ce te-ai conectat o dată, aplicația ține minte adresa și se conectează la încărcare | Pornește `npm run mock` (sau serverul robotului) și apasă **Connect** |
| „Reconnecting” în partea de sus | Adresa din casetă nu este a robotului, sau altceva folosește portul 8030 | Folosește adresa robotului și eliberează portul 8030 |
| Nicio valoare în Config | Clasa nu are `@Config`, sau câmpurile nu sunt `public static`, sau sunt `final` | Adaugă `@Config` și fă câmpurile `public static`, fără `final` |
| „Use controller” nu face nimic, sau spune că browserul nu îl lasă să citească controlere | Controlerul nu a fost trezit, sau browserul este Firefox | Apasă întâi un buton pe controler, lasă o dată joystick-urile libere și folosește Chrome sau Edge |
| Nu apare bara de OpMode-uri, în 2.1.0 sau mai vechi | Două OpMode-uri `@Utility` din SDK 12 o ascund | Actualizează KodiVisualizer sau adaugă `@Disabled` la amândouă |
| Controlerul este „not in use” | Un controler de la Driver Station ține acel gamepad | Deconectează-l de acolo sau folosește celălalt număr de gamepad |
| Poziția nu se mișcă | `robot.update()` nu rulează, sau o buclă manuală nu apelează `pose` și `update` | Apelează `robot.update()`, sau `KodiVisualizer.poseFromStart(...)` + `KodiVisualizer.update()` o dată pe buclă |

Jurnalul robotului are linii care încep cu `KodiVisualizer` pentru orice nu a putut face.

### Probleme de afișare în browser {/* #browser-display-or-layout-issues */}

Dacă KodiVisualizer arată stricat, are controale suprapuse sau încarcă un aspect vechi în fereastra obișnuită a browserului (mai ales când merge bine într-o fereastră Incognito sau privată), verifică aceste patru cauze din browser:

1. **Un Service Worker rămas (cel mai des pe `localhost`).** Dacă ai rulat înainte altă aplicație (un PWA React, un build Next.js sau o previzualizare Vite) pe același port, un Service Worker vechi poate servi în continuare fișiere expirate. Deschide DevTools (`F12`), mergi la **Application -> Storage**, verifică să fie bifat **Unregister service workers**, apasă **Clear site data** și reîncarcă forțat (`Ctrl + Shift + R`).
2. **Cache CSS/JS agresiv.** Deschide DevTools (`F12`), mergi la fila **Network**, bifează **Disable cache**, apoi clic dreapta pe butonul de reîncărcare și alege **Empty Cache and Hard Reload**.
3. **Extensii care injectează stiluri sau blochează scripturi.** Extensii ca Dark Reader, blocatoare de reclame (uBlock Origin), schimbătoare de fonturi sau injectoare de CSS nu rulează implicit în Incognito. Deschide `chrome://extensions`, dezactivează-le pentru `localhost` sau `192.168.43.1`, apoi reîncarcă.
4. **`localStorage` sau cookie-uri care strică starea interfeței.** Setările de temă sau adresele de robot salvate de o versiune mai veche pot strica interfața. **Clear site data** de la pasul 1 șterge automat `localStorage` și cookie-urile pentru acea adresă.
