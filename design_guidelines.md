# Performance Dashboard Design Guidelines

## Design Approach

**Selected Approach:** Design System-Based (Carbon Design + Material Design Principles)

**Justification:** This is a data-intensive, function-first analytics dashboard where clarity, performance perception, and efficient information density are critical. Drawing from IBM's Carbon Design System (purpose-built for data applications) with Material Design's clean visualization patterns.

**Core Principles:**
- Information clarity over decoration
- Performance perception through clean hierarchy
- Scannable data layouts
- Purposeful use of space for dense information

---

## Typography

**Font Stack:** 
- Primary: 'Inter' via Google Fonts CDN (optimized for screens, excellent at small sizes)
- Monospace: 'JetBrains Mono' (for data values, timestamps, metrics)

**Type Scale:**
- Dashboard Title: text-2xl font-semibold (24px)
- Section Headers: text-lg font-semibold (18px)
- Chart Titles: text-base font-medium (16px)
- Body/Labels: text-sm font-normal (14px)
- Data Values: text-sm font-mono (14px monospace)
- Metrics/Stats: text-3xl font-bold font-mono (30px for large numbers)
- Captions/Timestamps: text-xs (12px)

---

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 or p-6
- Section margins: mb-6 or mb-8
- Grid gaps: gap-4 or gap-6
- Tight spacing: space-y-2
- Comfortable spacing: space-y-4

**Container Strategy:**
- Full-width dashboard: w-full with max-w-[1920px] mx-auto
- Chart containers: Flexible height based on content, min-h-[400px]
- Sidebar (if used): w-64 fixed
- Main content area: flex-1 with proper padding

---

## Component Library

### Navigation & Layout
**Top Navigation Bar:**
- Height: h-16
- Layout: Horizontal flex with logo left, controls center, user/settings right
- Sticky positioning: sticky top-0 z-50
- Items: Logo, Dashboard title, Performance indicators (FPS/Memory), Settings icon

**Dashboard Grid:**
- Multi-panel layout using CSS Grid
- Primary charts: 2-column on desktop (grid-cols-1 lg:grid-cols-2)
- Performance monitor: Fixed sidebar or collapsible panel
- Data table: Full-width section below charts

### Chart Components

**Chart Container:**
- Border with subtle emphasis
- Rounded corners: rounded-lg
- Padding: p-6
- Structure: Header (title + controls) + Canvas area + Legend/Axis labels

**Chart Header:**
- Flex layout: justify-between items-center mb-4
- Left: Chart title (text-base font-medium)
- Right: Chart-specific controls (time range, aggregation dropdown)

**Chart Canvas Area:**
- Aspect ratio maintained: aspect-video or custom height
- Canvas element with proper sizing
- SVG overlay for axes and interactive elements

**Chart Controls (Inline):**
- Small button group: flex gap-2
- Button size: px-3 py-1.5 text-xs
- Icon buttons for zoom/pan: p-2 rounded

### Data Display

**Performance Monitor Panel:**
- Fixed or collapsable right sidebar: w-80
- Real-time metrics cards in vertical stack: space-y-4
- Each metric card: p-4 rounded-lg
- Large number display with label below
- Sparkline charts for trends (mini canvas, h-12)

**Metrics Card Structure:**
```
- Label: text-xs uppercase tracking-wide
- Value: text-3xl font-bold font-mono
- Trend indicator: Small arrow icon + percentage
- Mini chart: h-12 w-full
```

**Data Table:**
- Virtual scrolling container
- Header: sticky top-0, font-medium text-sm, py-3
- Rows: hover state, py-2 px-4
- Columns: Variable width, min-w-[100px]
- Monospace for numerical data
- Zebra striping pattern for better scanning

### Control Panels

**Filter Panel:**
- Collapsible section or always visible
- Form layout: space-y-4
- Input groups with labels above
- Filter chips showing active filters

**Time Range Selector:**
- Segmented control or dropdown
- Options: "1m", "5m", "1h", "24h", "Custom"
- Active state clearly indicated
- Date range picker for custom (when expanded)

**Aggregation Controls:**
- Radio button group or segmented control
- Options clearly labeled: "1 min", "5 min", "1 hour"
- Horizontal layout: flex gap-4

### Interactive Elements

**Buttons:**
- Primary action: px-4 py-2 rounded-md font-medium
- Secondary: px-4 py-2 rounded-md
- Icon-only: p-2 rounded
- Size variants: text-sm for compact, text-base for standard

**Dropdowns/Selects:**
- Height: h-10
- Padding: px-3
- Rounded: rounded-md
- Chevron icon right-aligned

**Tooltips:**
- Small tooltip on chart hover
- Dark overlay with rounded corners: rounded px-2 py-1
- Text: text-xs
- Positioned via absolute positioning

**Loading States:**
- Skeleton screens for charts (pulsing placeholder)
- Spinner for data updates (top-right of chart card)
- Progress bar for large data loads

---

## Dashboard Layout Structure

**Main Dashboard Page:**

1. **Top Bar** (h-16, sticky)
   - Logo/title, FPS counter, memory usage, settings

2. **Main Content Area** (flex or grid layout)
   
   **Charts Section** (grid-cols-1 lg:grid-cols-2 gap-6 p-6)
   - Line Chart (real-time data stream)
   - Bar Chart (aggregated data)
   - Scatter Plot (correlation view)
   - Heatmap (density visualization)
   
   **Controls Section** (above charts or sidebar)
   - Filter panel (collapsible or always visible)
   - Time range selector
   - Aggregation controls
   - Data generation controls (stress test mode)
   
   **Performance Monitor** (sidebar right or panel)
   - FPS display
   - Memory usage
   - Data point count
   - Render time
   - Mini performance graphs

3. **Data Table Section** (full-width, below charts)
   - Paginated or virtually scrolled
   - Sortable columns
   - Row selection (optional)

---

## Animations

**Minimal and Purposeful:**
- Chart data transitions: Smooth interpolation (300ms ease)
- Panel expand/collapse: 200ms ease
- Hover states: Immediate (no transition)
- Loading skeletons: Subtle pulse
- NO complex chart animations that impact performance
- Focus on perceived performance, not decorative motion

---

## Icons

**Icon Library:** Heroicons via CDN (outline for most, solid for filled states)

**Icon Usage:**
- Navigation: 24px (h-6 w-6)
- Button icons: 20px (h-5 w-5)
- Inline icons: 16px (h-4 w-4)
- Metric indicators: 16px arrows/trends

**Common Icons Needed:**
- Chart types, zoom in/out, pan, reset, settings, download, filters, calendar, chevrons, loading spinner, warning/error states

---

## Responsive Behavior

**Breakpoints:**
- Mobile (base): Single column, stacked charts, collapsed sidebar
- Tablet (md: 768px): 1-2 column charts, visible controls
- Desktop (lg: 1024px): Full 2-column grid, sidebar visible
- Large (xl: 1280px): Optimal spacing, potentially 3-column for smaller charts

**Mobile Adaptations:**
- Charts stack vertically (grid-cols-1)
- Reduced chart heights (min-h-[300px] instead of 400px)
- Bottom sheet for filters instead of sidebar
- Simplified data table (fewer columns)
- Touch-optimized controls (larger hit areas)

---

**Key Design Deliverable:** A professional, high-density analytics dashboard that prioritizes data clarity, performance perception, and efficient information scanning. Every element serves the core purpose of data analysis and performance monitoring.