# Build a private donor community

## What donors will get
- Email-link sign-in using the email recorded with their donation pledge.
- A private community page where approved donors can share short posts and read each other’s updates.
- A profile setup with a public name and optional short introduction.

## Privacy and access
- Only people with a recorded EduHope donation pledge can enter the community or post.
- Community profiles and messages are readable only by approved community members.
- Administrators retain access through the existing secure role checks.

## Technical details
- Enable email-link sign-in and add member, profile, and discussion records with secure access rules.
- Add server-side checks that match a signed-in donor’s email to an existing donation pledge before allowing community access.
- Add public sign-in and profile pages plus a protected community page.
- Add focused tests for donor eligibility and message limits.
