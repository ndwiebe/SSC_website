# Moving to the new Supabase keys

The code accepts both the old keys (anon, service_role) and the new ones (publishable, secret), so each step below can be done, checked and undone by itself. Never write a key's value in this repository, an issue or a pull request.

"This site's project" is the one behind the sign-up forms. The card-books project is a separate app that `/inventory` reads from: only its publishable key is needed here, and nothing in that project changes.

| Step | Check |
| --- | --- |
| 1. This site's project, Settings > API Keys: **Create new API keys**. Old keys keep working. | A `default` publishable key and a `default` secret key are listed. |
| 2. Add the function setting `DRIP_SECRET_SHA256`. Let the database work it out from Vault: `encode(sha256(convert_to(decrypted_secret, 'UTF8')), 'hex')`. | The setting is listed. |
| 3. Deploy `submit-waitlist` and `send-drip` with `verify_jwt` off, as in `supabase/config.toml`. | Both functions show `verify_jwt` as false. `submit-waitlist`, sent an invalid email and no key, answers its own 400. `send-drip`, sent nothing, answers `{"error":"unauthorized"}`. Then run the daily job's command once: 200 with `"success":true`. (It emails anyone who is due, so look at who is due first.) |
| 4. Run `drip-job-without-supabase-key.sql`. | Run the new command once, same 200, then check the next daily run. |
| 5. In Vercel, add `PUBLIC_SUPABASE_PUBLISHABLE_KEY` (this site's project) and `PUBLIC_CARD_BOOKS_SUPABASE_PUBLISHABLE_KEY` (the card-books project), for Production and Preview, then release the site. (Preview has no card-books settings today, `PUBLIC_CARD_BOOKS_SUPABASE_URL` included, so every preview build has failed since `/inventory` was added.) | All three forms work and `/inventory` lists cards. |
| 6. Check every other user of this site's project (the `prospects` table included). Once its request logs show no old-key use for 7 days, switch off the old keys **in this site's project only**. | Repeat the checks from steps 3 to 5. |

Step 3 comes before step 5. The new publishable key is not a JWT, so a function that still has `verify_jwt` on can turn the forms away.

## Going back

Undo in the opposite order:

1. Old keys: switch them on again in the dashboard.
2. Site: remove the two Vercel settings from step 5 and redeploy, or roll back to the previous deployment.
3. Daily job: run `drip-job-rollback.sql`.
4. Functions: only after 2 and 3, turn `verify_jwt` back on and keep this code, which works with the old keys too. Do not redeploy the older `send-drip` from git history: it needs a `DRIP_SECRET` setting that may not exist.
