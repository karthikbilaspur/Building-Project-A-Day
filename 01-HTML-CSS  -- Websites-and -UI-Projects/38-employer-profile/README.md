# 38 · Employer Profile

An employer profile page for a demo company, NovaTech Solutions, with company overview, perks, open jobs, saved jobs, demo applications and employee reviews.

> Vanilla Web Project · 38 — part of the Building-Projects-A-Day / 100 Day 100 Websites challenge.

## ✨ Features

- Demo employer profile with logo, location, industry, company size and rating
- Follow Company button with saved state
- Live stats: open jobs, employee rating, remote jobs and my applications
- About the company section with 6 perk cards
- 15 demo jobs across Engineering, Design, Data, HR, Marketing and Product
- Live job search by title, department, location or skill
- Department filter automatically generated from the job data
- 🌍 Remote-only toggle
- Sorting: Featured, Salary high to low, Salary low to high, Recently posted, Most applicants, Title A–Z
- 🔖 Save jobs and filter to saved jobs only
- Apply Now with generated application ID like `APP-XXXXXX`
- My Applications section with status and withdraw option
- 6 employee reviews with star ratings
- Company details table: founded, headquarters, industry, size, website and culture
- Saved jobs, applications and follow state persisted in `localStorage`
- Responsive dark UI: 3 columns on desktop, 2 on tablet, 1 on mobile
- Previous / Next navigation using shared `nav.css` and `nav.js`

## 🛠️ Technologies Used

- HTML5
- CSS3 — CSS variables, Grid, Flexbox, media queries
- Vanilla JavaScript
- `localStorage`

## 📂 Project Structure

```text
38-employer-profile/
├── index.html
├── styles.css
├── script.js
└── README.md

🚀 How to Run
Keep index.html, styles.css and script.js in the same folder.
Open index.html in your browser.
No build step, server or installation is required.

💼 How to Use
Click Follow Company to follow the employer.
Search jobs, filter by department, or turn on Remote only.
Tap 🏷️ to save a job for later.
Click Apply Now to submit a demo application.
Track or withdraw applications in My Applications.
💾 Local Storage
Key
Stores
38:saved

Saved job IDs
38:applied

Applications with ID and date
38:following

Whether you follow the company
⚠️ Note
NovaTech Solutions, all jobs, salaries, applicants and reviews are invented demo data. Applying here does not send a real application to any employer.

👨‍💻 Author
V.Karthik — KarthikCodingSolutions

© 2026 V.Karthik. All Rights Reserved.

Code
