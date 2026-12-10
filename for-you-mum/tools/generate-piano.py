#!/usr/bin/env python3
"""
Generates assets/audio/piano.mp3 — a gentle, original, royalty-free piano loop.

Everything is synthesised from scratch (no samples), so the music is free to use.
You only need this if you want to regenerate the track; the website already
ships with the rendered file.

    python3 tools/generate-piano.py            # writes assets/audio/piano.wav
    ffmpeg -y -i assets/audio/piano.wav -b:a 96k assets/audio/piano.mp3

Requires: numpy (and ffmpeg for the mp3 step).
"""
import os
import wave
import numpy as np

SR = 32000
BPM = 64
BEAT = 60.0 / BPM
rng = np.random.default_rng(7)

NOTE_INDEX = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5,
              "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def freq(name):
    """'A4' -> 440.0"""
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + NOTE_INDEX[pitch]
    return 440.0 * 2 ** ((midi - 69) / 12)


def piano_note(f, dur, vel):
    """A soft, felt-piano-like tone: inharmonic partials, two detuned strings, gentle hammer."""
    length = dur + 3.5
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    B = 0.00035                                   # string inharmonicity
    base_tau = np.interp(f, [60, 1200], [4.2, 1.3])
    for k in range(1, 11):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > SR / 2.3:
            break
        amp = (vel ** (0.6 + 0.12 * k)) / (k ** 1.45)
        tau = base_tau / (1 + 0.55 * (k - 1))
        env = np.exp(-t / tau) * 0.75 + np.exp(-t / (tau * 0.18)) * 0.25
        for detune in (-0.0009, 0.0009):           # two strings, slight beating
            phase = rng.uniform(0, 2 * np.pi)
            out += amp * env * np.sin(2 * np.pi * fk * (1 + detune) * t + phase) * 0.5
    attack = np.minimum(1.0, t / 0.008)
    # damper release after the note's written duration
    release = np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.9))
    # tiny felt "thump"
    thump = rng.normal(0, 1, n) * np.exp(-t / 0.012) * 0.015 * vel
    return (out * attack * release + thump) * 0.22


# ---- composition (F major, original) -----------------------------------------
# Each bar: (bass, [arpeggio notes], [(beat_offset, melody_note, beats, velocity)])
PROG_A = [
    ("F2", ["C3", "F3", "A3", "C4"]),
    ("D2", ["A2", "D3", "F3", "A3"]),
    ("Bb1", ["F2", "Bb2", "D3", "F3"]),
    ("C2", ["G2", "C3", "E3", "G3"]),
    ("F2", ["C3", "F3", "A3", "C4"]),
    ("A1", ["E2", "A2", "C3", "E3"]),
    ("Bb1", ["F2", "Bb2", "D3", "F3"]),
    ("C2", ["G2", "C3", "F3", "G3"]),
]
PROG_B = [
    ("D2", ["A2", "D3", "F3", "A3"]),
    ("Bb1", ["F2", "Bb2", "D3", "F3"]),
    ("F2", ["C3", "F3", "A3", "C4"]),
    ("C2", ["G2", "C3", "E3", "G3"]),
    ("D2", ["A2", "D3", "F3", "A3"]),
    ("G1", ["D2", "G2", "Bb2", "D3"]),
    ("Bb1", ["F2", "Bb2", "D3", "F3"]),
    ("C2", ["G2", "C3", "E3", "Bb3"]),
]
MEL_A = [
    [(0, "A4", 2, .55), (2, "C5", 1, .5), (3, "A4", 1, .45)],
    [(0, "F4", 3, .5), (3, "E4", 1, .4)],
    [(0, "D4", 2, .5), (2, "F4", 1, .45), (3, "Bb4", 1, .5)],
    [(0, "G4", 4, .5)],
    [(0, "A4", 2, .55), (2, "C5", 1, .5), (3, "F5", 1, .55)],
    [(0, "E5", 3, .5), (3, "C5", 1, .4)],
    [(0, "D5", 2, .5), (2, "Bb4", 1, .45), (3, "A4", 1, .45)],
    [(0, "G4", 2, .45), (2, "A4", 1, .4), (3, "G4", 1, .35)],
]
MEL_B = [
    [(0, "F4", 1, .45), (1, "A4", 1, .5), (2, "D5", 2, .55)],
    [(0, "D5", 1, .5), (1, "C5", 1, .45), (2, "Bb4", 2, .5)],
    [(0, "A4", 1, .45), (1, "C5", 1, .5), (2, "F5", 2, .55)],
    [(0, "E5", 2, .5), (2, "G4", 2, .4)],
    [(0, "F4", 1, .42), (1, "A4", 1, .48), (2, "D5", 2, .52)],
    [(0, "D5", 1, .48), (1, "Bb4", 1, .45), (2, "G4", 2, .45)],
    [(0, "F4", 2, .45), (2, "D4", 1, .4), (3, "F4", 1, .4)],
    [(0, "E4", 2, .42), (2, "G4", 2, .38)],
]
ENDING = [("F2", ["C3", "F3", "A3", "C4"], [(0, "F4", 4, .45), (0, "A4", 4, .4), (0, "C5", 4, .42)])]

bars = []
for prog, mel, mel_on in ((PROG_A, MEL_A, False), (PROG_A, MEL_A, True),
                          (PROG_B, MEL_B, True), (PROG_A, MEL_A, True)):
    for (bass, arp), m in zip(prog, mel):
        bars.append((bass, arp, m if mel_on else []))
bars += ENDING

events = []  # (time, freq, dur, vel)
for i, (bass, arp, mel) in enumerate(bars):
    t0 = i * 4 * BEAT
    events.append((t0, freq(bass), 4 * BEAT, 0.42))
    pattern = [arp[0], arp[1], arp[2], arp[3], arp[2], arp[1], arp[2], arp[3]]
    if i == len(bars) - 1:
        pattern = arp
    step = 4 * BEAT / len(pattern) if i < len(bars) - 1 else BEAT * 0.25
    for j, note in enumerate(pattern):
        human = rng.normal(0, 0.008)
        events.append((t0 + j * step + human, freq(note), 1.6 * BEAT, 0.26 + 0.05 * (j % 2 == 0)))
    for off, note, beats, vel in mel:
        events.append((t0 + off * BEAT + rng.normal(0, 0.006), freq(note), beats * BEAT, vel * 0.95))

total = len(bars) * 4 * BEAT + 1.0
N = int((total + 4.0) * SR)
dry = np.zeros(N)
for t, f, d, v in events:
    s = piano_note(f, d, v)
    start = int(max(0, t) * SR)
    end = min(N, start + len(s))
    dry[start:end] += s[: end - start]

# ---- gentle hall reverb (FFT convolution with a soft noise impulse) -----------
ir_len = int(3.2 * SR)
ti = np.arange(ir_len) / SR
def make_ir():
    noise = rng.normal(0, 1, ir_len)
    # simple one-pole low-pass for a warm tail
    lp = np.empty_like(noise)
    acc = 0.0
    for i in range(ir_len):
        acc += 0.18 * (noise[i] - acc)
        lp[i] = acc
    return lp * np.exp(-ti / 0.85) * np.minimum(1, ti / 0.02)
size = 1 << int(np.ceil(np.log2(N + ir_len)))
D = np.fft.rfft(dry, size)
channels = []
for _ in range(2):
    wet = np.fft.irfft(D * np.fft.rfft(make_ir(), size), size)[:N]
    wet /= np.max(np.abs(wet)) + 1e-9
    channels.append(dry / (np.max(np.abs(dry)) + 1e-9) * 0.75 + wet * 0.38)

stereo = np.stack(channels, axis=1)
fade = int(3.5 * SR)
stereo[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
stereo[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
stereo /= np.max(np.abs(stereo))
stereo *= 0.6  # gentle overall level (~ -4.4 dBFS peak)

here = os.path.dirname(os.path.abspath(__file__))
out_path = os.path.join(here, "..", "assets", "audio", "piano.wav")
with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print("wrote", os.path.normpath(out_path), f"{N / SR:.1f}s")
