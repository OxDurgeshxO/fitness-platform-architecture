# Privacy

This describes the web demo in `apps/web` as it is today.

- There are no accounts and no database. Nothing you enter is saved.
- The nutrition planner, heart rate zones and demo coach run in the browser and send nothing.
- The camera is optional. Its video is shown on the page and is not recorded, analyzed or sent.
- There are no analytics or advertising scripts in the code.
- Cloudflare hosts the site and handles normal web requests, such as IP addresses.

No compliance review (GDPR, HIPAA or similar) has been done. Do one before adding accounts or storing health data.
