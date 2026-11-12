---
name: Clinical Veterinary Modern SaaS
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#3e4947'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#6e7977'
  outline-variant: '#bdc9c6'
  surface-tint: '#006a63'
  primary: '#005c55'
  on-primary: '#ffffff'
  primary-container: '#0f766e'
  on-primary-container: '#a3faef'
  inverse-primary: '#80d5cb'
  secondary: '#006b5f'
  on-secondary: '#ffffff'
  secondary-container: '#6df5e1'
  on-secondary-container: '#006f64'
  tertiary: '#2d5951'
  on-tertiary: '#ffffff'
  tertiary-container: '#467169'
  on-tertiary-container: '#c5f3ea'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9cf2e8'
  primary-fixed-dim: '#80d5cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#71f8e4'
  secondary-fixed-dim: '#4fdbc8'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005048'
  tertiary-fixed: '#bdece2'
  tertiary-fixed-dim: '#a2d0c6'
  on-tertiary-fixed: '#00201c'
  on-tertiary-fixed-variant: '#224e47'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.03em
  numeric-metric:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-md: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2rem
  space-2xs: 0.125rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

This design system is engineered for modern veterinary clinical workflows, balancing medical precision with empathetic care. The brand personality is calm, dependable, highly hygienic, and contemporary. It minimizes cognitive load for veterinarians, veterinary nurses, and front-desk coordinators operating under high-stress, fast-paced environments.

The target audience encompasses clinical practitioners, practice managers, and pet guardians interacting with digital touchpoints. The interface evokes clinical rigor and professional trust without feeling cold or sterile.

The chosen aesthetic fuses **Clean SaaS Minimalism** with **Tactile Soft Precision**:
- Crisp, distraction-free surfaces that prioritize animal patient data and treatment status.
- Soft, non-intrusive borders paired with subtle ambient elevations.
- Clear, empathetic micro-moments tailored to veterinary contexts (e.g., patient species cues, vaccination status indicators, dosage alerts).

## Colors

The palette establishes an immediate sense of clinical expertise and therapeutic calm through deep and vibrant teals, framed against a clean slate base.

### Palette Architecture
- **Primary (`#0F766E`)**: Deep clinical teal. Anchors primary actions, navigation bars, vital headings, and critical interactive nodes.
- **Secondary (`#14B8A6`)**: Medium teal / turquoise. Used for complementary buttons, active selection tabs, graph trends, and progressive focus states.
- **Tertiary / Accent (`#CCFBF1`)**: Pale teal highlight. Serves as interactive surface backdrops, soft chip containers, hover highlights, and subtle patient-tag foundations.
- **Neutral Canvas (`#F8FAFC`)**: Ultra-soft slate grey. Base background color engineered to prevent eye strain under clinical lighting while maintaining clean contrast against pure white cards (`#FFFFFF`).
- **Foreground / Text (`#1E293B`)**: Deep slate. Provides strict WCAG AAA readability for body content, biometric logs, and numerical data tables.

### Clinical Status & Alert System
- **Success (`#10B981`)**: Indicates completed treatments, active vaccine status, discharged status, and normal diagnostic ranges.
- **Warning (`#F59E0B`)**: Signals pending lab work, waiting-room triage, delayed check-ins, and expiring preventative cycles.
- **Critical / Emergency (`#EF4444`)**: Highlights critical patient alerts, allergy warnings, cancelled procedures, and incoming emergencies.
- **Borders & Dividers (`#E2E8F0`)**: Low-contrast boundaries that organize patient records and complex schedule timelines without visual clutter.

## Typography

The typography system relies exclusively on **Plus Jakarta Sans** across all roles. Its geometric build, open apertures, and modern stroke terminals ensure clear legibility across patient chart tables, triage schedules, and small mobile viewports.

- Numerical readability is key: weights, dosages, ages, and appointment times leverage tabular numerical alignment where supported (`font-feature-settings: 'tnum'`).
- Display headers communicate authority and organization without overwhelming the clinical context.
- Label styles are optimized for pill badges, metric tags, and patient meta tags (e.g., Canine / Golden Retriever).

## Layout & Spacing

The layout model is built on an adaptable 8-point baseline grid, shifting fluidly between mobile point-of-care tablets, phone-held triage checks, and desktop clinic desk stations.

### Grid & Breakpoints
- **Mobile (`< 640px`)**: Single-column vertical stream. Screen margin is fixed at `1rem` (`margin`), with list item gap spaces at `space-sm` (8px) and card padding at `space-md` (16px).
- **Tablet (`640px - 1023px`)**: 6-to-8 column fluid layout. Margins scale to `1.5rem` (`margin-md`), enabling side-by-side patient charts and calendar agenda columns.
- **Desktop (`≥ 1024px`)**: 12-column layout with fixed max-width constraints (1280px or 1440px canvas). Main work areas expand with `margin-lg` (32px) margins and `gutter-md` (24px) gutters.

### Spacing Philosophy
- Dense clinical components (e.g., prescription line items, triage timelines) use compact vertical gaps (`space-xs` to `space-sm`).
- High-level record cards and analytics panels utilize breathing space (`space-lg` to `space-xl`) to prevent data overload and maintain calm ergonomics.

## Elevation & Depth

Visual hierarchy employs a hybrid method of **low-contrast borders** combined with **soft ambient shadows**. This maintains tactile realism without looking heavy.

- **Level 0 (Base Canvas)**: Background rendered in `#F8FAFC`. Zero elevation.
- **Level 1 (Clinical Cards & Data Rows)**: White surface (`#FFFFFF`) with a 1px solid hairline border in `#E2E8F0` and an ambient drop shadow: `0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03)`.
- **Level 2 (Dropdowns, Patient Summary Overlays, Hovered Cards)**: Raised surface with border `#E2E8F0` and diffuse depth: `0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`.
- **Level 3 (Modals, Urgent Triage Drawers, Floating Action Triggers)**: High ambient layer with smooth dispersion: `0 20px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)`.

## Shapes

The design system incorporates **Roundedness Level 2**, providing modern, approachable curves that soften the clinical nature of the software while maintaining order.

- **Base Corner Radius (`rounded`, 8px)**: Standard form inputs, segmented switchers, data table wrappers, and calendar appointment blocks.
- **Large Corner Radius (`rounded-lg`, 16px)**: Primary patient cards, diagnostic record modules, and modal containers.
- **Pill Enclosures (`rounded-full`, 9999px)**: Status badges (e.g., Completed, In-Waiting, Emergency), patient species badges, search input pills, and action chips.
- **Avatars**: 
  - Pet Patients: Rounded square (`rounded-lg`, 12px) to clearly distinguish animal profiles from human profiles.
  - Owners / Veterinarians: Fully circular (`rounded-full`).

## Components

### Buttons
- **Primary**: Solid background `#0F766E`, text `#FFFFFF`, border-radius 8px (`rounded`). Focus ring of 2px offset in `#14B8A6`. Hover state lightens to `#115E59`.
- **Secondary**: Outlined in 1px `#E2E8F0`, surface `#FFFFFF`, text `#0F766E`. On hover, background shifts to `#CCFBF1` with border `#14B8A6`.
- **Ghost/Tertiary**: Surface transparent, text `#0F766E`, padding matched to label tokens, ideal for quiet in-table actions.
- **Critical / Urgent**: Solid `#EF4444`, text `#FFFFFF`, applied strictly to emergency triage triggers or cancellation workflows.

### Chips & Status Badges
- Built as full pill shapes (`rounded-full`) using uppercase `label-sm` or `label-md`.
- **Completed / Attended**: Background `#ECFDF5`, text `#065F46`, paired with a solid dot or check indicator.
- **In-Waiting / Pending**: Background `#FEF3C7`, text `#92400E`, with clock/time icon.
- **Critical / Cancelled**: Background `#FEE2E2`, text `#991B1B`, with alert warning mark.
- **Patient Specie/Breed Tag**: Background `#CCFBF1`, text `#0F766E`.

### Patient Card & Medical Records
- White background (`#FFFFFF`), border 1px `#E2E8F0`, rounded 16px (`rounded-lg`).
- **Header**: Patient avatar (48x48px, rounded 12px) featuring animal photo or species placeholder silhouette, adjacent to Pet Name (`headline-sm`), species/breed chip, and guardian/owner meta link (`body-sm`).
- **Vital Strip**: Horizontal 3-column micro-grid displaying Weight, Age, and Next Due Vaccine using `numeric-metric` typography.

### Input Fields & Search Bars
- **Text Inputs**: Height 44px (touch-ergonomic), background `#FFFFFF`, border 1px `#E2E8F0`, text `#1E293B`, rounded 8px. Placeholder in `#94A3B8`. Active focus applies border `#0F766E` and subtle teal glow (`0 0 0 3px rgba(20, 184, 166, 0.2)`).
- **Quick Patient Finder / Omni-Search**: Height 48px, pill-shaped (`rounded-full`), leading veterinary paw or magnifying icon, trailing shortcut token badge (`label-sm`).

### Lists & Appointment Schedules
- Stacked card style with separated rows. Left boundary features a 4px solid status color strip indicating triage level or visit state (e.g., `#10B981` for arrived/ready, `#F59E0B` for in-queue).
- Right-hand side features rapid-action buttons: Call Tutor, View History, Record Vitals.

### Checkboxes & Radio Buttons
- Checkboxes: 20x20px, rounded 6px. Checked state filled with `#0F766E` with a white checkmark.
- Radio buttons: 20x20px, circular, with an active `#0F766E` concentric inner ring.

### Iconography Guidelines
- Stroke-based (2px stroke width), rounded joints and caps, sized to standard 20x20px or 24x24px bounding boxes.
- Standard set incorporates: paw prints, medical syringes/vaccines, clinical calendars, stethoscopes, microchip IDs, user/guardian profiles, and search filters.