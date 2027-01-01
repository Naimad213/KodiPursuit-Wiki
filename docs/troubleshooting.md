---
slug: /troubleshooting
title: Troubleshooting
description: "Find what you see on the robot or in KodiVisualizer, why it happens and how to fix it."
keywords: [FTC robot problems, odometry drift, NOT TUNED]
---

Find what you see in the left column. The middle column says why, and the right column says what to do.

## KodiPursuit {/* #kodipursuit */}

| You see | Likely cause | Fix |
|---|---|---|
| "Could not find the ... named 'x'" on telemetry | The name does not match the Robot Configuration | Fix the spelling or the configuration |
| A wheel spins backwards | Motor direction | Set that wheel's `reversed` to `true` in `DriveConstants` |
| Pose X and Y swapped, or forward is X | Pinpoint axes | `.forwardIsX(true)` (default) or `.forwardIsX(false)` on `PinpointConstants` |
| Heading goes the wrong way (two wheels) | Control Hub orientation | Fix the logo / USB directions in `.hubOrientation(...)` |
| Distance counts backwards | Encoder direction | `.encoderDirections(...)` on the `TwoWheelConstants` |
| Pose drifts while turning in place | Pod offsets | Measure them and set `.forwardPodX(...)` and `.strafePodY(...)` on `PinpointConstants`, or `.podOffsets(x, y)` on `TwoWheelConstants` |
| Overshoots the target | Brake distance too short | Raise `vBr` / `hBr` / `rBr`, or lower `vV` |
| Cuts corners too much | Lookahead too long | Lower `targetR` |
| `NOT TUNED: set ...` and the robot will not move | Pursuit values are still 0 | Set the listed values above 0 in KodiVisualizer (`KodiConfig`) |
| "TICKS_PER_MM is 0" (two wheels) | The encoder scale was never set | Set `KodiConfig.TICKS_PER_MM` for your wheels |
| Path ends `TIMED_OUT` | A waypoint took longer than `timeoutSec`, or the tolerance is too tight | Raise `timeoutSec` or `toleranceXY` |
| `Subsystem id N is already used by ...` | Two subsystems share an id | Give each its own id from 0 to 15 (lower runs first) |
| Predicted stop jumps around | Raw velocity is noisy | Set `kalmanQ` and `kalmanR` above 0 (try 0.1 and 1), then check tuner test 9 |
| `cannot find symbol ... follower` after an update | `follower` was renamed after 2.2.0 | Use `bot.kodiPursuit` and `robot.kodiPursuit()` |
| Telemetry went quiet after an update | `bot.update()` no longer sends telemetry | Use `bot.updateWithTelemetry()` or `bot.update(myLines)` |
| Path ends `LOCALIZATION_LOST` | The position could not be read, or no new one arrived for about 250 ms | Check the Pinpoint or encoder wiring and run tuner test 2. Restart the OpMode if it does not come back |
| `Subsystem errors: ...` on telemetry | One of your subsystems threw an error | Read the last error in the message and fix that subsystem |
| The tuner ended with `KodiTuner EMERGENCY STOP` | START was pressed (or START + A while binding a gamepad) | Bind gamepads during init, then re-run the OpMode |

## KodiVisualizer {/* #kodivisualizer */}

| You see | Likely cause | Fix |
|---|---|---|
| The page does not load | The robot controller app was not restarted after deploying, or you are not on its Wi-Fi | Restart the app and join the robot's Wi-Fi |
| Starts offline on `localhost:5173` | A first visit in local dev mode does not auto-connect. Once you have connected, the app remembers the address and connects on load | Start `npm run mock` (or your robot server) and click **Connect** |
| "Reconnecting" at the top | The address in the box is not the robot's, or something else uses port 8030 | Use the robot's address and free port 8030 |
| No values in Config | The class has no `@Config`, or its fields are not `public static`, or they are `final` | Add `@Config` and make the fields `public static` and not `final` |
| "Use controller" does nothing, or says the browser does not let it read controllers | The controller was not woken up, or the browser is Firefox | Press a button on the controller first, let go of the sticks once, and use Chrome or Edge |
| No OpMode bar, in 2.1.0 or older | Two `@Utility` OpModes in SDK 12 hide it | Update KodiVisualizer, or add `@Disabled` to both |
| The controller is "not in use" | A Driver Station controller holds that gamepad | Unplug it there, or use the other gamepad number |
| The pose does not move | `robot.update()` is not running, or a manual loop does not call `pose` and `update` | Call `robot.update()`, or `KodiVisualizer.poseFromStart(...)` + `KodiVisualizer.update()` once per loop |

The robot log has lines starting with `KodiVisualizer` for anything it could not do.

### Browser display or layout issues {/* #browser-display-or-layout-issues */}

If KodiVisualizer looks broken, shows overlapping controls, or loads an old layout in your regular browser window (especially when it works fine in an Incognito or Private window), check these four browser-side causes:

1. **A leftover Service Worker (most common on `localhost`).** If you previously ran another app (like a React PWA, Next.js build, or Vite preview) on the same port, an old Service Worker can keep serving stale files. Open DevTools (`F12`), go to **Application -> Storage**, make sure **Unregister service workers** is checked, click **Clear site data**, and hard reload (`Ctrl + Shift + R`).
2. **Aggressive CSS/JS cache.** Open DevTools (`F12`), go to the **Network** tab, check **Disable cache**, then right-click the browser refresh button and choose **Empty Cache and Hard Reload**.
3. **Browser extensions injecting styles or blocking scripts.** Extensions like Dark Reader, ad blockers (uBlock Origin), font changers, or custom CSS injectors do not run in Incognito by default. Open `chrome://extensions` and disable them for `localhost` or `192.168.43.1`, then refresh.
4. **Saved `localStorage` or cookies corrupting UI state.** Stored theme settings or robot addresses from an earlier version can leave the UI in a bad state. Clicking **Clear site data** in step 1 clears `localStorage` and cookies for that origin automatically.
