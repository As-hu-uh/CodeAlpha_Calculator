# GlassCalc — Premium Glassmorphic Web Calculator

A stunning, responsive, and highly functional Web Calculator built with clean, semantic HTML5, modern vanilla CSS, and a robust state-machine JavaScript engine. 

Designed specifically as a frontend project submission for the **CodeAlpha Frontend Developer Internship**, this application demonstrates expert frontend practices, including pixel-perfect glassmorphism, responsive designs, keyboard accessibility, local storage caching, and secure mathematical parsing (without `eval()`).

---

## 🌟 Live Demo & Deployment
This project is fully static and ready for instant deployment. 
You can deploy it to **GitHub Pages** by following these simple steps:
1. Create a public repository on GitHub.
2. Push this folder's contents directly to your repository.
3. Navigate to **Settings > Pages** in your GitHub repository.
4. Under **Build and deployment**, select **Deploy from a branch** and choose the `main` branch.
5. Save, and your live URL will be ready in minutes!

---

## ✨ Features
* **Premium Glassmorphic UI**: Semi-transparent frost layers, custom border highlights simulating glass thickness, backdrop blur filters, and dynamic soft lighting backdrops.
* **Animated Mesh Background**: Floating interactive background elements drifting slowly to provide rich refraction layers behind the glass pane.
* **Dual Theme Engine (Dark & Light Mode)**: Fully responsive custom color styling variables switching smoothly between deep twilight space tones and soft pastel tones. Automatically saves preferences in `localStorage`.
* **Calculation History Drawer**: Slide-out drawer tracking past calculations. Clicking any item loads its value back into the active screen. Persistent data through page refreshes using `localStorage`.
* **Secure Math Processor**: Tokenized calculations dividing input strings safely into operands and operators, maintaining mathematical operator precedence ($×$ and $÷$ evaluated before $+$ and $−$). Gracefully handles division by zero and negates decimals/numbers safely.
* **One-Click Clipboard Copying**: A dedicated copy button built into the display screen that extracts results directly to the clipboard with an animated confirmation tooltip.
* **Responsive Geometric Grid**: Adaptive layout scaling dynamically from large high-DPI monitors down to ultra-compact mobile viewport widths without spilling or clipping text.
* **Advanced Mathematical Operands**: Supports:
  * Square ($x^2$)
  * Square Root ($\sqrt{x}$)
  * Percentage ($\%$)
  * Negation ($+/-$)
* **Full Keyboard Accessibility**: All operations are mapped to physical keys, with synchronized CSS visual button presses matching keyboard triggers.

---

## 📂 Project Structure
This repository maintains a clean, separation-of-concerns folder layout suitable for evaluation by senior mentors:
```
glassmorphism-calculator/
│
├── index.html     # Semantic document structure and SVG icons layout
├── style.css      # Custom layout styling, animations, responsive queries, & theme colors
├── script.js     # State machine, math engine, event listeners, & localStorage synchronization
└── README.md      # Comprehensive project documentation
```

---

## ⌨️ Keyboard Shortcuts Map

| Key | Calculator Button | Action |
| :--- | :--- | :--- |
| `0` - `9` | `0` - `9` | Input Digits |
| `.` | `.` | Decimal Point |
| `+` | `+` | Addition |
| `-` | `−` | Subtraction |
| `*` or `x` | `×` | Multiplication |
| `/` | `÷` | Division |
| `Enter` or `=` | `=` | Evaluate result |
| `Backspace` | `⌫` | Deletes last digit / resets error state |
| `Escape` or `c` | `C` | Resets calculator screen (Clear All) |
| `s` | `x²` | Squares current input value |
| `r` | `√` | Calculates square root of current value |
| `%` | `%` | Divides input by 100 |
| `n` | `+/-` | Negates input sign |
| `t` | Theme Switcher | Toggles Light and Dark Theme styles |
| `h` | History Drawer | Slides history panel open/closed |
| `Ctrl + C` | Copy Button | Copies display result to clipboard |

---

## 🛠️ Verification & Testing
The codebase has been verified against multiple criteria:
1. **Precision Math**: Evaluated inputs with large decimals and correct execution of operator precedence (e.g. `2 + 3 * 4 = 14`).
2. **Division by Zero Protection**: Entering `5 ÷ 0 =` shows a custom non-breaking state `"Cannot divide by zero"`.
3. **Negative Operations**: Verified signing logic on floating point calculations (e.g. `-5.5 * -3 = 16.5`).
4. **Theme Memory**: Reloading the page in Light Mode preserves the light mesh theme seamlessly.
5. **Responsiveness**: Resized and tested across Chrome DevTools responsive presets for iPhone, iPad, and desktop viewports.
