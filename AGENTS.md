# Project: Mahjong Solitaire

## Design Principles
- **Imperial Aesthetic**: Maintain the traditional Chinese aesthetic using the "Imperial" palette defined in `index.html` (Felt Green, Bone Ivory, Jade Back, Vermillion).
- **Tactile Tiles**: Tiles should feel like physical objects with depth, subtle shadows, and realistic ivory/jade textures.
- **Atmospheric UI**: Use the `Cormorant Garamond` and `Noto Serif SC` fonts to evoke a sense of heritage and luxury.

## Technical Rules
- **Game Engine**: Implement the Mahjong Solitaire logic (tile generation, layout mapping, matching logic) within Vanilla TypeScript modules.
- **State Management**: Use standard TypeScript objects and variables for game progress, selected tiles, and remaining matches.
- **Animations**: Use standard CSS transitions and animations or the `motion` (vanilla) library for tile selections, matching disappearances, and board shuffles.
- **Layouts**: Support multiple traditional layouts (Turtle, Dragon, Spider, etc.).
