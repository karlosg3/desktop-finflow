# Wii Design System & Multi-Console Theme Engine Specification

> **Status**: design spec, not a description of current behavior. The Wii theme (§1) is fully
> implemented as described and is the **only supported theme** going forward. The multi-console
> engine (§2) is only partially real: switching themes updates `document.body`'s class and
> persists the choice, and `src/index.css` defines page-background rules for Xbox 360/PS3/GameCube,
> but no component in `src/components/` or `src/pages/` ever applies the theme-specific classes
> below (`.xbox-card-tile`, `.ps3-glass-card`, etc.) — every card/tile/button hardcodes
> `wii-channel`/`wii-button` regardless of the active theme. `theme-mobile` has no CSS at all.
>
> **Decision (2026-07-22)**: rather than finish the other four themes, scope is Wii-only for now.
> §2 stays documented here as a future-work reference, not a current commitment. The theme
> dropdown in `WiiHeader.tsx` is left as-is (switching still does something, just not a full
> re-skin) — no code was changed for this decision, only the README/doc claims. See
> `00_CURRENT_STATE.md` for the full breakdown.

## 1. Nintendo Wii Channel Grid UI Architecture

The Wii UI layout is designed around a responsive **3x4 Channel Grid** featuring glossy rounded rectangular tiles, iconic Wii sky-blue accents, smooth hover physics, and an interactive digital clock dock.

### 1.1 Channel Grid Layout (3 Rows x 4 Columns)

| Row | Channel 1 | Channel 2 | Channel 3 | Channel 4 |
| :--- | :--- | :--- | :--- | :--- |
| **Row 1** | **Net Worth Overview** (Total balance & health meter) | **Bank Accounts** (Checking & Savings breakdown) | **Nu-Boxes ("Caixinhas")** (Savings containers & CDI yields) | **Cash Ledger** (Income & expense log) |
| **Row 2** | **Credit Cards & Simulator** (Card limits & 12-mo forecast) | **Installment Manager** (Active monthly plans) | **Analytics Channel** (Spending pie chart & trends) | **Gamertag Profile** (User preferences & privacy toggle) |
| **Row 3** | **System Settings** (Database sync & reset) | **Console Theme Swapper** (Switch UI engine) | **Help & Quickstart** (Documentation & quick tips) | **Clock / Calendar Dock** (Digital clock & date) |

### 1.2 Wii Design Tokens & Aesthetics
- **Background**: Soft radial gradient `radial-gradient(circle at center, #f8fafc 0%, #e2e8f0 100%)`.
- **Channel Tile Base**: Glossy 3D finish `linear-gradient(180deg, #ffffff 0%, #f1f5f9 60%, #e2e8f0 100%)`.
- **Tile Border**: 3px solid `#cbd5e1` with rounded corners (`border-radius: 1.5rem`).
- **Hover Scale & Glow**:
  - `transform: scale(1.04)`
  - `border-color: #00a3e0`
  - `box-shadow: inset 0 2px 0 rgba(255,255,255,1), 0 0 20px rgba(0, 163, 224, 0.45), 0 10px 20px rgba(0,0,0,0.12)`
- **Scanlines**: Light linear-gradient scanline overlay (`background-size: 100% 4px`).
- **Wii Navigation Dock**: Bottom bar with curved Wii option buttons (`wii-button`) and digital clock (`HH:mm:ss | EEEE, MMM d, yyyy`).

## 2. Multi-Console Theme Engine

The application encapsulates theme management into a central React/CSS provider:

1. **Nintendo Wii (`theme-wii`)**: Glossy 3x4 Channel grid with soft blue highlights.
2. **Xbox 360 (`theme-xbox360`)**: NXE slanted blade tabs, emerald green accents (`#107c41`), and Xbox Guide HUD overlay.
3. **PlayStation 3 (`theme-ps3`)**: XMB horizontal layout with frosted glass cards (`backdrop-filter: blur(16px)`).
4. **GameCube (`theme-gamecube`)**: Indigo purple geometry tiles with classic yellow accents.
5. **Mobile Banking App (`theme-mobile`)**: Modern FinTech design with bottom navigation bar and simulated phone frame toggle.
