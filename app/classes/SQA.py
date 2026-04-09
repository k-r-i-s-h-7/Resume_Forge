"""
speech_analyzer.py

Production-ready, stateless, async speech analysis module
for interview-based applications.

Designed for high concurrency environments (FastAPI, async workers, etc.).
"""

from __future__ import annotations

import asyncio
from app.config import get_logger
from dataclasses import dataclass
from typing import Dict, List, Tuple

import numpy as np
import librosa
from scipy.signal import find_peaks
from scipy.stats import variation


logger = get_logger(__name__)


# ==========================================================
# Configuration
# ==========================================================

@dataclass(frozen=True)
class AnalyzerConfig:
    # Voice Activity Detection
    top_db: int = 25
    min_pause: float = 0.3

    # Articulation scoring
    articulation_target: float = 4.0
    articulation_tolerance: float = 4.0

    # Pitch detection
    pitch_min: int = 75
    pitch_max: int = 300

    # Scoring normalization constants
    max_pause_count_norm: float = 8.0
    max_long_pause_norm: float = 2.0
    max_rate_stability_norm: float = 1.5
    pitch_range_norm: float = 150.0
    speech_ratio_norm: float = 0.65


# ==========================================================
# Speech Analyzer (Stateless)
# ==========================================================

class SpeechAnalyzer:
    """
    Stateless async speech analyzer.

    Public API:
        result = await analyzer.analyze(audio, sr)

    Safe for:
        - High concurrency
        - Multiple parallel requests
        - Stateless containers
        - Horizontal scaling
    """

    def __init__(self, config: AnalyzerConfig | None = None) -> None:
        self.config = config or AnalyzerConfig()

    # ==========================================================
    # Utility: Thread Offloading
    # ==========================================================

    async def _run_blocking(self, fn, *args, **kwargs):
        """Offload CPU-bound computation to thread pool."""
        return await asyncio.to_thread(fn, *args, **kwargs)

    # ==========================================================
    # Validation
    # ==========================================================

    def _validate_input(self, audio: np.ndarray, sr: int) -> None:
        if audio is None or not isinstance(audio, np.ndarray):
            raise ValueError("Audio must be a numpy array.")

        if audio.size == 0:
            raise ValueError("Audio array cannot be empty.")

        if sr <= 0:
            raise ValueError("Sampling rate must be positive.")

    # ==========================================================
    # Core Feature Computations
    # ==========================================================

    async def _voiced_segments(
        self, audio: np.ndarray
    ) -> List[Tuple[int, int]]:
        intervals = await self._run_blocking(
            librosa.effects.split,
            audio,
            top_db=self.config.top_db,
        )
        return intervals.tolist()

    async def _total_voiced_time(
        self, intervals: List[Tuple[int, int]], sr: int
    ) -> float:
        return sum((end - start) for start, end in intervals) / sr

    async def _rms(self, audio: np.ndarray) -> np.ndarray:
        return await self._run_blocking(
            lambda: librosa.feature.rms(y=audio)[0]
        )

    # ==========================================================
    # Public Feature Methods
    # ==========================================================

    async def pause_metrics(
        self, audio: np.ndarray, sr: int
    ) -> Dict[str, float]:

        intervals = await self._voiced_segments(audio)
        pauses: List[float] = []

        for i in range(1, len(intervals)):
            prev_end = intervals[i - 1][1] / sr
            curr_start = intervals[i][0] / sr
            gap = curr_start - prev_end

            if gap >= self.config.min_pause:
                pauses.append(gap)

        if not pauses:
            return {
                "count": 0,
                "mean": 0.0,
                "median": 0.0,
                "max": 0.0,
                "std": 0.0,
            }

        arr = np.array(pauses)

        return {
            "count": int(len(arr)),
            "mean": float(np.mean(arr)),
            "median": float(np.median(arr)),
            "max": float(np.max(arr)),
            "std": float(np.std(arr)),
        }

    async def speech_activity_ratio(
        self, audio: np.ndarray, sr: int
    ) -> float:

        intervals = await self._voiced_segments(audio)
        total_voiced = await self._total_voiced_time(intervals, sr)
        duration = len(audio) / sr

        if duration == 0:
            return 0.0

        return float(total_voiced / duration)

    async def articulation_rate(
        self, audio: np.ndarray, sr: int
    ) -> float:

        rms = await self._rms(audio)

        if rms.size == 0:
            return 0.0

        peaks, _ = find_peaks(
            rms,
            height=np.mean(rms),
            distance=int(0.15 * sr / 512),
        )

        intervals = await self._voiced_segments(audio)
        total_voiced = await self._total_voiced_time(intervals, sr)

        if total_voiced == 0:
            return 0.0

        return float(len(peaks) / total_voiced)

    async def rate_stability(
        self, audio: np.ndarray, sr: int
    ) -> float:

        intervals = await self._voiced_segments(audio)

        durations = [
            (end - start) / sr for start, end in intervals
        ]

        if len(durations) < 2:
            return 0.0

        return float(np.std(durations))

    async def pitch_features(
        self, audio: np.ndarray, sr: int
    ) -> Dict[str, float]:

        f0 = await self._run_blocking(
            librosa.yin,
            audio,
            fmin=self.config.pitch_min,
            fmax=self.config.pitch_max,
            sr=sr,
        )

        f0 = f0[f0 > 0]

        if f0.size == 0:
            return {"pitch_std": 0.0, "pitch_range": 0.0}

        return {
            "pitch_std": float(np.std(f0)),
            "pitch_range": float(np.max(f0) - np.min(f0)),
        }

    async def energy_stability(
        self, audio: np.ndarray
    ) -> float:

        rms = await self._rms(audio)

        if rms.size == 0:
            return 0.0

        val = float(variation(rms))
        return 0.0 if np.isnan(val) else val

    # ==========================================================
    # Scoring
    # ==========================================================

    async def fluency_score(
        self, audio: np.ndarray, sr: int
    ) -> float:

        pauses = await self.pause_metrics(audio, sr)
        stability = await self.rate_stability(audio, sr)

        pause_penalty = min(
            pauses["count"] / self.config.max_pause_count_norm, 1.0
        )
        long_pause_penalty = min(
            pauses["max"] / self.config.max_long_pause_norm, 1.0
        )
        stability_penalty = min(
            stability / self.config.max_rate_stability_norm, 1.0
        )

        score = 1.0 - (
            0.4 * pause_penalty +
            0.3 * long_pause_penalty +
            0.3 * stability_penalty
        )

        return float(np.clip(score, 0.0, 1.0))

    async def delivery_score(
        self, audio: np.ndarray, sr: int
    ) -> float:

        articulation = await self.articulation_rate(audio, sr)
        pitch = await self.pitch_features(audio, sr)
        energy_var = await self.energy_stability(audio)
        speech_ratio = await self.speech_activity_ratio(audio, sr)

        articulation_score = 1 - min(
            abs(articulation - self.config.articulation_target)
            / self.config.articulation_tolerance,
            1.0,
        )

        pitch_range_score = min(
            pitch["pitch_range"] / self.config.pitch_range_norm,
            1.0,
        )

        energy_score = 1 - min(energy_var, 1.0)
        flow_score = min(
            speech_ratio / self.config.speech_ratio_norm,
            1.0,
        )

        confidence = (
            0.35 * articulation_score +
            0.25 * pitch_range_score +
            0.25 * energy_score +
            0.15 * flow_score
        )

        return float(np.clip(confidence, 0.0, 1.0))

    # ==========================================================
    # Main Entry Point
    # ==========================================================

    async def analyze(
        self, audio: np.ndarray, sr: int
    ) -> Dict[str, float]:

        logger.info("Starting speech analysis")

        self._validate_input(audio, sr)

        audio = audio.astype(np.float32)

        pauses = await self.pause_metrics(audio, sr)
        pitch = await self.pitch_features(audio, sr)

        result = {
            "pause_count": pauses["count"],
            "mean_pause_duration": round(pauses["mean"], 2),
            "max_pause_duration": round(pauses["max"], 2),
            "speech_activity_ratio": round(
                await self.speech_activity_ratio(audio, sr), 2
            ),
            "articulation_rate": round(
                await self.articulation_rate(audio, sr), 2
            ),
            "rate_stability": round(
                await self.rate_stability(audio, sr), 2
            ),
            "pitch_variability": round(pitch["pitch_std"], 2),
            "pitch_range": round(pitch["pitch_range"], 2),
            "energy_stability": round(
                await self.energy_stability(audio), 2
            ),
            "fluency_score": round(
                await self.fluency_score(audio, sr), 2
            ),
            "delivery_score": round(
                await self.delivery_score(audio, sr), 2
            ),
        }

        logger.info("Speech analysis completed")

        return result
