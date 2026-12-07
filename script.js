<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Xtron Chat</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<style>
    * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', Tahoma, sans-serif; }
    body {
        background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%);
        display: flex; justify-content: center; align-items: center;
        min-height: 100vh; padding: 20px;
    }
    .chat-container {
        width: 100%; max-width: 760px; height: 90vh;
        background: #fff; border-radius: 14px; overflow: hidden;
        display: flex; flex-direction: column;
        box-shadow: 0 20px 50px rgba(0,0,0,.25);
    }
    .chat-header {
        background: linear-gradient(135deg, #4a90e2, #357abd);
        color: #fff; padding: 14px 18px;
        display: flex; align-items: center; justify-content: space-between;
    }
    .chat-header h2 { font-size: 1.1rem; display: flex; align-items: center; gap: 8px; }
    .header-buttons { display: flex; gap: 8px; }
    .header-btn {
        background: rgba(255,255,255,.2); border: none; color: #fff;
        width: 32px; height: 32px; border-radius: 8px; cursor: pointer;
        transition: .2s;
    }
    .header-btn:hover { background: rgba(255,255,255,.35); }
    .prompts-bar {
        padding: 10px 14px; background: #f7f9fc;
        border-bottom: 1px solid #e6ecf3; position: relative;
    }
    .prompts-btn {
        background: #4a90e2; color: #fff; border: none;
        padding: 8px 14px; border-radius: 8px; cursor: pointer;
        font-size: .85rem; display: inline-flex; align-items: center; gap: 6px;
    }
    .prompts-btn:hover { background: #357abd; }
    .prompts-dropdown {
        display: none; position: absolute; top: 100%; left: 14px;
        width: 340px; max-height: 420px; overflow-y: auto;
        background: #fff; border: 1px solid #e6ecf3; border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,.15); z-index: 50; padding: 10px;
    }
    .prompts-dropdown.show { display: block; }
    .dropdown-section h4 {
        font-size: .75rem; text-transform: uppercase; color: #888;
        margin: 8px 4px; letter-spacing: .5px;
    }
    .prompt-item {
        display: block; width: 100%; text-align: left;
        background: none; border: none; padding: 8px 10px;
        border-radius: 6px; cursor: pointer; font-size: .85rem;
        color: #333;
    }
    .prompt-item:hover { background: #eef4fc; color: #357abd; }
    .messages-container {
        flex: 1; overflow-y: auto; padding: 18px;
        background: #f7f9fc; display: flex; flex-direction: column; gap: 12px;
    }
    .message {
        max-width: 85%; padding: 10px 14px; border-radius: 12px;
        font-size: .9rem; line-height: 1.45; word-wrap: break-word;
    }
    .user-message {
        align-self: flex-end; background: #4a90e2; color: #fff;
        border-bottom-right-radius: 4px;
    }
    .bot-message {
        align-self: flex-start; background: #fff; color: #333;
        border: 1px solid #e6ecf3; border-bottom-left-radius: 4px;
    }
    .message-text { white-space: pre-wrap; }
    .actual-response { font-weight: 500; }
    .message-time {
        font-size: .68rem; opacity: .6; margin-top: 6px; text-align: right;
    }
    .chat-input-area {
        display: flex; padding: 12px; gap: 10px;
        border-top: 1px solid #e6ecf3; background: #fff;
    }
    #messageInput {
        flex: 1; padding: 12px 14px; border: 1px solid #d4dce6;
        border-radius: 10px; font-size: .9rem; outline: none;
    }
    #messageInput:focus { border-color: #4a90e2; }
    #sendBtn {
        background: #4a90e2; color: #fff; border: none;
        padding: 0 20px; border-radius: 10px; cursor: pointer;
        font-size: 1rem;
    }
    #sendBtn:hover { background: #357abd; }
    #typing-indicator .message-text { color: #888; font-style: italic; }
</style>
</head>
<body>
<div class="chat-container">
    <div class="chat-header">
        <h2><i class="fas fa-robot"></i> Xtron</h2>
        <div class="header-buttons">
            <button class="header-btn" id="expand-btn" title="Fullscreen"><i class="fas fa-expand"></i></button>
            <button class="header-btn" id="close-btn" title="Close"><i class="fas fa-times"></i></button>
        </div>
    </div>

    <div class="prompts-bar">
        <button class="prompts-btn" id="promptsBtn">
            <i class="fas fa-bolt"></i> Quick Prompts
        </button>
        <div class="prompts-dropdown" id="promptsDropdown"></div>
    </div>

    <div class="messages-container" id="messagesContainer"></div>

    <div class="chat-input-area">
        <input type="text" id="messageInput" placeholder="Type a message..." autocomplete="off">
        <button id="sendBtn"><i class="fas fa-paper-plane"></i></button>
    </div>
</div>

<script>
class XtronChat {
    constructor() {
        this.messagesContainer = document.getElementById('messagesContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.quickBtns = document.querySelectorAll('.quick-btn');
        this.promptsBtn = document.getElementById('promptsBtn');
        this.promptsDropdown = document.getElementById('promptsDropdown');

        this.promptsList = {
            "Database Queries": {
                "Number of ROR": "query for number of ror",
                "Number of Plots": "query for number of plots",
                "Table Schema": "query for table schema",
                "Govt Lands": "query for Govt Lands",
                "View Records": "query to view records",
                "Records with LGD": "query to get lgd code",
                "Records with agriculture Aadharno": "query for aadhar records",
                "Aadhar Seeded": "query for aaadhar seeded",
                "Single/Joint Ownership": "query to view single n joint",
                "Single/Joint Count": "query to view single n joint as count",
                "Top 10 Less Plots": "query to view top 10 less plots",
                "Check Duplicate ROR": "query to check duplicate ror",
                "Properties Between Years": "query to get number of property between years",
                "Mutation Count": "Query for Mutation Count",
                "Registration Count": "Query for Registration Count",
                "Single Khasra Khatiyan": "query to get find all khatiyan that are linked to exactly one unique khasra",
                "Gender-wise Plots": "query to get genderwise plots",
                "Total Area": "Query for Total Area",
                "DCS relevant query": "query to get dec relevant data",
                "Intact mother plots": "query for intact plots",
                "Broken mother plots": "find broken mother plots",
                "Agricultural plots": "query for agriculture plots"
            },
            "Tools": {
                "Excel Ownership Formula": "excel formula single or joint",
                "Programmers WiFi": "programmers wifi password",
                "Suntaley WiFi": "suntaley wifi password",
                "Hathway WiFi": "dilrmp_hathway wifi password",
                "Excel Number of Owners": "excel formula for number of owners",
                "Gatishakti": "gatishakti",
                "Naksa Portal Login": "login for naksa portal"   // ✅ ADDED
            },
            "Scripts": {
                "Count features of all the shapefiles": "python script to count feature",
                "Main server table to CSV": "shell script for Mainserver CSV",
                "Bhunaksha server table to CSV": "shell script for Bhunakshaserver CSV",
                "CSV automater": "python code for csv automater"
            }
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupPromptsDropdown();
        this.showWelcomeMessage();
    }

    setupEventListeners() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        this.quickBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.messageInput.value = btn.getAttribute('data-message');
                this.sendMessage();
            });
        });
        this.promptsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.promptsDropdown.classList.toggle('show');
        });
        document.addEventListener('click', () => {
            this.promptsDropdown.classList.remove('show');
        });
        document.getElementById('expand-btn').addEventListener('click', () => {
            document.body.requestFullscreen?.().catch(console.log);
        });
        document.getElementById('close-btn').addEventListener('click', () => {
            if (confirm('Are you sure you want to close the chat?')) window.close();
        });
        this.messageInput.focus();
    }

    setupPromptsDropdown() {
        let dropdownHTML = '';
        for (const [category, prompts] of Object.entries(this.promptsList)) {
            dropdownHTML += `
                <div class="dropdown-section">
                    <h4>${category}</h4>
                    ${Object.entries(prompts).map(([name, prompt]) => `
                        <button class="prompt-item" data-prompt="${prompt}">${name}</button>
                    `).join('')}
                </div>
            `;
        }
        this.promptsDropdown.innerHTML = dropdownHTML;
        this.promptsDropdown.querySelectorAll('.prompt-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const prompt = e.target.getAttribute('data-prompt');
                this.messageInput.value = prompt;
                this.sendMessage();
                this.promptsDropdown.classList.remove('show');
            });
        });
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message) return;
        this.addMessage(message, 'user');
        this.messageInput.value = '';
        this.showTypingIndicator();
        setTimeout(() => {
            this.removeTypingIndicator();
            this.addMessage(this.getBotResponse(message), 'bot');
        }, 1000 + Math.random() * 1000);
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        const time = this.getCurrentTime();

        if (sender === 'bot') {
            const isActualResponse = this.isActualResponse(text);
            const messageClass = isActualResponse ? 'actual-response' : '';
            const isCodeBlock = text.includes('SELECT') ||
                                text.includes('FROM') ||
                                text.includes('WHERE') ||
                                text.includes('INSERT') ||
                                text.includes('UPDATE') ||
                                text.includes('DELETE') ||
                                (text.includes('=') && text.includes('"'));
            if (isCodeBlock) {
                messageDiv.innerHTML = `
                    <div class="message-text ${messageClass}" style="font-family: monospace; white-space: pre-wrap; background:#f0f0f0; padding:12px; border-radius:6px; border-left:4px solid #4a90e2;">${this.escapeHtml(text)}</div>
                    <div class="message-time">${time}</div>
                `;
            } else {
                messageDiv.innerHTML = `
                    <div class="message-text ${messageClass}">${this.escapeHtml(text)}</div>
                    <div class="message-time">${time}</div>
                `;
            }
        } else {
            messageDiv.innerHTML = `
                <div class="message-text">${this.escapeHtml(text)}</div>
                <div class="message-time">${time}</div>
            `;
        }
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    isActualResponse(text) {
        const defaultResponses = [
            "That's interesting! Tell me more about that.",
            "I understand. How can I assist you further?",
            "Thanks for sharing that with me!",
            "I'm here to help! What would you like to know?",
            "That's a great point! Is there anything specific you'd like to discuss?",
            "I appreciate your message. How can I be of service?",
            "Fascinating! What else is on your mind?",
            "Hello there! 👋 I'm Xtron, your personal assistant. How can I help you today?",
            "I can help you with various tasks! Try asking me about:",
            "I'm functioning perfectly! Ready to assist you with whatever you need. 😊",
            "I'd love to give you weather information, but I'm currently operating offline.",
            "Here's what I can do:",
            "Goodbye! 👋 It was great chatting with you. Come back anytime!",
            "You're welcome! 😊 Is there anything else I can help you with?"
        ];
        return !defaultResponses.some(d => text.includes(d) || d.includes(text));
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message bot-message';
        typingDiv.innerHTML = `<div class="message-text"><i class="fas fa-ellipsis-h"></i> Xtron is typing...</div>`;
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        const t = document.getElementById('typing-indicator');
        if (t) t.remove();
    }

    getBotResponse(userMessage) {
        const message = userMessage.toLowerCase().trim();

        // ==================== NAKSA PORTAL LOGIN ====================
        // ✅ More forgiving: triggers on "naksa" or "naksha" in any phrasing
        if (message.includes('naksa') || message.includes('naksha')) {
            return "🔐 **Naksa Portal Login:**\n\n• Username: `spmu-naksha-sikkim@behiconsultants.com`\n• Password: `Naksha@321`";
        }

        // ==================== BHUNAKSHYA LOGIN CREDENTIALS ====================
        if (message.includes('gangtok') && (message.includes('login') || message.includes('bhunaksha'))) {
            return "🔐 Gangtok Bhunaksha Login:\n• Username: rs_gtk\n• Password: rs@gtk";
        }
        if (message.includes('gyalshing') && (message.includes('login') || message.includes('bhunaksha'))) {
            return "🔐 Gyalshing Bhunaksha Login:\n• Username: rs_gey\n• Password: rs@gey";
        }
        if (message.includes('namchi') && (message.includes('login') || message.includes('bhunaksha'))) {
            return "🔐 Namchi Bhunaksha Login:\n• Username: rs_namchi\n• Password: rs@namchi";
        }
        if (message.includes('mangan') && (message.includes('login') || message.includes('bhunaksha'))) {
            return "🔐 Mangan Bhunaksha Login:\n• Username: rs_mangan\n• Password: rs@mangan";
        }
        if (message.includes('pakyong') && (message.includes('login') || message.includes('bhunaksha'))) {
            return "🔐 Pakyong Bhunaksha Login:\n• Username: rs_paky\n• Password: rs@paky";
        }
        if (message.includes('soreng') && (message.includes('login') || message.includes('bhunaksha'))) {
            return "🔐 Soreng Bhunaksha Login:\n• Username: rs_soreng\n• Password: rs@soreng";
        }

        if ((message.includes('api') || message.includes('farmer registry')) && !message.includes('query')) {
            return "🔗 **API Links**\n\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "**📌 Farmer Registry API**\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "• Active Data: `http://164.100.126.46/api/farmer`\n" +
                   "• History Data: `http://164.100.126.46/api/farmer/parent`\n\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "**📌 GRVMR API**\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "• URL: `http://164.100.126.58/api/grvmr`";
        }

        // ==================== DATABASE QUERIES ====================
        if (message.includes('ror') && (message.includes('count') || message.includes('number')) && !message.includes('duplicate')) {
            return "📊 **Query for Number of ROR:**\n\n```sql\nSELECT count(distinct a.KhatiyanNo), d.LocationName\nFROM lr_Khatiyan as a\nINNER JOIN lr_Khasra as b ON a.LocationCode=b.LocationCode AND a.KhatiyanNo=b.KhatiyanNo\nINNER JOIN c_lr_Location as d ON a.LocationCode=d.LocationCode\nWHERE (b.Mflag is null or b.mflag='N')\nGROUP BY d.LocationName;\n```";
        }

        if (message.includes('non mutated plots') || message.includes('non-mutated plots') || message.includes('non mutated')) {
            return "📊 **Non Mutated Plots Extraction Guide:**\n\n" +
                   "**Step 1: Extract Non Mutated Plot Numbers**\n" +
                   "```sql\n" +
                   "SELECT a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea\n" +
                   "FROM lr_Khatiyan a\n" +
                   "INNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\n" +
                   "INNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\n" +
                   "WHERE (b.Mflag IS NULL OR b.Mflag = 'N')\n" +
                   "  AND a.LocationCode IN ('440101', '440102') /* Replace with your block codes */\n" +
                   "  AND b.KhasraNumber NOT LIKE '%/%'\n" +
                   "  AND b.KhasraNumber NOT IN (\n" +
                   "      SELECT DISTINCT LEFT(k.KhasraNumber, CHARINDEX('/', k.KhasraNumber) - 1)\n" +
                   "      FROM lr_Khasra k\n" +
                   "      WHERE k.LocationCode IN ('440101', '440102')\n" +
                   "        AND k.KhasraNumber LIKE '%/%'\n" +
                   "  );\n" +
                   "```\n\n" +
                   "**Step 2: Extract Coordinates from Shapefile**\n" +
                   "```\n1. Open the shapefile in QGIS/ArcGIS\n2. Filter by plot numbers from Step 1\n3. Export selected features with geometry\n4. Extract X,Y / Lat-Long\n```\n\n" +
                   "**Step 3: Map Plot Numbers with Coordinates**\n" +
                   "```sql\nSELECT plots.KhasraNumber, plots.OwnerName, plots.TotArea,\n       shape.ShapeGeometry.STX as Longitude, shape.ShapeGeometry.STY as Latitude\nFROM extracted_plots plots\nINNER JOIN block_shapefile shape ON plots.KhasraNumber = shape.KhasraNumber;\n```\n\n" +
                   "**💡 Pro Tips:**\n• Replace `'440101','440102'` with your block codes\n• Excludes mutated plots (those with '/' in KhasraNumber)\n• Use extracted coordinates for mapping";
        }

        // ==================== AGRICULTURE PLOTS ====================
        if (message.includes('agriculture plots') || message.includes('agricultural plots') || message.includes('query for agriculture plots') || (message.includes('agriculture') && message.includes('plot'))) {
            return "🌾 **Query to Get Agriculture Plots:**\n\n```sql\nSELECT\n    a.LocationCode,\n    lgd.DistrictName,\n    d.LocationName,\n    lgd.SubDistrictName,\n    lgd.VillageCode,\n    COUNT(DISTINCT b.KhasraNumber) AS TotalPlots\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b\n    ON a.LocationCode = b.LocationCode\n    AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d\n    ON a.LocationCode = d.LocationCode\nINNER JOIN SC_LGD_MASTER lgd\n    ON CONVERT(NVARCHAR(50), a.LocationCode) = lgd.LocationCode\nWHERE\n    (b.Mflag IS NULL OR b.Mflag = N'N')\n    AND b.LandType IN (\n        N'2132', N'2154', N'2128', N'4002', N'5006',\n        N'9003', N'9005', N'9007', N'9013', N'9015',\n        N'9016', N'9018', N'9020', N'9023',\n        N'10001', N'10002', N'10003',\n        N'11001', N'11002', N'11003', N'11004',\n        N'12001', N'12002', N'12003', N'12004'\n    )\n    AND (a.OwnerName IS NULL OR a.OwnerName NOT LIKE N'%सरकार%')\n    AND (a.CasteCode IS NULL OR (a.CasteCode <> N'1203' AND a.CasteCode NOT LIKE N'40%'))\n    AND lgd.LocationCode <> N'46DA872A4F'\nGROUP BY\n    a.LocationCode,\n    lgd.DistrictName,\n    d.LocationName,\n    lgd.SubDistrictName,\n    lgd.VillageCode\nORDER BY a.LocationCode;\n```\n\n**📋 Query Details:**\n• Agriculture plot counts by LocationCode, District, Sub-District, Village\n• Joins lr_Khatiyan, lr_Khasra, c_lr_Location, SC_LGD_MASTER\n• Filters by agriculture LandType codes\n• Excludes Govt lands (OwnerName 'सरकार', CasteCode '1203'/'40%')\n• Excludes LGD code '46DA872A4F'\n\n**💡 Notes:**\n• Modify the LandType list if your codes differ\n• Add `AND a.LocationCode LIKE '2%'` to scope to a district";
        }

        // ==================== INTACT MOTHER PLOTS ====================
        if (message.includes('intact plots') || message.includes('intact plots for dcs') || message.includes('find intact plots')) {
            return "📊 **Query for Intact Plots (DCS):**\n\n```sql\nWITH AllPlots AS (\n    SELECT OwnerName, FathersName, KhatiyanNo, KhasraNumber, TotArea, LocationCode, LocationName, village_code\n    FROM DCS\n),\nMutatedPlots AS (\n    SELECT KhasraNumber, village_code,\n        CASE WHEN KhasraNumber LIKE '%/%' THEN LEFT(KhasraNumber, CHARINDEX('/', KhasraNumber) - 1) ELSE NULL END as MotherNumber\n    FROM AllPlots WHERE KhasraNumber LIKE '%/%'\n),\nBrokenMothers AS (\n    SELECT DISTINCT MotherNumber as BrokenKhasra, village_code\n    FROM MutatedPlots WHERE MotherNumber IS NOT NULL\n)\nSELECT ap.OwnerName, ap.FathersName, ap.KhatiyanNo, ap.KhasraNumber, ap.TotArea,\n       ap.LocationCode, ap.LocationName, ap.village_code, 'INTACT_MOTHER' as PlotStatus\nFROM AllPlots ap\nWHERE ap.KhasraNumber NOT LIKE '%/%'\n  AND ap.village_code = '260927'\n  AND ap.KhasraNumber NOT IN (SELECT BrokenKhasra FROM BrokenMothers WHERE village_code = ap.village_code)\nORDER BY TRY_CAST(ap.KhasraNumber AS INT);\n```\n\n**💡 Change `village_code` to your target village.**";
        }

        // ==================== AADHAR RECORDS ====================
        if (message.includes('aadhar records') || message.includes('aadhar query') || message.includes('query for aadhar')) {
            return "🆔 **Aadhar Linked Land Records Query**\n\n" +
                   "**📌 QUERY 1: Full Details (Aadhar + Name)**\n" +
                   "```sql\nSELECT DISTINCT a.*, b.*, pi.ContactNo, saa.aadhar, saa.name\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nLEFT JOIN pa_PlotDetails pd ON pd.KhatiyanNo = a.KhatiyanNo\nLEFT JOIN pa_PropertyApplication ppa ON ppa.PropertyApplicationNo = pd.PropertyApplicationNo\nLEFT JOIN pa_Party pp ON pp.PropertyApplicationNo = ppa.PropertyApplicationNo\nLEFT JOIN pa_Individual pi ON pi.PartyNo = pp.PartyNo\nINNER JOIN SC_Aadhar_Agri saa ON pi.ContactNo = saa.phno\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n```\n\n" +
                   "**📌 QUERY 2: Specific Columns (No Aadhar Name)**\n" +
                   "```sql\nSELECT DISTINCT a.*, b.KhasraNumber, b.TotArea, pi.ContactNo, saa.aadhar\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nLEFT JOIN pa_PlotDetails pd ON pd.KhatiyanNo = a.KhatiyanNo\nLEFT JOIN pa_PropertyApplication ppa ON ppa.PropertyApplicationNo = pd.PropertyApplicationNo\nLEFT JOIN pa_Party pp ON pp.PropertyApplicationNo = ppa.PropertyApplicationNo\nLEFT JOIN pa_Individual pi ON pi.PartyNo = pp.PartyNo\nINNER JOIN SC_Aadhar_Agri saa ON pi.ContactNo = saa.phno\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n```\n\n" +
                   "**💡 Notes:**\n• Joins land records with Aadhar data via phone (ContactNo = phno)\n• INNER JOIN → only records with matching phone\n• Change to LEFT JOIN for all land records\n• Aadhar data from SC_Aadhar_Agri";
        }

        if (message.includes('aadhar seeded') || message.includes('query for aadhar seeded') || message.includes('seeded aadhar')) {
            return "🆔 **Query for Aadhar Seeded Records:**\n\n```sql\nSELECT DISTINCT(d.UID), (d.FirstName + ' ' + d.MiddleName + ' ' + d.LastName) AS name, e.KhatiyanNo, d.IndividualNo\nFROM Application AS a\nINNER JOIN pa_PropertyApplication AS b ON a.ApplicationNo = b.ApplicationNo\nINNER JOIN pa_Party AS c ON b.PropertyApplicationNo = c.PropertyApplicationNo\nINNER JOIN pa_Individual AS d ON c.PartyNo = d.PartyNo\nINNER JOIN pa_PlotDetails AS e ON b.PropertyApplicationNo = e.PropertyApplicationNo\nWHERE b.LocationCode LIKE '230%' AND uid <> ' ';\n```\n\n**📋 Details:**\n• Retrieves Aadhar seeded records\n• Shows UID, Full Name, KhatiyanNo, IndividualNo\n• Filters LocationCode starting '230%'\n• Excludes empty UID";
        }

        // ==================== NON MUTATED VERIFICATION ====================
        if (message.includes('non mutated verification') || message.includes('non-mutated verification') || message.includes('verify non mutated')) {
            return "🔍 **Non Mutated Verification Process:**\n\n" +
                   "**Step 1: Extract DCS Relevant Data**\n" +
                   "```sql\nSELECT a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N')\n  AND a.LocationCode IN ('440101', '440102');\n```\n\n" +
                   "**Step 2: Filter KhasraNumber with '/'**\n```\nKeep only records where KhasraNumber contains '/'\n```\n\n" +
                   "**Step 3: Extract Plot Number Before '/'**\n```excel\n=LEFT(A1, FIND(\"/\", A1) - 1)\n```\n\n" +
                   "**Step 4: Copy to Non-Mutated Records**\n```\nPaste extracted numbers beside non-mutated records\n```\n\n" +
                   "**Step 5: Find Common Entries**\n```excel\n=IF(COUNTIF(B:B, A2)>0, \"Common\", \"Unique\")\n```\n\n" +
                   "**Step 6: Verification Rule**\n```\n✅ ALL MUST BE UNIQUE\nIf any shows 'Common' → that plot was mutated\n```";
        }

        // ==================== GOVT LANDS ====================
        if (message.includes('govt lands') || message.includes('government lands') || message.includes('govt land query')) {
            return "🏛️ **Government Lands Acquisition Query:**\n\n```sql\nSELECT\n    PO.OrganizationName AS Buyer,\n    PP.CasteCode,\n    LA.PurposeofAcquisition,\n    PPA.MutationDate,\n    LCD.ChequeAmount,\n    LCD.ChequeNumber,\n    PR.ConsiderationValue AS SaleValue\nFROM la_Land_Acquisition LA\nLEFT JOIN pa_PropertyApplication PPA ON LA.PropertyApplicationNo = PPA.PropertyApplicationNo\nLEFT JOIN pr_PropertyRegistration PR ON PPA.PropertyApplicationNo = PR.PropertyApplicationNo\nLEFT JOIN pa_Party PP ON PPA.PropertyApplicationNo = PP.PropertyApplicationNo\nLEFT JOIN pa_Organization PO ON PP.PartyNo = PO.PartyNo\nLEFT JOIN la_chequedetail LCD ON LA.LandAcquisitionNo = LCD.LandAcquisitionNo\nWHERE PP.CasteCode = '1203';\n```\n\n**📋 Details:**\n• Filters Govt-acquired lands (CasteCode '1203')\n• Shows buyer, purpose, mutation date, cheque & sale value\n\n**💡 Note:** CasteCode '1203' = Government acquisition";
        }

        // ==================== TABLE SCHEMA ====================
        if (message.includes('table schema') || message.includes('query for table schema') || message.includes('schema query') || message.includes('information_schema')) {
            return "📋 **Query for Table Schema:**\n\n```sql\nSELECT\n    COLUMN_NAME,\n    DATA_TYPE,\n    CHARACTER_MAXIMUM_LENGTH,\n    IS_NULLABLE,\n    NUMERIC_PRECISION,\n    NUMERIC_SCALE\nFROM INFORMATION_SCHEMA.COLUMNS\nWHERE TABLE_NAME = 'ur table name'\nORDER BY ORDINAL_POSITION;\n```\n\n**📋 Details:**\n• All columns + properties (type, length, nullability, precision)\n• Replace `'ur table name'` with actual table name\n\n**💡 Example:** `TABLE_NAME = 'lr_Khatiyan'`";
        }

        if (message.includes('dcs') || (message.includes('dec') && message.includes('relevant'))) {
            return "📊 **Query for DCS Data Extraction:**\n\n```sql\nSELECT a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea, a.LocationCode, d.LocationName\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N') AND a.LocationCode IN ();\n```\n\n**💡 Fill `IN (...)` with your LocationCodes.**";
        }

        if (message.includes('plot') && (message.includes('count') || message.includes('number'))) {
            return "📈 **Query for Number of Plots:**\n\n```sql\nSELECT d.LocationName, COUNT(DISTINCT b.KhasraNumber) AS TotalPlots\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N')\nGROUP BY d.LocationName\nORDER BY d.LocationName;\n```";
        }

        if (message.includes('view records') || (message.includes('show') && message.includes('records'))) {
            return "👁️ **Query to View Records:**\n\n```sql\nSELECT *\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON
