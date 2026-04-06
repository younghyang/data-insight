Design micro-interactions and motion for the “Key Performance Insights” AI decision system.

This is NOT decorative animation.
Motion must communicate:

* clarity
* responsiveness
* intelligence
* confidence

The system should feel:
instant, calm, precise, and alive — never flashy

Think:
Apple-level restraint + Linear-level speed + AI-native responsiveness

---

CRITICAL MOTION PRINCIPLES

* Motion must reduce thinking, not add attention
* No unnecessary animation
* Fast, purposeful transitions only
* Avoid bounce, overshoot, or playful effects
* Everything should feel inevitable and frictionless
* Prefer opacity + position over scale-heavy motion
* Always prioritize perceived speed

---

1. INITIAL LOAD (SYSTEM APPEARS)

Behavior:

* Entire section fades in + slight upward motion

Specs:

* Opacity: 0 → 100%
* Y: +8px → 0px
* Duration: 180ms
* Easing: ease-out (cubic-bezier(0.2, 0.8, 0.2, 1))

Sequence:

* Executive narrative appears first
* Primary insight appears 40ms after
* Secondary insights appear staggered (20–30ms delay each)

Goal:
System feels fast and structured, not chaotic

---

2. EXECUTIVE NARRATIVE EMPHASIS

When data updates:

* Numbers subtly transition (no jump cuts)

Specs:

* Opacity crossfade (old → new)
* Duration: 120ms
* No position shift

Optional:

* very subtle weight shift (regular → semibold)

Goal:
Feels like information updating, not re-rendering

---

3. PRIMARY INSIGHT ENTRY

Behavior:

* Appears slightly stronger than others

Specs:

* Opacity: 0 → 100%
* Y: +6px → 0px
* Duration: 200ms
* Easing: ease-out

Optional emphasis:

* Very subtle shadow increase on settle (no scale bounce)

Goal:
User immediately recognizes this as the most important object

---

4. HOVER STATE (CARDS)

Behavior:

* Minimal, precise feedback

Specs:

* Shadow: shadow-sm → shadow-md
* Background: slight tint shift (1–2%)
* Duration: 120ms
* Easing: ease-out

Do NOT:

* scale more than 1.01
* use bounce
* use strong glow

Goal:
Feels responsive, not animated

---

5. ACTION BUTTON REVEAL (HOVER)

Behavior:

* Icons fade in smoothly

Specs:

* Opacity: 0 → 100%
* Y: +4px → 0px
* Duration: 140ms
* Easing: ease-out

Icons:

* dismiss
* save
* helpful

Goal:
Actions feel available, not intrusive

---

6. “SEE WHY” EXPANSION (CRITICAL INTERACTION)

Behavior:

* Inline expansion, no layout jump

Specs:

* Height: auto expand
* Opacity: 0 → 100%
* Y: +6px → 0px
* Duration: 180ms
* Easing: ease-out

Also:

* content fades in slightly after container (40ms delay)

Do NOT:

* use accordion snap
* use sudden layout shifts

Goal:
Feels like revealing thought, not opening UI

---

7. SECONDARY INSIGHT ENTRY

Behavior:

* Quieter than primary

Specs:

* Opacity: 0 → 100%
* Y: +6px → 0px
* Duration: 160ms
* Slight stagger between cards (20ms)

Goal:
Clear hierarchy without explicit emphasis

---

8. METRIC CHANGE ANIMATION

When values update:

Behavior:

* crossfade numbers
* no rolling counters

Specs:

* Opacity transition: 120ms
* Optional slight Y shift: ±2px

Do NOT:

* use counting animations
* use flashy transitions

Goal:
Feels precise and professional

---

9. CONFIDENCE + PREDICTION TRANSITION

Behavior:

* subtle fade update

Specs:

* Opacity: 0 → 100%
* Duration: 100–120ms

Goal:
Feels stable and trustworthy

---

10. PRIMARY ACTION EMPHASIS

“Most important action” should feel slightly more grounded

Behavior:

* slight background tint on hover
* subtle left accent line or weight emphasis

Specs:

* Duration: 120ms

Goal:
Draw attention without visual noise

---

11. STATE TRANSITIONS

LOADING → READY:

* skeleton fades out
* content fades in (no abrupt swap)
* Duration: 200ms

EMPTY STATE:

* gentle fade in
* no motion distraction

ERROR STATE:

* immediate visibility
* no animation delay

Goal:
System always feels responsive and stable

---

12. SCROLL BEHAVIOR

* No parallax
* No sticky distractions
* Smooth native scroll only

Optional:

* slight fade-in for newly visible sections (very subtle)

---

13. GLOBAL TIMING SYSTEM

Use consistent durations:

* Micro (hover): 100–140ms
* Standard (entry): 160–200ms
* Emphasis (primary): up to 220ms

Easing:

* Always ease-out
* cubic-bezier(0.2, 0.8, 0.2, 1)

---

FINAL EXPERIENCE

The system should feel:

* faster than the user expects
* calm under all interactions
* intelligent without showing effort
* completely frictionless

User should feel:

“This system responds instantly and never gets in my way.”

Avoid:

* flashy animations
* bouncing elements
* delayed responses
* anything that feels like “design for design’s sake”

Motion should disappear into the experience.
