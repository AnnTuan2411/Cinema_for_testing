"""Hạng thẻ và hạn mức: NƠI DUY NHẤT định nghĩa (đồng bộ với requirement/nguoi-dung/membership.md).

Chi tiêu = tổng tiền thực trả của các đơn đã thanh toán (VND). Một vé ≈ 80.000 ₫ nên:
Bạc ≈ 13 vé, Vàng ≈ 38 vé, Kim cương ≈ 100 vé.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Tier:
    key: str
    threshold_vnd: int
    discount_percent: int


TIERS: tuple[Tier, ...] = (
    Tier("bronze", 0, 0),
    Tier("silver", 1_000_000, 3),
    Tier("gold", 3_000_000, 5),
    Tier("diamond", 8_000_000, 8),
)


def tier_for_spend(spend_vnd: int) -> Tier:
    """Hạng cao nhất mà chi tiêu đạt tới."""
    current = TIERS[0]
    for tier in TIERS:
        if spend_vnd >= tier.threshold_vnd:
            current = tier
    return current


def next_tier(tier: Tier) -> Tier | None:
    index = TIERS.index(tier)
    return TIERS[index + 1] if index + 1 < len(TIERS) else None


def progress_percent(spend_vnd: int, tier: Tier, upcoming: Tier | None) -> int:
    """Phần trăm đã đi từ ngưỡng hạng hiện tại tới ngưỡng hạng kế tiếp (hạng cao nhất = 100)."""
    if upcoming is None:
        return 100
    span = upcoming.threshold_vnd - tier.threshold_vnd
    return max(0, min(100, (spend_vnd - tier.threshold_vnd) * 100 // span))
