# KPS Multicheck6010 Simulator

Standalone browser simulator that includes:

- A Multicheck-style TFT screen layout (function line, results, status, monitor, options, time/battery).
- Full test family coverage from the manual:
  - Insulation resistance
  - Continuity (R Low + low-current continuity)
  - RCD (contact voltage, trip time, trip current, auto sequence)
  - Fault loop impedance (normal + non-trip)
  - Line impedance
  - Phase sequence
  - Voltage/frequency
  - Earth resistance (Re 3-wire + 4-wire)
  - Specific earth resistance (Ro)
- Interactive wiring bench where the test only runs when required connections are made.

## Run

Open [index.html](./index.html) in any modern browser.

## Notes

This is a software simulator for training and procedure practice. It does not control real hardware and should not be used as a substitute for certified electrical safety testing.
