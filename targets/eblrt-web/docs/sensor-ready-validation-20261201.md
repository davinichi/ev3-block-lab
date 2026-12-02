# Sensor readiness update — 2026-12-01

- Build: sensor-ready1 / helper feature version 14.
- UART ready + no PORT_CHANGED + two fresh buffer indexes, before all user tasks.
- Ready timeout: 10 seconds; motors remain stopped; error shown for 5 seconds; BACK abort supported.
- Zero measurements are valid and are never used as a readiness heuristic.
- Touch/I2C settling unchanged. Runtime unplug/mode-change monitoring is outside this startup change.

## Verification

- Full Node and host-C suite: 433 tests, 432 passed, 0 failed, 1 hardware-only skipped.
- ARM model: 8 scenarios passed (fresh zero, 3s delay, timeout, BACK, fetch error, slow multiport, stale READY, PORT_CHANGED).
- Real ARM builds using bundled SDK: ReadySonar 117400 bytes; ReadyParallel 121932 bytes.
- Real ARM builds using official EV3RT 1.2 SDK: ReadySonar12 117400 bytes; ReadyParallel12 121932 bytes. Windows path/Ruby Makefile adapters retained; official API and driver headers used.
- Browser: editor and compile dialog rendered, new readiness guidance visible; no console errors recorded.
- Windows full and update ZIPs include the new runtime dependency and match one bootstrap URL.
- Physical EV3 test of this update is pending. No claim is made about physical UART timings or every sensor model.

## Hardware check

Use the previous B+C 20% program with port 2 ultrasonic and stop at 15cm. Keep wheels raised initially. Confirm cold start, re-run, and disconnected-sensor timeout with no motor start. Recompile and retransfer; existing binaries do not change.
