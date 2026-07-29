# Frontend Mentor - Calculator App Solution

This is a solution to the [Calculator app challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/calculator-app-9G133iL15). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
- [Author](#author)

---

## Overview

### The challenge

Users should be able to:

- See the size of the elements adjust based on their device's screen size (Responsive Design)
- Perform mathematical operations like addition, subtraction, multiplication, and division
- Adjust the color theme based on their preference using the 3-state toggle switcher
- **Bonus**: Have their initial theme preference checked using `prefers-color-scheme` and have any additional changes saved in `localStorage`
- Navigate and perform calculations using full keyboard support

### Screenshot

![Calculator App Preview](./design/desktop-preview.jpg)

### Links

- Solution URL: [https://github.com/your-username/calculator-app](https://github.com/your-username/calculator-app)
- Live Site URL: [https://your-username.github.io/calculator-app](https://your-username.github.io/calculator-app)

---

## My process

### Built with

- Semantic HTML5 markup
- CSS custom properties (Variables for multi-theming)
- Flexbox & CSS Grid Layout
- Mobile-first workflow
- Vanilla JavaScript (ES6+)
- `localStorage` API & `window.matchMedia` for OS-level theme detection

### What I learned

#### 1. CSS Custom Properties for Multi-Theming
Instead of manually swapping multiple CSS classes across components, using `[data-theme="theme-1"]`, `[data-theme="theme-2"]`, and `[data-theme="theme-3"]` with scoped CSS variables made theme switching clean and maintainable:

```css
[data-theme="theme-1"] {
  --bg-main: hsl(222, 26%, 31%);
  --bg-keypad: hsl(223, 31%, 20%);
  --bg-screen: hsl(224, 36%, 15%);
  --text-main: hsl(0, 100%, 100%);
}

[data-theme="theme-2"] {
  --bg-main: hsl(0, 0%, 90%);
  --bg-keypad: hsl(0, 5%, 81%);
  --bg-screen: hsl(0, 0%, 93%);
  --text-main: hsl(60, 10%, 19%);
}