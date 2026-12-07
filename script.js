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
                "Naksa Portal Login": "login for naksa portal"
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
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        this.quickBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const message = btn.getAttribute('data-message');
                this.messageInput.value = message;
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
            if (confirm('Are you sure you want to close the chat?')) {
                window.close();
            }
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
            const response = this.getBotResponse(message);
            this.addMessage(response, 'bot');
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
                               text.includes('=') && text.includes('"');

            if (isCodeBlock) {
                messageDiv.innerHTML = `
                    <div class="message-text ${messageClass}" style="font-family: monospace; white-space: pre-wrap; background: #f0f0f0; padding: 12px; border-radius: 6px; border-left: 4px solid #4a90e2;">${this.escapeHtml(text)}</div>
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

        return !defaultResponses.some(defaultResponse =>
            text.includes(defaultResponse) || defaultResponse.includes(text)
        );
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message bot-message';
        typingDiv.innerHTML = `
            <div class="message-text">
                <i class="fas fa-ellipsis-h"></i> Xtron is typing...
            </div>
        `;
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    getBotResponse(userMessage) {
        const message = userMessage.toLowerCase().trim();

        // ==================== NAKSA PORTAL LOGIN ====================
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
            return "📊 **Query for Number of ROR:**\n\n```sql\nSELECT count(distinct a.KhatiyanNo), d.LocationName\nFROM lr_Khatiyan as a \nINNER JOIN lr_Khasra as b ON a.LocationCode=b.LocationCode AND a.KhatiyanNo=b.KhatiyanNo\nINNER JOIN c_lr_Location as d ON a.LocationCode=d.LocationCode\nWHERE (b.Mflag is null or b.mflag='N')\nGROUP BY d.LocationName;\n```";
        }

        // ==================== NON MUTATED PLOTS ====================
        if (message.includes('non mutated plots') || message.includes('non-mutated plots') || message.includes('non mutated')) {
            return "📊 **Non Mutated Plots Extraction Guide:**\n\n" +
                   "**Step 1: Extract Non Mutated Plot Numbers**\n" +
                   "```sql\n" +
                   "SELECT\n" +
                   "    a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea\n" +
                   "FROM lr_Khatiyan a \n" +
                   "INNER JOIN lr_Khasra b \n" +
                   "    ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\n" +
                   "INNER JOIN c_lr_Location d \n" +
                   "    ON a.LocationCode = d.LocationCode\n" +
                   "WHERE (b.Mflag IS NULL OR b.Mflag = 'N') \n" +
                   "    AND a.LocationCode IN ('440101', '440102') /* Replace with your block codes */\n" +
                   "    AND b.KhasraNumber NOT LIKE '%/%'\n" +
                   "    AND b.KhasraNumber NOT IN (\n" +
                   "        SELECT DISTINCT \n" +
                   "            LEFT(k.KhasraNumber, CHARINDEX('/', k.KhasraNumber) - 1)\n" +
                   "        FROM lr_Khasra k\n" +
                   "        WHERE k.LocationCode IN ('440101', '440102') /* Replace with your block codes */\n" +
                   "            AND k.KhasraNumber LIKE '%/%'\n" +
                   "    );\n" +
                   "```\n\n" +
                   "**Step 2: Extract Coordinates from Shapefile**\n" +
                   "```\n" +
                   "1. Open the shapefile for the same block in QGIS/ArcGIS\n" +
                   "2. Use the plot numbers from Step 1 as a filter\n" +
                   "3. Export the selected features with their geometry\n" +
                   "4. Extract coordinates (X,Y or Lat/Long) from the geometry\n" +
                   "```\n\n" +
                   "**Step 3: Map Plot Numbers with Coordinates**\n" +
                   "```sql\n" +
                   "-- Create a mapping table or use Excel to join:\n" +
                   "-- | KhasraNumber | OwnerName | TotArea | X_Coord | Y_Coord |\n" +
                   "-- \n" +
                   "-- For SQL Server with spatial data:\n" +
                   "SELECT \n" +
                   "    plots.KhasraNumber,\n" +
                   "    plots.OwnerName,\n" +
                   "    plots.TotArea,\n" +
                   "    shape.ShapeGeometry.STX as Longitude,\n" +
                   "    shape.ShapeGeometry.STY as Latitude\n" +
                   "FROM extracted_plots plots\n" +
                   "INNER JOIN block_shapefile shape\n" +
                   "    ON plots.KhasraNumber = shape.KhasraNumber;\n" +
                   "```\n\n" +
                   "**💡 Pro Tips:**\n" +
                   "• Replace `'440101', '440102'` with your actual block LocationCode(s)\n" +
                   "• The query excludes mutated plots (those with '/' in KhasraNumber)\n" +
                   "• Use the extracted coordinates for mapping or further analysis";
        }

        // ==================== AGRICULTURE PLOTS ====================
        if (message.includes('agriculture plots') || message.includes('agricultural plots') || message.includes('query for agriculture plots') || (message.includes('agriculture') && message.includes('plot'))) {
            return "🌾 **Query to Get Agriculture Plots:**\n\n```sql\nSELECT\n    a.LocationCode,\n    lgd.DistrictName,\n    d.LocationName,\n    lgd.SubDistrictName,\n    lgd.VillageCode,\n    COUNT(DISTINCT b.KhasraNumber) AS TotalPlots\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b\n    ON a.LocationCode = b.LocationCode\n    AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d\n    ON a.LocationCode = d.LocationCode\nINNER JOIN SC_LGD_MASTER lgd\n    ON CONVERT(NVARCHAR(50), a.LocationCode) = lgd.LocationCode\nWHERE\n    (b.Mflag IS NULL OR b.Mflag = N'N')\n    AND b.LandType IN (\n        N'2132', N'2154', N'2128', N'4002', N'5006',\n        N'9003', N'9005', N'9007', N'9013', N'9015',\n        N'9016', N'9018', N'9020', N'9023',\n        N'10001', N'10002', N'10003',\n        N'11001', N'11002', N'11003', N'11004',\n        N'12001', N'12002', N'12003', N'12004'\n    )\n    AND (\n        a.OwnerName IS NULL\n        OR a.OwnerName NOT LIKE N'%सरकार%'\n    )\n    AND (\n        a.CasteCode IS NULL\n        OR (\n            a.CasteCode <> N'1203'\n            AND a.CasteCode NOT LIKE N'40%'\n        )\n    )\n    AND lgd.LocationCode <> N'46DA872A4F'\nGROUP BY\n    a.LocationCode,\n    lgd.DistrictName,\n    d.LocationName,\n    lgd.SubDistrictName,\n    lgd.VillageCode\nORDER BY\n    a.LocationCode;\n```\n\n**📋 Query Details:**\n• Retrieves agriculture plot counts grouped by LocationCode, District, Sub-District, and Village\n• Joins `lr_Khatiyan`, `lr_Khasra`, `c_lr_Location`, and `SC_LGD_MASTER` for full LGD hierarchy\n• Filters by a specific set of agriculture `LandType` codes\n• Excludes Government lands (OwnerName containing 'सरकार' and CasteCode '1203' / '40%')\n• Excludes records with `Mflag` other than NULL/'N' (deleted/flagged plots)\n• Excludes the special LGD code `46DA872A4F`\n\n**💡 Notes:**\n• `COUNT(DISTINCT b.KhasraNumber)` ensures unique plot count per village\n• Modify the `LandType IN (...)` list if your agriculture codes differ\n• Add `AND a.LocationCode LIKE '2%'` to scope to a specific district/block";
        }

        // ==================== INTACT MOTHER PLOTS ====================
        if (message.includes('intact plots') || message.includes('intact plots for dcs') || message.includes('find intact plots')) {
            return "📊 **Query for Intact Plots (DCS):**\n\n```sql\nWITH AllPlots AS (\n    SELECT \n        OwnerName,\n        FathersName,\n        KhatiyanNo,\n        KhasraNumber,\n        TotArea,\n        LocationCode,\n        LocationName,\n        village_code\n    FROM DCS\n),\nMutatedPlots AS (\n    SELECT \n        KhasraNumber,\n        village_code,\n        CASE \n            WHEN KhasraNumber LIKE '%/%' \n            THEN LEFT(KhasraNumber, CHARINDEX('/', KhasraNumber) - 1)\n            ELSE NULL\n        END as MotherNumber\n    FROM AllPlots\n    WHERE KhasraNumber LIKE '%/%'\n),\nBrokenMothers AS (\n    SELECT DISTINCT\n        MotherNumber as BrokenKhasra,\n        village_code\n    FROM MutatedPlots\n    WHERE MotherNumber IS NOT NULL\n)\nSELECT \n    ap.OwnerName,\n    ap.FathersName,\n    ap.KhatiyanNo,\n    ap.KhasraNumber,\n    ap.TotArea,\n    ap.LocationCode,\n    ap.LocationName,\n    ap.village_code,\n    'INTACT_MOTHER' as PlotStatus\nFROM AllPlots ap\nWHERE ap.KhasraNumber NOT LIKE '%/%'\n  AND ap.village_code = '260927'\n  AND ap.KhasraNumber NOT IN (\n        SELECT BrokenKhasra \n        FROM BrokenMothers \n        WHERE village_code = ap.village_code\n    )\nORDER BY TRY_CAST(ap.KhasraNumber AS INT);\n```\n\n**Alternate Query:**\n\n```sql\nWITH AllPlots AS (\n    SELECT \n        OwnerName,\n        FathersName,\n        KhatiyanNo,\n        KhasraNumber,\n        TotArea,\n        LocationCode,\n        LocationName,\n        village_code\n    FROM DCS\n),\nMutatedPlots AS (\n    SELECT \n        KhasraNumber,\n        village_code,\n        CASE \n            WHEN KhasraNumber LIKE '%/%' \n            THEN LEFT(KhasraNumber, CHARINDEX('/', KhasraNumber) - 1)\n            ELSE NULL\n        END as MotherNumber\n    FROM AllPlots\n    WHERE KhasraNumber LIKE '%/%'\n),\nBrokenMothers AS (\n    SELECT DISTINCT\n        MotherNumber as BrokenKhasra,\n        village_code\n    FROM MutatedPlots\n    WHERE MotherNumber IS NOT NULL\n)\nSELECT \n    ap.OwnerName,\n    ap.FathersName,\n    ap.KhatiyanNo,\n    ap.KhasraNumber,\n    ap.TotArea,\n    ap.LocationCode,\n    ap.LocationName,\n    ap.village_code,\n    'INTACT_MOTHER' as PlotStatus\nFROM AllPlots ap\nWHERE ap.KhasraNumber NOT LIKE '%/%'\n  AND ap.village_code = '260970'\n  AND ap.KhasraNumber NOT IN (\n        SELECT BrokenKhasra \n        FROM BrokenMothers \n        WHERE village_code = ap.village_code\n    )\nORDER BY CAST(ap.KhasraNumber AS INT);\n```";
        }

        // ==================== AADHAR RECORDS QUERY ====================
        if (message.includes('aadhar records') || message.includes('aadhar query') || message.includes('query for aadhar')) {
            return "🆔 **Aadhar Linked Land Records Query**\n\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "**📌 QUERY 1: Full Details (All Columns + Aadhar with Name)**\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "```sql\n" +
                   "SELECT DISTINCT\n" +
                   "    a.*,           -- All columns from lr_Khatiyan\n" +
                   "    b.*,           -- All columns from lr_Khasra\n" +
                   "    pi.ContactNo,  -- Phone number\n" +
                   "    saa.aadhar,    -- Aadhar number from Aadhar table\n" +
                   "    saa.name       -- Name in English from Aadhar table\n" +
                   "FROM lr_Khatiyan a \n" +
                   "INNER JOIN lr_Khasra b \n" +
                   "    ON a.LocationCode = b.LocationCode \n" +
                   "    AND a.KhatiyanNo = b.KhatiyanNo\n" +
                   "LEFT JOIN pa_PlotDetails pd\n" +
                   "    ON pd.KhatiyanNo = a.KhatiyanNo\n" +
                   "LEFT JOIN pa_PropertyApplication ppa\n" +
                   "    ON ppa.PropertyApplicationNo = pd.PropertyApplicationNo\n" +
                   "LEFT JOIN pa_Party pp\n" +
                   "    ON pp.PropertyApplicationNo = ppa.PropertyApplicationNo\n" +
                   "LEFT JOIN pa_Individual pi\n" +
                   "    ON pi.PartyNo = pp.PartyNo\n" +
                   "INNER JOIN SC_Aadhar_Agri saa   -- Use INNER if you only want records with phone match\n" +
                   "    ON pi.ContactNo = saa.phno   -- Joining on phone number!\n" +
                   "WHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n" +
                   "```\n\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "**📌 QUERY 2: Specific Columns (Aadhar Only - No Name)**\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "```sql\n" +
                   "SELECT DISTINCT\n" +
                   "    a.*,                        -- All columns from lr_Khatiyan\n" +
                   "    b.KhasraNumber,             -- Khasra number only\n" +
                   "    b.TotArea,                  -- Total area from lr_Khasra\n" +
                   "    -- Add any other specific columns from lr_Khasra you need:\n" +
                   "    -- b.KhasraType,\n" +
                   "    -- b.LandUse,\n" +
                   "    -- etc.\n" +
                   "    pi.ContactNo,               -- Phone number\n" +
                   "    saa.aadhar                  -- Aadhar number from Aadhar table only\n" +
                   "    -- saa.name removed as requested\n" +
                   "FROM lr_Khatiyan a \n" +
                   "INNER JOIN lr_Khasra b \n" +
                   "    ON a.LocationCode = b.LocationCode \n" +
                   "    AND a.KhatiyanNo = b.KhatiyanNo\n" +
                   "LEFT JOIN pa_PlotDetails pd\n" +
                   "    ON pd.KhatiyanNo = a.KhatiyanNo\n" +
                   "LEFT JOIN pa_PropertyApplication ppa\n" +
                   "    ON ppa.PropertyApplicationNo = pd.PropertyApplicationNo\n" +
                   "LEFT JOIN pa_Party pp\n" +
                   "    ON pp.PropertyApplicationNo = ppa.PropertyApplicationNo\n" +
                   "LEFT JOIN pa_Individual pi\n" +
                   "    ON pi.PartyNo = pp.PartyNo\n" +
                   "INNER JOIN SC_Aadhar_Agri saa\n" +
                   "    ON pi.ContactNo = saa.phno\n" +
                   "WHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n" +
                   "```\n\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                   "**📋 QUERY DETAILS & DIFFERENCES**\n" +
                   "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                   "| Feature | Query 1 | Query 2 |\n" +
                   "|---------|---------|---------|\n" +
                   "| lr_Khatiyan columns | All (a.*) | All (a.*) |\n" +
                   "| lr_Khasra columns | All (b.*) | Only KhasraNumber, TotArea |\n" +
                   "| Aadhar number | ✓ Included | ✓ Included |\n" +
                   "| Aadhar name | ✓ Included | ✗ Not included |\n" +
                   "| Contact number | ✓ Included | ✓ Included |\n\n" +
                   "**💡 NOTES:**\n" +
                   "• Both queries join land records with Aadhar data via phone number (ContactNo = phno)\n" +
                   "• Uses INNER JOIN - only returns records with matching phone numbers\n" +
                   "• Change to LEFT JOIN if you want all land records regardless of Aadhar match\n" +
                   "• DISTINCT prevents duplicate rows from multiple joins\n" +
                   "• Aadhar data comes from SC_Aadhar_Agri table\n" +
                   "• Query 2 is more efficient if you don't need all Khasra columns or Aadhar names";
        }

        // ==================== AADHAR SEEDED QUERY ====================
        if (message.includes('aadhar seeded') || message.includes('query for aadhar seeded') || message.includes('seeded aadhar')) {
            return "🆔 **Query for Aadhar Seeded Records:**\n\n```sql\nSELECT DISTINCT( d.UID ), (d.FirstName + ' ' + d.MiddleName + ' ' + d.LastName) AS name, e.KhatiyanNo, d.IndividualNo\nFROM Application AS a \nINNER JOIN pa_PropertyApplication AS b ON a.ApplicationNo = b.ApplicationNo\nINNER JOIN pa_Party AS c ON b.PropertyApplicationNo = c.PropertyApplicationNo\nINNER JOIN pa_Individual AS d ON c.PartyNo = d.PartyNo\nINNER JOIN pa_PlotDetails AS e ON b.PropertyApplicationNo = e.PropertyApplicationNo\nWHERE b.LocationCode LIKE '230%' AND uid <> ' ';\n```\n\n**📋 Query Details:**\n• Retrieves Aadhar seeded records\n• Shows UID (Aadhar number), Full Name, KhatiyanNo, and IndividualNo\n• Filters for LocationCode starting with '230%'\n• Excludes empty UID values\n• Joins Application, PropertyApplication, Party, Individual, and PlotDetails tables";
        }

        // ==================== NON MUTATED VERIFICATION ====================
        if (message.includes('non mutated verification') || message.includes('non-mutated verification') || message.includes('verify non mutated')) {
            return "🔍 **Non Mutated Verification Process:**\n\n" +
                   "**Step 1: Extract DCS Relevant Data**\n" +
                   "```sql\n" +
                   "SELECT\n" +
                   "    a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea\n" +
                   "FROM lr_Khatiyan a \n" +
                   "INNER JOIN lr_Khasra b \n" +
                   "    ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\n" +
                   "INNER JOIN c_lr_Location d \n" +
                   "    ON a.LocationCode = d.LocationCode\n" +
                   "WHERE (b.Mflag IS NULL OR b.Mflag = 'N') \n" +
                   "    AND a.LocationCode IN ('440101', '440102'); /* Replace with your block codes */\n" +
                   "```\n\n" +
                   "**Step 2: Filter and Extract Plot Numbers with '/'**\n" +
                   "```\n" +
                   "1. From the extracted data, filter KhasraNumber column\n" +
                   "2. Keep only records where KhasraNumber contains '/'\n" +
                   "3. Copy these plot numbers to a new column/sheet\n" +
                   "```\n\n" +
                   "**Step 3: Extract Plot Number Before '/' Using Excel Formula**\n" +
                   "```excel\n" +
                   "=LEFT(A1, FIND(\"/\", A1) - 1)\n" +
                   "```\n" +
                   "*Where A1 contains the KhasraNumber with '/' (e.g., '123/456' becomes '123')*\n\n" +
                   "**Step 4: Copy Column to Non Mutated Records**\n" +
                   "```\n" +
                   "1. Copy the extracted numbers from Step 3\n" +
                   "2. Paste them into a new column next to your non-mutated records\n" +
                   "3. Ensure both datasets are in the same worksheet for comparison\n" +
                   "```\n\n" +
                   "**Step 5: Find Common Entries Between Both Datasets**\n" +
                   "```excel\n" +
                   "=IF(COUNTIF(B:B, A2)>0, \"Common\", \"Unique\")\n" +
                   "```\n" +
                   "*Where:\n" +
                   "   - Column A contains non-mutated plot numbers\n" +
                   "   - Column B contains extracted plot numbers from Step 3\n" +
                   "   - 'Common' = Plot number exists in both datasets\n" +
                   "   - 'Unique' = Plot number only in non-mutated records*\n\n" +
                   "**Step 6: Verification Rule**\n" +
                   "```\n" +
                   "✅ ALL MUST BE UNIQUE\n" +
                   "\n" +
                   "Expected Result:\n" +
                   "• Every non-mutated plot number should show 'Unique'\n" +
                   "• If any shows 'Common', that plot has been mutated and shouldn't be in non-mutated list\n" +
                   "• This confirms your non-mutated records are correctly identified\n" +
                   "```\n\n" +
                   "**📋 Quick Excel Setup Guide:**\n" +
                   "| Column A (Non-Mutated) | Column B (From Step 3) | Column C (Verification) |\n" +
                   "|------------------------|------------------------|-------------------------|\n" +
                   "| 123 | 45 | =IF(COUNTIF(B:B, A2)>0, \"Common\", \"Unique\") |\n" +
                   "| 456 | 67 | =IF(COUNTIF(B:B, A3)>0, \"Common\", \"Unique\") |\n" +
                   "| 789 | 89 | =IF(COUNTIF(B:B, A4)>0, \"Common\", \"Unique\") |\n\n" +
                   "**⚠️ Important:**\n" +
                   "• All non-mutated plot numbers should return 'Unique'\n" +
                   "• If any return 'Common', those plots have been mutated and need to be removed from non-mutated list\n" +
                   "• This ensures data integrity between mutated and non-mutated records";
        }

        // ==================== GOVT LANDS QUERY ====================
        if (message.includes('govt lands') || message.includes('government lands') || message.includes('govt land query')) {
            return "🏛️ **Government Lands Acquisition Query:**\n\n```sql\nSELECT  \n    PO.OrganizationName AS Buyer,\n    PP.CasteCode,\n    LA.PurposeofAcquisition,\n    PPA.MutationDate,\n    LCD.ChequeAmount,\n    LCD.ChequeNumber,\n    PR.ConsiderationValue AS SaleValue\nFROM la_Land_Acquisition LA\nLEFT JOIN pa_PropertyApplication PPA\n    ON LA.PropertyApplicationNo = PPA.PropertyApplicationNo\nLEFT JOIN pr_PropertyRegistration PR\n    ON PPA.PropertyApplicationNo = PR.PropertyApplicationNo\nLEFT JOIN pa_Party PP\n    ON PPA.PropertyApplicationNo = PP.Property
