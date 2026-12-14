# Add user feedback

## What users will get
- A short feedback form on the EduHope home page, with a rating and optional comment.
- A clear confirmation after feedback is sent.
- A private feedback section in the administrator dashboard, showing recent ratings, comments, and submission time.

## Data and privacy
- Save feedback securely in the app’s backend.
- Accept feedback without collecting a name or contact details.
- Restrict viewing feedback to verified administrators, matching the existing private dashboard access.

## Technical details
- Add a feedback record with rating, comment, and submitted time.
- Use a server-side submission function with validation.
- Extend the existing protected dashboard data load to include recent feedback.
- Add focused tests for accepted feedback limits and the feedback navigation/section.
