---
slug: /kodivisualiser-constants
title: Modificarea constantelor în KodiVisualizer
sidebar_label: Schimbarea constantelor
description: "Schimbă valorile @Config din browser cât rulează robotul FTC, vezi-i poziția pe teren și condu-l cu un controler."
keywords: ["dashboard FTC", "reglare în timp real", "@Config"]
---

KodiVisualizer desenează robotul tău pe terenul BIOBUZZ cât rulează codul, îți permite să schimbi valorile `@Config` din browser și planifică trasee `goTo` pentru urmăritorul KodiPursuit pe același teren.

## Adaugă-l pe robot {/* #add-it-to-your-robot */}

Ai nevoie doar de dependența Gradle. Nu trebuie să clonezi sau să imporți depozitul KodiVisualizer.

Deschide `build.dependencies.gradle` și adaugă un depozit și o dependență:

```groovy
repositories {
    maven { url 'https://naimad213.github.io/KodiVisualiser/maven' }
}
dependencies {
    implementation 'io.github.naimad213:kodivisualizer:2.1.1'
}
```

Sincronizează Gradle cât calculatorul este conectat la internet (nu la Wi-Fi-ul robotului).

## 1. Schimbă valori în timp real cu `@Config` {/* #1-change-values-live-with-config */}

Pune `@Config` pe orice clasă ale cărei valori vrei să le reglezi din browser cât rulează un OpMode. Fiecare câmp `public static` fără `final` apare în fila **Config** a aplicației, ca să îl schimbi pe loc, fără să reinstalezi:

```java
import com.kodivisualizer.Config;

@Config
public class DriveTuning {
    public static double kP = 0.1;   // editable live in the browser
    public static boolean fieldCentric = true;
    public static int[] liftPositions = {0, 400, 900};
}
```

Tipurile suportate sunt `boolean`, `byte`, `short`, `int`, `long`, `float`, `double`, variantele lor obiect, `String`, enum-uri, tablouri din acestea și propriile tale obiecte cu câmpuri publice (până la patru niveluri). `char` și colecțiile din biblioteci, cum ar fi listele, sunt sărite, iar jurnalul robotului explică de ce.

Dacă altă bibliotecă din proiect folosește `@Configurable` din Panels sau altă adnotare `@Config`, și acele clase apar automat. Poți ascunde câmpuri individuale cu `@IgnoreConfigurable` din Panels.

## 2. Trimite poziția robotului și telemetria {/* #2-send-the-robots-pose-and-telemetry */}

Dacă folosești `KodiRobot` (prin `MyRobot`), `robot.update()` trimite deja `poseFromStart`, `rawSpeed`, `filteredSpeed` și `pathStatus` și apelează `KodiVisualizer.update()` pentru tine. Pune doar `.startPose(900, 300, 90)` pe `KodiRobot.Builder`:

```java
new KodiRobot.Builder(hardwareMap, telemetry)
        .drive(driveConstants)
        .localizer(pinpointConstants)
        .startPose(900, 300, 90);
```

Dacă folosești clasele de nivel mai jos, fără `KodiRobot`, apelează `startAt` o dată la init și `poseFromStart` + `update` o dată pe buclă:

```java
KodiVisualizer.startAt(900, 300, 90);
```

```java
Point p = bot.robot.pose();                    // KodiPursuit: mm and degrees
KodiVisualizer.poseFromStart(p.x, p.y, p.theta);
KodiVisualizer.put("lift", lift.position());
KodiVisualizer.update();
```

Dacă folosești alt urmăritor, cu coordonate de teren, apelează în schimb `KodiVisualizer.pose(x, y, headingRadians)`.

`update()` trimite telemetria și lasă bucla ta să vadă valorile modificate în aplicație. Java garantează asta pentru un câmp simplu doar dacă bucla ta apelează `KodiVisualizer.update()` sau dacă acel câmp este `volatile`.

## 3. Deschide panoul și modifică valori {/* #3-open-the-dashboard-and-edit-values */}

1. Instalează codul pe robot, conectează laptopul la Wi-Fi-ul robotului și deschide `http://192.168.43.1:8080/kodi`. Aplicația se conectează automat la robot.
2. Deschide fila **Config** și găsește-ți clasa.
3. Modifică o valoare. Apare ca salvată doar după ce robotul o confirmă.
4. Codul tău citește noua valoare data viitoare când folosește câmpul.

Robotul uită modificările făcute în timp real când repornește. Cardul **Your values** din fila **Config** păstrează în browser fiecare valoare schimbată și o scrie ca Java. Apasă **Copy code** și lipește codul în `setConstants()`.

Schimbă valorile din interiorul obiectelor de configurare, nu înlocui obiectele cât rulează un OpMode. O modificare care ajunge la un obiect înlocuit este raportată ca eșuată.

Poți și să inițializezi, să pornești și să oprești OpMode-uri din bara de sub antet, să comuți între tema luminoasă și cea întunecată (tema întunecată inversează plăcile terenului și păstrează culorile alianțelor) și să oglindești un traseu planificat pentru cealaltă alianță sau cealaltă jumătate de teren cu un singur clic.

## Schimbă valorile de urmărire KodiPursuit {/* #change-kodipursuits-pursuit-values */}

În planificator, pune waypoint-uri `goTo` pe teren și urmărește cum le parcurge urmăritorul, cu lookahead-ul, frânarea și toleranțele lui. Schimbă orice valoare de reglare, cum ar fi `targetR` sau `targetT`, iar rularea simulată se actualizează. Valorile din plan și cele ale robotului pot fi copiate în ambele sensuri.

Simularea este o portare a claselor urmăritorului. Șasiul simulat nu are inerție, cădere de tensiune sau alunecare a roților, deci un robot real rămâne în urma lui.

## Condu cu un controler din browser {/* #drive-with-a-controller-from-the-browser */}

Un controler conectat la calculator poate ține locul gamepad-ului 1 sau 2 al OpMode-ului, în boxă și pe banc. Nu înlocuiește Driver Station sau butonul lui de stop, deci ține Driver Station la îndemână. Nu este pentru meciuri.

1. Ridică robotul, ca roțile să nu atingă solul, până știi ce fac joystick-urile.
2. Conectează controlerul la calculator prin Bluetooth sau cablu și apasă un buton pe el. Browserele ascund controlerul până atunci.
3. Lângă butoanele OpMode-ului, alege Gamepad 1 sau 2 și apasă **Use controller**. Îl pornești tu de fiecare dată. Aplicația nu o face niciodată singură.
4. Lasă o dată joystick-urile și butoanele libere. Nimic nu se mișcă înainte, iar pasul este necesar din nou de fiecare dată când un OpMode este inițializat, pornit sau oprit.

Controlerul se oprește când fereastra aplicației nu mai este activă, când controlerul se deconectează, când se încheie conexiunea și când robotul răspunde în mai mult de jumătate de secundă. După oricare dintre acestea, apasă din nou **Use controller**.

- Un comutator ținut minte de codul robotului, cum ar fi un intake pornit cu o singură apăsare, continuă să ruleze până apeși Stop.
- Deconectează întâi gamepad-urile de la Driver Station. Unul activ acolo are prioritate pe numărul lui.
- Folosește Chrome sau Edge. Robotul servește aplicația prin `http` simplu, unde Firefox oprește controlerele.

## Alte file {/* #other-tabs */}

- **Tune** încarcă traseele de test ale tunerului (înainte, lateral, rotație, pătrat), arată depășirea și deviația cu aceleași sfaturi ca tunerul de pe robot și înregistrează o rulare de pe robot. Ca să înregistrezi, trimite vitezele cu `KodiVisualizer.put("rawSpeed", ...)` și `KodiVisualizer.put("filteredSpeed", ...)`, în mm/s.
- **Geometry** arată cum alege urmăritorul punctul spre care se îndreaptă.
- **Telemetry** arată valorile pe care le trimiți cu `KodiVisualizer.put(...)`.

Poți și să desenezi traseul urmărit de codul tău cu `KodiVisualizer.path(...)` (coordonate de teren) sau `KodiVisualizer.pathFromStart(...)`.

## Limite {/* #limits */}

Nu există în această versiune: trasee curbe, terenurile altor sezoane (doar BIOBUZZ), alți urmăritori de traseu și verificarea obstacolelor. Clasele OnBot Java nu sunt suportate, iar interfața are nevoie de un laptop sau o tabletă.

## Oprește-l pentru meciuri {/* #turn-it-off-for-matches */}

`KodiVisualizer.setEnabled(false)` oprește serverul și pagina web, iar aplicația robotului ține minte asta până apelezi `setEnabled(true)`. Oricine este pe Wi-Fi-ul robotului poate deschide aplicația și poate schimba valori. Oprește-l pentru meciuri și citește Competition Manual-ul curent. Dacă scoți dependența, șterge și fiecare `@Config` și importul lui din codul tău.

**Pașii următori:** încearcă-l fără robot, cu [robotul simulat](./kodivisualiser-mock.md).
