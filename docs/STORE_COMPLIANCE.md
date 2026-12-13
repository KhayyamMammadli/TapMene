# Store readiness — release gate
Planning checklist based on v1.1 requirements; **not a guarantee of approval**. Before each release check live official Apple and Google policies and local legal obligations; no final legal texts fabricated.
- Apple: https://developer.apple.com/app-store/review/guidelines/
- Google: https://play.google.com/about/developer-content-policy/
- Expo: https://docs.expo.dev/
- Supabase: https://supabase.com/docs

## Gate
- [ ] Real iOS/Android build, stable native experience, no placeholder screens/dead buttons, accessibility, offline and error states, account selection/auth/OTP tested.
- [ ] Equivalent Apple sign-in alongside Google where required, hide email supported, real OAuth branding, reviewer accounts/demo & review notes with buyer/seller flows.
- [ ] In-app deletion, public HTTPS deletion form where required; actual data cleanup/retention, token revoke, verified completion.
- [ ] Privacy Policy, Terms, Community Rules, prohibited items, support and deletion links live, consent versioned. Legal review of text. Data Safety/Privacy labels match actual SDK and data flow; age rating accurate.
- [ ] UGC moderation, report/block/hide, abusive/prohibited content filters, snapshot, admin queue and support SLA; reviewer can demonstrate. 
- [ ] Native Photo Picker, camera only on demand, notification request in context, manual location option. Permission manifest audited; policy strings clear.
- [ ] No digital premium purchase UI until platform billing correctly configured; physical goods trade outside app, no MVP escrow/payment.
- [ ] Final asset icon 1024×1024 source/export, OS masks, store screenshots, description; verified current target SDK and iOS requirements, signing/EAS build.
- [ ] Google Play internal/closed test; verify account-specific current production access requirements (prior spec cited 12 testers/14 days for certain accounts; don't assume current).
- [ ] Backend reachable during review, data deletion and moderator state tested, no real user secrets in demo account.
- [ ] App Store Connect / Play Console submissions only owner approval.

Test matrix: OAuth cancel, OTP retry/expiry, first existing session, requests matching, offer accept/reject, photo permission denied/picker/camera, chat receipts & reconnect, block/report, account delete, push deep links. 

