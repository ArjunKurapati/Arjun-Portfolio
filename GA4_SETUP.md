# GA4 setup and verification
Measurement ID: G-6YTMWB445. Confirm this exact ID in the GA4 web stream.

BEFORE publishing: Google Analytics > Admin > Data streams > web stream > Enhanced measurement: switch OFF enhanced measurement. The history-based page view option can independently generate duplicates despite send_page_view:false. This implementation deliberately sends manual page_view and custom interaction events. Standard session and engagement events remain available. Disable Google signals and user-provided data collection, enable email/query parameter redaction as defense in depth, and verify no additional destinations or tags are connected. No GTM container is required.

Events:
- page_view (project_id)
- resume_download (PDF link open, not proof of saving a file)
- steam_click / itchio_click (target_project)
- linkedin_click
- contact_click (contact_method)
- gameplay_video_interaction (video_name, video_action play/pause requests, not autoplay)
- level_select (level_id; actual selection changes)
GA4 provides users, engagement and acquisition reports. Register event-scoped custom dimensions for project_id, target_project, contact_method, video_name, video_action and level_id. Referrer paths/query strings are not included; known referral domains are retained, unknown referrals grouped. Arbitrary campaign query values intentionally excluded from custom payloads.

Consent: default blocked, equal accept/reject, local preference for up to 180 days, opt-out removes known GA cookies and disables the tag. Preview domains queue commands locally in window.dataLayer only. They do not send data to GA4.

Verification: in preview reject and confirm no tag requests/events; accept and inspect window.dataLayer entries with Array.from. Open a project, switch projects, go back, close; after 220ms stable route expect one page_view per distinct route, none on same-path scroll or hash changes. Test each click for one matching custom event; select Challenge then Fishing Village, no event when selecting active level; toggle a video once each and expect play/pause request events. Reject again and verify no additional event calls. In production use Tag Assistant and DebugView with consent, verify no duplicate page_view or automatic outbound/download events and check Realtime. Check privacy UI on mobile. Verify property data retention and applicable privacy obligations separately. No GA account settings are changed by this code.
