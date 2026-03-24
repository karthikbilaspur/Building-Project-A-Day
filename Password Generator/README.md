# Strong Password Generator

A secure and customizable strong password generator web application built with HTML, CSS, and JavaScript. Generate unique passwords with options for length, character types, and exclusion of visually similar characters.

 Features

- Customizable Length: Generate passwords from 8 to 128 characters.
- Character Type Selection: Include or exclude uppercase letters, lowercase letters, numbers, and symbols.
- Similar Character Exclusion: Option to exclude ambiguous characters (e.g., `i, l, 1, o, O, 0`) to prevent confusion.
- Real-time Strength Meter: Instant feedback on your password's security as you adjust settings.
- Copy to Clipboard: Easily copy the generated password with a single click.
- Dark Mode: A toggle to switch between light and dark themes for improved user experience.
- Responsive Design: Works seamlessly on desktops, tablets, and mobile devices.

 How It Works

The generator allows you to define the criteria for your password. When you click "Generate Password":

1. It collects your preferences for length and character types (uppercase, lowercase, numbers, symbols).
2. It ensures at least one character of each selected type is present in the initial password construction.
3. The remaining characters are filled randomly from the chosen character sets until the desired length is reached.
4. The entire password is then shuffled using the Fisher-Yates (Knuth) algorithm to ensure true randomness and prevent predictable patterns.
5. A real-time strength assessment is performed, giving you immediate feedback on the password's security level (weak, medium, strong).

 Technologies Used

- HTML5: For the structure of the web application.
- CSS3: For styling and responsive design, including theme switching.
- JavaScript (ES6+): For all the dynamic functionality, password generation logic, and DOM manipulation.
- Font Awesome: For icons (e.g., clipboard, sun, moon).

 Getting Started

To get a local copy up and running, follow these simple steps.

 Prerequisites

You only need a web browser to run this application.

 Installation

1. Clone the repository (if applicable):
git clone  "https://github.com/karthikbilaspur/100Days100Projects.git"

Code
    (If not a public repo, you can just download the files.)

2.Navigate to the project directory:
cd password-generator

Code
3. Open `index.html` in your web browser.

    You can simply double-click the `index.html` file, or right-click and choose "Open with..." your preferred browser.

 Usage

1. Set Password Length: Use the "Password Length" input field to specify how many characters you want (between 8 and 128).
2. Choose Character Types: Check the boxes for the character types you want to include:
     Uppercase letters (A-Z)
     Lowercase letters (a-z)
     Numbers (0-9)
     Symbols (!@...)
3. Exclude Similar Characters (Optional): Check this box to exclude characters like `i, l, 1, o, O, 0` which can be visually confusing.
4. Generate Password: Click the "Generate Password" button. Your new password will appear in the display area.
5. Copy to Clipboard: Click the clipboard icon next to the generated password to copy it instantly.
6. Dark Mode Toggle: Use the toggle switch in the header to switch between light and dark themes.
