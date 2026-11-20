export default String.raw`<!-- Rendered from https://github.com/NathanHor22/hardwareagent/blob/2a0c2254ed2c66f7f92fb552a4d3db0441cae675/README.md -->
<h4>Sunday</h4>
<p>Sunday is a local hardware engineering toolkit for a chat agent. It combines a sourced parts library, revision-specific device guides, circuit and GPIO tools, project memory, and an optional webcam adapter.</p>
<p>The chat host supplies the language model, web research, image understanding and voice conversation. This native MCP setup requires no separate model API key. Sunday is not a standalone chat app, trained recognition model, or EasyEDA integration.</p>
<h5>What it can help with</h5>
<ul>
<li>Compare components, including Chinese manufacturers and modules, using recorded sources and current research by the host.</li>
<li>Develop counted support circuits, connection plans, power budgets, GPIO assignments, mechanical requirements and bring-up procedures.</li>
<li>Identify candidate finished devices and retrieve model-specific first-use, firmware and programming guides.</li>
<li>Keep unconfirmed visual observations separate from user-confirmed inventory, and retain project decisions.</li>
<li>Inspect selected webcam images during an explicitly authorized bench session.</li>
</ul>
<p>The current seed contains <strong>149 component/family/module/board records</strong>, including <strong>10 finished-device guides</strong>, plus 14 circuit blocks and three exact GPIO board profiles. Cardputer original, v1.1 and ADV have separate records. Run <code>stats</code> for current coverage; a finished-device guide does not automatically provide a physical GPIO profile.</p>
<h5>Evidence and limits</h5>
<p>The <a href="https://github.com/NathanHor22/hardwareagent/blob/main/data/catalog-audit.json" target="_blank" rel="noopener noreferrer">catalogue audit</a> checks the original 139-record seed structurally and independently rechecks a representative primary-source sample. It does <strong>not</strong> verify every claim. Retrieval results expose source-access states and named checks; blocked, indexed-only and supplier-only evidence remain qualified.</p>
<p>Exact ordering codes, board revisions, electrical limits, firmware compatibility, stock and prices need verification for each project. Photographs cannot establish hidden continuity, an unreadable marking or component health. Circuit examples and setup guides are not reports of physically tested assemblies.</p>
<h5>Install on Windows</h5>
<p>Use Python 3.11 or newer. Clone this repository, then run the setup commands:</p>
<pre><code class="language-powershell">git clone https://github.com/NathanHor22/hardwareagent.git
cd hardwareagent
</code></pre>
<pre><code class="language-powershell">py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-mcp.txt
# Optional: only needed for webcam capture and local image operations.
.\.venv\Scripts\python.exe -m pip install -r requirements-camera.txt
.\.venv\Scripts\python.exe scripts\hardware_agent.py validate
.\.venv\Scripts\python.exe scripts\hardware_agent.py stats
</code></pre>
<p>The core catalogue/calculation CLI has no external dependencies. The MCP adapter uses the official Python MCP SDK; camera operations additionally use OpenCV. On other platforms, use the corresponding virtual-environment Python path and validate device access locally.</p>
<h5>Connect a local MCP host</h5>
<p>Copy and adapt either <a href="https://github.com/NathanHor22/hardwareagent/blob/main/mcp.example.json" target="_blank" rel="noopener noreferrer">mcp.example.json</a> for a host using <code>mcpServers</code>, or <a href="https://github.com/NathanHor22/hardwareagent/blob/main/mcp.codex.example.toml" target="_blank" rel="noopener noreferrer">mcp.codex.example.toml</a> for a host using Codex configuration. Merge the server entry into existing settings; do not replace unrelated configuration.</p>
<p>Replace every placeholder with an <strong>absolute path</strong>. Point <code>command</code> to this repository's virtual-environment Python and <code>args</code> to <code>scripts/mcp_server.py</code>. Set <code>HARDWARE_AGENT_STATE</code> to a private directory outside the repository. It contains project state, inventory and saved image evidence.</p>
<p>The templates leave camera device access disabled. Set <code>HARDWARE_AGENT_CAMERA_ENABLED</code> to <code>1</code> only when you want the camera adapter available. This setting alone never grants camera consent.</p>
<p>The server uses <strong>stdio</strong>, not an HTTP endpoint. Starting it directly waits for an MCP client; it does not open a chat window. Reconnect the host after changing configuration. Host tool approval policies remain separate from Sunday's camera rules; the package cannot bypass those dialogs or accept them on the host's behalf.</p>
<p>For a Codex host that supports per-tool policies, the optional <a href="https://github.com/NathanHor22/hardwareagent/blob/main/mcp.camera-approvals.example.toml" target="_blank" rel="noopener noreferrer">camera approval example</a> preapproves just the camera/session tools. Merge it deliberately and reload the connection. This saved host setting persists until removed; Sunday's Camera on/off rule still applies to every bench session. Other hosts may offer different approval controls. See the <a href="https://learn.chatgpt.com/docs/extend/mcp" target="_blank" rel="noopener noreferrer">official MCP configuration documentation</a>.</p>
<p>For hosts supporting skills, install the complete package in the host's skill directory and invoke <code>$hardware-agent</code>. The agent's display name is <strong>Sunday</strong>; <code>hardware-agent</code> remains its technical name for compatibility. Other hosts can load <a href="https://github.com/NathanHor22/hardwareagent/blob/main/SKILL.md" target="_blank" rel="noopener noreferrer">SKILL.md</a> as instructions and expose the MCP tools.</p>
<h5>Workbench voice and camera</h5>
<p>Start voice conversation in a compatible local host with the Sunday connection loaded. Sunday does not run its own microphone listener or hotword detector.</p>
<ol>
<li>Say <strong>“Camera on”</strong> to explicitly authorize a bench session. The host may start the local camera buffer with <code>start_camera_session</code>.</li>
<li>Say <strong>“Sunday, check this”</strong> while showing the item. <code>inspect_camera_session</code> selects frames for the host to inspect; a deliberate scan can collect two to seven seconds.</li>
<li>A Windows system sound can be requested after capture. Audibility depends on system sound settings and is not guaranteed.</li>
<li>Say <strong>“Camera off”</strong> to revoke camera access, stop the buffer and release the device. This does not mute the host's microphone.</li>
</ol>
<p>Nothing opens a camera on startup, import or tool discovery. New sessions and restarts begin disarmed. Planning, pause, stop, device changes and idle expiry revoke camera consent. The buffer checks for revocation/expiry independently of model turns.</p>
<p>Unselected buffer frames remain in bounded RAM and are discarded. <strong>Selected inspection frames are saved</strong> in the private state directory and sent to the chat host for analysis. Saved snapshots/crops remain accessible offline after camera off; camera off does not delete evidence or recall pixels already shared with the host. The host's own data handling also applies.</p>
<p>The model receives selected still images when tools run. It does not continuously analyze every frame, monitor wiring between turns, or guarantee that a short scan captures distinct angles or readable labels. Camera permission is separate from authorization to flash firmware or operate hardware.</p>
<h5>Try the knowledge tools</h5>
<pre><code class="language-powershell">.\.venv\Scripts\python.exe scripts\hardware_agent.py search &quot;Cardputer&quot;
.\.venv\Scripts\python.exe scripts\hardware_agent.py component m5stack-cardputer-k132
</code></pre>
<p>Through MCP, use <code>search_finished_devices</code> and <code>get_device_guide</code> for finished hardware, <code>get_catalog_audit</code> for evidence limits, and <code>hardware_library_stats</code> for current capabilities. Lexical search results are candidates, not image-identification confidence.</p>
<p>Research and wiring workflows are in <a href="https://github.com/NathanHor22/hardwareagent/blob/main/SKILL.md" target="_blank" rel="noopener noreferrer">SKILL.md</a>, with further notes under <a href="https://github.com/NathanHor22/hardwareagent/tree/main/references/" target="_blank" rel="noopener noreferrer">references</a>. <code>research_component</code> prepares queries and known source candidates; the chat host must actually browse to conduct fresh research.</p>
<h5>Verification</h5>
<pre><code class="language-powershell">.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe scripts\hardware_agent.py validate
.\.venv\Scripts\python.exe tests\mcp_smoke.py
.\.venv\Scripts\python.exe tests\mcp_camera_smoke.py
.\.venv\Scripts\python.exe tests\mcp_buffer_smoke.py
</code></pre>
<p>Camera tests use synthetic images or injected workers and do not open a physical webcam. Existing snapshot capture and a spoken inspection loop were tested on the development Windows setup. The new buffered session, capture sound and physical shutdown behavior still need an end-to-end webcam test on that setup. They are not established by software tests.</p>
<p>No remote webcam endpoint, continuous background model, automatic firmware flasher or EasyEDA placement/routing adapter is included. A remote web chat cannot access your local USB camera merely from a filesystem path.</p>
<p>Source links point to their respective manufacturers or suppliers; linked documentation, firmware and images retain their own applicable terms. Keep private configuration, bench state and real camera images out of commits.</p>
`;
