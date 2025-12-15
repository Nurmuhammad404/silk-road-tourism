Dance Studio Web Application
A responsive web application for a dance studio that allows users to view class schedules, enroll in classes, and manage their bookings.

Features
📅 View class schedules and available spots
🎫 Enroll in dance classes with limited capacity
📆 Personal calendar for enrolled classes
🖼️ Gallery of dance studio photos
🔍 Search and filter classes by type, level, and instructor
📱 Fully responsive design for all devices
🗺️ Contact page with studio location map
Technologies Used
HTML5 - Semantic markup
Sass (SCSS) - Styling with variables, mixins, and extends
JavaScript (ES6+) - Vanilla JavaScript for functionality
Firebase - Backend data storage (Firestore)
BEM Methodology - CSS naming convention
Flexbox/Grid - Layout systems
Project Structure
FINAL-PROJECT-JS/
├── src/
│   ├── scss/          # Sass source files
│   ├── js/            # JavaScript modules
│   └── assets/        # Images and videos
├── public/            # HTML pages and compiled CSS
├── package.json       # Dependencies and scripts
└── .gitignore         # Git ignore rules
Setup Instructions
Clone the repository
bash
   git clone <your-repo-url>
   cd FINAL-PROJECT-JS
Install dependencies
bash
   npm install
Configure Firebase
Create a Firebase project at https://console.firebase.google.com
Copy your Firebase config to src/js/firebase-config.js
Compile Sass
bash
   npm run compile
Or watch for changes:

bash
   npm run compile:watch
Open in browser
Open public/index.html in your browser
Or use a local server (e.g., Live Server in VS Code)
Available Scripts
npm run compile - Compile SCSS to CSS (one-time)
npm run compile:watch - Watch and compile SCSS on changes
npm run lint - Run ESLint and Stylelint
npm run lint:js - Lint JavaScript files only
npm run lint:css - Lint SCSS files only
npm run test - Run unit tests with Jest
npm start - Start development (compile and watch)
Requirements Met
✅ Semantic HTML5 structure
✅ BEM methodology for CSS
✅ Sass with mixins, variables, and extends
✅ Responsive design (mobile-first)
✅ Image slider on homepage
✅ Main menu with submenu
✅ Breadcrumb navigation
✅ Gallery with 300x300px images
✅ Client-side pagination (10 items per page)
✅ Sorting and filtering functionality
✅ Search feature
✅ Contact page with map
✅ Data loaded via API (Firebase)
✅ Error handling mechanism
✅ Reusable code structure
✅ ESLint and Stylelint configured
✅ Unit tests with Jest

Browser Support
Chrome (latest)
Firefox (latest)
Safari (latest)
Edge (latest)
Note: Internet Explorer is not supported.

License
ISC

Author
[Your Name]

