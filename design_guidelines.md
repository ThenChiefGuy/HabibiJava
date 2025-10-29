# Habibi Java - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing primary inspiration from **Mimo** with additional elements from Duolingo (gamification), Codecademy (code learning), and Sololearn (mobile-first education). The design prioritizes engagement, motivation, and accessibility for beginners learning Java.

## Core Design Principles
1. **Playful & Approachable**: Learning should feel fun, not intimidating
2. **Clear Progress Signals**: Visual feedback at every interaction
3. **Minimal Cognitive Load**: One concept at a time with clear focus
4. **Mobile-First**: Designed for learning on-the-go

## Typography System
- **Primary Font**: Inter (Google Fonts) - Clean, modern, excellent readability
- **Code Font**: JetBrains Mono (Google Fonts) - Optimized for code display
- **Hierarchy**:
  - Hero/Headlines: font-bold text-4xl to text-5xl (tracking-tight)
  - Section Titles: font-semibold text-2xl to text-3xl
  - Lesson Titles: font-semibold text-xl
  - Body Text: font-normal text-base (leading-relaxed for readability)
  - Code Examples: font-mono text-sm
  - UI Labels: font-medium text-sm

## Layout System
**Spacing Primitives**: Use Tailwind units of **2, 4, 8, 12, 16, 20** (e.g., p-4, gap-8, mb-12)
- Tight spacing: 2-4 units (component internals, form fields)
- Standard spacing: 8-12 units (section padding, card gaps)
- Generous spacing: 16-20 units (major sections, landing page)

**Container Strategy**:
- Max width: max-w-7xl for main content areas
- Code editor: max-w-4xl for optimal reading width
- Lesson content: max-w-3xl for text-heavy sections
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3

## Component Library

### Navigation
- **Top Navigation Bar**: Fixed position with logo, progress indicator (circular), and profile avatar
- **Sidebar (Dashboard)**: Collapsible on mobile, contains lesson chapters with completion indicators (checkmarks, lock icons for locked content)
- **Bottom Navigation (Mobile)**: 4 tabs - Learn, Practice, Progress, Profile

### Hero Section (Landing Page)
- **Layout**: Asymmetric split - 60% left (content), 40% right (illustration/image)
- **Content**: Bold headline, supportive subtext, dual CTAs (primary "Start Learning", secondary "See Curriculum")
- **Visual**: Vibrant illustration showing code snippets transforming into real applications (or Java-themed mascot graphic)
- **Height**: min-h-screen with content centered vertically
- **Trust Elements**: Below CTAs - "Join 50,000+ learners" with small avatar stack

### Lesson Interface
- **Layout**: Three-column on desktop (10% sidebar toggle, 60% lesson content, 30% code preview/output)
- **Lesson Card**: Rounded corners (rounded-xl), subtle elevation, contains lesson number badge, title, estimated time, and progress bar at bottom
- **Code Editor**: 
  - Dark theme background with syntax highlighting
  - Line numbers on left
  - Run button (prominent, bottom-right)
  - Output console below (collapsible)
  - Copy code button (top-right corner)

### Quiz Components
- **Multiple Choice**: Large touch-friendly cards (min-h-16), rounded-lg, with icons indicating correct/incorrect after submission
- **Code Challenges**: Similar to lesson editor but with validation feedback (green checkmarks, red error messages)
- **Progress Indicator**: Step dots at top showing quiz position (1/5, 2/5, etc.)

### Progress Tracking
- **Dashboard Cards**: 
  - Current Streak: Large number display with flame icon, calendar heatmap below
  - Lessons Completed: Circular progress ring, percentage in center
  - Projects Built: Icon grid showing completed projects as unlocked badges
  - Skill Level: XP bar with level indicator
- **Achievement Badges**: Circular icons in grid layout, locked badges shown in grayscale with lock overlay

### Interactive Elements
- **Buttons**:
  - Primary CTA: Large (px-8 py-4), rounded-full, font-semibold with subtle shadow
  - Secondary: Outlined variant, same size
  - Icon Buttons: Circular, p-3, for actions like favorites, share
- **Cards**: Hover lift effect (subtle translateY), rounded-xl, shadow-lg
- **Progress Bars**: Rounded-full, animated fill on completion, height h-2
- **Input Fields**: Rounded-lg, focus ring, helper text below

### Landing Page Sections
1. **Hero** (described above)
2. **Learning Path Preview**: 3-column grid showing curriculum chapters (Basics, OOP, Advanced) - each card shows lessons count, estimated time, key topics as bullet points
3. **Interactive Demo**: Embedded mini lesson showing platform interface, "Try it free" CTA
4. **Projects Showcase**: 2-column grid featuring real projects students build (Calculator, Game, Web Scraper) with preview images and tech stack tags
5. **Social Proof**: Centered testimonial carousel with student photos, quotes, and progress stats
6. **Features Grid**: 4-column layout highlighting key features (Progress Tracking, Hands-on Projects, Instant Feedback, Mobile Learning) - each with icon, title, description
7. **Pricing/CTA Section**: Centered, emphasizes "Free Forever" with premium upgrade option, dual CTAs
8. **Footer**: 4-column layout - About, Curriculum, Community, Legal - with newsletter signup and social links

## Icons
**Library**: Heroicons (outline for navigation, solid for actions and badges)
- Progress indicators: check-circle, lock-closed
- Learning: academic-cap, code-bracket, puzzle-piece
- Gamification: fire (streak), star (achievements), trophy

## Animations
**Minimal but Purposeful**:
- Page transitions: Smooth fade (200ms)
- Button hovers: Subtle scale (1.02) and shadow increase
- Progress updates: Animated counter (number increments) and progress bar fill
- Achievement unlock: Scale pop animation (scale-110) with confetti effect (use canvas-confetti library)
- Lesson completion: Checkmark draw animation (SVG stroke animation)

## Images
**Hero Section**: Vibrant, modern illustration showing diverse students coding on devices with Java code snippets floating around them (suggest Undraw or custom illustration style)

**Project Showcase**: Screenshots of actual Java applications students build - Calculator GUI, simple 2D game, console-based quiz app - with overlaid "Built with Habibi Java" badge

**Testimonials**: Student photos (use placeholder diverse faces) in circular crops

**Feature Icons**: Custom illustrations for each feature - minimal, friendly style matching Mimo's playful aesthetic

## Accessibility
- All interactive elements: min-h-11 (44px touch target)
- Focus visible states with 2px ring
- Text contrast minimum 4.5:1
- Code editor: high contrast theme, adjustable font size
- Keyboard navigation throughout (tab order logical)
- ARIA labels for progress indicators and icon-only buttons
- Screen reader announcements for quiz feedback

## Mobile Considerations
- Collapsible sidebar transforms to bottom navigation
- Code editor: Full-width with scrollable horizontal overflow
- Stack all multi-column layouts to single column
- Larger touch targets (p-4 minimum)
- Fixed bottom CTA bar for lessons ("Next Lesson" button always visible)