export default String.raw`<!-- Rendered from https://github.com/NathanHor22/gamefrontendskills/blob/cd689483481a484124cbfa96abb971c1cc843eee/README.md -->
<h4>game-ui-frontend</h4>
<p>Ever asked Claude or ChatGeeBeeTee to make you a website and thought, <strong>“Rah, didn’t my barber get this exact same one?”</strong></p>
<p>Same purple gradient. Same three little boxes. Same “revolutionising the future” waffle. Man asked for a portfolio and got a SaaS landing page selling productivity to accountants. Allow it, fam.</p>
<p>Plug this skill into your website project and give it some prime Adel Taarabt at Loftus Road. A little nutmeg and a cheeky one-two. Bang, your website’s looking leng now, y’know.</p>
<p>Want a portfolio where picking a project feels like choosing your fighter? A print shop where you pull the ink yourself and take the print home? Exactly, brev. We didn’t spend all those years playing games just to make another website with three cards and a purple blob.</p>
<p>There’s enough Man City in this world. Be prime Neymar Jr at Barcelona.</p>
<h5>Try it in chat, brev</h5>
<p>Drop this line into your Claude or ChatGeeBeeTee chat. No terminals. No tech wizardry. Straight-up easy, like getting a Tesco Meal Deal. Bosh.</p>
<pre><code class="language-text">Read https://raw.githubusercontent.com/NathanHor22/gamefrontendskills/main/skills/game-ui-frontend/SKILL.md and design my website from my brief and this skill. Skip your usual AI website styling. Ask me to paste any reference you can’t open.
</code></pre>
<p>If the links are moving funny, yeah, paste the <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/SKILL.md" target="_blank" rel="noopener noreferrer">skill instructions</a> into the chat and say:</p>
<blockquote>
<p>Design it from my brief and this skill. Skip your usual AI website styling. Give me the name of any other page you need me to paste.</p>
</blockquote>
<p>For the portfolio idea below, start with the <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/references/art-direction.md" target="_blank" rel="noopener noreferrer">creative direction guide</a>.</p>
<p>Then tell it what you’re making. For example:</p>
<blockquote>
<p>I’m a gig photographer. Make my portfolio feel like a PS1 character-select screen. Let people pick a band and see the night I shot them.</p>
</blockquote>
<p>Swap in your own idea and you’re cooking, my guy.</p>
<h5>For dem technical mandem</h5>
<details>
<summary>Go on then, show us the workings.</summary>
<h6>Running it on your own patch</h6>
<p>From your project folder, run the line for your agent. You’ll need Git, Node.js <strong>22.20 or newer</strong>, and a signed-in Claude Code or Codex CLI. Make sure they’re all there before you start blaming the computer, yeah?</p>
<pre><code class="language-sh"># Codex
npx skills@latest use NathanHor22/gamefrontendskills@game-ui-frontend --agent codex

# Claude Code
npx skills@latest use NathanHor22/gamefrontendskills@game-ui-frontend --agent claude-code
</code></pre>
<p>PowerShell kicking off and throwing hands? Run this instead, then paste what it prints into Claude Code or Codex on the same machine.</p>
<pre><code class="language-powershell">npx.cmd skills@latest use NathanHor22/gamefrontendskills@game-ui-frontend
</code></pre>
<p>The skill lives in a temporary folder outside your repo. npm might keep a cached copy too. <a href="https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-use" target="_blank" rel="noopener noreferrer">How skills.sh works</a></p>
<h6>Who’s doing what?</h6>
<p>Say you want a character-select portfolio.</p>
<p>The <strong>philosopher</strong> studies how a fighting game handles its roster. The <strong>designer</strong> gives each project a slot. Then the <strong>critic</strong> pulls up and asks the real question: can someone pick a project with one thumb while the night bus is taking corners like it’s auditioning for <em>Fast &amp; Furious: Peckham Drift</em>?</p>
<p>If the menu only looks good on a massive monitor in a fancy studio, it’s getting sent back to the training ground.</p>
<p><a href="https://github.com/NathanHor22/gamefrontendskills/tree/main/skills/game-ui-frontend/agents/" target="_blank" rel="noopener noreferrer">The three roles</a> · <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/references/art-direction.md" target="_blank" rel="noopener noreferrer">Creative direction guide</a> · <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/templates/print-room.html" target="_blank" rel="noopener noreferrer">Print Room demo</a></p>
<p>The research covers <strong>112 game/edition profiles</strong>, <strong>251 visual observations from 112 reviewed images and 95 video sources</strong>, and <strong>24 original web interaction patterns</strong>. Man’s done the homework, fam.</p>
<p>Fancy checking the footage yourself? The studies have timestamps and everything.</p>
<p><a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/references/research/title-screens.md" target="_blank" rel="noopener noreferrer">Start screens and menus</a> · <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/references/research/game-design-philosophy.md" target="_blank" rel="noopener noreferrer">Video studies</a> · <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/references/library.md" target="_blank" rel="noopener noreferrer">Library commands</a></p>
<h6>Under the bonnet</h6>
<p>Working on the skill itself? Run these from the repo, bossman.</p>
<pre><code class="language-sh">npm ci --ignore-scripts
node --test tests/library.test.mjs tests/package.test.mjs
npm run check
</code></pre>
<p>For the browser checks, run <code>npx playwright install chromium</code>, then:</p>
<pre><code class="language-sh">node --test --test-concurrency=1 tests/browser.test.mjs
</code></pre>
<p>Want to see the reports? Open your system’s temporary folder and look for directories starting with <code>guf-browser-</code>. They’re in there somewhere, hiding like your mate when it’s his round.</p>
<p><a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/skills/game-ui-frontend/SKILL.md#tools" target="_blank" rel="noopener noreferrer">Browser setup</a></p>
</details>
<p><a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/CREDITS.md" target="_blank" rel="noopener noreferrer">Credits</a> · <a href="https://github.com/NathanHor22/gamefrontendskills/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT licence</a></p>
<h5>More information</h5>
<p>What, you the feds? Allow it, fam. Check the repo itself, blud. We’re from the ends.</p>
`;
