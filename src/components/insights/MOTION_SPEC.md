# AI Decision System - Motion & Micro-interactions Specification

## 🎯 Motion Philosophy

This is **NOT decorative animation**.

Motion must communicate:
- **Clarity** - What is happening
- **Responsiveness** - System is alive
- **Intelligence** - Thoughtful, not mechanical
- **Confidence** - Decisive, not hesitant

The system should feel: **instant, calm, precise, and alive — never flashy**

Think: **Apple-level restraint + Linear-level speed + AI-native responsiveness**

---

## 📐 Critical Motion Principles

1. ✅ **Motion must reduce thinking, not add attention**
2. ✅ **No unnecessary animation**
3. ✅ **Fast, purposeful transitions only**
4. ✅ **Avoid bounce, overshoot, or playful effects**
5. ✅ **Everything should feel inevitable and frictionless**
6. ✅ **Prefer opacity + position over scale-heavy motion**
7. ✅ **Always prioritize perceived speed**

---

## ⏱️ Timing System

### Duration Scale
```typescript
DURATION = {
  micro: 120ms,      // Hover states, quick interactions
  instant: 100ms,    // Metric changes, immediate feedback
  standard: 180ms,   // Card entries, standard transitions
  emphasis: 200ms,   // Primary insight, emphasized elements
  expansion: 180ms,  // "See why" expansions
}
```

### Easing Curves
```typescript
EASING = {
  easeOut: cubic-bezier(0.2, 0.8, 0.2, 1),  // Apple-level restraint
  snap: cubic-bezier(0.4, 0.8, 0.2, 1),     // Very fast micro-interactions
}
```

**Always use ease-out** - Never ease-in or bounce

---

## 🎬 Animation Catalog

### 1. Initial Load (System Appears)

**Behavior:**
- Entire section fades in + slight upward motion

**Specs:**
```typescript
{
  opacity: 0 → 1,
  y: +8px → 0px,
  duration: 180ms,
  easing: cubic-bezier(0.2, 0.8, 0.2, 1)
}
```

**Sequence:**
1. Executive narrative appears **first** (0ms delay)
2. Primary insight appears **40ms after**
3. Secondary insights appear **staggered 20ms each**

**Goal:** System feels fast and structured, not chaotic

---

### 2. Executive Narrative Emphasis

**When data updates:**
- Numbers subtly transition (no jump cuts)

**Specs:**
```typescript
{
  opacity: crossfade (old → new),
  duration: 120ms,
  no position shift
}
```

**Optional:**
- Very subtle weight shift (regular → semibold)

**Goal:** Feels like information updating, not re-rendering

---

### 3. Primary Insight Entry

**Behavior:**
- Appears slightly stronger than others

**Specs:**
```typescript
{
  opacity: 0 → 1,
  y: +6px → 0px,
  duration: 200ms,
  easing: ease-out,
  delay: 40ms (after narrative)
}
```

**Optional emphasis:**
- Very subtle shadow increase on settle (no scale bounce)

**Goal:** User immediately recognizes this as the most important object

---

### 4. Hover State (Cards)

**Behavior:**
- Minimal, precise feedback

**Specs:**
```typescript
{
  shadow: sm → md,
  background: slight tint shift (1-2%),
  duration: 120ms,
  easing: ease-out
}
```

**DO NOT:**
- ❌ Scale more than 1.01
- ❌ Use bounce
- ❌ Use strong glow

**Goal:** Feels responsive, not animated

---

### 5. Action Button Reveal (Hover)

**Behavior:**
- Icons fade in smoothly on card hover

**Specs:**
```typescript
{
  opacity: 0 → 1,
  y: +4px → 0px,
  duration: 140ms,
  easing: ease-out
}
```

**Icons:**
- Dismiss
- Save
- Helpful/Not helpful

**Goal:** Actions feel available, not intrusive

---

### 6. "See Why" Expansion (Critical)

**Behavior:**
- Inline expansion, no layout jump

**Specs:**
```typescript
Container: {
  height: auto expand,
  duration: 180ms,
  easing: ease-out
}

Content: {
  opacity: 0 → 1,
  y: +6px → 0px,
  duration: 180ms,
  delay: 40ms (after container)
}
```

**DO NOT:**
- ❌ Use accordion snap
- ❌ Use sudden layout shifts

**Goal:** Feels like revealing thought, not opening UI

---

### 7. Secondary Insight Entry

**Behavior:**
- Quieter than primary

**Specs:**
```typescript
{
  opacity: 0 → 1,
  y: +6px → 0px,
  duration: 160ms,
  stagger: 20ms between cards
}
```

**Stagger pattern:**
- Card 1: 0ms delay
- Card 2: 20ms delay
- Card 3: 40ms delay

**Goal:** Clear hierarchy without explicit emphasis

---

### 8. Metric Change Animation

**When values update:**

**Behavior:**
- Crossfade numbers, no rolling counters

**Specs:**
```typescript
{
  opacity: 0 → 1,
  y: ±2px (optional subtle shift),
  duration: 120ms
}
```

**DO NOT:**
- ❌ Use counting animations
- ❌ Use flashy transitions

**Goal:** Feels precise and professional

---

### 9. Confidence + Prediction Transition

**Behavior:**
- Subtle fade update

**Specs:**
```typescript
{
  opacity: 0 → 1,
  duration: 100-120ms
}
```

**Goal:** Feels stable and trustworthy

---

### 10. Primary Action Emphasis

**"Most important action" should feel grounded**

**Behavior:**
- Slight background tint on hover
- Subtle left accent line

**Specs:**
```typescript
{
  borderColor: transparent → indigo-600,
  duration: 120ms,
  easing: ease-out
}
```

**Goal:** Draw attention without visual noise

---

### 11. State Transitions

#### LOADING → READY
```typescript
Skeleton: {
  opacity: 1 → 0,
  duration: 200ms
}

Content: {
  opacity: 0 → 1,
  duration: 200ms
}
// No abrupt swap
```

#### EMPTY STATE
```typescript
{
  opacity: 0 → 1,
  duration: 200ms,
  no motion distraction
}
```

#### ERROR STATE
```typescript
{
  opacity: 0 → 1,
  duration: 200ms,
  immediate visibility,
  no animation delay
}
```

**Goal:** System always feels responsive and stable

---

### 12. Scroll Behavior

**Rules:**
- ❌ No parallax
- ❌ No sticky distractions
- ✅ Smooth native scroll only

**Optional:**
- Very subtle fade-in for newly visible sections (disabled by default)

---

## 🎨 Implementation Examples

### Using Motion Variants

```tsx
import { motion } from 'motion/react';
import { primaryInsightVariants } from '@/utils/insights/motionConfig';

<motion.div variants={primaryInsightVariants}>
  <SinglePrimaryInsight {...props} />
</motion.div>
```

### Using CSS Transitions

```tsx
import { TRANSITION_CLASSES } from '@/utils/insights/motionConfig';

<div className={TRANSITION_CLASSES.cardHover}>
  {/* Content */}
</div>
```

### Staggered Children

```tsx
<motion.div initial="hidden" animate="visible" variants={sectionVariants}>
  <motion.div variants={narrativeVariants}>
    <ExecutiveNarrative />
  </motion.div>
  
  <motion.div variants={primaryInsightVariants}>
    <PrimaryInsight />
  </motion.div>
  
  {secondaryInsights.map((insight, index) => (
    <motion.div key={insight.id} custom={index} variants={secondaryInsightVariants}>
      <SecondaryInsight insight={insight} />
    </motion.div>
  ))}
</motion.div>
```

---

## 📊 Motion Configuration Reference

All motion values are centralized in `/utils/insights/motionConfig.ts`:

```typescript
import {
  // Variants
  sectionVariants,
  narrativeVariants,
  primaryInsightVariants,
  secondaryInsightVariants,
  actionButtonVariants,
  expansionVariants,
  metricChangeVariants,
  
  // Constants
  DURATION,
  EASING,
  STAGGER,
  TRANSITION_CLASSES,
  HOVER_ANIMATIONS
} from '@/utils/insights/motionConfig';
```

---

## ✅ Motion Checklist

When adding new animations, verify:

- [ ] Duration is from approved scale (100-220ms)
- [ ] Easing is ease-out (never ease-in or bounce)
- [ ] No scale transforms > 1.02
- [ ] Opacity + position preferred over scale
- [ ] No layout shifts (use height: auto carefully)
- [ ] Stagger delays are subtle (15-40ms)
- [ ] Motion serves clarity, not decoration
- [ ] Animation can be disabled (respects prefers-reduced-motion)

---

## 🚫 Anti-Patterns to Avoid

### Visual Anti-Patterns
- ❌ **Bounce effects** - Feels playful, not professional
- ❌ **Strong scale transforms** - Feels aggressive
- ❌ **Long durations** - Feels slow (never > 250ms)
- ❌ **Ease-in curves** - Feels sluggish
- ❌ **Parallax scrolling** - Distracting
- ❌ **Loading spinners** - Use calm skeletons instead

### Interaction Anti-Patterns
- ❌ **Delayed responses** - Never wait to start animation
- ❌ **Multiple simultaneous movements** - One clear motion at a time
- ❌ **Unexpected motion** - User should know what will move
- ❌ **Animation on every state** - Reserve for meaningful changes

### Timing Anti-Patterns
- ❌ **Too fast** - < 80ms feels jarring
- ❌ **Too slow** - > 250ms feels laggy
- ❌ **Inconsistent durations** - Use the scale
- ❌ **Arbitrary delays** - Must serve sequencing purpose

---

## 🎯 Success Criteria

**The system should feel:**
- ✅ Faster than the user expects
- ✅ Calm under all interactions
- ✅ Intelligent without showing effort
- ✅ Completely frictionless

**User should feel:**
> "This system responds instantly and never gets in my way."

**Motion should:**
- ✅ Disappear into the experience
- ✅ Guide attention naturally
- ✅ Reinforce hierarchy
- ✅ Never distract or slow down

---

## 🧪 Testing Motion

### Manual Testing
1. **Hover test**: Hover over cards - should feel immediate (< 120ms)
2. **Expansion test**: Click "See why" - should feel smooth, no jump
3. **Load test**: Refresh page - stagger should feel structured, not chaotic
4. **Update test**: Change data - transitions should crossfade, not jump

### Performance Testing
```typescript
// All animations should maintain 60fps
// Check with Chrome DevTools > Performance
// Motion shouldn't block main thread
```

### Accessibility Testing
```css
/* Respect user preferences */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 📚 References

- **Apple HIG**: Motion guidelines for clarity
- **Linear**: Fast, precise micro-interactions
- **Framer Motion**: Motion variants and orchestration
- **Material Design**: Easing curves reference

---

**Remember**: Motion is a communication tool, not decoration.

Every animation must answer: **"What does this motion tell the user?"**

If the answer is "nothing," remove it.
