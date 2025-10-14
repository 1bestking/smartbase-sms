# React Tic-Tac-Toe: Technical Report & Documentation

## 1. Project Overview & Objectives

This project is a classic Tic-Tac-Toe game built with a modern web technology stack. The primary objective is to create a clean, responsive, and user-friendly web application where two players can compete against each other. The application serves as a demonstration of best practices in frontend development, including component-based architecture, state management, and clear, maintainable code using React, TypeScript, and Tailwind CSS.

### Key Features Implemented

✅ **Interactive Game Board**: A responsive 3x3 grid that adapts to different screen sizes  
✅ **Two-Player Mode**: Support for 'X' and 'O' players taking turns  
✅ **Win Detection**: Automatic detection of winning combinations (horizontal, vertical, diagonal)  
✅ **Draw Detection**: Identifies when the game ends in a draw  
✅ **Visual Feedback**: Winning squares are highlighted with a distinct background color  
✅ **Game Status Display**: Real-time status updates showing current player, winner, or draw  
✅ **Reset Functionality**: "Play Again" button to restart the game  
✅ **Responsive Design**: Optimized for desktop, tablet, and mobile devices  
✅ **Accessibility**: ARIA labels and live regions for screen reader support  
✅ **Modern UI**: Clean, gradient-based design with smooth animations

---

## 2. Requirements

### 2.1. Functional Requirements

-   **FR1: Game Board Display:** The system shall display a 3x3 grid representing the Tic-Tac-Toe board.
-   **FR2: Player Turns:** The system shall allow two players, 'X' and 'O', to take turns placing their marks in empty squares on the board. 'X' always starts the game.
-   **FR3: Move Validation:** The system shall prevent players from placing a mark in a square that is already occupied.
-   **FR4: Winner Detection:** The system shall automatically detect and declare a winner when a player successfully places three of their marks in a horizontal, vertical, or diagonal row.
-   **FR5: Draw Detection:** The system shall detect and declare a draw if all squares on the board are filled and no winner has been determined.
-   **FR6: Game Status Indication:** The system shall display the current game status, including which player's turn it is, the winner, or if the game is a draw.
-   **FR7: Visual Feedback:** The winning line of three marks shall be visually highlighted to indicate the win.
-   **FR8: Game Reset:** The system shall provide a "Play Again" button that resets the game to its initial state, clearing the board and resetting the turn to player 'X'.

### 2.2. Non-functional Requirements

-   **NFR1: Usability:** The user interface must be intuitive, accessible, and easy to use with minimal instruction.
-   **NFR2: Responsiveness:** The application must adapt its layout for optimal viewing and interaction across various devices, including desktops, tablets, and mobile phones.
-   **NFR3: Performance:** The application should respond to user input instantaneously with no noticeable delay.
-   **NFR4: Maintainability:** The source code must be clean, well-documented, and structured to be easily understood and modified.
-   **NFR5: Cross-Browser Compatibility:** The application must function correctly on the latest versions of major web browsers (Chrome, Firefox, Safari, Edge).

---

## 3. System Design & Architecture

### 3.1. Component Architecture (Diagram)

The application follows a component-based architecture. The state is managed centrally in the `App` component and passed down to child components via props. This promotes a unidirectional data flow, making the application easier to reason about.

```
App
 ┃
 ┣━━ GameStatus (Displays current game status)
 ┃
 ┗━━ Board (Renders the 3x3 grid)
      ┃
      ┗━━ Square (x9) (Represents a single clickable square)
```

### 3.2. State Management

-   **`board`**: An array of `SquareValue` (`'X'`, `'O'`, or `null`) representing the state of the 9 squares. It is managed in the `App` component using the `useState` hook.
-   **`xIsNext`**: A boolean flag indicating whose turn it is. It is also managed in the `App` component with `useState`.

### 3.3. Data Flow

1.  **State Down:** The `App` component passes the `board` state and `winningLine` down to the `Board` component. The `Board` component then passes the individual square's `value` down to each `Square` component. The `status` string is passed to the `GameStatus` component.
2.  **Actions Up:** When a user clicks a `Square`, its `onClick` handler is triggered. This event is passed up to the `Board` component, which then calls the `handleClick` function passed down from the `App` component with the square's index. The `App` component then updates the state, and the changes are re-rendered down the component tree.

---

## 4. Implementation Details

### 4.1. `calculateWinner` Algorithm

The core game logic resides in the `calculateWinner` function.
-   It maintains a predefined array of all 8 possible winning combinations (lines).
-   It iterates through this array, checking if the three squares in any given line are all occupied by the same player ('X' or 'O').
-   If a winning line is found, it returns an object containing the winner and the array of winning indices. Otherwise, it returns `null`.

### 4.2. Event Handling

-   The `handleClick` function in `App.tsx` is memoized with `useCallback` for performance optimization, preventing it from being redefined on every render unless its dependencies (`board`, `xIsNext`) change.
-   It first checks if a winner has been decided or if the clicked square is already filled. If either is true, the function returns early, preventing any state change.
-   Otherwise, it creates a copy of the `board` array, updates the value at the clicked index, and updates the state for both the board and the current player's turn.

---

## 5. Configuration & Dependencies

This project is designed with a **zero-build, zero-dependency installation** setup, making it incredibly simple to run. All dependencies are loaded directly in the browser from Content Delivery Networks (CDNs), eliminating the need for package managers like npm or yarn, or build tools like Webpack or Vite.

-   **Configuration File:** The primary configuration is within **`index.html`**. This file is the single source for defining and loading all dependencies.
-   **Dependency Management:** Dependencies are managed via standard `<script>` tags:
    -   **Tailwind CSS:** The utility-first CSS framework is loaded from `https://cdn.tailwindcss.com`.
    -   **React & ReactDOM:** The React library is loaded from `https://aistudiocdn.com/`. An `<script type="importmap">` is used to map the module specifiers (`react`, `react-dom`) to their CDN URLs, allowing for modern ES module imports directly in the browser.

Because of this setup, there are **no** `package.json`, `node_modules`, or other configuration files. The project is self-contained and ready to run out of the box.

---

## 6. How to Run the Program

### Method 1: Using Vite Dev Server (Recommended)

1.  **Prerequisites:** 
    - Node.js (v18 or higher)
    - npm or yarn package manager
    - Modern web browser (Chrome, Firefox, Safari, Edge)

2.  **Setup:**
    ```bash
    # Navigate to the project directory
    cd react-tic-tac-toe
    
    # Install dependencies
    npm install
    ```

3.  **Running the Development Server:**
    ```bash
    npm run dev
    ```
    The application will open at `http://localhost:5173`

4.  **Building for Production:**
    ```bash
    npm run build
    npm run preview
    ```

### Method 2: Direct Browser Access (Simple)

1.  **Prerequisites:** Modern web browser and internet connection
2.  **Setup:** Ensure all project files are in the correct directory structure
3.  **Running:** Open `index.html` directly in your web browser

---

## 7. Sample Outputs & Game Flow

### Game State Examples

**Initial State:**
```
Status: "Next player: X"
Board: All squares empty
```

**Mid-Game:**
```
Status: "Next player: O"
Board:
  X | O | X
 -----------
  O | X |  
 -----------
    |   |  
```

**Winning State:**
```
Status: "Winner: X!"
Board:
  X | O | O
 -----------
  O | X |  
 -----------
    |   | X

Winning line (diagonal) is highlighted in yellow
```

**Draw State:**
```
Status: "It's a Draw!"
Board:
  X | O | X
 -----------
  X | X | O
 -----------
  O | X | O
```

### User Interactions

1. **Click Empty Square**: Places current player's mark (X or O)
2. **Click Filled Square**: No action (square is locked)
3. **Click "Play Again"**: Resets board to initial state
4. **Hover Over Square**: Visual scale-up animation

### Screenshots

*Note: To add actual screenshots, capture images of:*
- Initial game state
- Mid-game state
- Winning state with highlighted squares
- Draw state
- Mobile responsive view

*Place screenshot files in a `/screenshots` folder and reference them here:*

```markdown
![Initial State](./screenshots/initial-state.png)
![Winner Detected](./screenshots/winner-state.png)
![Draw State](./screenshots/draw-state.png)
![Mobile View](./screenshots/mobile-view.png)
```

---

## 8. Technical Stack & File Structure

-   **React:** A JavaScript library for building user interfaces.
-   **TypeScript:** A typed superset of JavaScript that compiles to plain JavaScript.
-   **Tailwind CSS:** A utility-first CSS framework for rapid UI development.
-   **HTML5**

```
.
├── README.md               # This technical report and documentation file
├── App.tsx                 # Main application component, contains game logic
├── components/
│   ├── Board.tsx           # Renders the 9-square tic-tac-toe board
│   ├── GameStatus.tsx      # Displays the current game status
│   └── Square.tsx          # Renders a single square on the board
├── index.html              # The main HTML file and entry point for the browser
├── index.tsx               # Renders the React application into the DOM
├── metadata.json           # Application metadata
└── types.ts                # TypeScript type definitions
```

---

## 9. Version Control

The project is tracked using **Git**. The repository should be hosted on a platform like GitHub, GitLab, or Bitbucket to facilitate collaboration and version history tracking.

### 8.1. Branching Strategy

A feature-based branching workflow is recommended:

-   `main`: This branch contains the stable, production-ready code. It should only be updated by merging the `develop` branch after thorough testing.
-   `develop`: This is the primary integration branch. All feature branches are merged into `develop`.
-   `feature/<feature-name>`: New features or significant changes are developed in dedicated feature branches (e.g., `feature/add-ai-opponent`, `feature/style-improvements`). These are created from `develop` and merged back into `develop` upon completion.

### 8.2. Sample Commit History

A clean, descriptive commit history is crucial for maintainability. The following is an example of what the Git log might look like for this project:

```
* commit fa345e6 (HEAD -> main, origin/main)
| Merge: abc1234 def5678
| Author: Your Name <you@example.com>
| Date:   Mon Oct 26 15:00:00 2024 -0500
|
|     Merge branch 'develop' into 'main'
|
* commit def5678 (origin/develop, develop)
| Merge: 1a2b3c4 5d6e7f8
| Author: Your Name <you@example.com>
| Date:   Mon Oct 26 14:55:00 2024 -0500
|
|     Merge branch 'feature/add-winning-highlight' into 'develop'
|
* commit 5d6e7f8 (feature/add-winning-highlight)
| Author: Your Name <you@example.com>
| Date:   Mon Oct 26 14:30:00 2024 -0500
|
|     feat: Highlight winning squares
|
|     - Pass winningLine prop from App to Board and Square
|     - Apply conditional styling in Square component for winning line
|
* commit 1a2b3c4
| Author: Your Name <you@example.com>
| Date:   Sun Oct 25 18:10:00 2024 -0500
|
|     refactor: Improve accessibility of GameStatus and Square
|
|     - Add aria-live to GameStatus for screen readers
|     - Add dynamic aria-label to Square component
|
* commit 9h8g7f6
| Author: Your Name <you@example.com>
| Date:   Sat Oct 24 22:00:00 2024 -0500
|
|     feat: Add 'Play Again' button and reset logic
|
* commit 5e4d3c2
| Author: Your Name <you@example.com>
| Date:   Sat Oct 24 16:45:00 2024 -0500
|
|     feat: Implement winner and draw detection logic
|
* commit 1a2b3c4
| Author: Your Name <you@example.com>
| Date:   Fri Oct 23 20:30:00 2024 -0500
|
|     style: Apply initial layout and styling with Tailwind CSS
|
* commit abc1234
| Author: Your Name <you@example.com>
| Date:   Fri Oct 23 11:00:00 2024 -0500
|
|     feat: Create basic Board and Square components
|
* commit xyz7890
| Author: Your Name <you@example.com>
| Date:   Thu Oct 22 19:00:00 2024 -0500
|
|     chore: Initial project setup with React and TypeScript
```