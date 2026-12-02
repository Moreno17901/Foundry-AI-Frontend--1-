# Foundry AI Frontend

HTML, CSS and JavaScript frontend for Campus Lost & Found.

## Backend-connected report CRUD
- Fetch approved listings from backend (`GET items/list.php?scope=public`).
- Use **My Reports** to retrieve the signed-in user's reports.
- Create reports (`POST items/create.php`).
- Edit own report (`POST items/update.php`); changes are sent back to Pending review.
- Delete own report (`POST items/delete.php`). Admin/staff can edit/delete reports for moderation.
- Register and sign in using the backend email/password API.

## Administrator account management
- Sign in with an administrator account to open the **Admin** console.
- Create student and staff accounts (`POST auth/create_user.php`).
- Retrieve and search the account directory (`GET auth/users.php`).
- Delete student or staff accounts (`POST auth/delete_user.php`). Deleting an account also deletes its reports and claims; administrator accounts are protected.
- The backend checks the administrator role for every operation. Do not expose a way to promote accounts to administrator from the public interface.

Set API endpoint in `js/config.js`. Backend defaults to `http://localhost/LostFound-Backend/api`.

Use Apache and visit `http://localhost/Foundry-AI-Frontend/`.
