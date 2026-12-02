# Foundry AI Frontend

HTML, CSS and JavaScript frontend for Campus Lost & Found.

## Backend-connected report CRUD
- Fetch approved listings from backend (`GET items/list.php?scope=public`).
- Use **My Reports** to retrieve the signed-in user's reports.
- Create reports (`POST items/create.php`).
- Edit own report (`POST items/update.php`); changes are sent back to Pending review.
- Delete own report (`POST items/delete.php`). Admin/staff can edit/delete reports for moderation.
- Register and sign in using the backend email/password API.

Set API endpoint in `js/config.js`. Backend defaults to `http://localhost/LostFound-Backend/api`.

Use Apache and visit `http://localhost/Foundry-AI-Frontend/`.
