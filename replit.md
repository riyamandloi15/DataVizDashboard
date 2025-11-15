# Performance Dashboard - Real-time Data Visualization

## Overview

A high-performance real-time dashboard application that renders and updates 10,000+ data points at 60fps. The system features custom canvas-based chart visualizations (line, bar, scatter, heatmap) with real-time data streaming, interactive controls, and virtual scrolling for large datasets. Built with React + TypeScript using Vite, with Express backend for data generation and streaming.

The application demonstrates advanced performance optimization techniques including RequestAnimationFrame-based rendering, canvas/SVG hybrid rendering, data caching, and memory-efficient sliding window data management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework Stack**
- React 18 with TypeScript in development mode (no Next.js App Router despite assignment requirements)
- Vite for build tooling and development server with HMR
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management

**UI Component System**
- Shadcn/ui components built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Design system follows Carbon Design + Material Design principles
- Typography: Inter for UI, JetBrains Mono for data/metrics
- Custom CSS variables for theming (light/dark mode support)

**State Management Strategy**
- Context API for global chart workspace state (`ChartWorkspaceContext`)
- React hooks (useMemo, useCallback, memo) for performance optimization
- Ref-based state updates to prevent unnecessary re-renders during rapid data updates
- No external state management libraries (Redux, Zustand, etc.)

**Custom Rendering Engine**
- Canvas-based chart rendering for performance (no Chart.js or D3)
- Global RequestAnimationFrame scheduler (`FrameScheduler`) manages single RAF loop for all charts
- Chart-specific renderers: `lineRenderer`, `barRenderer`, `scatterRenderer`, `heatmapRenderer`
- Dirty tracking system to minimize unnecessary redraws
- Data point caching with versioning to avoid recalculation
- Device pixel ratio handling for crisp rendering on high-DPI displays

**Performance Optimizations**
- Virtual scrolling for data table using custom `useVirtualization` hook
- Sliding window data management (max 50k points, 5-minute time window)
- Memoized calculations and render functions
- Data transformation utilities separated as pure functions
- Performance monitoring with FPS counter and memory tracking

### Backend Architecture

**Server Framework**
- Express.js with TypeScript
- ESM module system (type: "module")
- Vite middleware integration for development
- Static file serving for production builds

**Data Generation & Streaming**
- In-memory data storage (`MemStorage` class implementing `IStorage` interface)
- Real-time data streaming endpoint (`/api/data/stream`) generates data every 100ms
- Initialization endpoint (`/api/data/initialize`) for initial dataset
- Random walk algorithm with mean reversion for realistic time-series data
- Category cycling and multi-dimensional data points (timestamp, value, x, y, category)
- Sequence counter for unique ID generation

**API Design**
- RESTful endpoints with Zod schema validation
- Request body validation for count parameters
- JSON response format with standardized error handling
- CORS and session support configured

### Data Storage Solutions

**Current Implementation**
- In-memory storage using JavaScript Map and Array structures
- No persistent database (data resets on server restart)
- Storage interface pattern allows future database implementation

**Database Configuration (Prepared but Not Active)**
- Drizzle ORM configured for PostgreSQL
- Connection to Neon serverless PostgreSQL via `@neondatabase/serverless`
- Schema defined in `shared/schema.ts` with Zod validation
- Migration setup via `drizzle-kit` (migrations folder configured)
- Environment variable: `DATABASE_URL` expected but not currently used
- Session storage configuration with `connect-pg-simple` for PostgreSQL-backed sessions

### External Dependencies

**UI & Styling**
- Radix UI primitives (20+ component packages for accessible UI)
- Tailwind CSS with PostCSS and Autoprefixer
- class-variance-authority for component variant management
- clsx and tailwind-merge for className utilities

**Data Validation & Transformation**
- Zod for runtime schema validation and TypeScript type inference
- drizzle-zod for ORM-schema integration
- date-fns for date manipulation

**Development Tools**
- tsx for TypeScript execution in development
- esbuild for production server bundling
- Vite plugins: runtime-error-modal, cartographer, dev-banner (Replit-specific)

**Performance & Optimization**
- @jridgewell/trace-mapping for source map support
- Custom performance monitoring utilities (no external APM)

**Fonts**
- Google Fonts CDN: Inter (UI) and JetBrains Mono (data/metrics)
- Preconnected in HTML for performance

### Third-Party Integrations

**Replit Platform Integration**
- Vite plugins for Replit development environment
- Conditional loading based on `REPL_ID` environment variable
- Runtime error overlay modal
- Cartographer for code mapping
- Development banner

**Database Service**
- Neon serverless PostgreSQL (configured but not actively used)
- WebSocket-based connection pooling
- Environment-based configuration

### Design System & Theming

**Color System**
- HSL-based color tokens with alpha channel support
- Separate definitions for light and dark modes
- Chart-specific color palette (chart-1 through chart-5)
- Semantic color naming (primary, secondary, muted, accent, destructive)
- Border and elevation utilities with opacity variations

**Component Patterns**
- Consistent card-based layout for chart containers
- ChartSurface wrapper component for uniform chart styling
- Reusable filter panel and performance monitor components
- Theme toggle with localStorage persistence