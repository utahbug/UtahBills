# UI-035 — Review true-black dark theme

November 30, 2026. Separate branch `codex/review-black-theme`, based on Main; no SESSION-002 roster implementation or research changes included.

## Scope

Review alone uses a true black (`#000000`) page/root background. Ordinary cards, header, panels, native option menus and dialogs inherit neutral `#141414` surfaces; subtle areas use `#1e1e1e`, hover surfaces `#292929`, and historical paper surfaces neutral charcoal. Borders are neutral gray. The root override also covers the page canvas/overscroll area. Shared `styles.css`, early Main theme initialization and application behavior are unchanged.

Existing blue links, selected/bookmark colors, semantic status colors and focus indicators are retained. Existing blue active navigation/link backgrounds remain explicit exceptions to neutral surfaces. Light-mode rules, spacing, typography and layout are untouched. No third-party application was inspected or modified.

## Verification and delivery

The focused test compares identical DOM geometry and typography before/after the isolated color block, checks unchanged Light colors and unchanged semantic tokens, and checks exact black versus Main's original navy canvas. Chromium/WebKit coverage includes Bills, Recent, Calendar and Legislators at 320px, iPhone portrait (390x844), landscape (844x390) and desktop (1280x900), enlarged text, settings, news dialog, keyboard, axe WCAG 2.2 AA and explicit text contrast ratios. Existing Review background assertions now require black rather than navy; no assertion is removed. Main's original palette expectations remain intact.

Local focused matrix passed in Chromium and WebKit for all four routes, both themes and all four viewport sizes, including enlarged text, dialogs, keyboard focus, axe AA, exact geometry/Light/semantic-color preservation and unintercepted delivered Review/Main canvas checks. Explicit normal-text contrast checks passed at 4.5:1 or better. Combined artifact checks passed: all 9,345 shared Main files unchanged. Phone portrait, landscape Calendar and desktop Legislators screenshots were visually inspected. Full remote CI and hosted publication remain pending; the exact draft PR/CI receipt accompanies delivery. Full mandatory CI uses a read-only PR workflow: original source safeguards, complete combined build, artifact/typography checks and the unchanged full regression suite plus the new focused test. No acquisition or deployment occurs in that workflow. The existing publication workflow is unchanged.

**State:** Review-only implementation; publication and owner acceptance are separate gates. Local/browser checks do not establish physical iPhone/VoiceOver acceptance or hosted publication. The existing public Review URL is https://utahbug.github.io/UtahBills/review/; do not claim the black theme is live there until publication is verified. Main and Cloudflare promotion are not authorized. No legislative data, acquisition, indexing, DNS or analytics changes.

Cloudflare runtime `41e6c63e8d2d328178aa50df645557be7e99add1`, deployment `e89d8426-df1e-422a-9ae7-890570279788`, approved package SHA-256 `a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4` remain unchanged. Rollback runtime `8af6ca7d990d0b6dec156561aa89ce0140a36e15`, deployment `9cd53e01-15f6-43b1-8185-b48f9522348a`, package SHA-256 `285232f20c53011cc0255b50021300c091da28aec9db79641778c985cad5d504` remain preserved; no new deployment/package revalidation is claimed.
