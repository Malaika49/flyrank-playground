# Custom Accessible Components vs Shadcn/ui

### Gap 1: React Portals (DOM Rendering)
- **Custom Version:** Renders elements inline in the current DOM tree, which can cause stacking context and z-index overlapping issues with adjacent elements.
- **Shadcn/ui:** Uses Radix Primitives which render overlays using React Portals, clean at the document `<body>` root to completely avoid style bleeding.

### Gap 2: Pointer Events and Body Scroll Locking
- **Custom Version:** When the modal is open, background scrolling and pointer interactions on the outside layout are not fully disabled natively without complex CSS/JS workarounds.
- **Shadcn/ui:** Automatically applies `pointer-events: none` and locks background body scrolling when the overlay/dialog is active.