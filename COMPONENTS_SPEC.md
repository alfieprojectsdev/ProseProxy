# UI Component Specifications

## 1. `ReaderContainer`
The main layout wrapper for the reading experience.
- **Props**: `chapterData`, `settings` (font size, theme).
- **Features**:
  - Full-height container with overflow-y auto.
  - Dynamically applies theme classes (e.g., `bg-sepia-bg`, `text-sepia-text`).
  - Implements the "Tap Zone" logic for navigation and menu toggling.

## 2. `TypographyEngine`
A specialized component to render the extracted HTML.
- **Implementation**: Uses `dangerouslySetInnerHTML` with the Tailwind `prose` class.
- **Dynamic Styling**: Injects CSS variables or utility classes to adjust `font-size` and `line-height` based on user settings.
- **Image Handling**: (Future) Auto-resize or hide images to maintain the "text-first" focus.

## 3. `ControlPanel` (Modal/BottomSheet)
An overlay for user customization.
- **Controls**:
  - Font Family Toggle (Serif vs. Sans).
  - Font Size Slider/Buttons.
  - Theme Selection (Light, Dark, Sepia).
  - Progress bar showing current position in the chapter.
- **Persistence**: Save choices to `localStorage` for cross-session consistency.

## 4. `NavigationToolbar`
A sticky or auto-hiding footer.
- **Buttons**:
  - Previous Chapter (Disabled if no URL).
  - Library/Home icon.
  - Next Chapter (Primary action).
- **Auto-Hide**: Disappears on scroll down, reappears on scroll up or middle tap.

## 5. `LoadingState`
The visual feedback during the 4-8s fetch window.
- **Components**:
  - `SkeletonParagraph`: A gray block with a shimmer animation.
  - `StatusTicker`: A small text area cycling through extraction stages (e.g., "Connecting to source...").

## 6. `LibraryGrid`
The home screen showing cached novels.
- **Cards**: Show novel title, last read chapter, and a "Cached" badge.
- **Actions**:
  - Delete novel/chapter from cache.
  - Quick-resume: One tap to the last read position.
