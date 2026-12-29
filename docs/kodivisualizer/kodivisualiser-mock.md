---
slug: /kodivisualiser-mock
title: KodiVisualizer mock setup
sidebar_label: Mock setup
description: "Run KodiVisualizer on your computer against a simulated robot, with no Control Hub."
keywords: [FTC simulator, mock robot]
---

The mock setup runs KodiVisualizer on your computer against a simulated robot. You need no Control Hub, no robot, and no Wi-Fi to try it.

## What you need {/* #what-you-need */}

- **Node 22.**
- The `KodiVisualiser` repository on your computer.

## Start the mock robot {/* #start-the-mock-robot */}

Open a terminal in the `visualizer` folder of the repository, install the packages, and start the mock robot:

```bash
cd visualizer
npm ci
npm run mock      # a simulated robot on localhost:8030
```

Leave this terminal running. The app and the robot exchange JSON over a WebSocket on port 8030, and the mock robot is the robot's side of that.

## Start the app {/* #start-the-app */}

Open a **second** terminal in the same folder and run:

```bash
npm run dev       # the app on localhost:5173
```

Open `http://localhost:5173` in your browser. The first time you open it locally, the app starts offline so it does not spam connection errors while you plan paths. Once you have connected, it remembers the address and connects on load. Make sure the address box at the top says `localhost:8030` and click **Connect**.

## What to try {/* #what-to-try */}

- Place `goTo` waypoints on the field and watch how the pursuit follower drives them.
- Change a tuning value in the **Config** or **Path** tab and watch the run update.
- Mirror a path to the other alliance or the other half of the field with one click.
- Save a path as a `.kodi.json` file, or export the Java calls for KodiPursuit.

## Check your changes {/* #check-your-changes */}

If you change the app, run its checks:

```bash
npm run check && npm test && npm run build
```

:::note[Remember]

The mock robot is a simulation. Its drive has no inertia, battery sag, or wheel slip, so a real robot lags behind it.

:::

**Next steps:** when you are ready for the real robot, see [Modifying constants in KodiVisualizer](./kodivisualiser-constants.md).
