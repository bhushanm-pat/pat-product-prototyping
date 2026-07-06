# The Science of Call to Action, Buttons, and Headlines in the Context of Conversion, User Behaviour, Persuasion, and UI Design

*A comprehensive, evidence-based report grounded in scientific literature, A/B testing research, and institutional usability studies. Every major claim is traceable to its source, confidence-rated, and contextualized with known limitations.*

---

## A Note on Evidence Standards

Before presenting findings, the reader should understand how this report treats evidence. The conversion optimization space is dominated by marketing blogs, SEO content, and agency self-promotion. This report exclusively uses peer-reviewed research, institutional studies (Nielsen Norman Group, Baymard Institute, Stanford Behavior Design Lab), large-scale meta-analyses, and practitioner case studies where methodology is disclosed. Where evidence comes from practitioner tests without peer review, this is explicitly noted.

A meta-analysis of 1,001 real-world A/B tests found that only 33.5% of experiments produce statistically significant positive outcomes, with a median winning lift of just 7.5% (mean 15.9%, SD 19.76%) [EE_001]. This is the realistic baseline. When a case study reports a 200% or 300% improvement, it almost certainly reflects publication bias -- companies publish their best results and bury their failures. The Open Science Collaboration (2015) found that only 36% of significant psychological findings could be reproduced, a pattern that applies equally to conversion research [EE_002]. This report uses median and typical effect sizes wherever possible and flags extreme outliers as unreliable.

NNGroup (Nielsen Norman Group) provides approximately 31% of the evidence in this report. This reflects their genuine position as the leading UX research institution, with the largest longitudinal eye-tracking datasets in the field. Where NNGroup is the primary or sole source for a finding, this is noted. Where their findings are independently corroborated, that convergence is highlighted [ADV_004].

---

## 1. Introduction: Why Science Matters for Conversion Design

Every day, billions of digital interactions hinge on three deceptively simple elements: a headline that captures attention, a button that invites action, and a call to action that compels a click. Despite their apparent simplicity, these elements sit at the intersection of cognitive psychology, human-computer interaction, persuasion science, and visual design -- disciplines with decades of rigorous research that most practitioners never consult.

The gap between what science knows and what practice does is enormous. Marketing folklore prescribes "use red buttons" and "create urgency" without understanding the psychological mechanisms that make these tactics work in some contexts and fail in others. A practitioner who understands *why* a recommendation works can adapt it to novel contexts. A practitioner who only knows *what* to do is helpless when the recipe fails.

This report bridges that gap. It begins with the foundational psychology of human decision-making -- the cognitive machinery that operates whether a person is choosing a pension plan or clicking a "Buy Now" button. It then applies those foundations to the specific science of CTAs, buttons, and headlines, drawing on controlled experiments, large-scale meta-analyses, eye-tracking studies, and field A/B tests. Throughout, it distinguishes between what the evidence strongly supports, what it tentatively suggests, and what remains unknown.

The goal is not a checklist of tricks but a framework for reasoning. When you understand that Fitts's Law governs motor accuracy, you can calculate optimal button sizes for any context. When you understand that processing fluency drives trust, you can evaluate any headline without running an A/B test. When you understand that scarcity messaging damages perceived benevolence, you can predict when urgency tactics will backfire.

The evidence base underlying this report includes 25 studies rated as methodologically strong, 32 as moderate, and 5 as weak, with a mean confidence score of 0.75 across 62 distinct evidence entries. Where findings conflict, the conflict is presented and analyzed rather than hidden. Where gaps exist, they are acknowledged. The result is not a definitive answer to every conversion question but an honest assessment of what the science actually says.

---

## 2. The Psychology of Persuasion and Decision-Making

### 2.1 System 1 and System 2: How Users Actually Decide

Daniel Kahneman's dual-process theory divides cognition into two systems. System 1 is fast, automatic, and effortless -- it drives snap judgments, pattern recognition, and emotional reactions. System 2 is slow, deliberate, and resource-intensive -- it handles logical reasoning, calculation, and complex evaluation. The central finding for conversion design is that System 1 dominates most decisions, including those made in digital environments.

A study of 128 medical students -- a population selected specifically for analytical capability -- found that only 44% answered all three Cognitive Reflection Test questions using System 2 analytical processing, while 10% relied entirely on System 1 intuitive responses [FP_001]. If more than half of highly educated individuals default to intuitive processing under controlled conditions, general web users navigating a checkout flow while distracted by notifications, background noise, and competing tabs will rely on System 1 even more heavily.

Research on digital nudging confirms this mechanism in online contexts specifically. Mejtoft et al. (2023) demonstrated that digital decisions are "usually hasty and automatic," making users susceptible to choice architecture interventions -- design elements that guide decisions by changing how options are presented rather than what options are available [FP_002]. This is not manipulation; it is acknowledgment that the environment in which a choice is presented inevitably shapes the choice. The question is whether that shaping is intentional or accidental.

The practical implication is direct: design CTAs, buttons, and headlines for System 1 processing. Elements should be immediately clear without requiring deliberation. Ambiguous labels, cluttered layouts, and complex value propositions force System 2 engagement -- but System 2 is lazy and easily exhausted. When a user must think hard to understand what a button does, the most likely outcome is not a considered decision but abandonment.

### 2.2 Cialdini's Principles in Digital Contexts

Robert Cialdini's six principles of persuasion (reciprocity, commitment/consistency, social proof, authority, liking, and scarcity) have been studied extensively in face-to-face and print contexts. But how well do they translate to digital environments?

A peer-reviewed survey of 279 participants across five continents measured self-reported susceptibility to each principle in digital recommender systems [FP_003]. The results revealed a clear hierarchy: social proof was most influential (mean=3.03/5), followed by commitment and consistency (3.0), reciprocity (2.96), authority (2.86), liking (2.61), and scarcity (2.12). Culture and personality traits moderated effectiveness more than demographics: Asian participants showed highest susceptibility, European participants the lowest. Males were significantly more persuadable by authority (F=9.09, p=0.003, d=0.4), and highly extraverted individuals were more susceptible to all principles (p<0.05, d=0.3-0.4).

The finding that scarcity ranked lowest deserves attention. Popular marketing advice treats urgency and scarcity as universal conversion boosters, but the scientific picture is far more nuanced. Section 3.4 examines this in depth.

Social proof's top ranking aligns with decades of psychological research showing that humans use others' behavior as an informational shortcut, especially under uncertainty. For conversion design, this means reviews, user counts, testimonials, and "people are viewing this" indicators near CTAs should be prioritized over other persuasive techniques. Reciprocity -- providing value before asking for action -- works across all personality types and cultures, making it the safest universal principle: offer a free resource, useful calculator, or sample before requesting sign-up or payment.

### 2.3 The Fogg Behavior Model: Motivation, Ability, and Prompts

BJ Fogg's Behavior Model, developed at the Stanford Behavior Design Lab, provides the most useful diagnostic framework for conversion problems. The model states that behavior occurs when three elements converge simultaneously: sufficient Motivation, sufficient Ability, and an effective Prompt [FP_004]. The formula is expressed as B = f(Motivation, Ability, Prompt).

Critically, motivation and ability have a compensatory relationship. A highly motivated user will overcome a difficult process (think of devoted fans waiting in complex ticket queues). A user with high ability (one-click checkout, pre-filled forms) requires less motivation. But without an effective prompt -- a visible, timely, clear CTA -- even high motivation and high ability produce nothing.

Fogg identifies six simplicity factors that determine ability: time, money, physical effort, brain cycles (cognitive load), social deviance (doing something socially unusual), and non-routine (breaking habitual patterns) [FP_004]. Every form field, every extra click, every confusing label reduces ability. On mobile, physical effort (small targets, imprecise touch) further constrains ability compared to desktop.

When conversion is low, the model provides a structured diagnostic. Is motivation the problem? Increase perceived value, invoke social proof, frame around loss prevention. Is ability the problem? Reduce form fields, simplify language, enlarge touch targets. Is the prompt the problem? Make the CTA more visible, better timed, or more clearly labeled. This framework recurs throughout the report as specific findings about CTAs, buttons, and headlines map back to motivation, ability, and prompt components.

### 2.4 Cognitive Load and the Paradox of Choice

Cognitive load theory, originated by Sweller (1988), identifies three types of mental burden: intrinsic load (the inherent difficulty of the task), extraneous load (unnecessary complexity introduced by design), and germane load (productive processing that contributes to learning or understanding) [FP_007]. Designers can only control extraneous load -- the cognitive cost of navigating clutter, decoding ambiguous labels, and processing irrelevant information.

Hick's Law quantifies one dimension of this cost: decision time increases logarithmically with the number of choices available [FP_006]. The logarithmic relationship means that adding a fifth option to four existing ones imposes less additional delay than adding a second option to one. But even small additions matter. In practitioner A/B tests, reducing registration options from four to three increased conversions by 16.93%, and removing social share buttons improved conversion by 11.9% [FP_006]. These figures come from Unbounce marketing materials without disclosed sample sizes or confidence intervals, so the exact magnitudes should be treated as directional rather than precise. The principle, however, is firmly grounded in seven decades of psychological research.

Prospect theory, the Nobel Prize-winning framework of Kahneman and Tversky (1979), adds another dimension. Losses loom approximately twice as large as equivalent gains -- the pain of losing $100 is psychologically roughly twice the pleasure of gaining $100 [FP_005]. The certainty bias compounds this: users prefer a guaranteed $900 over a 90% chance of $1,000, even though the expected values are equal. The isolation effect further shapes decisions: when comparing options, people focus on differences and ignore commonalities.

For conversion design, these biases suggest specific strategies. Frame CTAs around preventing losses rather than acquiring gains: "Don't lose your spot" outperforms "Get your spot" in theory, and the loss aversion ratio provides the mechanism. Offer guaranteed small benefits over probabilistic large ones in trials and risk-reduction offers. Use comparison tables that emphasize differentiators, because the isolation effect means users will ignore shared features anyway. Note that the 2:1 loss aversion ratio has been debated in recent literature (Gal & Rucker 2018 challenge its universality), but the directional finding that losses weigh more than gains remains robust [FP_005].

Choice architecture -- the deliberate design of decision environments -- ties these principles together. Thaler, Sunstein, and Balz identified six tools for structuring choices: defaults (the most powerful), expecting error, understanding mappings, giving feedback, structuring complex choices, and creating incentives [FP_008]. Pre-selected options dramatically influence choices because changing a default requires System 2 engagement, which most users avoid. Every conversion flow is an exercise in choice architecture, whether intentionally designed or not.

---

## 3. The Science of Calls to Action

### 3.1 Language That Drives Action: Verb Choice and Framing

The words on a CTA button are not merely labels -- they are prompts in the Fogg model, and their language directly influences whether users perceive sufficient motivation and ability to act.

NNGroup usability research across multiple sites found that vague CTAs like "Get Started" consistently fail because they create an illusion of completeness (users think there is nothing more to the page), provide ambiguous information scent (users cannot predict what will happen), and violate reciprocity (they demand commitment before demonstrating value). In testing, users on sites like JustFab clicked "Get Started" without realizing they could scroll to learn more about the offering [CTA_003].

The alternative is what NNGroup calls the 4Ss framework: CTA labels should be Specific (what exactly will happen), Sincere (honest about the destination), Substantial (providing enough information to decide), and Succinct (using minimal words) [CTA_004]. A label like "Take Our Style Quiz" passes all four tests. "Get Started," "Explore," "Learn More," and "Click Here" fail because they lack information scent -- the cognitive cues that allow users to predict the value behind a click.

One of the strongest findings connecting headline language to CTA performance comes from a peer-reviewed field experiment. Kutzner et al. tested whether matching CTA button text to headline wording would affect click-through rates on a German cleaning service website (n=956, 2x2x2 factorial design, three-week field experiment with power analysis requiring 797 minimum participants) [HL_001]. Verbatim repetition of the headline message on the proceed button achieved 58% CTR versus 48% for thematic (gist) match and 44% for a new message (b=0.13, z=2.97, p=0.003, OR=1.14). The mechanism is processing fluency: identical language creates easier cognitive processing, reducing extraneous load.

### 3.2 First-Person vs. Second-Person CTA Text

One of the most frequently cited conversion optimization claims is that first-person pronouns ("Start my free trial") outperform second-person pronouns ("Start your free trial") in CTA buttons. The evidence supports a directional finding but requires careful qualification.

Multiple practitioner A/B tests show a consistent directional pattern: "my" outperforms "your" in CTA button text across at least three independent replications [CTA_001, CTA_002]. The consistent direction across tests is meaningful. However, these tests have significant methodological limitations: two of the three trace to the same practitioner (Michael Aagaard of ContentVerve), no sample sizes are disclosed, no confidence intervals exist, and the same test failed to produce results when replicated in Danish -- suggesting the effect is language- and culture-dependent [CTA_001, ADV_001]. Because the specific lift percentages from these undisclosed-methodology tests cannot be independently verified, they are not reported here. The directional finding (first-person outperforms second-person in CTA buttons) is what can be stated with reasonable confidence.

Paradoxically, the strongest evidence on pronoun effects comes from a domain entirely different from CTA buttons. Sun et al. (2023), published in Nature Communications, analyzed 25,679 peer review exchanges and ran a controlled experiment with 1,601 participants, finding that second-person "you" increases personal engagement (d=0.32, 95% CI [0.22, 0.42]) and positivity (d=0.16, 95% CI [0.06, 0.26]), with full mediation through perceived personal engagement and a dose-dependent relationship [HL_003]. The effect survived six robustness checks including propensity score matching.

How do these findings coexist? The proposed resolution -- which is theoretically coherent but has never been tested as a joint hypothesis -- is that the two contexts involve different speech acts [ADV_001]. In a CTA button, the user is making a commitment, and first-person framing ("Start MY free trial") expresses ownership and agency. In a headline or body text, the sender is addressing the reader, and second-person framing ("YOU can achieve X") creates personal engagement. The button is user-voiced; the headline is marketer-voiced.

Additional nuance comes from Sadowski and Das (Psychology & Marketing), who found that "you" improved performance for high self-esteem consumers while "we" improved performance for low self-esteem consumers [HL_004]. Pronoun effectiveness is not one-size-fits-all.

**Practical recommendation**: Test first-person pronouns ("my") in CTA buttons as a default for English-language contexts. Use "you/your" in headlines and body copy. This is a directional recommendation based on consistent but methodologically limited CTA evidence and strong peer-reviewed headline evidence. The context-dependent resolution is an inference, not a proven dual mechanism. Always test locally, especially in non-English markets.

### 3.3 Placement and Visual Hierarchy

Where a CTA appears on a page matters enormously, but the conventional wisdom of "above the fold" oversimplifies the science.

NNGroup's 2018 eye-tracking study (120 participants, 130,000+ fixations, 1920x1080 screens) found that 57% of viewing time is spent above the fold -- down from 80% in 2010, indicating that users have become more willing to scroll [CP_001]. Content in the first two screenfuls captures 74% of viewing time, and the top 20% of the page captures a disproportionate 42%+ [CP_001]. A separate NNGroup analysis found that content 100 pixels above the fold received 102% more views than content 100 pixels below -- the fold creates a steep attention cliff [CP_002]. Google's ad viewability data corroborates this: 73% above-fold viewability versus 44% below [CP_002]. These are attention metrics, not conversion metrics -- a critical distinction (see below).

However, placing a CTA above the fold is not always optimal for conversion. The Fogg Behavior Model predicts that a prompt (CTA) will fail if motivation is insufficient. When a product requires explanation, placing the CTA above the fold means prompting before motivation is built. A practitioner test found higher conversion rates when a CTA was placed below the fold with motivational content preceding it, consistent with the Fogg model's sequence: build motivation first, then prompt [CP_005, FP_004]. The specific lift reported in that test was extreme and confounded by multiple simultaneous changes, so the magnitude is unreliable. But the principle -- motivation before prompt -- is well-supported by the Fogg framework.

A related danger is the "illusion of completeness." NNGroup found that 75% of test users (6 of 8) failed to scroll past a full-screen hero video because it created a visual "false floor" that made the page appear complete [CP_003]. Large hero images, horizontal lines, and excessive whitespace above the fold can prevent users from ever seeing content (and CTAs) below. The fix is to show content "bleeding" below the fold to signal that more exists.

Gestalt proximity also governs CTA effectiveness. Buttons placed far from their associated content are overlooked -- Jakob Nielsen himself missed an iTunes button in usability testing because it was spatially separated from its context [CP_004]. CTAs must be visually proximate to the content that motivates the action.

**Important caveat**: NNGroup eye-tracking research measures attention (fixations, gaze duration), not conversion (clicks, purchases). Attention is a necessary precondition for conversion but not sufficient. A dark landing page study demonstrated this directly: the light version had 16.62% higher CTR but 42% fewer actual conversions [EE_004]. Attention and action can move in opposite directions.

### 3.4 Urgency, Scarcity, and Social Proof

Scarcity is the most nuanced and variable topic in this evidence base, supported by seven distinct evidence entries that paint a complex picture rather than a simple "scarcity works" directive.

**The meta-analytic average**: A 131-study meta-analysis (416 effect sizes) published in the Journal of Retailing found that scarcity has a statistically significant positive effect on purchase intentions with d=0.31, CI [0.25-0.37], p<.001 [CTA_005]. This is a small-to-medium effect. Supply-based scarcity ("only 3 left") showed the largest effect (d=0.39), followed by time-based ("sale ends tonight," d=0.34) and demand-based ("selling fast," d=0.28). Scarcity was twice as effective for unfamiliar brands (d=0.41) than familiar ones (d=0.21). A second independent meta-analysis (335 effect sizes from 37 articles, Psychology & Marketing) confirmed that scarcity works but is type-dependent: demand-based scarcity is most effective for utilitarian products, supply-based for hedonic products, and -- critically -- combined quantity-plus-time scarcity is NOT effective [EE_007].

**The null finding**: A controlled experiment with 834 participants testing supply-based, demand-based, and time-based scarcity against a no-scarcity control found NO average effect across the general population [CTA_006]. Scarcity only worked for specific personality profiles: low Honesty-Humility, high Disintegration, and high Agreeableness. For the average consumer, scarcity messaging produced null results. This is a 2025 SSRN preprint (not yet peer-reviewed) but it is well-powered and consistent with other evidence on scarcity's limitations.

**The trust damage mechanism**: An online experiment (n=202) found that scarcity cues were associated with perceived lack of vendor benevolence, and e-commerce experiences WITHOUT scarcity cues provided superior hedonic and pragmatic user experience [CTA_007]. This provides the causal mechanism for why scarcity backfires: it signals manipulation.

**The specificity effect**: A case study found that a countdown timer for a next-day delivery deadline produced a 9% revenue increase, and specific timers tripled form completions compared to vague "offer ends soon" messaging [CTA_008]. The mechanism is that specificity creates credibility: a real countdown to a real deadline is informational, not manipulative.

**The self-report divergence**: In the survey of Cialdini's principles, scarcity ranked lowest in self-reported susceptibility (2.12/5) while social proof ranked highest (3.03/5) [FP_003]. People believe they are not influenced by scarcity, but the meta-analytic d=0.31 suggests they are -- at least in aggregate. This divergence between self-report and behavioral measurement is itself informative: scarcity may operate more unconsciously than other persuasion principles.

**Methodological note**: Five of the seven scarcity sources are behind paywalls, meaning the specific statistics cited (effect sizes, sample sizes) could not be independently verified from full papers. The meta-analytic d values and confidence intervals come from abstracts and verified search excerpts. The directional findings are consistent across sources but exact figures should be treated with this caveat.

**Synthesis**: The meta-analytic d=0.31 is the best available estimate of the average effect, but this average conceals enormous heterogeneity. Scarcity works for some people (specific personality profiles), some products (type-matching required), and some implementations (specific and genuine, not vague and artificial). It damages trust when perceived as manipulative and fails entirely for the average consumer when tested in isolation. The two converging meta-analyses agree that implementation matters more than the general principle.

**Practical recommendation**: Do not implement scarcity by default. If using scarcity, make it specific and genuine (real countdown to real deadline), match the type to the product (demand-based for utilitarian, supply-based for hedonic/luxury), never combine multiple scarcity types simultaneously, and pair with social proof to activate competitive arousal. Test with your specific audience and be prepared for null or negative results. A 9% revenue increase from a genuine deadline timer is more realistic and sustainable than chasing the inflated effect sizes that populate marketing blogs.

### 3.5 Personalization and Contextual CTAs

The Fogg Behavior Model predicts that matching a CTA to a user's current motivation, ability, and context should improve conversion. A CTA that addresses a returning customer's specific use case should outperform a generic "Sign Up" shown to everyone. The principle is theoretically sound: personalization reduces cognitive load (the user does not need to figure out relevance) and increases perceived motivation (the offer feels tailored).

However, the evidence base for quantifying CTA personalization effects is thin. One commercial source (HubSpot) reports observing positive effects from personalizing CTAs by lifecycle stage, device, geography, and traffic source, but discloses no statistical methodology, confidence intervals, or baseline definitions [CTA_009]. Given HubSpot's commercial interest in selling CTA personalization tools, and the complete absence of independent rigorous evidence, no specific quantitative claim about CTA personalization lift can be made from this evidence base. This is an evidence gap, not a negative finding [ADV_002].

The Wharton meta-analysis of 2,732 e-commerce A/B tests across 252 companies provides indirect support: it found that matching content to funnel position (price promotions early, shipping promotions late) produced the largest effect sizes [EE_003]. This is a form of contextual personalization -- showing the right message at the right stage -- and its effectiveness is empirically supported at scale.

**Practical recommendation**: Personalize CTAs by funnel stage and user context where possible. The principle is well-grounded in behavioral science. But do not anchor on any specific percentage lift; the independent quantitative evidence does not yet exist.

---

## 4. Button Design: From Fitts's Law to Visual Affordance

### 4.1 Size Matters: Fitts's Law and Click Accuracy

Fitts's Law is one of the few quantitative, predictive models in user interface design. Formalized by Paul Fitts in 1954, it states that the time required to move to a target is a function of the distance to the target and the size of the target: MT = a + b * log2(2D/W), where MT is movement time, D is distance from starting position, and W is target width [BD_003]. The model has been validated across decades of HCI research and remains the foundation of target sizing recommendations.

The practical implications are straightforward: larger buttons reduce both movement time and error rates. Buttons closer to the user's current focus point are faster to reach. On desktop, this means placing primary CTAs near the content that motivates the action (reducing D) and making them sufficiently large (increasing W). The logarithmic relationship means that doubling button width does not halve movement time -- it reduces it by a fixed amount -- so there are diminishing returns to size increases beyond the point where error rates become negligible [BD_003].

NNGroup further notes that targets at the edges of a screen have effectively infinite width in one dimension (the cursor stops at the screen edge), making them faster to reach on desktop [BD_003]. This is why menu bars at screen edges and corner close buttons work well with a mouse. However, this advantage reverses on touch interfaces (see Section 6).

### 4.2 Color, Contrast, and the Isolation Effect

The question "what color should my button be?" is the wrong question. The scientific answer is that button color affects conversion primarily through contrast with surrounding elements, not through any intrinsic psychological property of the color itself.

The Von Restorff isolation effect (1933) demonstrates that among homogeneous stimuli, the distinctive item is best remembered and noticed [BD_005]. A peer-reviewed meta-review by Schmidt and Schmidt (Memory & Cognition) confirmed that isolation works through distinctiveness, not the specific visual attribute that creates it. Applied to button design: a green button on a blue page is distinctive; a green button on a green page is invisible. The "red button vs. green button" debate misses the point entirely -- what matters is whether the button visually separates from its surroundings.

Processing fluency research provides the mechanistic link to conversion. Schwarz et al. found that easy-to-process visual content correlates with consumer trust (beta=0.38, p<0.01) and purchase intention (beta=0.12, p<0.05), and that better print-to-background contrast specifically increases perceived truthfulness [HL_006]. Higher contrast makes content easier to process, which makes it more trustworthy.

A practitioner A/B test demonstrated the inverse: changing a CTA button's font color from black to yellow on a green background (reducing contrast) decreased CTR by 18% [BD_013]. This test lacks sample size and confidence intervals, so the exact magnitude is unreliable. But the direction is consistent with both the Von Restorff effect and processing fluency theory: reducing contrast reduces both distinctiveness and fluency.

The WCAG 2.1 accessibility guidelines require minimum 4.5:1 contrast ratio for normal text and 3:1 for large text -- thresholds that also serve conversion by ensuring legibility [BD_004]. Accessibility and conversion are not competing goals; they are mutually reinforcing.

### 4.3 Flat vs. Dimensional: The Affordance Crisis

The move toward flat design in the 2010s created a measurable usability problem that NNGroup has documented extensively, providing the strongest evidence in this area.

In a between-subjects eye-tracking study (n=71, 9 website pairs across 6 domains), NNGroup found that flat or weak-signifier UI designs required 22% more time on task and 25% more fixations than strong-signifier designs (p<0.05). In 67% of site-pair comparisons, the weak-signifier version performed measurably worse [BD_001]. The mechanism is clear: when users cannot tell what is clickable, they spend extra time and attention probing the interface. This is extraneous cognitive load that contributes nothing to the conversion decision.

NNGroup's longitudinal observation found that extended exposure to flat design did not train users to identify clickable elements more efficiently. Instead, it trained them to adopt trial-and-error behavior -- clicking speculatively on any element that might be interactive [BD_002]. As Hoa Loranger of NNGroup put it: "Life is too short to click on things you don't understand" [BD_008]. NNGroup identified a three-tier signifier hierarchy: strong signifiers (traditional buttons with shadows, borders, visible affordance) perform best, followed by mixed signifiers (some depth cues present), and weak signifiers (flat, borderless) performing worst.

A separate study by Urbano, Guerreiro, and Nicolau found that flat design is either slower or less accurate than traditional skeuomorphic interfaces for older adults, despite users perceiving flat design as more aesthetically pleasing [BD_010]. This preference-performance paradox -- users say they like flat design but perform worse with it -- means that user preference testing is an unreliable guide to conversion-optimized design.

The industry response has been "Flat 2.0" or semi-flat design, which retains visual simplicity while restoring signifiers through subtle shadows, highlights, and layering. Google's Material Design system is the canonical example [BD_009]. This approach balances aesthetic trends with usability requirements.

### 4.4 Touch Targets for Mobile: The Research Behind the Guidelines

Three major platform guidelines define minimum touch target sizes, and they do not agree:

- **W3C WCAG 2.1 (AAA)**: 44 x 44 CSS pixels, noting that "a finger is larger than a mouse pointer" [BD_004]
- **Apple Human Interface Guidelines**: 44 x 44 pt (~59px at standard retina), with a recommendation of 48 x 48 pt for critical targets [BD_004]
- **Google Material Design**: 48 x 48 dp with a minimum touch target of 48 x 48 dp [BD_004]

Research from MIT's Touch Lab, widely cited in the platform guidelines, found that the average human fingertip pad is 10-14mm wide (approximately 57-79px at standard mobile densities) [BD_004]. This is larger than many buttons deployed in production interfaces.

These guidelines represent a genuine consensus despite numerical differences: primary interactive targets should be at minimum 44px (W3C) to 48dp (Google) with adequate spacing between adjacent targets. Targets below these thresholds produce measurably higher error rates, particularly for users with motor impairments, larger fingers, or one-handed usage patterns.

### 4.5 Ghost Buttons: A Quantified Design Mistake

Ghost buttons -- transparent or outlined buttons with no fill -- have become a popular design element. The evidence consistently shows they underperform solid buttons.

A GoodUI meta-analysis of 6 A/B tests (128M+ visitors, p=0.0001) found a combined effect of -2.8% for ghost buttons, with a median expected effect of -9.6%, classified as "Very Likely Worse" [BD_006]. The effect was particularly severe on thank-you and post-conversion pages (-22.1%). A separate test reported in Smashing Magazine found that solid buttons achieved 14% CTR versus 13.1% for ghost buttons, with heat mapping showing 60% of clicks on solid versus 38% on ghost [BD_007]. On mobile specifically, ghost buttons received the fewest clicks of all variants tested.

The mechanism links directly to the affordance crisis: ghost buttons lack the visual signifiers that communicate "I am clickable." They reduce perceived affordance, increase extraneous cognitive load, and on mobile where attention is scarce and touch targets must be unambiguous, they fail most dramatically.

One exception: ghost buttons can work as *secondary* CTAs alongside a solid primary CTA. A test by SEEK showed similar CTR (14% vs 13.1%) when the ghost button served as a secondary option [BD_007]. The hierarchy -- solid primary, ghost secondary -- leverages the contrast between the two to reinforce which action is preferred.

### 4.6 Feedback and Microinteractions

When a user clicks a button, the immediate visual response -- or lack thereof -- affects perceived system status and confidence. NNGroup research identifies microinteractions as "trigger-feedback pairs" that serve four functions: encouraging engagement, displaying system status, preventing errors, and expressing brand identity [BD_012].

However, no quantitative conversion data exists for microinteraction effects. The evidence is qualitative: loading spinners, button state changes, and confirmation animations reduce uncertainty about whether an action was registered. The absence of feedback creates ambiguity (did my click work?) that can lead to duplicate submissions, abandonment, or distrust.

The Gestalt proximity principle also governs button feedback. Items close together are perceived as part of the same group, and proximity overrides other visual cues [BD_011]. Error messages, confirmation states, and loading indicators must appear spatially near the button that triggered them, not in a distant notification area.

---

## 5. Headlines That Convert: Attention, Comprehension, and Persuasion

### 5.1 Eye-Tracking Research: Where Users Actually Look

The most robust finding in web reading behavior is that users do not read web pages -- they scan them. NNGroup's longitudinal eye-tracking research spanning 13 years, 500+ participants, and 750+ hours of tracking data found that users are three times more likely to read only a brief portion of a page than to read it fully. Even committed full-article readers consume only approximately 75% of the text. On average, users read 28% of the words on a web page [HL_009].

This 28% figure has a direct consequence for headlines: the first few words carry outsized importance because they may be the *only* words most users process. Value propositions buried in body copy are effectively invisible to 72% of visitors.

NNGroup's original F-pattern study (232 users across thousands of web pages, 2006, reconfirmed in 2017 including mobile) identified the dominant scanning behavior: two horizontal sweeps across the top of the content followed by a vertical scan down the left side [HL_007]. The F-pattern occurs when pages lack formatting, users prioritize efficiency, and motivation is low -- which describes most commercial web browsing. The top horizontal sweep captures the headline, the second sweep captures the subheading or first line of body text, and the vertical scan picks up only the first few words of subsequent lines.

However, the F-pattern is a failure mode, not a design goal. NNGroup's expanded taxonomy identifies four scanning patterns: F-pattern (worst for comprehension), spotted (users fixate on specific elements like links or numbers), layer-cake (the most effective for page scanning), and commitment (best for comprehension but rare, triggered by high motivation) [HL_008]. The layer-cake pattern -- horizontal stripes of attention on headings interspersed with skipped body text -- is the most desirable because users efficiently extract information from well-structured headings without reading every word.

Designing pages to trigger the layer-cake pattern means creating clear, descriptive headings that function as standalone scannable propositions. Each heading should convey value independently so that a scanner who reads only headings still absorbs the core message and encounters the CTA in context.

### 5.2 Emotional Valence and Arousal in Headlines

Do emotional headlines outperform rational ones? The answer depends on what you are optimizing for.

A large-scale observational study analyzed 99 advertisements on Weibo (Chinese social media) encompassing 119.6 million impressions, 1.36 million clicks, and 18,326 conversions over 169 days [HL_002]. The finding was striking: subjective/emotional text achieved higher click-through rates (beta=0.040, p<0.001), but objective/factual text achieved higher conversion rates (beta=-0.257, p<0.001). Emotional language captures attention; factual language closes sales.

This maps cleanly onto dual-process theory. System 1 responds to emotional triggers, generating clicks and engagement. System 2 evaluates factual claims, driving purchase decisions. The implication is that the optimal text style depends on funnel position: emotional for awareness and top-of-funnel engagement, factual for decision-stage landing pages and checkout flows.

This study has limitations. It is observational (not randomized), from a Chinese social media platform, and may not generalize directly to Western e-commerce or SaaS contexts. No equivalent large-scale Western study exists in this evidence base. The directional finding, however, is consistent with dual-process theory and with the Wharton meta-analysis finding that messaging effectiveness varies by funnel position [EE_003].

### 5.3 The Power of Specificity and Numbers

The verbatim-repetition study described in Section 3.1 demonstrated that processing fluency -- the ease with which text is cognitively processed -- is a powerful driver of click behavior [HL_001]. This principle extends to headline specificity.

Readability research quantifies the relationship: an SVM classification model predicts conversion from text readability features with 78% accuracy [HL_005]. The optimal landing page characteristics identified were approximately 22 sentences, 10-11 words per sentence, and a Gunning Fog Index of approximately 8 (middle-school reading level). Higher counts of unique words and difficult words negatively impacted conversion. This is a predictive model, not a causal experiment, so it establishes correlation rather than causation. But it converges with processing fluency theory: simpler text is easier to process, and easier processing drives trust and action.

Processing fluency itself has been studied directly. Schwarz et al.'s meta-review found that fluently processed content is judged as more truthful, safe, and likable [HL_006]. The trust correlation (beta=0.38) is particularly relevant: when users can easily process a headline, they literally trust it more. Better contrast between text and background increases perceived truthfulness. Easier-to-read fonts make content seem less time-consuming.

For headlines, this means: use concrete, specific language over abstract generalities. Include numbers when they add clarity. Write at the reading level of your audience -- 8th grade for consumer audiences, 12th grade for B2B [HL_010]. NNGroup found that rewritten, simplified content nearly doubled information retention (65% vs 33% of product characteristics remembered) [HL_010]. This is not dumbing down; it is removing extraneous cognitive load to allow System 1 to process the value proposition efficiently.

### 5.4 Length, Readability, and Scanning Behavior

The 28% average reading rate means headline length involves a tradeoff: enough words to convey the value proposition, few enough to be processed during a System 1 scan.

No direct A/B test of headline word count exists in this evidence base. The indirect evidence from readability research points to 10-11 words per sentence as optimal for conversion-oriented landing pages [HL_005]. NNGroup's readability guidance recommends targeting an 8th-grade reading level for consumer audiences, measured by tools like the Flesch-Kincaid or Gunning Fog formulas [HL_010].

The disfluent typography hypothesis -- that harder-to-read text might actually *improve* recall through "desirable difficulty" -- has been tested in educational contexts and found to be unresolved [HL_011]. For conversion contexts specifically, the evidence is unambiguous: fluency wins. Harder-to-read content does not create desirable difficulty; it creates abandonment.

NNGroup's research on legibility provides specific thresholds: when text takes 20% longer to read, it crosses from acceptable to poor legibility [HL_010]. This threshold applies to font size, contrast, line length, and line spacing. For conversion pages, all four variables should be optimized for maximum processing speed.

### 5.5 Value Proposition Clarity

The second-person pronoun "you/your" in headlines increases personal engagement through a well-established mechanism. Sun et al.'s Nature Communications study found a dose-dependent effect: more "you" usage produces stronger engagement effects (d=0.32) [HL_003]. The mediation analysis showed that this occurs through the perception of personal communication -- "you" makes the reader feel individually addressed rather than part of a mass audience.

This finding integrates with processing fluency. A clear value proposition that directly addresses the reader ("You save 4 hours per week") is both personally engaging (the "you" mechanism) and easy to process (the fluency mechanism). An abstract value proposition ("Enhanced productivity through streamlined workflows") fails on both dimensions.

The Wharton meta-analysis provides additional context: experiments on category and product listing pages showed the largest effect sizes among the 2,732 tests analyzed [EE_003]. These are pages where the value proposition must do the heaviest lifting because the user is evaluating options. Clarity at this stage -- specific, fluent, personally addressed -- has the highest conversion impact.

No structured framework for evaluating value proposition clarity emerged from this evidence base. This is an identified gap. The practical proxy is processing fluency: if a headline can be understood in under two seconds by a member of the target audience, it is sufficiently clear. If it requires rereading or interpretation, it is too complex.

---

## 6. Mobile-Specific Considerations

### 6.1 Thumb Zone Ergonomics and Reachability

Mobile interactions are physically constrained in ways that desktop interactions are not. Research by Hoober and Clark found that 49% of users hold their phone one-handed and 75% of all mobile interactions are thumb-driven [MU_001]. The bottom-center of the screen is the most accessible area, while the top corners are hardest to reach. As smartphone screens have grown larger (5.5 to 6.7+ inches is now standard), the unreachable dead zone in the top corners has expanded.

However, the thumb zone model is a useful heuristic, not an absolute rule. Steven Hoober, one of the original researchers, later cautioned that direct Fitts's Law application to touch interfaces is "a fool's errand" because too many variables confound the prediction [MU_008]. Hand location is unknown on touch (unlike a visible cursor), users employ diverse grip styles with no consistent preference, and center targets are faster and more accurate than edge targets -- the opposite of desktop where screen edges provide infinite width targets.

The practical convergence is that bottom-center is statistically the most accessible position for mobile CTAs, but individual sessions show high grip variability. Sticky bottom bars and bottom-sheet patterns work well not because every user holds their phone the same way, but because the bottom-center region is within comfortable reach for the largest proportion of grip styles.

### 6.2 The Mobile Conversion Gap

Mobile conversion rates (~2.2%) are roughly half of desktop rates (~4.3%) despite mobile driving more traffic in most markets [MU_002]. This gap is driven by behavioral and contextual factors beyond screen size: mobile sessions are more frequently interrupted, mobile users are more often in browse-and-compare mode rather than purchase mode, and the physical input constraints (small keyboard, imprecise touch) increase friction at critical conversion points.

Mobile eye-tracking data sharpens this picture. A study by Eye Square and Oculid (100 participants, smartphone-based tracking) found that less than 10% of mobile shoppers scroll to see products not visible on the first screen [MU_007]. This amplifies the above-fold attention concentration found on desktop -- on mobile, the first visible screen is essentially the only screen for 90%+ of shoppers.

Baymard Institute's research quantifies the mobile-specific friction at checkout: 60% of the top 50 mobile e-commerce sites fail to utilize two of five basic keyboard optimizations (such as triggering the numeric keyboard for phone and zip code fields) [MU_006]. This is extraneous cognitive load that is trivially fixable yet ubiquitously present. Baymard's benchmark of reducing checkout form fields from 16 to 8 directly increases completion rates [MU_006]. On mobile, where every keystroke is more effortful than on desktop, this reduction is even more impactful.

### 6.3 Mobile CTA Strategies: Sticky Bars, Full-Width Buttons, and Progressive Disclosure

Sticky CTAs -- buttons that remain visible as the user scrolls -- address the fundamental mobile problem that users rarely scroll back up to find a CTA they passed. A case study by Conversion Rate Experts found that a sticky CTA button on mobile increased sales by 25% and revenue per visitor by 22%, with all sticky variations beating the no-button control by at least 8% [MU_003]. A separate test found a 7.9% increase in completed orders at 99% statistical significance for a sticky add-to-cart button [MU_004]. Critically, the Conversion Rate Experts study found that the CTA with the most clicks ("Choose Size & Color") had the fewest sales, while the low-commitment "Start Your Risk-Free Trial" won. This proves that optimizing for clicks can actively harm conversions.

Progressive disclosure -- showing the most important options first and revealing more on request -- is NNGroup's core recommendation for reducing cognitive load on mobile [MU_005]. The principle directly implements cognitive load theory by limiting the information visible at any moment to what is essential for the current decision. Nielsen's guidelines note that progressive disclosure rarely succeeds beyond two disclosure levels and that misplacing important content behind the disclosure mechanism kills conversion [MU_005].

Full-width buttons are a mobile-specific pattern derived from (but not directly tested by) Fitts's Law [BD_003]: a button spanning the full screen width has maximum target width, minimizing movement time and tap errors regardless of thumb position. No direct A/B test of full-width vs. narrow mobile buttons exists in this evidence base, so this is a principled derivation rather than an empirically validated finding. Combined with bottom placement (within thumb zone) and strong visual signifiers (solid fill, clear contrast), full-width bottom buttons represent the convergence of multiple evidence-backed principles -- but should be validated through testing in specific contexts.

---

## 7. Synthesis: Evidence-Based Design Principles

### 7.1 Principles That Hold Across Contexts

Several findings recurred across multiple research angles and evidence entries, establishing them as high-confidence general principles:

**Processing fluency drives trust and action.** This emerged independently in readability research (HL_005: 78% conversion prediction accuracy from readability), processing fluency psychology (HL_006: trust beta=0.38), verbatim CTA matching (HL_001: 58% vs 44% CTR), and button affordance research (BD_001: 22% more time on flat designs). When cognitive processing is easy -- because text is simple, layout is clear, buttons look clickable, and language is familiar -- users trust more and convert more. Every design decision that increases extraneous cognitive load (complex language, ambiguous buttons, cluttered layouts) works against conversion.

**Motivation must precede the prompt.** The Fogg Behavior Model predicts this, and multiple findings confirm it. Vague CTAs like "Get Started" fail because they prompt before establishing value [CTA_003]. Below-fold CTAs with motivational buildup can outperform above-fold CTAs placed before the user understands the offer [CP_005, FP_004]. Countdown timers work when they specify a genuine deadline because specificity provides motivational context [CTA_008]. Sticky CTAs succeed because they ensure the prompt is available when motivation peaks, not just when the page loads [MU_003].

**Visual distinctiveness captures attention and drives clicks.** The Von Restorff isolation effect [BD_005] explains why button color debates are misframed (contrast matters, not color), why ghost buttons fail (they lack distinctiveness) [BD_006], and why strong-signifier buttons outperform flat ones (they stand out from surrounding content) [BD_001]. Applied consistently, this means primary CTAs should be the most visually distinctive element on the page.

**Context overrides averages.** The 33.5% win rate for A/B tests [EE_001] means most "best practices" fail when tested in specific contexts. The dark landing page that beat the light one despite violating design conventions [EE_004], the scarcity messaging that works for some personality types and backfires for others [CTA_006], the pronoun effect that reverses between buttons and headlines [CTA_001, HL_003] -- all demonstrate that context-specific testing is not optional.

### 7.2 When Context Overrides General Rules

**Funnel position changes optimal messaging.** Emotional headlines drive clicks at top of funnel; factual copy drives conversions at bottom of funnel [HL_002]. Price promotions work best early in the funnel; shipping promotions work best at checkout [EE_003]. A single CTA strategy applied uniformly across all pages ignores this evidence.

**Audience characteristics moderate persuasion effectiveness.** Scarcity affects low Honesty-Humility, high Disintegration, and high Agreeableness personalities [CTA_006]. "You" works better for high self-esteem consumers; "we" works better for low self-esteem consumers [HL_004]. Cultural context determines whether pronoun effects transfer across languages [CTA_001]. Asian audiences show higher persuasion susceptibility than European audiences [FP_003].

**Platform changes physical constraints.** Desktop Fitts's Law advantages (screen edges, large cursor) reverse on mobile (edges are hardest, touch is imprecise) [BD_003, MU_008]. The 57% above-fold attention on desktop [CP_001] concentrates even further on mobile, where less than 10% of shoppers scroll past the first screen [MU_007]. Design patterns that work on one platform may fail on the other.

### 7.3 Persistent Myths the Evidence Does Not Support

**Myth: "Red buttons convert best."** No controlled study supports an intrinsic color advantage for any specific hue. The Von Restorff effect demonstrates that contrast with surrounding elements, not the color itself, drives attention [BD_005]. A red button on a red page is invisible. A green button on a red page stands out.

**Myth: "Always place CTAs above the fold."** The fold concentrates attention (57% of viewing time) [CP_001], but attention is not conversion. When a product requires explanation, placing the CTA before motivation is established violates the Fogg model and can reduce conversion [FP_004, CP_005]. The rule should be: place CTAs where motivation peaks, not arbitrarily above the fold.

**Myth: "Scarcity always works."** The meta-analytic average (d=0.31) is positive [CTA_005], but the controlled experiment shows null average effects for general audiences [CTA_006], and scarcity damages perceived benevolence [CTA_007]. Scarcity is the most context-dependent persuasion tactic, not a universal booster.

**Myth: "More options give users control."** Hick's Law demonstrates that more options increase decision time [FP_006], cognitive load theory shows that extraneous choices consume working memory [FP_007], and practitioner tests show conversion improvements from removing options [FP_006]. Control comes from clarity, not quantity.

**Myth: "Published case study lifts are typical."** Only 33.5% of A/B tests produce positive results, with a median winning lift of 7.5% [EE_001]. Case studies reporting triple-digit lifts almost certainly reflect publication bias (companies publish wins, bury failures), low baselines, or multiple simultaneous changes. The Open Science Collaboration found only 36% of significant psychological findings could be reproduced [EE_002]. Treat any individual case study with heavy skepticism; trust meta-analyses over anecdotes.

---

## 8. Actionable Design Checklist

The following checklist translates the evidence in this report into specific, testable design actions. Each item is traceable to the evidence entries cited.

### Headlines

- [ ] Write at 8th-grade reading level for consumer audiences, 12th-grade for B2B [HL_005, HL_010]
- [ ] Keep sentences to 10-11 words; target Fog Index of ~8 [HL_005]
- [ ] Use second-person "you/your" to increase personal engagement [HL_003]
- [ ] Front-load key words at the beginning of headlines and sentences to survive F-pattern scanning [HL_007]
- [ ] Use layer-cake heading structure: descriptive headings that function as standalone propositions [HL_008]
- [ ] Match emotional vs. factual tone to funnel position: emotional for attention, factual for conversion [HL_002]
- [ ] Ensure headline value proposition is comprehensible within 2 seconds [HL_009, HL_006]

### CTA Copy

- [ ] Test first-person pronouns ("my") in English CTA button text [CTA_001, CTA_002]
- [ ] Pass the 4Ss test: Specific, Sincere, Substantial, Succinct [CTA_004]
- [ ] Replace "Get Started," "Learn More," and "Click Here" with specific action labels [CTA_003, CTA_004]
- [ ] Match CTA button text to headline wording verbatim when possible [HL_001]
- [ ] Use low-commitment framing over high-commitment: "Start Your Free Trial" over "Buy Now" [MU_003]

### CTA Placement and Strategy

- [ ] Place primary CTAs within first two screenfuls (74% of attention) [CP_001]
- [ ] Build motivational content before the CTA prompt for complex products [FP_004, CP_005]
- [ ] Avoid full-screen heroes that create false floors hiding CTAs below [CP_003]
- [ ] Keep CTAs visually proximate to their motivating content (Gestalt proximity) [CP_004, BD_011]
- [ ] Match messaging to funnel position: price value early, shipping/delivery late [EE_003]
- [ ] If using scarcity: make it specific, genuine, type-matched, and never combined [CTA_005, CTA_007, CTA_008, EE_007]

### Button Design

- [ ] Meet minimum touch target sizes: 44x44 CSS px (WCAG), 44x44 pt (Apple), 48x48 dp (Google) [BD_004]
- [ ] Use strong visual signifiers: solid fill, clear borders, sufficient contrast [BD_001, BD_008]
- [ ] Ensure minimum 4.5:1 contrast ratio for button text (WCAG 2.1) [BD_004, BD_013]
- [ ] Use solid buttons for primary CTAs; reserve ghost/outline for secondary actions only [BD_006, BD_007]
- [ ] Make the primary CTA the most visually distinctive element on the page (Von Restorff effect) [BD_005]
- [ ] Provide immediate visual feedback on button press (loading state, color change, animation) [BD_012]

### Mobile-Specific

- [ ] Place primary CTAs in bottom-center thumb zone [MU_001, MU_008]
- [ ] Add sticky CTA bars on long scrolling pages [MU_003, MU_004]
- [ ] Use full-width buttons for primary mobile CTAs (maximum Fitts's Law target width) [BD_003]
- [ ] Reduce form fields to minimum (benchmark: 16 to 8) [MU_006]
- [ ] Implement proper keyboard types for all form fields (numeric for phone/zip) [MU_006]
- [ ] Use progressive disclosure: show essentials first, details on demand (max 2 levels) [MU_005]
- [ ] Ensure critical content and CTAs appear on first visible screen (<10% of mobile shoppers scroll) [MU_007]

### Testing and Validation

- [ ] Expect only 1 in 3 tests to win; plan sample sizes of 60,000+ users [EE_001]
- [ ] Measure conversion (not just clicks) -- multiple studies show they can move in opposite directions [EE_004, MU_003]
- [ ] Test all changes against your specific audience and context [EE_001, EE_004]
- [ ] Treat published case study results as directional, not predictive [EE_002]
- [ ] Run tests to statistical significance; do not peek at early results [EE_001]

---

## Evidence Summary and Confidence Assessment

This report synthesizes 62 evidence entries: 25 rated as methodologically strong, 32 as moderate, and 5 as weak. The mean confidence score across all entries is 0.75 (median 0.78).

**Strongest evidence** (peer-reviewed, large samples, robust methodology): the F-pattern and scanning behavior research [HL_007, HL_008, HL_009]; Fitts's Law and touch target guidelines [BD_003, BD_004]; the flat design usability impact [BD_001]; the scarcity meta-analysis [CTA_005]; the 1,001 A/B test meta-analysis [EE_001]; and the pronoun engagement study from Nature Communications [HL_003].

**Moderate evidence** (directional, consistent but methodologically limited): first-person pronoun superiority in CTA buttons [CTA_001, CTA_002]; sticky CTA effectiveness on mobile [MU_003, MU_004]; countdown timer specificity effects [CTA_008]; the mobile conversion gap [MU_002].

**Weakest evidence** (single source, no methodology, or commercial conflict): CTA personalization lift (HubSpot, commercial conflict, no methodology) [CTA_009]; specific percentage lifts from practitioner case studies without sample sizes [CTA_001, CP_005, BD_013].

**Cultural and geographic limitations**: Nearly all evidence in this report assumes English-language, Western-market, desktop-or-mobile-web contexts. The pronoun effect failed when tested in Danish [CTA_001], a Chinese social media study showed divergent emotional-vs-factual patterns [HL_002], and Asian audiences showed higher persuasion susceptibility than European audiences [FP_003]. International practitioners should treat all recommendations as hypotheses requiring local validation. No evidence covers native mobile apps (all mobile findings are mobile-web). No evidence covers non-Western markets systematically.

**Temporal limitations**: Thumb zone data (MU_001) dates to 2013-2016; phone screen sizes have grown 20-30% since then. Progressive disclosure guidelines (MU_005) date to 2006. The F-pattern study (HL_007) was originally 2006, reconfirmed in 2017. Mobile usage patterns evolve rapidly; recommendations based on older mobile research should be re-validated.

**Known gaps**: No direct evidence for optimal number of CTAs per page (derived from Hick's Law and choice architecture, not directly tested). No rigorous quantitative evidence for CTA personalization lift. Limited cross-cultural evidence -- nearly all findings assume English-language, Western-market contexts. The Danish pronoun failure [CTA_001] and Chinese market findings [HL_002] suggest results may not transfer across cultures.

**Source concentration**: NNGroup provides approximately 31% of the evidence base. This is noted transparently throughout. Where NNGroup findings are independently corroborated (Fitts's Law, F-pattern, fold attention distribution), confidence is high. Where NNGroup findings stand alone (long-term flat design effects, microinteraction impact), confidence is appropriately moderated.

The conversion optimization field is young, methodologically uneven, and plagued by publication bias. This report presents the best available evidence as of early 2026. Every recommendation should be treated as a starting hypothesis to be tested in your specific context, not as a universal law. The median A/B test lift of 7.5% is the realistic expectation. The frameworks for understanding *why* design choices work -- dual-process theory, the Fogg model, processing fluency, Fitts's Law, prospect theory -- are more durable than any specific test result, because they provide the reasoning tools to evaluate new evidence and adapt to contexts not yet studied.

---

## References by Evidence ID

| ID | Source | Type | Confidence |
|-|-|-|-|
| FP_001 | Tay, Ryan & Ryan -- CRT in medical students (CMEJ) | Experimental | 0.80 |
| FP_002 | Mejtoft et al. 2023 -- Digital nudging (ACM) | Framework | 0.75 |
| FP_003 | Alslaity & Tran -- Persuasive principles survey (Frontiers in AI) | Survey | 0.85 |
| FP_004 | Fogg Behavior Model (Stanford Behavior Design Lab) | Framework | 0.90 |
| FP_005 | Kahneman & Tversky / NNGroup -- Prospect theory | Framework | 0.92 |
| FP_006 | Hick 1952, Hyman 1953 / Laws of UX | Framework + cases | 0.82 |
| FP_007 | Sweller 1988 / Laws of UX -- Cognitive load theory | Framework | 0.85 |
| FP_008 | Thaler, Sunstein & Balz -- Choice architecture (SSRN) | Framework | 0.75 |
| CTA_001 | Aagaard/ContentVerve -- Pronoun CTA test (MarketingExperiments) | Case study | 0.65 |
| CTA_002 | Ash -- Pronoun meta-compilation (ClickZ) | Case compilation | 0.60 |
| CTA_003 | Harley & Flaherty -- Get Started stops users (NNGroup) | Usability | 0.78 |
| CTA_004 | Moran -- 4Ss CTA framework (NNGroup) | Guideline | 0.82 |
| CTA_005 | Barton, Zlatevska, Oppewal 2022 -- Scarcity meta-analysis (J. Retailing) | Meta-analysis | 0.70 |
| CTA_006 | Schilling & Turrey 2025 -- Scarcity personality moderation (SSRN) | Experimental | 0.60 |
| CTA_007 | Scarcity and benevolence (Behaviour & IT) | Experimental | 0.60 |
| CTA_008 | Countdown timers (Neuromarketing) | Case study | 0.60 |
| CTA_009 | HubSpot -- CTA personalization | Industry analysis | 0.40 |
| BD_001 | NNGroup -- Flat design eye-tracking (n=71) | Eye-tracking | 0.88 |
| BD_002 | NNGroup -- Long-term flat design exposure | Observational | 0.75 |
| BD_003 | NNGroup/Budiu -- Fitts's Law | Framework | 0.92 |
| BD_004 | W3C, Apple, Google -- Touch target guidelines | Guidelines | 0.95 |
| BD_005 | Schmidt & Schmidt -- Von Restorff effect (Memory & Cognition) | Review | 0.88 |
| BD_006 | GoodUI -- Ghost button meta-analysis (6 tests, 128M+ visitors) | Meta-analysis | 0.82 |
| BD_007 | SEEK test / Smashing Magazine -- Ghost vs solid | Case study | 0.72 |
| BD_008 | NNGroup/Loranger -- Signifier hierarchy | Guideline | 0.70 |
| BD_009 | NNGroup/Moran -- Flat 2.0 and semi-flat design | Analysis | 0.78 |
| BD_010 | Urbano et al. -- Flat design and older adults (Behaviour & IT) | Experimental | 0.65 |
| BD_011 | NNGroup/Harley -- Gestalt proximity | Guideline | 0.82 |
| BD_012 | NNGroup/Kendrick -- Microinteractions | Guideline | 0.60 |
| BD_013 | Aagaard -- Button font color test (MarketingExperiments) | Case study | 0.50 |
| HL_001 | Kutzner et al. -- Verbatim CTA repetition (Frontiers in Psych) | Experimental | 0.88 |
| HL_002 | Huang & Liu -- Subjective vs objective text (Fundamental Research) | Observational | 0.85 |
| HL_003 | Sun et al. -- Second-person pronouns (Nature Communications) | Experimental | 0.90 |
| HL_004 | Sadowski & Das -- Pronoun self-esteem moderation (Psych & Marketing) | Experimental | 0.65 |
| HL_005 | Korniichuk & Boryczka -- Readability SVM model (Entropy) | Predictive model | 0.72 |
| HL_006 | Schwarz et al. -- Processing fluency (USC review) | Meta-review | 0.70 |
| HL_007 | Nielsen -- F-pattern (NNGroup, 2006/2017) | Eye-tracking | 0.90 |
| HL_008 | Pernice -- Scanning patterns taxonomy (NNGroup) | Eye-tracking | 0.85 |
| HL_009 | NNGroup -- 13-year reading behavior study | Longitudinal | 0.90 |
| HL_010 | Nielsen -- Readability guidance (NNGroup) | Guideline + data | 0.80 |
| HL_011 | Thiessen et al. -- Disfluent typography (Design Journal) | Literature review | 0.55 |
| MU_001 | Hoober/Clark -- Thumb zone research (Smashing Magazine) | Survey synthesis | 0.75 |
| MU_002 | Goldstein & Hajaj -- Mobile vs desktop conversion (Elec. Commerce Res.) | Experimental | 0.72 |
| MU_003 | Conversion Rate Experts -- Sticky CTA win report | Case study | 0.68 |
| MU_004 | GrowthRock -- Sticky add-to-cart test | Case study | 0.55 |
| MU_005 | Nielsen 2006 -- Progressive disclosure (NNGroup) | Guideline | 0.80 |
| MU_006 | Baymard Institute -- Mobile checkout optimization | Institutional | 0.78 |
| MU_007 | Eye Square/Oculid -- Mobile eye-tracking (Smashing Magazine) | Eye-tracking | 0.70 |
| MU_008 | Hoober -- Fitts's Law in touch era (Smashing Magazine) | Analysis | 0.72 |
| EE_001 | Georgiev 2022 -- 1,001 A/B tests meta-analysis | Meta-analysis | 0.85 |
| EE_002 | Francis 2012 / Open Science Collaboration 2015 -- Publication bias | Meta-analysis | 0.88 |
| EE_003 | Miller & Hosanagar -- Wharton e-commerce meta-analysis | Meta-analysis | 0.85 |
| EE_004 | Dark landing page case study (Search Engine Land) | Case study | 0.65 |
| EE_005 | Baymard Institute -- Cart abandonment and checkout | Institutional | 0.88 |
| EE_006 | Quin et al. -- A/B testing systematic review (arxiv/JSS) | Systematic review | 0.72 |
| CP_001 | NNGroup/Fessenden -- Scrolling and attention (2018) | Eye-tracking | 0.88 |
| CP_002 | NNGroup/Schade -- Fold manifesto | Eye-tracking | 0.85 |
| CP_003 | NNGroup/Flaherty -- Illusion of completeness | Usability | 0.75 |
| CP_004 | NNGroup/Nielsen -- Proximity in GUI design | Guideline | 0.78 |
| CP_005 | Aagaard -- Below-fold CTA test (MarketingExperiments) | Case study | 0.40 |
| EE_007 | Ladeira et al. 2023 -- Scarcity meta-analysis (Psychology & Marketing) | Meta-analysis | 0.65 |
| EE_008 | Competitive arousal and scarcity (Int. Rev. Retail) | Experimental | 0.55 |
