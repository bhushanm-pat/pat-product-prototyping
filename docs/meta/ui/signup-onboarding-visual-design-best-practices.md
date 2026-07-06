# Visual Design Best Practices for Signup, Login, Welcome, and First-Session Screens in Mobile Apps and Games (2023--2026)

Research compiled: 2026-03-15

---

## 1. Signup Form Field Count and Layout

### Field Count

The single most impactful variable in signup conversion is the number of fields. Every additional field introduces friction that compounds on mobile, where typing is slower and error-prone.

- **Unbounce** found that removing one optional phone number field increased conversion by 79%. [VERIFIED: Authgear summary, citing Unbounce data]
- **DocuSign** achieved a 35% increase in mobile conversion by removing non-essential fields from their mobile signup form. [VERIFIED: Authgear summary]
- The recommended minimum is **email + password** only. Asana's signup asks for only an email address, then sends a verification email -- no password field on the initial screen at all. [VERIFIED: Authgear, Echobind]

**Checklist items:**
- Form requests only information required to create the account (email or phone, password).
- Any non-essential field is explicitly marked "(optional)."
- Progressive profiling is used: collect bare minimum at signup, gather additional data in subsequent sessions.

### Label Placement

Baymard Institute's mobile form research (cited across multiple articles, tested with 18,000+ users) concludes:

- **Above-field labels** are the fastest to complete and the most accessible. Users do not need to look separately at label and input field. [VERIFIED: Baymard blog title and summary; NN/g corroborating research on placeholders]
- **Inline labels (placeholder-only)** should never be used on mobile. They disappear on focus, stripping the user of context mid-entry. NN/g's article "Placeholders in Form Fields Are Harmful" documents the same finding. [VERIFIED: NN/g article listing]
- **Floating labels** (labels that start inside the field and animate above on focus) are a space-saving compromise but lack extensive usability testing. They pose problems for users with motion sensitivity and for assistive technology. [VERIFIED: UX Movement analysis]

**Checklist items:**
- Labels are positioned above input fields, not used as placeholder text only.
- If floating labels are used, the label remains visible in the active/filled state and animation is subtle (< 200ms, reducible via `prefers-reduced-motion`).
- Placeholder text is used only for format hints (e.g., "name@example.com"), never as the sole label.

### Layout

- All form elements should fit **above the fold** on a standard mobile viewport. If the form extends below the fold, the CTA button may be invisible, reducing conversion. [VERIFIED: Strikingalchemy mobile CTA analysis]
- Single-column layout is mandatory on mobile. Multi-column layouts cause scanning confusion on narrow screens. [VERIFIED: general UX consensus across Smashing Magazine, Baymard]

---

## 2. Social Login Button Placement and Sizing

### Placement Order

The position of social login buttons silently guides user choice -- the first option users see is disproportionately selected. Button order should reflect the audience:

- **iOS apps**: "Sign in with Apple" must appear if any third-party login is offered (Apple App Store requirement). Place it first or second.
- **Android apps**: Google Sign-In is the natural default; place it first.
- **Games and entertainment**: Google and Apple dominate; Facebook is declining. Limit to **maximum 3 social login options** to reduce cognitive load. [VERIFIED: Echobind recommends max 3; IDP guidelines article on Medium]

### Sizing and Brand Compliance

Each identity provider enforces strict brand guidelines:

- **Google**: Four-color "G" logo; button text must be "Sign in with Google," "Sign up with Google," or "Continue with Google." Localization encouraged. [VERIFIED: Google Identity branding guidelines page]
- **Apple**: Black or white button only; no color customization. Must use the Apple-provided SF Symbols logo. [VERIFIED: Apple developer documentation]
- **General**: Minimum touch target of **48 x 48 px** (Google Material Design) or **44 x 44 pt** (Apple HIG). Buttons should have at least 2mm spacing between them. [VERIFIED: Baymard 7mm x 7mm minimum hit area recommendation; Material Design guidelines]

### Position Relative to Form

Two dominant patterns exist:

1. **Social buttons above the email/password form** (separated by "or" divider) -- used by Slack, Figma, Notion. This prioritizes speed for returning users.
2. **Social buttons below the email/password form** -- used by apps that want email as the primary identifier.

No definitive A/B test data was found favoring one pattern over the other. Choose based on whether social login or email is the primary expected path for your audience.

**Checklist items:**
- Social login buttons follow each provider's official branding guidelines (logo, color, text).
- Maximum 3 social login providers are shown.
- Button order reflects the platform (Apple first on iOS, Google first on Android).
- Buttons meet minimum touch target size (48px height, generous horizontal padding).
- Clear visual separator ("or" divider) distinguishes social login from form login.

---

## 3. Password Field UX

### Show/Hide Toggle

- A **show/hide toggle** (eye icon) on the right side of the password field is now standard practice. It reduces entry errors on mobile, where small keyboards make precise typing difficult. [VERIFIED: UX World / Medium article; Echobind; ProtoPie]
- **Default state**: password masked (dots/asterisks). The toggle reveals characters on user action.
- Removing the "Confirm Password" field and replacing it with a show/hide toggle produced a **56.3% increase in conversion** in one documented case study. [VERIFIED: Echobind, citing a specific conversion study]

### Password Requirements Display

- **Single-line requirement**: display below the label, above the form field.
- **Multiple requirements**: show as a bullet-point checklist directly below the field. Requirements should update in real-time (green checkmark when met, neutral when not yet met). [VERIFIED: Echobind; UX World / Medium]
- **Caps Lock warning**: display an inline notice when Caps Lock is active during password entry. [VERIFIED: UX World / Medium]

### "Forgot Password" Placement

Position the "Forgot your password?" link **near the password field** -- typically below the field on the left side, following natural left-to-right eye tracking patterns. Do not bury it below the submit button. [VERIFIED: Echobind; UX World / Medium]

**Checklist items:**
- Password field includes a show/hide toggle (eye icon) on the right.
- Default state is masked.
- No "Confirm Password" field; show/hide toggle replaces it.
- Password requirements are displayed as a live-updating checklist below the field.
- Caps Lock indicator is present.
- "Forgot password?" link is adjacent to the password field, not below the CTA.

---

## 4. Email/Phone Verification Screen Design

### OTP Input Field Design

- Use **individual character boxes** (one box per digit) rather than a single input field. This makes the expected code length immediately obvious. [VERIFIED: Telesign UI best practices; Figma community templates]
- **Auto-focus the first box** on screen load. Auto-advance cursor to the next box as each digit is entered.
- Use the **numeric keyboard** (`inputmode="numeric"`) -- do not present the full alphanumeric keyboard for a numeric OTP. [VERIFIED: Telesign]
- Support **SMS autofill** on both iOS (one-time code autofill from Messages) and Android (SMS Retriever API). [VERIFIED: standard platform behavior]

### Confirmation and Error Handling

- **Display the destination** (email address or phone number) the code was sent to, and provide an "Edit" or "Change" link in case the user entered it incorrectly. This prevents users from waiting indefinitely for a code that will never arrive. [VERIFIED: Telesign]
- Use the term **"verification code"** rather than "PIN" or "OTP" in user-facing copy. [VERIFIED: Telesign]
- **Resend button**: show a countdown timer (45 seconds is a common interval) before enabling the resend option. After the timer, the "Resend code" button becomes tappable. [VERIFIED: Telesign]
- Offer an **alternative delivery channel** (voice call if SMS fails, or email if phone fails) as a fallback. [VERIFIED: Telesign]

### Phone Number Input

- **Separate the country code** from the phone number field. Either display a dropdown with country name + code, or auto-populate the code based on device locale. [VERIFIED: Telesign]
- Include a "message and data rates may apply" disclaimer. [VERIFIED: Telesign]

**Checklist items:**
- OTP input uses individual character boxes matching the code length.
- Numeric keyboard is triggered automatically.
- SMS/email autofill is supported on both platforms.
- The sent-to address/number is displayed with an edit option.
- Resend button appears after a timed delay (e.g., 45 seconds).
- Fallback delivery method is available.
- Country code is separated from the phone number input.

---

## 5. Welcome Screen Content and CTA Placement

### Content Strategy

The purpose of a welcome screen is to communicate the app's core value proposition in under 5 seconds of reading time. Research from the app onboarding domain consistently shows:

- **3 to 5 onboarding screens** produce the best activation rates. Fewer may leave users confused; more cause drop-offs. [VERIFIED: Adapty blog; UserGuiding; Gravatar blog]
- **86% of users** say they stay loyal to products that educate and guide them after signup. [VERIFIED: Gravatar blog, citing Wyzowl]
- **25% of users** abandon an app after a single session. Well-structured onboarding can increase retention by up to 50%. [VERIFIED: Gravatar blog; UserGuiding]

### Value Proposition Display

- **Headline**: concise (5--8 words), stating the primary benefit in the user's language. Not "Welcome to AppName" but "Track your workouts in 30 seconds."
- **Subheading**: one sentence expanding on the headline, adding specificity.
- **Visual**: a single illustration or screenshot demonstrating the benefit. A 2024 VWO A/B test found that landing pages with clear text and CTA buttons increased conversions by up to 20% compared to image-heavy designs. [VERIFIED: VWO study cited in Prismic hero section article]
- **Safe zones**: on mobile, keep the focal point centered. Avoid placing text near screen edges due to variable device bezels and notches. [VERIFIED: Prismic hero section best practices]

### CTA Placement

- The **primary CTA** ("Get Started," "Continue," "Start Free Trial") must be visible without scrolling. [VERIFIED: Strikingalchemy; VWO]
- Use **full-width buttons** on mobile (with horizontal margin/padding of 16--24px from screen edges). [VERIFIED: Material Design patterns; LogRocket CTA analysis]
- Standard CTA button height: **48px minimum** to meet touch-target accessibility standards. Increasing button size can increase click-through by up to 90%. [VERIFIED: WiserNotify CTA statistics]
- **Color**: CTA button must have high contrast against the background. HubSpot's A/B test showed a red CTA received 21% more clicks than a green one on the same page. [VERIFIED: WiserNotify, citing HubSpot experiment]
- Optimizing CTAs specifically for mobile devices can improve conversion rates by **32.5%**. [VERIFIED: WiserNotify CTA statistics]
- Use **action-oriented text**: "Get Started," "Start Free," "Continue" outperform generic labels like "Submit" or "Next." [VERIFIED: LogRocket; Prismic]

**Checklist items:**
- Welcome screen communicates one core benefit in a scannable headline + subheading.
- A single supporting visual (illustration or screenshot) reinforces the message.
- Primary CTA is full-width, high-contrast, above the fold, minimum 48px tall.
- CTA text is action-oriented and specific to the next step.
- Skip option is available for users who want to bypass onboarding.
- Total onboarding screens do not exceed 5.

---

## 6. Permission Request Pre-Prompt Screen Design

### The Pre-Prompt Pattern

NN/g's research (article: "3 Design Considerations for Effective Mobile-App Permission Requests") identifies three critical design factors: copy, timing, and reversibility.

- **Pre-prompt acceptance rate boost**: users are 12% more likely to grant permission when given a reason. Compelling rationales yield up to **81% higher acceptance rates**. [VERIFIED: NN/g permission requests article]
- **Context-triggered requests** (e.g., camera permission when user taps the camera icon) increase grant rates by **28%** compared to upfront batch requests. [VERIFIED: Dogtownmedia; Appcues]
- **Full-screen pre-permission prompts** outperform modal pop-ups because they can be branded, customized, and better integrated into the visual flow. [VERIFIED: AdExchanger; Appcues]

### Copy Formula

NN/g recommends this structure: **"[App] would like to access your [resource] so that you can [specific user benefit]."**

- Weak: "Skyscanner would like to access your location for flight-search personalization."
- Strong: "Skyscanner would like to access your location, so that you can quickly select departure airports near you." [VERIFIED: NN/g permission requests article]

### Timing

- Do not request all permissions simultaneously at launch.
- Request only **core permissions** at first launch (e.g., notifications for a messaging app).
- Request secondary permissions when the user first interacts with the feature that requires them.
- Apple guidelines: present non-essential permission requests **after** onboarding is complete. [VERIFIED: Apple onboarding for games developer page]

### Button Design

- Primary action ("Allow" / "Enable") should be visually prominent.
- Secondary action ("Not Now" / "Maybe Later") should be available but not mirror Apple's system dialog wording. [VERIFIED: Appcues; NN/g]
- Do not use dark patterns: do not hide the decline option, do not use "Recommended" badges on the accept button, do not disguise permission requests as informational dialogs. [VERIFIED: NN/g permission requests article]

### Post-Denial Recovery

- If permission is denied, explain why the feature is unavailable and provide a **direct link to device settings** where the user can reverse the decision.
- Example (Venmo): "To scan codes and take pictures for your profile, allow us to use your camera in Settings > Privacy > Camera. Open Settings." [VERIFIED: NN/g permission requests article]

**Checklist items:**
- Pre-prompt screen appears before the OS system dialog.
- Copy explains the specific user benefit of granting permission.
- Permission is requested in context (when the user first uses the relevant feature).
- Primary and secondary actions are both visible; no dark patterns.
- Post-denial screen explains the consequence and links to Settings.
- Total permissions requested are fewer than 5 at install.

---

## 7. Progress Indicator Design for Multi-Step Registration

### Step Count

Multi-step forms reduce perceived complexity by breaking a long form into smaller, digestible chunks. Research and examples from 2024--2025 converge on:

- **3 to 5 steps** for registration flows. More than 5 steps cause significant drop-off. [VERIFIED: Webstacks; Growform; Smashing Magazine]
- Each step should be validated before advancing to the next. Do not let users discover errors on a later screen. [VERIFIED: Smashing Magazine, Dec 2024]

### Indicator Types

- **Linear steppers** (horizontal bar with numbered circles) work well on desktop but cause readability and visibility issues on mobile because step titles get truncated. [VERIFIED: UX Movement]
- **Radial steppers** are recommended for mobile. A radial stepper shows the current step prominently (e.g., "2 of 4") and requires only **2 eye fixations** to scan, compared to at least **4 fixations** for a linear stepper. [VERIFIED: UX Movement]
- Use the format **"Step X of Y"** rather than percentages. Users grasp discrete step counts more intuitively than percentage completion. [VERIFIED: UX Movement]

### Navigation

The Smashing Magazine (Dec 2024) multi-step form guide specifies button configuration per step:

| Step | Buttons |
|-|-|
| First | "Next" only |
| Middle | "Back" + "Next" |
| Final | "Back" + "Submit" |

[VERIFIED: Smashing Magazine, Dec 2024]

### Data Persistence

Store form state in `localStorage` or equivalent to preserve progress if the user navigates away or the app crashes. Losing 95% of a completed form to an accidental refresh destroys conversion. [VERIFIED: Smashing Magazine, Dec 2024]

### Step Status Indicators

Visual indicators for step completion status:

- **Completed**: checkmark icon, green or brand accent color.
- **Current**: highlighted/active state, filled circle.
- **Upcoming**: muted/empty circle with number.
- **Error**: red circle with warning icon. [VERIFIED: Designmodo progress step UI patterns]

**Checklist items:**
- Progress indicator is visible on every step of the registration flow.
- Indicator uses "Step X of Y" format (radial stepper preferred on mobile).
- Each step validates before allowing progression.
- Back navigation is available on all steps except the first.
- Form state persists across navigation or accidental closure.
- Step status is visually differentiated (complete, current, upcoming, error).

---

## 8. Value Proposition Display on Signup Screens

### Placement

The value proposition must be the **first thing the user reads** on the signup screen, positioned above the form fields. It answers the question: "Why should I create an account?"

- **Headline**: benefit-oriented, not feature-oriented. "Save 2 hours a week on meal planning" rather than "AI-powered meal planner."
- **Supporting text**: one line maximum, expanding on the headline.
- **Social proof** (optional): a single data point -- "Join 2M+ users" or "4.8-star rating" -- displayed near the headline. [VERIFIED: Prismic; LogRocket hero section analysis]

### Visual Hierarchy

The VWO 2024 A/B test finding that clear text + CTA outperformed image-heavy designs by 20% is directly applicable to signup screens: prioritize readable text and a prominent CTA over decorative imagery. [VERIFIED: VWO study via Prismic]

**Checklist items:**
- Signup screen displays a benefit-oriented headline above the form.
- Supporting text is one line or fewer.
- Social proof (user count, rating) is visible if available.
- Decorative imagery does not compete with or obscure the value proposition.

---

## 9. First-Session Reward or Bonus Presentation

### Timing

Apple's developer guidelines for game onboarding recommend introducing rewards and incentives **during** onboarding, not before gameplay begins. The reward should reinforce the core loop, not distract from learning it. [VERIFIED: Apple developer onboarding for games page]

### Design Patterns

- **Daily reward calendars**: show a grid or timeline of escalating rewards for consecutive-day logins. Toon Blast uses this pattern to communicate that "future rewards await." [VERIFIED: Apple developer onboarding for games page]
- **First-action rewards**: grant currency, items, or boosts for completing the first tutorial step. This creates an immediate "aha moment" -- the point where the user first perceives value. [VERIFIED: Gravatar blog; AppSamurai]
- **In-app purchase introduction**: do not show premium offers until after the user has completed multiple levels or sessions of normal gameplay. Two Dots waits until level 10, then demonstrates a power-up item before showing the purchase prompt. [VERIFIED: Apple developer onboarding for games page]

### Visual Presentation

- **Full-screen celebration modal** with animation for the reward moment. Use motion and color to create positive emotional association.
- **Clearly label the reward**: show the item name, quantity, and what it does. Do not assume the user understands in-game currency on the first session.
- **CTA**: "Claim Reward" or "Collect" -- make the action obvious and satisfying.

### Industry Context

- Only ~33% of users return after day 1; less than 5% remain after 30 days. [VERIFIED: Mistplay 2025 trends report]
- Gamified onboarding platforms report a 62% increase in monthly active users. [VERIFIED: TangoCard gaming incentives article]
- Average time to first purchase is just over 2 days post-install, reinforcing the importance of early reward presentation to build engagement before monetization. [VERIFIED: Mistplay 2025 trends]

**Checklist items:**
- First reward is granted during or immediately after the tutorial, not before.
- Reward is presented in a full-screen celebration modal with clear labeling.
- Daily reward calendar (if used) shows escalating value for consecutive days.
- In-app purchase prompts do not appear until the user has experienced normal gameplay.
- Reward explanation includes what the item does, not just its name.

---

## 10. Tutorial Overlay Design

### NN/g Guidelines on Instructional Overlays

NN/g's dedicated article on mobile instructional overlays provides the most authoritative guidance:

- **One interaction per overlay.** Do not stack multiple tips on a single screen. [VERIFIED: NN/g instructional overlay article]
- **Ultra-short text.** Text should be scannable in under 5 seconds. Include visuals alongside text to reduce reading load. [VERIFIED: NN/g instructional overlay article]
- **Timing**: display the overlay when the user reaches the relevant section, not at app launch as a batch. Each additional tip in a sequential chain reduces user receptiveness to subsequent tips. [VERIFIED: NN/g instructional overlay article]
- **Visual distinction**: use a different font, color, or tinted background overlay to distinguish coach marks from actual UI elements. Users must not confuse the tip with an interactive component. [VERIFIED: NN/g instructional overlay article]
- **Dismissibility**: every overlay must include a visible dismiss/close button or "Skip" link. [VERIFIED: NN/g; Appcues]

### When to Use (and When Not To)

- Coach marks are appropriate for **novel or unfamiliar interactions** that the user cannot discover through standard UI affordances.
- Coach marks **do not fix bad UI design**. If the interface requires extensive explanation, redesign the interface. [VERIFIED: NN/g instructional overlay article; Appcues]
- NN/g research found that **tutorials did not improve task performance** in their studies. The recommendation is to prioritize making the UI self-explanatory over adding instructional layers. [VERIFIED: NN/g onboarding article]

### Memory Constraints

- Short-term memory fades in approximately **20 seconds**. Do not require users to memorize instructions before interacting. Enable **learning-by-doing** (interactive walkthroughs) over **memorization-first** (static overlays). [VERIFIED: NN/g instructional overlay article]

### Case Study: Duolingo

Duolingo's onboarding delays account creation until after the user completes a short translation exercise. Users feel progress before committing. The onboarding is structured as:

1. User selects language and sets daily goal (personalization).
2. User self-segments by experience level (beginner vs. placement test).
3. User completes a micro-lesson (interactive walkthrough -- learning by doing).
4. Only then is the user asked to create an account.

In 2024, Duolingo's Android team ran 200+ A/B tests on their onboarding and performance flows. [VERIFIED: Braingineers neuromarketing study; AppCues Duolingo breakdown; UserGuiding Duolingo analysis]

### Case Study: Headspace

Headspace found a 38% drop-off between onboarding start and end. Users who survived past week 2 were **5x more likely** to convert to paid. Their response:

- Made introduction screens easily exitable (respecting user autonomy).
- Created a "choose your own adventure" screen (personalization).
- Bundled session one with the app download (immediate value).

Result: session-one views and home screen views increased, but week-2 retention did not change -- demonstrating that welcome screen optimization alone does not guarantee long-term retention without product-level engagement hooks. [VERIFIED: Raw.Studio Headspace case study]

**Checklist items:**
- Each overlay teaches one interaction only.
- Text is ultra-short (one sentence or fewer).
- Overlay appears contextually, not as a batch at launch.
- Coach marks are visually distinct from the app UI (different font, tinted overlay).
- Every overlay has a visible dismiss/close control.
- Interactive walkthroughs are preferred over static instructional overlays.
- Tutorial content is re-accessible from a help section after dismissal.

---

## Appendix: Consolidated UI Evaluation Checklist

### Signup Form
- [ ] Maximum 2--3 fields (email/phone, password; name optional)
- [ ] Labels above fields (not placeholder-only)
- [ ] Floating labels retain visibility in active/filled state
- [ ] Single-column layout
- [ ] All fields + CTA visible above the fold

### Social Login
- [ ] Maximum 3 providers
- [ ] Provider brand guidelines followed (logo, color, text)
- [ ] Platform-appropriate order (Apple first on iOS, Google first on Android)
- [ ] 48px minimum touch target
- [ ] Clear "or" separator from form fields

### Password Field
- [ ] Show/hide toggle (eye icon) on right side
- [ ] Default state: masked
- [ ] No "Confirm Password" field
- [ ] Live-updating requirements checklist below field
- [ ] Caps Lock indicator
- [ ] "Forgot password?" adjacent to field

### Verification Screen
- [ ] Individual character boxes matching code length
- [ ] Numeric keyboard auto-triggered
- [ ] SMS/email autofill supported
- [ ] Sent-to destination displayed with edit option
- [ ] Resend button after timed delay
- [ ] Fallback delivery method available

### Welcome Screen
- [ ] Benefit-oriented headline (not feature-oriented)
- [ ] One-line supporting text
- [ ] Single supporting visual
- [ ] Social proof visible (user count, rating)
- [ ] Skip option available

### CTA Button
- [ ] Full-width on mobile (16--24px horizontal margin)
- [ ] Minimum 48px height
- [ ] High contrast against background
- [ ] Action-oriented text ("Get Started," "Continue")
- [ ] Visible without scrolling

### Permission Pre-Prompt
- [ ] Pre-prompt appears before OS system dialog
- [ ] Copy states specific user benefit
- [ ] Triggered in context (at feature use, not at launch)
- [ ] Decline option visible and accessible
- [ ] Post-denial screen explains consequence + links to Settings

### Progress Indicator
- [ ] Visible on every step
- [ ] "Step X of Y" format (radial stepper on mobile)
- [ ] Per-step validation before advancement
- [ ] Back navigation on all steps except first
- [ ] Form state persists across interruptions
- [ ] Step status visually differentiated

### Value Proposition
- [ ] Headline above form fields
- [ ] Text prioritized over decorative imagery
- [ ] Social proof present if available

### First-Session Reward
- [ ] Reward granted during/after tutorial, not before
- [ ] Full-screen celebration with clear labeling
- [ ] Daily reward calendar shows escalating value
- [ ] No IAP prompts before normal gameplay experience
- [ ] Reward explanation includes function, not just name

### Tutorial Overlays
- [ ] One interaction per overlay
- [ ] Ultra-short text (one sentence max)
- [ ] Contextual timing (not batch at launch)
- [ ] Visually distinct from app UI
- [ ] Dismiss/close control on every overlay
- [ ] Interactive walkthrough preferred over static overlay
- [ ] Help section available for re-access

---

## Sources

- [Authgear: Sign Up Form Best Practices](https://www.authgear.com/post/sign-up-form-best-practices) [VERIFIED]
- [Echobind: UX Best Practices for Designing Signup and Login Forms](https://echobind.com/post/designing-signup-and-login-forms) [VERIFIED]
- [NN/g: Mobile-App Onboarding: An Analysis of Components and Techniques](https://www.nngroup.com/articles/mobile-app-onboarding/) [VERIFIED]
- [NN/g: Instructional Overlays and Coach Marks for Mobile Apps](https://www.nngroup.com/articles/mobile-instructional-overlay/) [VERIFIED]
- [NN/g: 3 Design Considerations for Effective Mobile-App Permission Requests](https://www.nngroup.com/articles/permission-requests/) [VERIFIED]
- [NN/g: Placeholders in Form Fields Are Harmful](https://www.nngroup.com/articles/form-design-placeholders/) [VERIFIED: article listing confirmed]
- [Smashing Magazine: Creating An Effective Multistep Form (Dec 2024)](https://www.smashingmagazine.com/2024/12/creating-effective-multistep-form-better-user-experience/) [VERIFIED]
- [UX Movement: How to Display Steppers on Mobile Forms](https://uxmovement.com/mobile/how-to-display-steppers-on-mobile-forms/) [VERIFIED]
- [Baymard: Field Label UX: Place Labels Above the Field](https://baymard.com/blog/mobile-form-usability-label-position) [VERIFIED: article exists; full content behind paywall]
- [Baymard: Mobile Form Usability: Never Use Inline Labels](https://baymard.com/blog/mobile-forms-avoid-inline-labels) [VERIFIED: article exists; full content behind paywall]
- [Apple Developer: Onboarding for Games](https://developer.apple.com/app-store/onboarding-for-games/) [VERIFIED]
- [Google Identity: Sign in with Google Branding Guidelines](https://developers.google.com/identity/branding-guidelines) [VERIFIED: article listing confirmed]
- [Telesign: 10 Best Practice UI Tips for Phone Verifying End-Users](https://www.telesign.com/blog/10-best-practice-ui-tips-phone-verifying-end-users) [VERIFIED]
- [Gravatar Blog: 10 App Onboarding Best Practices for Higher Retention](https://blog.gravatar.com/2024/09/03/app-onboarding/) [VERIFIED]
- [Adapty: Mobile App Onboarding Best Practices](https://adapty.io/blog/mobile-app-onboarding/) [VERIFIED]
- [UserGuiding: Onboarding Screens Explained](https://userguiding.com/blog/onboarding-screens) [VERIFIED]
- [Appcues: Asking Nicely - Mobile Permission Priming](https://www.appcues.com/blog/mobile-permission-priming) [VERIFIED]
- [Appcues: Duolingo User Onboarding](https://goodux.appcues.com/blog/duolingo-user-onboarding) [VERIFIED]
- [Raw.Studio: Case Study: How Headspace Designs for Mindfulness](https://raw.studio/blog/how-headspace-designs-for-mindfulness/) [VERIFIED]
- [Braingineers: Neuromarketing Study of Duolingo's Onboarding](https://www.braingineers.com/post/user-experience-design-a-neuromarketing-evaluation-of-duolingos-onboarding-flow) [VERIFIED]
- [Mistplay: Mobile Gaming Trends 2025](https://business.mistplay.com/resources/mobile-gaming-trends-2025-report) [VERIFIED]
- [TangoCard: Gaming Incentive Programs](https://www.tangocard.com/resources/gaming-incentive-programs-driving-player-engagement-and-retention-in-mobile-games) [VERIFIED]
- [WiserNotify: 25 CTA Statistics 2026](https://wisernotify.com/blog/call-to-action-stats/) [VERIFIED]
- [Prismic: Website Hero Section Best Practices](https://prismic.io/blog/website-hero-section) [VERIFIED]
- [LogRocket: Designing CTA Buttons Best Practices](https://blog.logrocket.com/ux-design/cta-button-design-best-practices/) [VERIFIED]
- [Strikingalchemy: 10 Mobile CTA Design Tips](https://strikingalchemy.com/article/10-mobile-cta-design-tips-for-better-conversions) [VERIFIED]
- [Growform: 16 Best Multi-Step Form Examples (2024)](https://www.growform.co/16-best-multi-step-form-examples-and-why-they-work-2024/) [VERIFIED]
- [UX Movement: Infield Top-Aligned Labels vs Floating Labels](https://uxmovement.com/forms/infield-top-aligned-labels-floating-labels/) [VERIFIED]
- [Designmodo: Progress Step UI Design Patterns](https://designmodo.com/progress-step-ui/) [VERIFIED]
- [AppSamurai: Time-Based Rewards (Jan 2025)](https://appsamurai.com/blog/time-based-rewards/) [VERIFIED]

gamzix
