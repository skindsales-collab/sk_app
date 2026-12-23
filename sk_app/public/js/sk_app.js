/* SK App phone screens. Talks only to sk_app.api.* with the user's own ERPNext session. */
(function () {
	const root = document.getElementById("sk-app");
	const CSRF = root.dataset.csrf;
	// SK 26-Oct: after a deploy an open app kept the old screens; Home now reloads itself once a new version is live
	const LOADED_V = ((document.currentScript && document.currentScript.src) || "").split("v=")[1] || "";
	function reloadIfNew(h) {
		if (h && h.v && LOADED_V && h.v !== LOADED_V && !state.viewAs && state.view === "home" && !document.querySelector(".sk-sheet")) {
			location.reload();
			return true;
		}
		return false;
	}
	let state = { lang: "English", home: null, card: null, view: "home" };

	const T = {
		English: {
			my_day: "My Day", my_leads: "My Leads", my_deals: "My Deals", my_kpi: "My Score",
			work_book: "Work Book", dsi: "DSI", problem: "Problem / Suggestion", job_cards: "Job Cards",
			inspections: "Inspections", stock_alerts: "Stock Alerts", material_requests: "Material Requests",
			invoice_photo: "Invoice Photo", collections: "Collections", team_scorecards: "Team Scores",
			site_checklist: "Site Checklist", sc_deal: "Which deal?", sc_note: "Anything else seen on site", sc_yes: "Yes", sc_no: "No", sc_fill: "Answer every point and add a site photo", sc_none: "No open deal. Add the lead first.", ceo_view: "CEO View",
			now: "What to do now", start: "Start", done: "Done", more_time: "Need more time",
			trouble: "Problem", refresh: "New card", back: "Back", save: "Save", speak: "Speak",
			photo: "Photo", saved: "Saved", soon: "Coming in a later phase. Use ERPNext for now:",
			open_erp: "Open in ERPNext", nothing: "Nothing open. Well done!",
			dsi_q: "What small improvement did you make today?", before: "Before", after: "After",
			dsi_saved_q: "What did it save?", sv_Time: "⏱ Time", sv_Cost: "₹ Cost", sv_Quality: "✅ Quality", sv_Safety: "🦺 Safety",
			sv_Customer: "🤝 Customer", dsi_value: "Minutes or Rs saved", dsi_pick_type: "Please choose what it saved",
			dsi_need_value: "Please give the minutes or Rs saved", dsi_problem: "Is it a problem, not an improvement?", dsi_this_month: "DSI this month",
			work_q: "What did you do?", extra: "Extra work", problem_q: "What is the problem?",
			score: "Score this month", target: "Target", actual: "Actual", not_live: "not live yet",
			lang: "मराठी", leads: "Leads", deals: "Deals", due: "due", min: "min",
			follow_up: "Follow-up", new_lead: "New Lead", training: "Training", day_report: "Day Report",
			team_reports: "Team Reports", overdue: "Overdue",
			t480_today: "Today", t480_plan: "Today's plan (420 min)", t480_score: "Score", t480_tap: "Tap work ERPNext cannot see", t480_acts: "Counted from ERPNext today",
			tr_reports: "Reports", tr_time: "Time", t480_thumb: "Thumb", t480_gap: "Gap", t480_ai: "AI action", t480_trend: "Average minutes, last 7 days",
			t480_move: "Move", t480_free: "free min", t480_records: "Records of the day", t480_presence: "Presence: thumb vs minutes", t480_none: "No minutes yet",
			t480_late: "days late", t480_moved: "Moved to", t480_from: "From", t480_under: "under 50%", t480_my_trend: "Minutes, last 7 days", t480_plan_short: "Plan", new_badge: "No call yet", next: "Next", last: "Last",
			call: "Call", whatsapp: "WhatsApp", email: "Email", status: "Status", notes: "Notes", add_note: "Add note",
			note_q: "Note (type, speak or photo)", files: "Files & drawings", attach: "Attach photo / file",
			tasks: "CRM tasks", calls: "Calls", quotations: "Quotations", sales_orders: "Sales Orders",
			pdf: "PDF", send_customer: "Send on WhatsApp", share_pdf: "Share PDF", send_to: "Send to WhatsApp number",
			send: "Send", what_happened: "What happened?", skip: "Skip", open_crm: "Open in CRM",
			card_photo: "Photo: card, enquiry, drawing, spec or screenshot", reading: "Reading photo…", read_ok: "Filled from photo. Please check.",
			read_none: "Could not read. Please type.", cust_name: "Customer name", company: "Company", mobile: "Mobile",
			source: "Source", segment: "Segment", requirement: "Requirement", lesson_done: "I have done this lesson",
			done_tick: "Done", new_files: "New files on your leads", report_q: "What work did you do today?",
			problems_q: "Problems / help needed", plan_q: "Plan for tomorrow", captured: "Captured by the app today",
			cards_done: "Cards done", calls_made: "Calls", talk_minutes: "Talk min", missed_calls: "Missed", notes_added: "Notes", leads_created: "New leads",
			work_entries: "Work Book", dsi_done: "DSI", kpi_score: "Month score", send_report: "Send Day Report",
			report_sent: "Day Report sent", report_due: "Send today's Day Report", history: "Last 14 days",
			sent_of: "sent", not_sent: "Not sent", on_time: "on time", late: "late", rating: "Rating",
			comment: "Comment", save_review: "Save review", none: "None", new_drawing: "New drawing to send",
			correction: "Drawing correction", correction_q: "What should change? (type or speak)",
			correction_photo: "Photo / screenshot with marks (optional)", send_correction: "Send correction to design",
			correction_sent: "Sent to design. You will get the new drawing here.", design_status: "Design",
			self: "Self", customer: "Customer", no_number: "No number saved. Please type it.",
			calendar: "My Calendar", cal_today: "Today", cal_week: "My Week", cal_month: "My Month", done_today: "Done today",
			plan: "Plan", now_word: "NOW", later: "Does not fit today", tomorrow: "Work day is over: for tomorrow", week: "Week", orders: "Orders", order: "Order",
			open_items: "items", company_dates: "Company dates", done_word: "Done", due_overdue: "Due / overdue",
			tap_day: "Tap a day to see it.", d_Mon: "Mon", d_Tue: "Tue", d_Wed: "Wed", d_Thu: "Thu", d_Fri: "Fri", d_Sat: "Sat", d_Sun: "Sun",
			listening: "Listening… speak now. Tap the red mic to stop.", mic_blocked: "Microphone is blocked. Tap the 🔒 lock next to the address, then Permissions → Microphone → Allow.",
			mic_network: "Voice needs internet. Check mobile data and try again.", mic_nospeech: "Did not hear anything. Tap 🎤, wait for red, then speak.",
			mic_nomic: "No microphone found on this phone.", mic_unsupported: "Voice does not work in this browser. Use Chrome, or the mic on the keyboard.",
			mail: "Mail", reminders: "Reminders", library: "Company & Products",
			reminder: "Reminder", what_remind: "What to do (type or speak)", date: "Date", time: "Time", repeat: "Repeat",
			no_repeat: "Once", daily: "Every day", weekly: "Every week", monthly: "Every month", for_whom: "For",
			me: "Me", set_reminder: "Set reminder", snooze: "In 10 min", upcoming: "Next 7 days",
			talk_time: "Talk time", talk_min: "Talk time (minutes)", today: "Today", this_week: "This week", calls_n: "calls",
			talked: "talked", missed: "missed / no answer", add_call: "Add a call", incoming: "Customer called", outgoing: "I called", pick_customer: "Customer",
			team_talk: "Team talk time", locked: "Phase 2 (paid) - not active", rec_locked: "Automatic call recording",
			wa_locked: "WhatsApp messages inside the app (Business API)", any_number: "Send to any number", message: "Message",
			search: "Search", templates: "Ready messages", open_chat: "Open chat",
			mail_not_ready: "Company email is not connected to ERPNext yet. Ask the admin to add the Email Account (free). Until then ✉️ opens your phone's mail app.",
			to: "To", subject: "Subject", attach_files: "Attach", send_mail: "Send email", mail_sent: "Email sent", emails: "Emails",
			cat_Company: "Company", cat_Product: "Products", "cat_Customer FAQ": "FAQ", "cat_Message Template": "Messages", "cat_Sales Manual": "Sales Manual",
			open: "Open", copy: "Copy", copied: "Copied", all: "All",
			my_function: "My function", app_usage: "App usage", faq: "FAQ", team: "Team", read_pages: "Read the manual pages",
			check: "Lesson check", check_answers: "Check my answers", passed: "Passed", try_again: "Not yet. Read again and try.",
			lessons_done: "lessons done", photo_reading: "Reading the card on the phone… (first time takes a minute)",
		},
		Marathi: {
			my_day: "माझा दिवस", my_leads: "माझे लीड", my_deals: "माझे डील", my_kpi: "माझा स्कोअर",
			work_book: "कामाची वही", dsi: "DSI", problem: "समस्या / सूचना", job_cards: "जॉब कार्ड",
			inspections: "तपासणी", stock_alerts: "स्टॉक सूचना", material_requests: "मटेरियल मागणी",
			invoice_photo: "बिलाचा फोटो", collections: "वसुली", team_scorecards: "टीम स्कोअर",
			site_checklist: "साईट चेकलिस्ट", sc_deal: "कोणते डील?", sc_note: "साईटवर आणखी काय दिसले", sc_yes: "हो", sc_no: "नाही", sc_fill: "प्रत्येक मुद्द्याचे उत्तर द्या आणि साईट फोटो जोडा", sc_none: "उघडे डील नाही. आधी लीड टाका.", ceo_view: "CEO दृश्य",
			now: "आता काय करायचे", start: "सुरू", done: "झाले", more_time: "अजून वेळ हवा",
			trouble: "अडचण", refresh: "नवीन कार्ड", back: "मागे", save: "जतन करा", speak: "बोला",
			photo: "फोटो", saved: "जतन झाले", soon: "हे पुढच्या टप्प्यात येईल. सध्या ERPNext वापरा:",
			open_erp: "ERPNext मध्ये उघडा", nothing: "काही काम उघडे नाही. छान!",
			dsi_q: "आज तुम्ही कोणती छोटी सुधारणा केली?", before: "आधी", after: "नंतर",
			dsi_saved_q: "यामुळे काय वाचले?", sv_Time: "⏱ वेळ", sv_Cost: "₹ खर्च", sv_Quality: "✅ गुणवत्ता", sv_Safety: "🦺 सुरक्षा",
			sv_Customer: "🤝 ग्राहक", dsi_value: "किती मिनिटे किंवा रुपये वाचले", dsi_pick_type: "काय वाचले ते निवडा",
			dsi_need_value: "किती मिनिटे किंवा रुपये वाचले ते लिहा", dsi_problem: "ही सुधारणा नसून समस्या आहे का?", dsi_this_month: "या महिन्यातील DSI",
			work_q: "तुम्ही काय काम केले?", extra: "जादा काम", problem_q: "समस्या काय आहे?",
			score: "या महिन्याचा स्कोअर", target: "लक्ष्य", actual: "प्रत्यक्ष", not_live: "अजून सुरू नाही",
			lang: "English", leads: "लीड", deals: "डील", due: "मुदत", min: "मिनिटे",
			follow_up: "फॉलो-अप", new_lead: "नवीन लीड", training: "प्रशिक्षण", day_report: "दिवसाचा अहवाल",
			team_reports: "टीम अहवाल", overdue: "उशीर",
			t480_today: "आज", t480_plan: "आजचा प्लॅन (४२० मि.)", t480_score: "गुण", t480_tap: "ERPNext मध्ये न दिसणारे काम टॅप करा", t480_acts: "आज ERPNext मधून मोजले",
			tr_reports: "अहवाल", tr_time: "वेळ", t480_thumb: "थंब", t480_gap: "कमतरता", t480_ai: "AI कृती", t480_trend: "सरासरी मिनिटे, मागील ७ दिवस",
			t480_move: "हलवा", t480_free: "मोकळी मि.", t480_records: "दिवसाच्या नोंदी", t480_presence: "हजेरी: थंब विरुद्ध मिनिटे", t480_none: "अजून मिनिटे नाहीत",
			t480_late: "दिवस उशीर", t480_moved: "याच्याकडे हलवले", t480_from: "कडून", t480_under: "५०% पेक्षा कमी", t480_my_trend: "मिनिटे, मागील ७ दिवस", t480_plan_short: "प्लॅन", new_badge: "अजून कॉल नाही", next: "पुढे", last: "शेवटचे",
			call: "कॉल", whatsapp: "WhatsApp", email: "ईमेल", status: "स्थिती", notes: "नोंदी", add_note: "नोंद जोडा",
			note_q: "नोंद (टाईप, बोला किंवा फोटो)", files: "फाईल्स आणि ड्रॉइंग", attach: "फोटो / फाईल जोडा",
			tasks: "CRM कामे", calls: "कॉल", quotations: "कोटेशन", sales_orders: "सेल्स ऑर्डर",
			pdf: "PDF", send_customer: "WhatsApp वर पाठवा", share_pdf: "PDF शेअर करा", send_to: "WhatsApp नंबरवर पाठवा",
			send: "पाठवा", what_happened: "काय झाले?", skip: "वगळा", open_crm: "CRM मध्ये उघडा",
			card_photo: "फोटो: कार्ड, चौकशी, ड्रॉइंग, स्पेसिफिकेशन किंवा स्क्रीनशॉट", reading: "फोटो वाचत आहे…", read_ok: "फोटोवरून भरले. कृपया तपासा.",
			read_none: "वाचता आले नाही. कृपया टाईप करा.", cust_name: "ग्राहकाचे नाव", company: "कंपनी", mobile: "मोबाईल",
			source: "स्रोत", segment: "विभाग", requirement: "गरज", lesson_done: "मी हा धडा पूर्ण केला",
			done_tick: "पूर्ण", new_files: "तुमच्या लीडवर नवीन फाईल्स", report_q: "आज तुम्ही कोणते काम केले?",
			problems_q: "अडचणी / मदत हवी", plan_q: "उद्याचे नियोजन", captured: "आज ॲपने नोंदवलेले",
			cards_done: "कार्ड पूर्ण", calls_made: "कॉल", talk_minutes: "बोलणे मिनिटे", missed_calls: "मिस कॉल", notes_added: "नोंदी", leads_created: "नवीन लीड",
			work_entries: "कामाची वही", dsi_done: "DSI", kpi_score: "महिन्याचा स्कोअर", send_report: "अहवाल पाठवा",
			report_sent: "दिवसाचा अहवाल पाठवला", report_due: "आजचा दिवसाचा अहवाल पाठवा", history: "मागील 14 दिवस",
			sent_of: "पाठवले", not_sent: "पाठवला नाही", on_time: "वेळेवर", late: "उशिरा", rating: "रेटिंग",
			comment: "टिप्पणी", save_review: "रिव्ह्यू जतन करा", none: "काही नाही", new_drawing: "पाठवायचे नवीन ड्रॉइंग",
			correction: "ड्रॉइंग दुरुस्ती", correction_q: "काय बदलायचे? (टाईप करा किंवा बोला)",
			correction_photo: "खुणा केलेला फोटो / स्क्रीनशॉट (ऐच्छिक)", send_correction: "दुरुस्ती डिझाईनला पाठवा",
			correction_sent: "डिझाईनला पाठवले. नवीन ड्रॉइंग इथेच मिळेल.", design_status: "डिझाईन",
			self: "स्वतः", customer: "ग्राहक", no_number: "नंबर नाही. कृपया टाईप करा.",
			calendar: "माझे कॅलेंडर", cal_today: "आज", cal_week: "माझा आठवडा", cal_month: "माझा महिना", done_today: "आज झालेले",
			plan: "नियोजन", now_word: "आता", later: "आज बसत नाही", tomorrow: "आजचा दिवस संपला: उद्यासाठी", week: "आठवडा", orders: "ऑर्डर", order: "ऑर्डर",
			open_items: "कामे", company_dates: "कंपनी तारखा", done_word: "झाले", due_overdue: "मुदत / उशीर",
			tap_day: "दिवस पाहण्यासाठी दाबा.", d_Mon: "सोम", d_Tue: "मंगळ", d_Wed: "बुध", d_Thu: "गुरु", d_Fri: "शुक्र", d_Sat: "शनि", d_Sun: "रवि",
			listening: "ऐकत आहे… आता बोला. थांबवण्यासाठी लाल माईक दाबा.", mic_blocked: "माईक बंद आहे. पत्त्याशेजारील 🔒 दाबा, मग Permissions → Microphone → Allow.",
			mic_network: "आवाजासाठी इंटरनेट हवे. मोबाईल डेटा तपासा आणि पुन्हा करा.", mic_nospeech: "काही ऐकू आले नाही. 🎤 दाबा, लाल झाल्यावर बोला.",
			mic_nomic: "या फोनवर माईक सापडला नाही.", mic_unsupported: "या ब्राउजरमध्ये आवाज चालत नाही. Chrome वापरा, किंवा कीबोर्डवरील माईक.",
			mail: "मेल", reminders: "आठवणी", library: "कंपनी व उत्पादने",
			reminder: "आठवण", what_remind: "काय करायचे (टाईप करा किंवा बोला)", date: "तारीख", time: "वेळ", repeat: "पुन्हा",
			no_repeat: "एकदाच", daily: "रोज", weekly: "दर आठवड्याला", monthly: "दर महिन्याला", for_whom: "कोणासाठी",
			me: "मी", set_reminder: "आठवण लावा", snooze: "10 मिनिटांनी", upcoming: "पुढील 7 दिवस",
			talk_time: "बोलण्याचा वेळ", talk_min: "बोलण्याचा वेळ (मिनिटे)", today: "आज", this_week: "हा आठवडा", calls_n: "कॉल",
			talked: "बोलणे झाले", missed: "मिस / उत्तर नाही", add_call: "कॉल नोंदवा", incoming: "ग्राहकाने कॉल केला", outgoing: "मी कॉल केला", pick_customer: "ग्राहक",
			team_talk: "टीमचा बोलण्याचा वेळ", locked: "टप्पा 2 (सशुल्क) - सुरू नाही", rec_locked: "आपोआप कॉल रेकॉर्डिंग",
			wa_locked: "ॲपमध्ये WhatsApp मेसेज (Business API)", any_number: "कोणत्याही नंबरवर पाठवा", message: "मेसेज",
			search: "शोधा", templates: "तयार मेसेज", open_chat: "चॅट उघडा",
			mail_not_ready: "कंपनी ईमेल अजून ERPNext ला जोडलेला नाही. ॲडमिनला Email Account जोडायला सांगा (मोफत). तोपर्यंत ✉️ फोनचे मेल ॲप उघडते.",
			to: "कोणाला", subject: "विषय", attach_files: "जोडा", send_mail: "ईमेल पाठवा", mail_sent: "ईमेल पाठवला", emails: "ईमेल",
			cat_Company: "कंपनी", cat_Product: "उत्पादने", "cat_Customer FAQ": "प्रश्नोत्तरे", "cat_Message Template": "मेसेज", "cat_Sales Manual": "सेल्स मॅन्युअल",
			open: "उघडा", copy: "कॉपी", copied: "कॉपी झाले", all: "सर्व",
			my_function: "माझे काम", app_usage: "ॲप वापर", faq: "प्रश्नोत्तरे", team: "टीम", read_pages: "मॅन्युअलची पाने वाचा",
			check: "धडा तपासणी", check_answers: "उत्तरे तपासा", passed: "पास", try_again: "अजून नाही. पुन्हा वाचा आणि प्रयत्न करा.",
			lessons_done: "धडे पूर्ण", photo_reading: "फोनवर कार्ड वाचत आहे… (पहिल्यांदा एक मिनिट लागेल)",
		},
	};
	// mobile-number logins and Home for people in several functions (SK, 26-Oct-2026)
	Object.assign(T.English, {
		logins: "Logins", team_leads: "Team Leads", for_everyone: "For everyone", set_pin: "Set your own PIN", set_pin_why: "The CEO gave you a first PIN. Make your own PIN now (4 to 8 digits). Do not tell anyone.",
		old_pin: "PIN from HR", new_pin: "New PIN", new_pin2: "New PIN again", pin_mismatch: "The two new PINs are not the same",
		pin_saved: "PIN saved", no_login: "No login yet", has_login: "Have login", closed_login: "Login closed",
		make_login: "Make login", new_login: "New login", name: "Name", functions_pick: "Function(s)", reports_to: "Reports to",
		language: "Language", workstation: "Workstation", login_ready: "Login ready", first_pin: "First PIN",
		pin_note: "Give the PIN by hand or WhatsApp. The person makes their own PIN at the first login.",
		reset_pin: "Reset PIN", close_login: "Close login", close_q: "Close this login? All past work stays in ERPNext.",
		edit_login: "Change functions", login_link: "Your SK App login", people_n: "people", without_login: "without login",
		pin_set_pending: "PIN not set yet",
	});
	Object.assign(T.Marathi, {
		logins: "लॉगिन", team_leads: "टीमचे लीड", for_everyone: "सर्वांसाठी", set_pin: "तुमचा स्वतःचा पिन ठेवा", set_pin_why: "CEO ने पहिला पिन दिला आहे. आता तुमचा स्वतःचा पिन ठेवा (4 ते 8 अंक). कोणालाही सांगू नका.",
		old_pin: "HR ने दिलेला पिन", new_pin: "नवीन पिन", new_pin2: "नवीन पिन पुन्हा", pin_mismatch: "दोन्ही नवीन पिन सारखे नाहीत",
		pin_saved: "पिन सेव्ह झाला", no_login: "अजून लॉगिन नाही", has_login: "लॉगिन आहे", closed_login: "लॉगिन बंद",
		make_login: "लॉगिन बनवा", new_login: "नवीन लॉगिन", name: "नाव", functions_pick: "काम (फंक्शन)", reports_to: "कोणाला रिपोर्ट",
		language: "भाषा", workstation: "वर्कस्टेशन", login_ready: "लॉगिन तयार", first_pin: "पहिला पिन",
		pin_note: "पिन हाताने किंवा WhatsApp ने द्या. पहिल्या लॉगिनला ती व्यक्ती स्वतःचा पिन ठेवेल.",
		reset_pin: "पिन रीसेट", close_login: "लॉगिन बंद करा", close_q: "हे लॉगिन बंद करायचे? आधीचे सर्व काम ERPNext मध्ये राहील.",
		edit_login: "काम बदला", login_link: "तुमचे SK App लॉगिन", people_n: "लोक", without_login: "लॉगिनशिवाय",
		pin_set_pending: "पिन अजून ठेवला नाही",
	});
	// Store and Purchase screens (26-Oct-2026)
	Object.assign(T.English, {
		stock_check: "Stock Check",
		receive: "Receive",
		issue: "Issue",
		store_requests: "Requests",
		dispatch: "Dispatch",
		low_stock: "Low Stock",
		stock_count: "Stock Count",
		new_item: "New Item",
		buy_requests: "Requests",
		get_rates: "Get Rates",
		compare: "Compare",
		po_follow_up: "Follow-up",
		suppliers: "Suppliers",
		bills: "Bills",
		last_rates: "Last Rates",
		po_approvals: "PO Approvals",
		questions: "Questions", q_help: "Questions from Training, grouped by topic. Answer by typing or speaking: the person is told and the answer is saved in the FAQ. Or send it for development.", q_answer: "Answer", q_dev: "Send for development", q_dev_note: "Note for the AI & ERP desk (optional)", q_dev_sent: "Sent to the AI & ERP desk", q_in_dev: "In development: mark when deployed", q_dep_app: "Deployed in app", q_dep_erp: "Deployed in ERPNext", q_none: "No questions waiting", q_photo: "Screenshot or photo (optional)", sub_bills: "Labour POs", my_bills: "My labour POs", service_jobs: "Site jobs", sj_help: "One card per site job (service PO). The subcontractor adds the day's photo, then the customer-signed report, then his bill. The owner approves the bill; the GRN is made by itself.",
		sj_new: "New service PO", sj_order: "Customer order", sj_supplier: "Subcontractor", sj_term: "Payment term", sj_work: "Work (from rate sheet)", sj_qty: "Qty", sj_daily: "Day's photo", sj_daily_note: "What was done today", sj_report: "Signed report", sj_report_note: "Note (optional)",
		sj_bill: "My bill", sj_bill_no: "Bill number", sj_bill_date: "Bill date", sj_bill_photo: "Bill photo / PDF", sj_approve: "Approve bill", sj_no_report: "Signed report not yet added",
		sj_st_ordered: "PO placed", sj_st_advance_paid: "Advance paid", sj_st_billed: "Bill waiting approval", sj_st_approved: "Approved, to pay", sj_st_paid: "Paid", sj_st_draft: "PO draft (not yet placed)", sb_help: "One service PO per job from the labour rate sheet. Rushi checks the rate first, then the CEO approves and the PO is made. When the job is done the GRN comes by itself; after Quality passes it the bill is payable.",
		sb_my_help: "Your labour POs, one per job: approved rate, GRN when the job is done, and the bill once Quality passed it. Answer any question so it can move on.", sb_grn: "GRN", sb_bill: "Bill", sb_paid: "paid", sb_due: "payable", sb_discuss: "Discuss", sb_question: "Question",
		sb_answer: "Answer", sb_qty: "Qty (cabins / points)", sb_rate: "Rate", sb_qc: "QC", sb_no_size: "Rate not in the sheet for this cabin: please put the rate",
		sb_st_rushi: "Waiting Rushi", sb_st_ceo: "Waiting CEO", sb_st_ok: "Approved · PO made", sb_st_no: "Rejected", sb_st_paid: "Posted",
		sb_waiting_other: "Waiting for Rushi first",
		search_item: "Item (type or speak)",
		low: "Low",
		received: "Last received",
		issued: "Last issued",
		used_in_jobs: "Used in jobs",
		receive_help: "Material at the gate: tap its Purchase Order.",
		without_po: "Without Purchase Order",
		challan_photo: "Photo of supplier challan",
		ordered: "Ordered",
		pending: "Pending",
		goods_photo: "Photo of material at gate",
		save_receipt: "Save · send for checking",
		supplier: "Supplier",
		item: "Item",
		qty: "Quantity",
		why_no_po: "Why no PO? (speak)",
		issue_help: "Tap the job, then type or speak what is given.",
		job_card: "Job Card",
		needed: "Needed",
		given: "Given",
		other_item: "Other item",
		taken_by: "Taken by",
		taker_photo: "Photo of person taking material",
		needed_by: "needed",
		short: "Short",
		to_purchase: "Purchase",
		loaded_photo: "Photo of loaded cabin",
		plate_photo: "Photo of vehicle number plate",
		vehicle_no: "Vehicle number",
		driver_mobile: "Driver mobile",
		dispatch_tell: "Dispatch · tell Accounts & Sales",
		have: "Have",
		reorder_at: "re-order at",
		order: "Order",
		no_low: "Nothing below re-order level (or no levels set yet).",
		send_all_purchase: "Send all to Purchase",
		store_name: "Store",
		count_help: "Count each item and type or speak the number. Leave blank what you did not count.",
		rack_photo: "Photo of rack",
		send_differences: "Send differences for OK",
		item_photo: "Photo of item / label",
		item_name: "Item name",
		group: "Group",
		unit: "Unit",
		send_approval: "Send for approval",
		similar: "Similar items already in ERPNext. Same item?",
		urgent: "Urgent",
		get_rates_selected: "Get rates for selected",
		items: "Items",
		add_item_first: "Pick an item first",
		add_item: "Add item",
		no_suggestion: "No past supplier for this item. Add suppliers below.",
		add_supplier: "Add supplier",
		need_by: "Need by",
		send_rate_request: "Make rate request",
		add_quote: "Add quote (photo / screenshot)",
		quotes: "quotes",
		best: "Best",
		days: "days",
		make_po: "Make PO",
		last_purchase: "Last purchase",
		saving_vs_last: "Saving vs last rate",
		approval_rule: "SK must approve a PO above",
		quote_photo: "Photo / screenshot of supplier's reply",
		rate: "Rate (Rs, before GST)",
		delivery_days: "Delivery days",
		days_late: "days late",
		due_today: "due today",
		note: "Note",
		new_supplier: "New Supplier",
		gst_photo: "Photo of GST certificate / visiting card",
		supplier_name: "Supplier name",
		cheque_photo: "Photo of cancelled cheque (bank details)",
		bill_photo: "Photo of supplier bill",
		bill_no: "Bill number",
		amount: "Amount (Rs, with GST)",
		bill_for: "For which job / order",
		send_accounts: "Send to Accounts",
		approve: "Approve",
		reject: "Reject",
		receipt_saved: "Receipt saved",
		issued_ok: "Issued",
		kept_draft: "Saved as draft, owner to check",
		sent_purchase: "Sent to Purchase",
		dispatched: "Dispatch saved",
		differences_sent: "differences sent",
		no_differences: "No differences. Well done!",
		sent_approval: "Sent for approval",
		tick_items: "Tick the items first",
		sent_sk: "sent to SK for approval",
		po_placed: "PO placed",
		supplier_said: "What did the supplier say?",
		promised_date: "New promised date",
		approved: "Approved",
		rejected: "Rejected",
		reject_why: "Why reject?",
	});
	Object.assign(T.Marathi, {
		stock_check: "स्टॉक तपासा",
		receive: "माल आला",
		issue: "माल द्या",
		store_requests: "मागण्या",
		dispatch: "डिस्पॅच",
		low_stock: "कमी स्टॉक",
		stock_count: "स्टॉक मोजणी",
		new_item: "नवीन आयटम",
		buy_requests: "खरेदी मागण्या",
		get_rates: "दर मागवा",
		compare: "दर तुलना",
		po_follow_up: "पाठपुरावा",
		suppliers: "सप्लायर",
		bills: "बिले",
		last_rates: "मागील दर",
		po_approvals: "PO मंजुरी",
		questions: "प्रश्न", q_help: "ट्रेनिंगमधील प्रश्न, विषयानुसार. लिहून किंवा बोलून उत्तर द्या: त्या व्यक्तीला कळवले जाते आणि उत्तर FAQ मध्ये जाते. किंवा डेव्हलपमेंटसाठी पाठवा.", q_answer: "उत्तर", q_dev: "डेव्हलपमेंटसाठी पाठवा", q_dev_note: "AI & ERP डेस्कसाठी टीप (ऐच्छिक)", q_dev_sent: "AI & ERP डेस्ककडे पाठवले", q_in_dev: "डेव्हलपमेंटमध्ये: डिप्लॉय झाल्यावर नोंदवा", q_dep_app: "ॲपमध्ये डिप्लॉय", q_dep_erp: "ERPNext मध्ये डिप्लॉय", q_none: "कोणतेही प्रश्न बाकी नाहीत", q_photo: "स्क्रीनशॉट किंवा फोटो (ऐच्छिक)", sub_bills: "लेबर PO", my_bills: "माझे लेबर PO", service_jobs: "साईट कामे", sj_help: "प्रत्येक साईट कामाचे (सर्व्हिस PO) एक कार्ड. सबकॉन्ट्रॅक्टर दिवसाचा फोटो, मग ग्राहकाची सही असलेला रिपोर्ट, मग आपले बिल टाकतो. मालक बिल मंजूर करतो; GRN आपोआप होतो.",
		sj_new: "नवीन सर्व्हिस PO", sj_order: "ग्राहक ऑर्डर", sj_supplier: "सबकॉन्ट्रॅक्टर", sj_term: "पेमेंट टर्म", sj_work: "काम (रेट शीटवरून)", sj_qty: "संख्या", sj_daily: "दिवसाचा फोटो", sj_daily_note: "आज काय केले", sj_report: "सही केलेला रिपोर्ट", sj_report_note: "टीप (ऐच्छिक)",
		sj_bill: "माझे बिल", sj_bill_no: "बिल नंबर", sj_bill_date: "बिल तारीख", sj_bill_photo: "बिल फोटो / PDF", sj_approve: "बिल मंजूर", sj_no_report: "सही केलेला रिपोर्ट अजून नाही",
		sj_st_ordered: "PO दिला", sj_st_advance_paid: "ॲडव्हान्स दिला", sj_st_billed: "बिल मंजुरीसाठी", sj_st_approved: "मंजूर, देणे बाकी", sj_st_paid: "दिले", sj_st_draft: "PO ड्राफ्ट (अजून दिला नाही)", sb_help: "प्रत्येक कामासाठी लेबर रेट शीटवरून एक सर्व्हिस PO. आधी रुषी रेट तपासतात, मग CEO मंजूर करतात व PO तयार होतो. काम पूर्ण झाल्यावर GRN आपोआप होतो; क्वालिटी पास झाल्यावर बिल देय होते.",
		sb_my_help: "प्रत्येक कामाचा तुमचा लेबर PO: मंजूर रेट, काम झाल्यावर GRN, क्वालिटी पास झाल्यावर बिल. प्रश्न असल्यास उत्तर द्या म्हणजे पुढे जाईल.", sb_grn: "GRN", sb_bill: "बिल", sb_paid: "पेड", sb_due: "देय", sb_discuss: "चर्चा", sb_question: "प्रश्न",
		sb_answer: "उत्तर", sb_qty: "नग (केबिन / पॉइंट)", sb_rate: "रेट", sb_qc: "QC", sb_no_size: "या केबिनचा रेट शीटमध्ये नाही: रेट टाका",
		sb_st_rushi: "रुषीकडे बाकी", sb_st_ceo: "CEO कडे बाकी", sb_st_ok: "मंजूर · PO तयार", sb_st_no: "नामंजूर", sb_st_paid: "पोस्ट झाले",
		sb_waiting_other: "आधी रुषी तपासतील",
		search_item: "आयटम (टाइप करा किंवा बोला)",
		low: "कमी",
		received: "शेवटचा आलेला",
		issued: "शेवटचा दिलेला",
		used_in_jobs: "कोणत्या कामात वापरला",
		receive_help: "गेटवर माल आला: त्याची PO टॅप करा.",
		without_po: "PO शिवाय",
		challan_photo: "सप्लायर चलनाचा फोटो",
		ordered: "ऑर्डर",
		pending: "बाकी",
		goods_photo: "गेटवरील मालाचा फोटो",
		save_receipt: "सेव्ह · तपासणीला पाठवा",
		supplier: "सप्लायर",
		item: "आयटम",
		qty: "संख्या",
		why_no_po: "PO का नाही? (बोला)",
		issue_help: "काम टॅप करा, मग काय दिले ते टाइप करा किंवा बोला.",
		job_card: "जॉब कार्ड",
		needed: "लागणारे",
		given: "दिलेले",
		other_item: "इतर आयटम",
		taken_by: "कोणी घेतले",
		taker_photo: "माल घेणाऱ्याचा फोटो",
		needed_by: "पर्यंत हवे",
		short: "कमी",
		to_purchase: "खरेदी",
		loaded_photo: "लोड केलेल्या केबिनचा फोटो",
		plate_photo: "गाडीच्या नंबर प्लेटचा फोटो",
		vehicle_no: "गाडी नंबर",
		driver_mobile: "ड्रायव्हर मोबाईल",
		dispatch_tell: "डिस्पॅच · अकाउंट्स व सेल्सला कळवा",
		have: "आहे",
		reorder_at: "पुन्हा ऑर्डर पातळी",
		order: "ऑर्डर",
		no_low: "काहीही कमी नाही (किंवा पातळी अजून ठरवली नाही).",
		send_all_purchase: "सर्व खरेदीला पाठवा",
		store_name: "स्टोअर",
		count_help: "प्रत्येक आयटम मोजा आणि संख्या टाइप करा किंवा बोला. न मोजलेले रिकामे ठेवा.",
		rack_photo: "रॅकचा फोटो",
		send_differences: "फरक मंजुरीला पाठवा",
		item_photo: "आयटम / लेबलचा फोटो",
		item_name: "आयटमचे नाव",
		group: "गट",
		unit: "युनिट",
		send_approval: "मंजुरीला पाठवा",
		similar: "असेच आयटम ERPNext मध्ये आहेत. हाच आहे का?",
		urgent: "तातडीचे",
		get_rates_selected: "निवडलेल्यांचे दर मागवा",
		items: "आयटम",
		add_item_first: "आधी आयटम निवडा",
		add_item: "आयटम जोडा",
		no_suggestion: "या आयटमचा जुना सप्लायर नाही. खाली सप्लायर जोडा.",
		add_supplier: "सप्लायर जोडा",
		need_by: "कधीपर्यंत हवे",
		send_rate_request: "दर मागणी करा",
		add_quote: "दर जोडा (फोटो / स्क्रीनशॉट)",
		quotes: "दर",
		best: "सर्वात चांगला",
		days: "दिवस",
		make_po: "PO बनवा",
		last_purchase: "मागील खरेदी",
		saving_vs_last: "मागील दरापेक्षा बचत",
		approval_rule: "यापेक्षा मोठ्या PO ला SK ची मंजुरी लागते:",
		quote_photo: "सप्लायरच्या उत्तराचा फोटो / स्क्रीनशॉट",
		rate: "दर (रु, GST आधी)",
		delivery_days: "डिलिव्हरी दिवस",
		days_late: "दिवस उशीर",
		due_today: "आज यायचे",
		note: "नोंद",
		new_supplier: "नवीन सप्लायर",
		gst_photo: "GST सर्टिफिकेट / व्हिजिटिंग कार्डचा फोटो",
		supplier_name: "सप्लायरचे नाव",
		cheque_photo: "रद्द चेकचा फोटो (बँक तपशील)",
		bill_photo: "सप्लायर बिलाचा फोटो",
		bill_no: "बिल नंबर",
		amount: "रक्कम (रु, GST सह)",
		bill_for: "कोणत्या काम / ऑर्डरसाठी",
		send_accounts: "अकाउंट्सला पाठवा",
		approve: "मंजूर",
		reject: "नामंजूर",
		receipt_saved: "पावती सेव्ह झाली",
		issued_ok: "माल दिला",
		kept_draft: "ड्राफ्ट म्हणून सेव्ह, मालक तपासतील",
		sent_purchase: "खरेदीला पाठवले",
		dispatched: "डिस्पॅच सेव्ह झाले",
		differences_sent: "फरक पाठवले",
		no_differences: "काहीही फरक नाही. छान!",
		sent_approval: "मंजुरीला पाठवले",
		tick_items: "आधी आयटम निवडा",
		sent_sk: "SK कडे मंजुरीला पाठवले",
		po_placed: "PO दिली",
		supplier_said: "सप्लायर काय म्हणाला?",
		promised_date: "नवीन दिलेली तारीख",
		approved: "मंजूर केले",
		rejected: "नामंजूर केले",
		reject_why: "का नामंजूर?",
	});
	// Production, subcontractor and Quality screens (26-Oct-2026)
	Object.assign(T.English, {
		order_board: "Order Board",
		job_cards: "Job Cards",
		my_jobs: "My Jobs",
		need_material: "Need Material",
		progress_photos: "Progress Photos",
		ready_dispatch: "Ready to Dispatch",
		lead_time: "Days per 100 sq ft",
		lt_help: "Each cabin: days from PO to invoice ÷ (sq ft ÷ 100). A month = the average of its invoiced cabins.",
		lt_months: "By invoice month",
		lt_all: "all months",
		lt_avg: "days to make 100 sq ft",
		lt_cabins: "invoiced cabins",
		lt_open: "In production: ready by (average of similar-size cabins)",
		lt_done: "Invoiced cabins",
		lt_none: "No cabin has both a PO date and an invoice date yet.",
		lt_approx: "PO month only",
		non_conformance: "Non-Conformance",
		my_fixes: "To Fix",
		inspect: "Inspect",
		final_check: "Final Check",
		board_help: "Every cabin in production, stage by stage. Green done · orange working · grey waiting.",
		delivery: "Delivery",
		not_set: "not set",
		no_order_link: "No Sales Order / delivery date on this job",
		no_job_cards: "No job cards",
		started: "started",
		see_drawing: "See drawing",
		jobs_today: "jobs for you today",
		photo_full: "Photo 1: full job",
		photo_detail: "Photo 2: close-up (joints, finish)",
		workers_used: "Workers used",
		anything_tell: "Anything to tell? (speak)",
		job_done_qc: "Job done · send to Quality",
		self_check: "My check sheet", self_check_help: "Check your own work. Tap Not OK and say what is wrong.", self_by: "Worker's check sheet",
		no_self: "No worker check sheet", self_ok: "all OK", self_bad: "Not OK",
		job_done_ok: "Job done. Quality is told.",
		job_done_draft: "Job done and saved. Office will close it in ERPNext.",
		say_material: "What do you need? (speak)",
		send_store: "Send to Store",
		sent_store: "Sent to Store",
		cabin: "Cabin",
		qc_pending: "QC pending",
		new_nc: "New problem (Non-Conformance)",
		fixed: "Fixed",
		incoming: "Incoming (from Store)",
		stage: "Stage (from Job Cards)",
		final: "Final (before dispatch)",
		check_now: "Check",
		checklist: "Checklist",
		accepted_qty: "Accepted qty",
		rejected_qty: "Rejected qty",
		sample: "Sample checked",
		save_check: "Save check",
		not_ok: "Not OK",
		what_wrong: "What is wrong? (speak)",
		pick_checklist: "Pick the checklist above.",
		rework_sent: "Rework sent",
		defect_photo: "Photo of defect",
		by_when: "Fix by",
		send_fixer: "Send to the person who fixes",
		what_done: "What did you do? (speak)",
		after_photo: "Photo after fixing",
		qty_matches: "Quantity matches bill", no_damage_rust: "No damage / rust", size_as_ordered: "Size and grade as ordered",
		size_as_drawing: "Size as per drawing", weld_finish: "Weld and finish OK", clean_safe: "Clean, no sharp edges",
	});
	Object.assign(T.Marathi, {
		order_board: "ऑर्डर बोर्ड",
		job_cards: "जॉब कार्ड",
		my_jobs: "माझी कामे",
		need_material: "माल हवा",
		progress_photos: "प्रगती फोटो",
		ready_dispatch: "डिस्पॅचला तयार",
		lead_time: "१०० चौ.फूट साठी दिवस",
		lt_help: "प्रत्येक केबिन: PO ते इनव्हॉइस दिवस ÷ (चौ.फूट ÷ १००). महिना = त्या महिन्यात इनव्हॉइस झालेल्या केबिनची सरासरी.",
		lt_months: "इनव्हॉइस महिन्यानुसार",
		lt_all: "सर्व महिने",
		lt_avg: "दिवस १०० चौ.फूट साठी",
		lt_cabins: "इनव्हॉइस झालेल्या केबिन",
		lt_open: "उत्पादनात: याच आकाराच्या केबिनच्या सरासरीने तयार होण्याची तारीख",
		lt_done: "इनव्हॉइस झालेल्या केबिन",
		lt_none: "अजून कोणत्याही केबिनला PO तारीख आणि इनव्हॉइस तारीख दोन्ही नाहीत.",
		lt_approx: "फक्त PO महिना",
		non_conformance: "दोष (NC)",
		my_fixes: "दुरुस्ती",
		inspect: "तपासणी",
		final_check: "अंतिम तपासणी",
		board_help: "उत्पादनातील प्रत्येक केबिन, टप्प्याने. हिरवा झाले · नारिंगी चालू · राखाडी बाकी.",
		delivery: "डिलिव्हरी",
		not_set: "ठरली नाही",
		no_order_link: "या कामाला सेल्स ऑर्डर / डिलिव्हरी तारीख नाही",
		no_job_cards: "जॉब कार्ड नाही",
		started: "सुरू",
		see_drawing: "ड्रॉइंग पहा",
		jobs_today: "आज तुमची कामे",
		photo_full: "फोटो 1: पूर्ण काम",
		photo_detail: "फोटो 2: जवळून (जोड, फिनिश)",
		workers_used: "किती कामगार",
		anything_tell: "काही सांगायचे आहे? (बोला)",
		job_done_qc: "काम झाले · क्वालिटीला पाठवा",
		self_check: "माझी चेक शीट", self_check_help: "आपले काम स्वतः तपासा. चूक असल्यास बरोबर नाही दाबा व काय चुकले ते बोला.", self_by: "कामगाराची चेक शीट",
		no_self: "कामगाराची चेक शीट नाही", self_ok: "सर्व ठीक", self_bad: "बरोबर नाही",
		job_done_ok: "काम झाले. क्वालिटीला कळवले.",
		job_done_draft: "काम झाले व सेव्ह झाले. ऑफिस ERPNext मध्ये बंद करेल.",
		say_material: "काय हवे? (बोला)",
		send_store: "स्टोअरला पाठवा",
		sent_store: "स्टोअरला पाठवले",
		cabin: "केबिन",
		qc_pending: "QC बाकी",
		new_nc: "नवीन दोष (NC)",
		fixed: "दुरुस्त",
		incoming: "येणारा माल (स्टोअर)",
		stage: "टप्पा (जॉब कार्ड)",
		final: "अंतिम (डिस्पॅच आधी)",
		check_now: "तपासा",
		checklist: "चेकलिस्ट",
		accepted_qty: "स्वीकारलेले",
		rejected_qty: "नाकारलेले",
		sample: "किती तपासले",
		save_check: "तपासणी सेव्ह करा",
		not_ok: "बरोबर नाही",
		what_wrong: "काय चुकले? (बोला)",
		pick_checklist: "वर चेकलिस्ट निवडा.",
		rework_sent: "पुन्हा कामासाठी पाठवले",
		defect_photo: "दोषाचा फोटो",
		by_when: "कधीपर्यंत दुरुस्त",
		send_fixer: "दुरुस्त करणाऱ्याला पाठवा",
		what_done: "काय केले? (बोला)",
		after_photo: "दुरुस्तीनंतरचा फोटो",
		qty_matches: "बिलाप्रमाणे नग", no_damage_rust: "तुटफूट / गंज नाही", size_as_ordered: "ऑर्डरप्रमाणे साईज व ग्रेड",
		size_as_drawing: "ड्रॉइंगप्रमाणे साईज", weld_finish: "वेल्डिंग व फिनिश ठीक", clean_safe: "स्वच्छ, धारदार कडा नाहीत",
	});
	Object.assign(T.English, {
		bulk_logins: "Add many logins (paste list)",
		bulk_help: "One person per line: Name | Mobile | Function | Employee ID | Workstation | Reports to (mobile) | Language. Only name, mobile and function are needed.",
		make_logins: "Make all logins",
		logins_made: "logins made",
		bulk_pin_note: "Write down or WhatsApp each PIN now: it is shown only once.",
		keeps_password: "Keeps own PIN / password (use Reset PIN for a new one)",
	});
	Object.assign(T.Marathi, {
		bulk_logins: "एकदम अनेक लॉगिन (यादी पेस्ट करा)",
		bulk_help: "प्रत्येक ओळीत एक व्यक्ती: नाव | मोबाईल | विभाग | Employee ID | वर्कस्टेशन | रिपोर्ट (मोबाईल) | भाषा. नाव, मोबाईल व विभाग पुरेसे.",
		make_logins: "सर्व लॉगिन बनवा",
		logins_made: "लॉगिन बनले",
		bulk_pin_note: "प्रत्येक पिन आत्ताच लिहून घ्या किंवा WhatsApp करा: तो एकदाच दिसतो.",
		keeps_password: "स्वतःचा पिन / पासवर्ड तसाच (नवीनसाठी Reset PIN)",
	});
	// Finance screens (26-Oct-2026)
	Object.assign(T.English, {
		cash_today: "Cash Today",
		to_collect: "To Collect",
		to_pay: "To Pay",
		pay_approvals: "Payment OK",
		bills_to_post: "Bills to Post",
		invoices: "Invoices",
		expenses: "Expenses",
		segment_pnl: "Segment P&L",
		month_close: "Month Close",
		advances: "Staff advances",
		pay_mode: "Mode",
		utr_no: "UTR / cheque no. (cash: why cash)",
		pay_date: "Payment date",
		pay_proof: "Payment screenshot / photo",
		bank_cash_now: "Bank + cash now",
		in_today: "in today",
		out_today: "out today",
		today_payments: "Payments today",
		no_bank_yet: "No bank or cash account in ERPNext yet: ask Samir to add the bank account.",
		over_60: "Over 60 days",
		d31_60: "31 to 60 days",
		d0_30: "1 to 30 days late",
		not_due: "Not yet due",
		days_late: "days late",
		promise: "Promise",
		received: "Received",
		total_due: "Total due",
		pay_rule: "Above the PO limit, SK's OK is needed before paying. Payments are made by Accounts in ERPNext: tap Pay to open the bill there (Create > Payment).",
		in_erp: "Receipt in ERPNext", pay_in_erp: "Pay in ERPNext", money_in_erp: "SK 27-Oct: money in and out is entered by Accounts in ERPNext. The app shows what is due and opens ERPNext.",
		bill: "Bill",
		ask_sk: "Ask SK",
		paid: "Paid",
		bill_photos: "Bill photos from Purchase / Store",
		see_photo: "photo",
		make_bill: "Make bill",
		already_done: "Done",
		drafts_check: "Drafts to check and post",
		check: "Check",
		post: "Post",
		posted: "posted",
		dispatched_no_invoice: "Dispatched, no invoice yet",
		make_invoice: "Make invoice",
		petty_cash: "Petty cash voucher",
		claims_to_pay: "Approved expense claims to pay",
		this_month: "This month margin",
		income: "Income",
		cost: "Cost",
		pnl_note: "From ERPNext books by cost centre. Only as good as the entries made.",
		mc_stock_close: "Stock closing",
		mc_pnl: "P&L",
		mc_mar: "MAR (monthly review)",
		mc_gstr1: "GSTR-1",
		mc_gstr3b: "GSTR-3B",
		by_date: "By",
		wa_due_1: "Dear",
		wa_due_2: "Gentle reminder: invoice",
		wa_due_3: "has",
		wa_due_4: "Kindly arrange the payment. Thank you.",
		what_customer_said: "What did the customer say? (speak)",
		promised_on: "Promised date",
		save_payment: "Save payment",
		kept_draft: "saved as draft (see note in ERPNext)",
		asked_sk: "SK is asked",
		against_po: "Against PO",
		supplier_bill_no: "Supplier's bill no.",
		bill_date: "Bill date",
		no_po_bill: "No open PO for this supplier: make this bill in ERPNext.",
		pick_po: "Please pick the PO, the received material or No PO",
		bill_from: "Make the bill from", bill_no_po: "No PO, no receipt: type the items from the bill",
		draft_made: "draft made, check and post",
		voucher_photo: "Voucher / bill photo",
		spent_on: "Spent on what? (speak)",
		expense_head: "Expense head",
		paid_from: "Paid from",
		segment: "Segment",
	});
	Object.assign(T.Marathi, {
		cash_today: "आजची रोकड",
		to_collect: "येणे बाकी",
		to_pay: "देणे बाकी",
		pay_approvals: "पेमेंट मंजुरी",
		bills_to_post: "बिल पोस्ट करा",
		invoices: "इनव्हॉइस",
		expenses: "खर्च",
		segment_pnl: "विभागवार नफा",
		month_close: "महिना बंद",
		advances: "कर्मचारी ॲडव्हान्स",
		pay_mode: "प्रकार",
		utr_no: "UTR / चेक नं. (रोख: रोख का)",
		pay_date: "पेमेंट तारीख",
		pay_proof: "पेमेंट स्क्रीनशॉट / फोटो",
		bank_cash_now: "आता बँक + रोकड",
		in_today: "आज आले",
		out_today: "आज गेले",
		today_payments: "आजचे पेमेंट",
		no_bank_yet: "ERPNext मध्ये बँक / कॅश खाते नाही: समीरला बँक खाते टाकायला सांगा.",
		over_60: "60 दिवसांपेक्षा जास्त",
		d31_60: "31 ते 60 दिवस",
		d0_30: "1 ते 30 दिवस उशीर",
		not_due: "अजून मुदत आहे",
		days_late: "दिवस उशीर",
		promise: "वचन",
		received: "मिळाले",
		total_due: "एकूण येणे",
		pay_rule: "PO मर्यादेपेक्षा जास्त रकमेसाठी पेमेंटआधी SK ची मंजुरी लागते. पेमेंट अकाउंट्स ERPNext मध्ये करतात: बिल उघडण्यासाठी Pay दाबा (Create > Payment).",
		in_erp: "ERPNext मध्ये जमा", pay_in_erp: "ERPNext मध्ये पेमेंट", money_in_erp: "SK 27-Oct: पैसे येणे-देणे अकाउंट्स ERPNext मध्ये नोंदवतात. अ‍ॅप फक्त देय दाखवते व ERPNext उघडते.",
		bill: "बिल",
		ask_sk: "SK ला विचारा",
		paid: "दिले",
		bill_photos: "खरेदी / स्टोअरकडून आलेले बिल फोटो",
		see_photo: "फोटो",
		make_bill: "बिल बनवा",
		already_done: "झाले",
		drafts_check: "तपासून पोस्ट करायचे ड्राफ्ट",
		check: "तपासा",
		post: "पोस्ट",
		posted: "पोस्ट झाले",
		dispatched_no_invoice: "डिस्पॅच झाले, इनव्हॉइस नाही",
		make_invoice: "इनव्हॉइस बनवा",
		petty_cash: "पेटी कॅश व्हाउचर",
		claims_to_pay: "मंजूर खर्च, पेमेंट बाकी",
		this_month: "या महिन्याचा नफा",
		income: "उत्पन्न",
		cost: "खर्च",
		pnl_note: "ERPNext च्या हिशोबातून, कॉस्ट सेंटरनुसार. नोंदी जितक्या बरोबर तितके बरोबर.",
		mc_stock_close: "स्टॉक क्लोजिंग",
		mc_pnl: "नफा-तोटा",
		mc_mar: "MAR (मासिक आढावा)",
		mc_gstr1: "GSTR-1",
		mc_gstr3b: "GSTR-3B",
		by_date: "तारीख",
		wa_due_1: "नमस्कार",
		wa_due_2: "आठवण: इनव्हॉइस",
		wa_due_3: "ची रक्कम",
		wa_due_4: "कृपया पेमेंट करावे. धन्यवाद.",
		what_customer_said: "ग्राहक काय म्हणाले? (बोला)",
		promised_on: "वचन दिलेली तारीख",
		save_payment: "पेमेंट सेव्ह करा",
		kept_draft: "ड्राफ्ट म्हणून सेव्ह (ERPNext मध्ये नोंद पहा)",
		asked_sk: "SK ला विचारले",
		against_po: "कोणत्या PO साठी",
		supplier_bill_no: "सप्लायरचा बिल नं.",
		bill_date: "बिल तारीख",
		no_po_bill: "या सप्लायरचा उघडा PO नाही: हे बिल ERPNext मध्ये बनवा.",
		bill_from: "बिल कशावरून बनवायचे", bill_no_po: "PO नाही, पावती नाही: बिलातील वस्तू टाइप करा",
		pick_po: "PO निवडा",
		draft_made: "ड्राफ्ट बनला, तपासून पोस्ट करा",
		voucher_photo: "व्हाउचर / बिल फोटो",
		spent_on: "कशावर खर्च? (बोला)",
		expense_head: "खर्च खाते",
		paid_from: "कुठून दिले",
		segment: "विभाग",
	});
	// change list Rev 13, part A: AI & ERP desk, week plan, saved lead, mic / camera
	Object.assign(T.English, {
		improvement_inbox: "Improvement Inbox", dept_visits: "Department Visit", erp_gaps: "ERP Gaps", app_users: "App Users",
		change_list: "Change List", projects: "Projects", training_progress: "Training Progress", erpnext_desk: "ERPNext desk",
		inbox_new: "New, to sort", inbox_working: "Being fixed", sort_as: "Sort as", works_close: "Works: close + DSI",
		fix_note: "What was done? (speak)", visit_note: "What did you find? (speak)", not_today: "not in the app today",
		problems_open: "Open problems", visit_plan: "Visit plan", last_notes: "Last visit notes", logged_today: "Today",
		never: "Never logged in", earlier: "Not today", first_pin_left: "first PIN", of_word: "of", made_word: "made",
		people_n2: "people", lessons_n: "lessons", finished_n: "finished all", open_tasks: "open tasks", late_tasks: "late",
		did_extra: "＋ I did extra work", to_do: "To do", move_to: "Move to", moved: "moved", load: "Load",
		routine: "Weekly routine", new_today: "New today", to_call: "To call", lead_saved: "Lead saved in ERPNext CRM → Leads",
		lead_no: "Lead no", owner: "Owner", call_now: "Call now", open_lead: "Open lead", another_lead: "Another lead",
		camera: "Camera", gallery: "Gallery / screenshot", pdf_file: "PDF / file", retake: "Retake", remove: "Remove",
		uploading: "Sending…", uploaded: "Sent ✓", upload_retry: "Network weak, trying again…",
		open_chrome: "Mic / camera work best in Chrome. Tap here to open the SK App in Chrome.",
		mb_today: "today", mb_leads: "leads", mb_replied: "replied", mb_waiting_help: "Big number = mails waiting (New). Red = a mail waiting over 2 hours. Tap a box to see only its mails.", mb_move: "Move to another team mailbox", mb_moved: "Moved to", mb_late: "Mails not answered", marketing_list: "Marketing list", mk_help: "Potential customers (not leads): send festival greetings and promotions to keep in touch. When someone is interested tap Make lead.", mk_people: "people", mk_sent_today: "greetings sent by you today", mk_add: "Add person (visiting card photo or voice)", mk_city: "City", mk_greeting: "Greeting to send", mk_promo_text: "Type the promotion message", mk_mail_all: "Promotion mail to all (ERPNext Newsletter)", open_erpnext: "Open in ERPNext", mk_not_sent: "no greeting sent yet", mk_send: "Send on WhatsApp", mk_make_lead: "Interested: make lead", mk_need_name: "Please give the name", mk_need_mobile: "Please give mobile or e-mail", mk_added: "Added to Marketing list", mk_existing: "Already in ERPNext: put on the Marketing list", mk_upload: "Upload Excel list (earlier contacts)", mk_upload_help: "Excel or CSV with columns Name, Mobile (and Company, Email, City if you have them). A phone or Google Contacts export also works. The same mobile is not added twice.", mk_added_n: "added", mk_existing_n: "already in ERPNext", mkf_diwali: "Diwali", mkf_new_year: "New Year", mkf_sankranti: "Sankranti", mkf_republic: "Republic Day", mkf_holi: "Holi", mkf_gudi_padwa: "Gudi Padwa", mkf_independence: "Independence Day", mkf_ganesh: "Ganesh Chaturthi", mkf_dussehra: "Dussehra", mkf_promotion: "Promotion", gateway: "Accounts Gateway", day_book: "Day Book", cabin_discounts: "Quote discounts", new_product: "New product / vendor", mails_n: "Mails", cold_calls: "Cold Calling", cold_help: "Today's cold calls (Marketing list, not leads). Call, then tap one result. Not picked and Call later come back by themselves; Interested opens New Lead.", cc_done: "calls today", cc_int_n: "interested", cc_left: "left today", cc_not_picked: "Not picked", cc_not_int: "Not interested", cc_later: "Call later", cc_interested: "Interested - has need", cc_profile: "Send company profile on WhatsApp", cc_pick_date: "Pick the date to call again", cc_none: "No cold calls due today. New ones come every Monday.", cold_total: "cold leads", cold_not_called: "not called yet", cold_never: "not called yet", cold_interested: "Interested → My Leads", cold_move: "Not a lead: move to Marketing list", cold_moved: "Moved", cold_to_mk: "Moved to Marketing list", ocr_read: "Read text from a photo", ocr_nothing: "No text could be read from the photo. Take it again, straight and in good light.", ocr_done: "Text read from the photo: please check it", pm_find: "Find item from photo", pm_looking: "Matching the photo…", pm_pick: "Closest items: tap the right one (your photo is kept as its sample)", pm_first: "First time for this material: type and pick the item; your photo is kept, next time the photo suggests it", pm_saved: "Photo kept as the item sample", tc_title: "Count from photo", tc_help: "Tap once on every piece. Each tap is numbered; ↩ removes the last one.", tc_pieces: "pieces", tc_undo: "Undo", tc_use: "Use this count", rq_list: "Many items at once: type, speak or 📷 photo a list (e.g. C channel 20 nos, MS plate 5 kg)", rq_make_rows: "Make rows from the list", rq_rows_made: "rows made: please check each item", rq_max: "Up to 20 items on one requisition", rq_more_lines: "more lines not added (20 max)", rq_photo: "Photo of material or handwritten list", rq_check: "check", goods_photo_need: "Please take the quality photo of the material", to_post: "Received: check and post", to_post_help: "Check the material, then tap Post. Stock goes up only after Post.", rate_missing: "rate missing", rate_bill: "Rate per unit (from the bill)", rate_need: "Give the rate from the supplier bill (needed to value the stock):", remove_dup: "Remove (saved twice)", tap_again: "Tap again to remove", photo_entry: "Photo entry", pe_help: "Bill, e-invoice, voucher or payment proof: pick what it is, take the photo, tap Read the photo, check the fields and tap Make draft. The draft is made in ERPNext with the photo; post it below.", pe_what: "What is it?", pe_supplier_bill: "Supplier bill / e-invoice", pe_expense: "Expense bill / petty cash voucher", pe_money_in: "Payment received (cheque / UTR)", pe_money_out: "Payment made (bank slip / UTR)", pe_other: "Other document", pe_photo: "Photo or PDF", pe_party: "Customer / party (optional)", pe_ref: "Bill / ref no (optional)", pe_submit: "Make draft", pe_sales_invoice: "Sales invoice", pe_read: "Read the photo (on this phone)", pe_reading: "Reading the photo…", pe_pdf_type: "A PDF cannot be read on the phone: please type the details", pe_found_by: "found by", pe_without_po: "Without PO (SK will see it)", pe_source: "From PO / receipt", pe_head: "Expense head", pe_head_need: "(needed when there is no PO)", pe_billno_req: "Supplier bill no *", pe_head_last: "Last bill of this supplier used", pe_cc: "Cabin / Non-Cabin", pe_money: "Paid from / to", pe_taxable: "Taxable value", pe_total: "Bill total", pe_bill_date: "Date", pe_utr: "UTR / bank ref", pe_bought: "What was bought", pe_find_docs: "Find orders / bills", pe_dup: "Already entered", pe_not_saved: "Photos not saved yet", pe_retry: "Retry", pe_remove: "Remove", pe_drafts: "My drafts to post", pe_no_po_flag: "Bill without PO: sent to SK", pe_made: "Draft made", pe_open_bills: "Open bills", pe_sodn: "From Sales Order / Delivery Note", pe_read_note: "Check every field; correct anything wrong (your corrections are remembered)", pe_pending: "Photo entries to enter in ERPNext", pe_open: "Enter in ERPNext", pe_sent: "Submitted", gw_cash: "Cash / Bank", gw_recv: "Receivable", gw_pay: "Payable",
		gw_masters: "Masters", gw_transactions: "Transactions", gw_utilities: "Utilities", gw_reports: "Reports", gw_more: "More reports",
		gw_desk: "Opens in ERPNext", gw_pending: "waiting", db_particulars: "Particulars", db_none: "No vouchers on this day",
		cash_today: "Cash / Bank", to_collect: "Receivables", to_pay: "Payables", bills_to_post: "Purchase Invoice and Debit Note",
		invoices: "Sales Invoice and Credit Note", expenses: "Journal Voucher", dir_expenses: "Direct and Indirect Expenses",
		segment_pnl: "Segment Wise P&L", month_close: "Month Wise Report", ledger_wise: "Ledger-wise", work_tab: "To do", show_settled: "Show settled", party_ledger: "Party ledger", open_bills: "Open bills", this_month_only: "This month only", days_old: "days", bill_no_s: "Bill",
		opening: "Opening", closing: "Closing", dr: "Dr", cr: "Cr", bills_n: "bills", returns_n: "debit / credit notes",
		drafts_n: "drafts", net: "Net", direct: "Direct", indirect: "Indirect", gross: "Gross", net_pl: "Net P&L",
		common_cost: "Common (not split yet)", closing_list: "Closing checklist", month_pl: "Month-wise P&L", inv_n: "invoices",
		team_box: "Team mailbox", my_customers: "My customers", st_New: "New", st_Taken: "Taken", st_Replied: "Replied",
		"st_Lead made": "Lead made", "st_Not a lead": "Not a lead", st_Complaint: "Complaint", mb_complaint_help: "A customer complaint by mail: register it in Complaints (customer, type, photo).",  take: "I'll answer", give_to: "Give to", make_lead_btn: "Make lead",
		not_lead: "Not a lead", reply: "Reply", reply_q: "Your reply (speak or type)", by_word: "by", lead_sources: "Lead Sources",
		upload_list: "Upload IndiaMART / JustDial list (Excel)", leads_made: "new leads", added_old: "added to earlier leads",
		skipped_n: "rows without mobile / e-mail", last_check: "Last mail check", check_now: "Check mails now",
		pull_api: "IndiaMART Pull API: paid add-on, Phase 2", mailboxes: "Mailboxes", set_up: "set up", not_set_up: "not set up in ERPNext yet",
		on_word: "On", off_word: "Off", this_month2: "this month", source_word: "Source",
		erp_roles: "ERPNext roles", upload_failed: "File could not be sent.", draft_back: "Your unsaved form was filled back in.",
	});
	Object.assign(T.Marathi, {
		improvement_inbox: "सुधारणा इनबॉक्स", dept_visits: "विभाग भेट", erp_gaps: "ERP त्रुटी", app_users: "ॲप वापरकर्ते",
		change_list: "बदल यादी", projects: "प्रकल्प", training_progress: "प्रशिक्षण प्रगती", erpnext_desk: "ERPNext डेस्क",
		inbox_new: "नवीन, वर्गीकरण बाकी", inbox_working: "दुरुस्ती चालू", sort_as: "प्रकार", works_close: "चालते: बंद + DSI",
		fix_note: "काय केले? (बोला)", visit_note: "काय आढळले? (बोला)", not_today: "आज ॲपमध्ये नाही",
		problems_open: "उघड्या समस्या", visit_plan: "भेटीचे नियोजन", last_notes: "मागील भेटीच्या नोंदी", logged_today: "आज",
		never: "कधीच लॉगिन नाही", earlier: "आज नाही", first_pin_left: "पहिला PIN", of_word: "पैकी", made_word: "बनले",
		people_n2: "लोक", lessons_n: "धडे", finished_n: "सर्व पूर्ण", open_tasks: "उघडी कामे", late_tasks: "उशीर",
		did_extra: "＋ मी जादा काम केले", to_do: "करायचे", move_to: "या दिवशी हलवा", moved: "हलवले", load: "भार",
		routine: "आठवड्याचे ठरलेले काम", new_today: "आजचे नवीन", to_call: "कॉल करायचे", lead_saved: "लीड ERPNext CRM → Leads मध्ये सेव्ह झाली",
		lead_no: "लीड नं.", owner: "मालक", call_now: "आता कॉल करा", open_lead: "लीड उघडा", another_lead: "दुसरी लीड",
		camera: "कॅमेरा", gallery: "गॅलरी / स्क्रीनशॉट", pdf_file: "PDF / फाईल", retake: "पुन्हा घ्या", remove: "काढा",
		uploading: "पाठवत आहे…", uploaded: "पाठवले ✓", upload_retry: "नेटवर्क कमी, पुन्हा प्रयत्न…",
		open_chrome: "माईक / कॅमेरा Chrome मध्ये नीट चालतात. SK App Chrome मध्ये उघडण्यासाठी येथे दाबा.",
		mb_today: "आज", mb_leads: "लीड", mb_replied: "उत्तर", mb_waiting_help: "मोठा आकडा = थांबलेले मेल (नवीन). लाल = 2 तासांपेक्षा जास्त थांबलेला मेल. फक्त त्या बॉक्सचे मेल पाहण्यासाठी बॉक्स दाबा.", mb_move: "दुसऱ्या टीम मेलबॉक्समध्ये हलवा", mb_moved: "हलवले:", mb_late: "उत्तर न दिलेले मेल", marketing_list: "मार्केटिंग यादी", mk_help: "संभाव्य ग्राहक (लीड नाही): संपर्क टिकवण्यासाठी सणाच्या शुभेच्छा आणि प्रमोशन पाठवा. कोणाला रस असल्यास 'लीड बनवा' दाबा.", mk_people: "व्यक्ती", mk_sent_today: "आज तुम्ही पाठवलेल्या शुभेच्छा", mk_add: "व्यक्ती जोडा (व्हिजिटिंग कार्ड फोटो किंवा आवाज)", mk_city: "शहर", mk_greeting: "पाठवायच्या शुभेच्छा", mk_promo_text: "प्रमोशन मेसेज लिहा", mk_mail_all: "सर्वांना प्रमोशन मेल (ERPNext न्यूजलेटर)", open_erpnext: "ERPNext मध्ये उघडा", mk_not_sent: "अजून शुभेच्छा पाठवल्या नाहीत", mk_send: "WhatsApp वर पाठवा", mk_make_lead: "रस आहे: लीड बनवा", mk_need_name: "कृपया नाव द्या", mk_need_mobile: "कृपया मोबाइल किंवा ई-मेल द्या", mk_added: "मार्केटिंग यादीत जोडले", mk_existing: "ERPNext मध्ये आधीच आहे: मार्केटिंग यादीत टाकले", mk_upload: "एक्सेल यादी अपलोड करा (आधीचे कॉन्टॅक्ट)", mk_upload_help: "Name, Mobile (असल्यास Company, Email, City) कॉलम असलेली एक्सेल किंवा CSV. फोन किंवा Google Contacts ची फाइलही चालते. एकच मोबाइल दोनदा जोडला जात नाही.", mk_added_n: "जोडले", mk_existing_n: "ERPNext मध्ये आधीच", mkf_diwali: "दिवाळी", mkf_new_year: "नवीन वर्ष", mkf_sankranti: "संक्रांत", mkf_republic: "प्रजासत्ताक दिन", mkf_holi: "होळी", mkf_gudi_padwa: "गुढी पाडवा", mkf_independence: "स्वातंत्र्य दिन", mkf_ganesh: "गणेश चतुर्थी", mkf_dussehra: "दसरा", mkf_promotion: "प्रमोशन", gateway: "अकाउंट्स गेटवे", day_book: "डे बुक", cabin_discounts: "कोटेशन सूट", new_product: "नवीन प्रॉडक्ट / व्हेंडर", mails_n: "मेल", cold_calls: "कोल्ड कॉलिंग", cold_help: "आजचे कोल्ड कॉल (मार्केटिंग यादी, लीड नाहीत). कॉल करा, मग एक निकाल दाबा. उचलला नाही आणि नंतर कॉल आपोआप परत येतात; रस आहे दाबल्यावर New Lead उघडतो.", cc_done: "आजचे कॉल", cc_int_n: "रस आहे", cc_left: "आज बाकी", cc_not_picked: "उचलला नाही", cc_not_int: "रस नाही", cc_later: "नंतर कॉल", cc_interested: "रस आहे - गरज आहे", cc_profile: "कंपनी प्रोफाइल WhatsApp वर पाठवा", cc_pick_date: "पुन्हा कॉलची तारीख निवडा", cc_none: "आज कोल्ड कॉल नाहीत. नवीन दर सोमवारी येतात.", cold_total: "कोल्ड लीड", cold_not_called: "अजून कॉल नाही", cold_never: "अजून कॉल नाही", cold_interested: "रस आहे → माझे लीड", cold_move: "लीड नाही: मार्केटिंग यादीत हलवा", cold_moved: "हलवले", cold_to_mk: "मार्केटिंग यादीत हलवले", ocr_read: "फोटोवरून मजकूर वाचा", ocr_nothing: "फोटोवरून काही वाचता आले नाही. सरळ आणि चांगल्या प्रकाशात पुन्हा फोटो घ्या.", ocr_done: "फोटोवरून वाचले: कृपया तपासा", pm_find: "फोटोवरून आयटम शोधा", pm_looking: "फोटो जुळवत आहे…", pm_pick: "जवळचे आयटम: योग्य आयटम दाबा (तुमचा फोटो त्याचा नमुना म्हणून ठेवला जातो)", pm_first: "हा माल पहिल्यांदा: आयटम टाइप करून निवडा; तुमचा फोटो ठेवला जातो, पुढच्या वेळी फोटो तो सुचवेल", pm_saved: "फोटो आयटमचा नमुना म्हणून ठेवला", tc_title: "फोटोवरून मोजा", tc_help: "प्रत्येक नगावर एकदा टॅप करा. प्रत्येक टॅपला नंबर येतो; ↩ शेवटचा काढतो.", tc_pieces: "नग", tc_undo: "मागे", tc_use: "ही संख्या वापरा", rq_list: "एकदम अनेक आयटम: यादी लिहा, बोला किंवा 📷 फोटो घ्या (उदा. C channel 20 नग, MS plate 5 किलो)", rq_make_rows: "यादीतून ओळी बनवा", rq_rows_made: "ओळी बनल्या: प्रत्येक आयटम तपासा", rq_max: "एका मागणीत जास्तीत जास्त 20 आयटम", rq_more_lines: "ओळी जोडल्या नाहीत (जास्तीत जास्त 20)", rq_photo: "मालाचा किंवा हाताने लिहिलेल्या यादीचा फोटो", rq_check: "तपासा", goods_photo_need: "कृपया मालाचा क्वालिटी फोटो घ्या", to_post: "आलेला माल: तपासा आणि पोस्ट करा", to_post_help: "माल तपासा, मग पोस्ट दाबा. पोस्ट केल्यावरच स्टॉक वाढतो.", rate_missing: "दर नाही", rate_bill: "प्रति नग दर (बिलावरून)", rate_need: "सप्लायर बिलावरील दर द्या (स्टॉकची किंमत लागते):", remove_dup: "काढा (दोनदा सेव्ह)", tap_again: "काढण्यासाठी पुन्हा दाबा", photo_entry: "फोटो एंट्री", pe_help: "बिल, ई-इनव्हॉइस, व्हाउचर किंवा पेमेंट पुरावा: प्रकार निवडा, फोटो काढा, 'फोटो वाचा' दाबा, माहिती तपासा आणि 'ड्राफ्ट बनवा' दाबा. फोटोसह ERPNext मध्ये ड्राफ्ट बनतो; खाली पोस्ट करा.", pe_what: "हे काय आहे?", pe_supplier_bill: "सप्लायर बिल / ई-इनव्हॉइस", pe_expense: "खर्च बिल / पेटी कॅश व्हाउचर", pe_money_in: "पेमेंट मिळाले (चेक / UTR)", pe_money_out: "पेमेंट केले (बँक स्लिप / UTR)", pe_other: "इतर कागद", pe_photo: "फोटो किंवा PDF", pe_party: "ग्राहक / पार्टी (ऐच्छिक)", pe_ref: "बिल / रेफ नंबर (ऐच्छिक)", pe_submit: "ड्राफ्ट बनवा", pe_sales_invoice: "विक्री बिल", pe_read: "फोटो वाचा (याच फोनवर)", pe_reading: "फोटो वाचत आहे…", pe_pdf_type: "PDF फोनवर वाचता येत नाही: तपशील टाइप करा", pe_found_by: "सापडले:", pe_without_po: "PO शिवाय (SK पाहतील)", pe_source: "PO / माल पावतीवरून", pe_head: "खर्च खाते", pe_head_need: "(PO नसेल तर आवश्यक)", pe_billno_req: "पुरवठादार बिल क्रमांक *", pe_head_last: "या पुरवठादाराच्या मागील बिलात वापरलेले", pe_cc: "केबिन / नॉन-केबिन", pe_money: "कोणत्या खात्यातून / मध्ये", pe_taxable: "करपात्र रक्कम", pe_total: "बिल एकूण", pe_bill_date: "तारीख", pe_utr: "UTR / बँक रेफ", pe_bought: "काय घेतले", pe_find_docs: "ऑर्डर / बिले शोधा", pe_dup: "आधीच एंट्री झाली", pe_not_saved: "सेव्ह न झालेले फोटो", pe_retry: "पुन्हा करा", pe_remove: "काढा", pe_drafts: "पोस्ट करायचे माझे ड्राफ्ट", pe_no_po_flag: "PO शिवाय बिल: SK ना पाठवले", pe_made: "ड्राफ्ट बनला", pe_open_bills: "बाकी बिले", pe_sodn: "सेल्स ऑर्डर / डिलिव्हरी नोटवरून", pe_read_note: "प्रत्येक माहिती तपासा; चुकीचे दुरुस्त करा (तुमच्या दुरुस्त्या लक्षात ठेवल्या जातात)", pe_pending: "ERPNext मध्ये टाकायच्या फोटो एंट्री", pe_open: "ERPNext मध्ये टाका", pe_sent: "सबमिट झाले", gw_cash: "कॅश / बँक", gw_recv: "येणे", gw_pay: "देणे",
		gw_masters: "मास्टर्स", gw_transactions: "व्यवहार", gw_utilities: "युटिलिटी", gw_reports: "अहवाल", gw_more: "आणखी अहवाल",
		gw_desk: "ERPNext मध्ये उघडते", gw_pending: "बाकी", db_particulars: "तपशील", db_none: "या दिवशी व्हाउचर नाही",
		cash_today: "कॅश / बँक", to_collect: "येणे (Receivables)", to_pay: "देणे (Payables)", bills_to_post: "खरेदी बिल आणि डेबिट नोट",
		invoices: "विक्री बिल आणि क्रेडिट नोट", expenses: "जर्नल व्हाउचर", dir_expenses: "प्रत्यक्ष आणि अप्रत्यक्ष खर्च",
		segment_pnl: "विभागवार नफा-तोटा", month_close: "महिनावार अहवाल", ledger_wise: "लेजरनुसार", work_tab: "करायचे", show_settled: "भरलेले दाखवा", party_ledger: "पार्टी लेजर", open_bills: "बाकी बिले", this_month_only: "फक्त हा महिना", days_old: "दिवस", bill_no_s: "बिल",
		opening: "सुरुवातीची शिल्लक", closing: "शिल्लक", dr: "Dr", cr: "Cr", bills_n: "बिले", returns_n: "डेबिट / क्रेडिट नोट",
		drafts_n: "ड्राफ्ट", net: "निव्वळ", direct: "प्रत्यक्ष", indirect: "अप्रत्यक्ष", gross: "एकूण नफा", net_pl: "निव्वळ नफा-तोटा",
		common_cost: "सामायिक (विभागले नाही)", closing_list: "क्लोजिंग यादी", month_pl: "महिनावार नफा-तोटा", inv_n: "बिले",
		team_box: "टीम मेलबॉक्स", my_customers: "माझे ग्राहक", st_New: "नवीन", st_Taken: "घेतले", st_Replied: "उत्तर दिले",
		"st_Lead made": "लीड बनली", "st_Not a lead": "लीड नाही", st_Complaint: "तक्रार", mb_complaint_help: "मेलने आलेली ग्राहक तक्रार: तक्रारी मध्ये नोंदवा (ग्राहक, प्रकार, फोटो).",  take: "मी उत्तर देतो", give_to: "यांना द्या", make_lead_btn: "लीड बनवा",
		not_lead: "लीड नाही", reply: "उत्तर", reply_q: "तुमचे उत्तर (बोला किंवा लिहा)", by_word: "", lead_sources: "लीड स्रोत",
		upload_list: "IndiaMART / JustDial यादी (Excel) अपलोड करा", leads_made: "नवीन लीड", added_old: "जुन्या लीडमध्ये जोडले",
		skipped_n: "मोबाईल / ईमेल नसलेल्या ओळी", last_check: "शेवटची मेल तपासणी", check_now: "आता मेल तपासा",
		pull_api: "IndiaMART Pull API: पैशाची सेवा, टप्पा 2", mailboxes: "मेलबॉक्स", set_up: "तयार", not_set_up: "ERPNext मध्ये अजून नाही",
		on_word: "चालू", off_word: "बंद", this_month2: "या महिन्यात", source_word: "स्रोत",
		erp_roles: "ERPNext रोल", upload_failed: "फाईल पाठवता आली नाही.", draft_back: "सेव्ह न केलेला फॉर्म परत भरला.",
	});
	// change list point 2: Cabin / Non-Cabin customers
	Object.assign(T.English, {
		commission: "Commission", order_pnl: "Order P&L", cm_any: "Any commission?", cm_yes: "Yes", cm_no: "No", cm_agent: "Agent (added by Accounts)", cm_no_agent: "Agent not in the list? Ask Shraddha (Accounts) to add the agent first.",
		cm_fixed: "Fixed Rs", cm_pct: "% of order (before GST)", cm_value: "Commission Rs or %", cm_condition: "When payable", cm_cond_default: "After customer payment, in proportion", cm_proof: "Photo / voice note of what was agreed",
		cm_need_any: "Please answer: Any commission?", cm_check: "Profit check", cm_sale: "Sale (before GST)", cm_cost: "Cost", cm_overhead: "Overhead", cm_net: "Net profit", cm_red: "RED: profit below SK's minimum, SK decides", cm_ok_profit: "Profit OK",
		cm_max: "Max commission allowed", cm_waiting: "Waiting for SK", cm_approved_lock: "Approved by SK (locked)", cm_rejected: "Rejected by SK", cm_promised: "Promised", cm_approved: "Approved", cm_paid: "Paid", cm_pending_je: "approved, not yet paid",
		cm_received: "Customer paid", cm_due: "Due now", cm_tds: "TDS", cm_net_pay: "Net to pay", cm_claim: "Claim commission", cm_claim_amt: "Amount to claim (Rs, before TDS)", cm_claim_sent: "Claim sent to SK", cm_claims: "Claims",
		cm_help: "Commission on your orders: SK approves the promise, then claim it when the customer has paid. The card shows if it is OK to pay.", cm_add_old: "Add commission to an old order", cm_none: "No order with commission yet",
		cm_promises: "Commission promises", cm_claims_wait: "Commission claims", cm_change_amt: "Approve a different amount? (empty = as promised)", cm_cost_src: "cost from", cm_pnl_help: "Every order with an agent commission, RED first. Net = sale - cost - commission - overhead.",
		cm_je: "Draft entry for Accounts", cm_save: "Save commission", cm_saved: "Commission saved: waiting for SK",
		customers: "Customers", my_quotes: "My Quotes", mq_why: "Your quotations, newest first. Tap PDF to open.", mq_none: "No quotations yet", activities: "Today's activities", act_title: "Today's activities", act_auto: "from ERPNext", call_list: "Phone call list", call_list_why: "The app cannot read your phone's calls. Once a day, export the call history from your phone (CSV / Excel) and upload it here: every call to a lead or deal number is added to that lead.", call_list_up: "Upload call list", call_list_pick: "Pick the call list file first", call_list_done: "Calls added", call_list_already: "already there", call_list_other: "not a lead", new_joiner: "New joiner", nj_why: "Photo the joining form and PAN / Aadhaar: the boxes fill by themselves. Check each box, correct it, then save. It becomes an ERPNext Employee.", nj_form_photo: "Joining form", nj_id_photo: "PAN / Aadhaar card", nj_name: "Full name", nj_gender: "Gender", nj_dob: "Date of birth", nj_join: "Joining date", nj_address: "Current address", nj_emname: "Emergency contact name", nj_emmob: "Emergency number", nj_no_bank: "Bank details are not taken in the app.", nj_saved: "Employee made", sales_owner: "Customer → salesperson", so_why: "Pick who sells to each customer. Their sale from Tally then shows on that person's graph. Biggest customers first.", so_done: "customers given a salesperson", so_this_year: "this year", so_no_customer: "not a customer in ERPNext yet", tag_tally: "Tag from Tally (Cabin / Non-Cabin sales)", seg_not_set: "Segment not set", co_both: "Both companies", seg_all: "All", seg_cabin: "Cabin", seg_noncabin: "Non-Cabin",
		pick_segment: "Please pick the segment (Cabin or Non-Cabin)", orders_word: "orders", tag_hint: "Tap the segment: the right team then sees this customer.",
		seen_by_mgmt: "Customers without a segment are seen by Management only until tagged.",
		"Cabin": "Cabin", "Non-Cabin": "Non-Cabin",
	});
	Object.assign(T.Marathi, {
		commission: "कमिशन", order_pnl: "ऑर्डर नफा-तोटा", cm_any: "कमिशन आहे का?", cm_yes: "होय", cm_no: "नाही", cm_agent: "एजंट (लेखा विभागाने जोडलेला)", cm_no_agent: "एजंट यादीत नाही? आधी श्रद्धा (लेखा) यांना एजंट जोडायला सांगा.",
		cm_fixed: "ठराविक रु.", cm_pct: "ऑर्डरचे % (GST आधी)", cm_value: "कमिशन रु. किंवा %", cm_condition: "कधी देय", cm_cond_default: "ग्राहकाने पैसे दिल्यावर, त्या प्रमाणात", cm_proof: "ठरलेल्या गोष्टीचा फोटो / आवाज नोंद",
		cm_need_any: "कृपया उत्तर द्या: कमिशन आहे का?", cm_check: "नफा तपासणी", cm_sale: "विक्री (GST आधी)", cm_cost: "खर्च", cm_overhead: "ओव्हरहेड", cm_net: "निव्वळ नफा", cm_red: "लाल: नफा SK यांच्या किमानपेक्षा कमी, SK ठरवतील", cm_ok_profit: "नफा ठीक",
		cm_max: "जास्तीत जास्त कमिशन", cm_waiting: "SK यांच्याकडे थांबले", cm_approved_lock: "SK यांनी मंजूर (लॉक)", cm_rejected: "SK यांनी नाकारले", cm_promised: "ठरलेले", cm_approved: "मंजूर", cm_paid: "दिले", cm_pending_je: "मंजूर, अजून दिले नाही",
		cm_received: "ग्राहकाने दिले", cm_due: "आता देय", cm_tds: "TDS", cm_net_pay: "निव्वळ देय", cm_claim: "कमिशन मागणी", cm_claim_amt: "मागणी रक्कम (रु., TDS आधी)", cm_claim_sent: "मागणी SK यांना पाठवली", cm_claims: "मागण्या",
		cm_help: "तुमच्या ऑर्डरवरील कमिशन: SK ठरलेले मंजूर करतात, ग्राहकाने पैसे दिल्यावर मागणी करा. कार्डवर देय योग्य आहे का ते दिसते.", cm_add_old: "जुन्या ऑर्डरला कमिशन जोडा", cm_none: "अजून कमिशन असलेली ऑर्डर नाही",
		cm_promises: "कमिशन ठरलेले", cm_claims_wait: "कमिशन मागण्या", cm_change_amt: "वेगळी रक्कम मंजूर करायची? (रिकामे = ठरल्याप्रमाणे)", cm_cost_src: "खर्च:", cm_pnl_help: "एजंट कमिशन असलेल्या सर्व ऑर्डर, लाल आधी. निव्वळ = विक्री - खर्च - कमिशन - ओव्हरहेड.",
		cm_je: "लेखा विभागासाठी ड्राफ्ट एंट्री", cm_save: "कमिशन जतन करा", cm_saved: "कमिशन जतन: SK यांच्याकडे थांबले",
		customers: "ग्राहक", my_quotes: "माझी कोटेशन", mq_why: "तुमची कोटेशन, नवीन आधी. PDF दाबून उघडा.", mq_none: "अजून कोटेशन नाही", activities: "आजची कामे", act_title: "आजची कामे", act_auto: "ERPNext मधून", call_list: "फोनची कॉल यादी", call_list_why: "ॲप तुमच्या फोनचे कॉल वाचू शकत नाही. दिवसातून एकदा फोनमधून कॉल हिस्टरी (CSV / Excel) काढा व इथे अपलोड करा: लीडच्या नंबरवरील प्रत्येक कॉल त्या लीडवर जोडला जाईल.", call_list_up: "कॉल यादी अपलोड करा", call_list_pick: "आधी कॉल यादीची फाइल निवडा", call_list_done: "कॉल जोडले", call_list_already: "आधीच होते", call_list_other: "लीड नाही", new_joiner: "नवीन कर्मचारी", nj_why: "जॉइनिंग फॉर्म व PAN / आधारचा फोटो घ्या: बॉक्स आपोआप भरतील. प्रत्येक बॉक्स तपासा, दुरुस्त करा, मग जतन करा. ERPNext मध्ये Employee बनेल.", nj_form_photo: "जॉइनिंग फॉर्म", nj_id_photo: "PAN / आधार कार्ड", nj_name: "पूर्ण नाव", nj_gender: "लिंग", nj_dob: "जन्मतारीख", nj_join: "रुजू तारीख", nj_address: "सध्याचा पत्ता", nj_emname: "आपत्कालीन संपर्क नाव", nj_emmob: "आपत्कालीन नंबर", nj_no_bank: "बँक तपशील ॲपमध्ये घेत नाही.", nj_saved: "कर्मचारी तयार", sales_owner: "ग्राहक → विक्रेता", so_why: "प्रत्येक ग्राहक कोण सांभाळतो ते निवडा. त्याची Tally विक्री त्या व्यक्तीच्या ग्राफवर दिसेल. मोठे ग्राहक आधी.", so_done: "ग्राहकांना विक्रेता दिला", so_this_year: "या वर्षी", so_no_customer: "ERPNext मध्ये ग्राहक नाही", tag_tally: "Tally प्रमाणे विभाग लावा", seg_not_set: "विभाग ठरवलेला नाही", co_both: "दोन्ही कंपन्या", seg_all: "सर्व", seg_cabin: "केबिन", seg_noncabin: "नॉन-केबिन",
		pick_segment: "कृपया विभाग निवडा (केबिन की नॉन-केबिन)", orders_word: "ऑर्डर", tag_hint: "विभागावर टॅप करा: योग्य टीमला हा ग्राहक दिसेल.",
		seen_by_mgmt: "विभाग नसलेले ग्राहक टॅग होईपर्यंत फक्त व्यवस्थापनाला दिसतात.",
		"Cabin": "केबिन", "Non-Cabin": "नॉन-केबिन",
	});
	// change list point 3: CEO "View Member App"
	Object.assign(T.English, {
		view_member: "View Member App", viewing: "Viewing", viewing_app: "app", exit_view: "Exit", work_as: "Work as", working_as: "Working as", work_mark: "entries get the 👑 CEO mark", view_only_short: "View only", by_ceo: "Entered by the CEO on behalf of the member", view_only: "View only: nothing is saved, sent or called in the member's name", view_only_login: "View only login. You cannot change data.", ro_badge: "View only",
		idea_q: "💡 Your idea for this page (speak or type)", idea_sent: "Idea sent to the AI & ERP desk", last_active: "last active",
		view_hint: "Tap a member: the app opens exactly as they see it, with their data. View only.",
	});
	Object.assign(T.Marathi, {
		view_member: "सदस्याचे ॲप पहा", viewing: "पाहत आहे:", viewing_app: "यांचे ॲप", exit_view: "बाहेर", work_as: "यांच्या वतीने काम", working_as: "वतीने काम:", work_mark: "नोंदींना 👑 CEO खूण", view_only_short: "फक्त पाहणे", by_ceo: "CEO ने सदस्याच्या वतीने नोंदवले", view_only: "फक्त पाहणे: सदस्याच्या नावाने काहीही सेव्ह, पाठवले किंवा कॉल होत नाही", view_only_login: "फक्त पाहण्यासाठी लॉगिन. तुम्ही माहिती बदलू शकत नाही.", ro_badge: "फक्त पाहणे",
		idea_q: "💡 या पानासाठी तुमची कल्पना (बोला किंवा लिहा)", idea_sent: "कल्पना AI & ERP डेस्ककडे पाठवली", last_active: "शेवटचे सक्रिय",
		view_hint: "सदस्यावर टॅप करा: ॲप त्यांना दिसते तसेच, त्यांच्या माहितीसह उघडते. फक्त पाहणे.",
	});
	// SK 26-Oct: short main screen with levels, SAS, Leadership & Strategy, Target Action Plan, receipt bill check
	Object.assign(T.English, {
		co_flow: "Company flow", all_dash: "All dashboards", to_plan: "Orders to plan", fl_order_received: "Order received → Sales Order", fl_confirm: "Confirm order (factory can plan)",
		cq_title: "Cabin quotation", cq_why: "Price from SK's rate card: the same cabin gets the same price from anyone. You cannot type the price.",
		cq_type: "Cabin type", cq_design: "Other (LGSF, modular, container, bigger): design price", cq_l: "Length (ft)", cq_w: "Width (ft)", cq_h: "Height (ft)",
		cq_opts: "Options", cq_km: "Distance from Talegaon plant (km)", cq_crane: "Crane for unloading", cq_transport: "Add transport to site", cq_disc: "Discount %", cq_disc_max: "you can give up to",
		cq_disc_sk: "above this SK approves", cq_corr: "Corrected amount, all cabins (excl. GST) – leave empty to use the suggested one",
		cq_corr_how: "Your corrected amount goes into the quote and is kept against this cabin's specification; the next similar quote learns from it once SK approves or it becomes an order.",
		cq_suggested: "Suggested amount (rate card, excl. GST)", cq_learned: "Learned from past corrections:", cq_from: "from", cq_quotes: "quotes", cq_use: "Use this",
		cq_no_learn: "No learned amount yet for this size", cq_corr_or: "Give either a corrected amount or a discount %, not both", cq_below: "below the suggested amount",
		cq_price: "Price (excl. GST)", cq_revise: "Revise", cq_new: "New quotation", cq_saved: "Quotation saved",
		cq_waiting: "Discount sent to SK for approval; the quote is saved without it", cq_design_go: "The price comes from design (Design quote value on the deal). Write what the cabin is and its specification.", cq_not_saved: "The quotation was not saved in ERPNext. Please try again or send a screenshot to SK.", cq_design_what: "What is the cabin (LGSF office, container ...)", cq_design_spec: "Specification, one line each (prints on the quote)",
		bq_type: "Building: PUF / EPS labour camp or site office (G+0 to G+2)", bq_title: "Building quotation (PUF / EPS)",
		bq_why: "Same method and rates as SK's Quotation Calculator: area x rate card. You cannot type the price.",
		bq_panel: "Panel", bq_elec: "Electrical work in SK scope", bq_trans: "Transport in SK scope", bq_zone: "Delivery zone", bq_delivery: "Delivery time",
		bq_payment: "Payment terms", bq_disc: "Special discount Rs / sq ft", bq_block: "Building", bq_name: "Name (e.g. Labour room)", bq_code: "Structure code (drawing)",
		bq_l: "Length L (m)", bq_w: "Width W (m)", bq_h: "Height (m)", bq_floors: "Floors", bq_nos: "No. of same buildings", bq_cw: "Canopy / walkway width (m)",
		bq_cs: "Canopy sides (0 / 1 front / 2 both)", bq_sw: "Staircase width (m)", bq_sl: "Staircase length (m)", bq_sn: "No. of staircases",
		bq_rd: "Room depth (ft)", bq_rw: "Room width (ft)", bq_pp: "People per room", bq_ov: "Rate override Rs / sq ft (SK only)", bq_addons: "Add-on items",
		bq_area: "Total area", bq_cap: "Capacity", bq_beds: "suggested double bunk beds", bq_margin: "Margin", bq_minrate: "lowest rate for target margin",
		bq_ok: "OK to send", bq_need: "SK approval needed", bq_optional: "optional",
		np_help: "Say or type it in one line, e.g. “Cabin 10 x 30 x 8.8 subcontracted to AI Portable Cabin”. Check what the app understood, then Add.",
		np_line: "What to add", np_read: "Read", np_type: "Product", np_new_type: "New product (next number)", np_name: "Product name (new product only)",
		np_vendor: "Vendor (in ERPNext)", np_new_vendor: "or new vendor name", np_sub: "Subcontracted: the vendor makes it", np_add: "Add in ERPNext",
		np_will: "Will add", np_have: "Already in ERPNext", np_added: "Added",
		cq_other: "Other quotation (non-cabin)", cq_rc: "Rate card", cq_disc_list: "Quotation discounts", cq_ok: "Approve", cq_no: "Reject",
		fl_new_quote: "Make quotation", dq_price: "Design price", dq_one: "The quotation is made from the deal and Design's drawing data: size, options and price. Nothing to type again.", dq_other_price: "Different price?", dq_corr_how: "Only if you agreed another price with the customer. Below the cost it waits for SK's OK.", dq_waits_sk: "Quotation saved. Your price waits for SK's OK before it goes out.", dq_existing: "Quote already on this deal", price_too_big: "This price looks wrong (too big). Please check the number", dq_ex_sent: "Already sent to the customer", dq_ex_draft: "Not sent yet", dq_ex_waiting: "Price waits for SK's OK", dq_keep: "Keep this price", dq_new_price: "Make it with the new price", qg_design: "Design", qg_drawing_ok: "Customer's OK on the drawing: tap Drawing approved", qg_size: "Cabin size (length x width) in the requirement", qg_mobile_no: "Customer's mobile number", qg_customer: "Customer's company or name", dq_title: "Quote PDF made outside SK App (reference only)", dq_how: "This PDF is not sent to the customer. Tap Make quotation above and write the scope and specification lines: the quote prints in the SK format.", dq_amount: "Quote amount ₹ (before GST)", dq_make: "Make ERPNext quotation", dq_done: "Quotation saved in ERPNext ✓", fl_quote_why: "Saved in ERPNext as a Quotation for this customer (the customer is made by itself). The PDF opens to send.",
		fl_add_item: "Add item", fl_rate_blank: "blank = price list", fl_valid: "Valid for days", fl_desc: "Description (Enter = new line)", fl_terms: "Terms / note", fl_quote_saved: "Quotation saved",
		fl_order_why: "Order received = Deal Won. The Sales Order is made from the quotation and submitted.", fl_delivery: "Promised delivery date", fl_po_no: "Customer PO no",
		g_fill: "Please fill first", g_missing: "Data missing: this cannot move on until it is filled", g_save: "Save details", g_locked: "Locked: fill first",
		g_cust: "Customer details for GST bill", sg_title: "This GSTIN is already in ERPNext", sg_why: "GSTIN {0} belongs to the customer below. Use it, so the quote, order and bills all go to the one customer.",
		sg_use: "Use this customer", sg_after: "The deal's company and customer change to this one; the empty customer made for the deal is closed as a duplicate.", sg_done: "Deal now on customer",
		po_not_placed: "PO kept as draft; sent to the PO maker to fill", df_approve: "Drawing approved by the customer", df_approved: "Drawing approval recorded", df_quote_wait: "Quote cannot be made yet",
		df_submitted: "Quotation made and submitted (sent): the PDF opens",
		wb_title: "Deal Won but NO Sales Order in ERPNext", wb_need: "Sales Order with the customer PO number + PO date (or PO copy), delivery date and value, submitted",
		qb_title: "Quote NOT in ERPNext yet: do not send any quote PDF", qb_missing: "Missing", qb_who: "Who fills it", qb_you: "You (deal owner)",
		qb_fill: "Fill customer details now", qb_ready: "Customer details are complete. Make the quotation now; its PDF is the one to send.",
		qb_why: "Design's PDF is only a reference. Only the quotation made here is saved in ERPNext and may go to the customer.",
		cust_first: "Fill the customer details above first (GSTIN or No GSTIN, billing address, mobile). Then the quote buttons appear.", g_gstin: "GSTIN (15 letters / digits)", g_unreg: "Customer has no GSTIN (unregistered)", g_unreg_why: "Why no GSTIN",
		g_addr: "Billing address", g_city: "City", g_state: "State", g_pin: "PIN code", g_cmobile: "Customer mobile", g_cust_ok: "Customer complete ✓",
		g_qsubmit: "Submit quotation (send to customer)", g_qsubmitted: "Quotation submitted ✓", g_order_date: "Order date", g_po_date: "PO date",
		g_po_photo: "PO copy (photo / PDF)", g_po_or_photo: "Customer PO number or PO copy", g_won: "Deal Won ✓ Sales Order submitted", g_wait_confirm: "Saved. Waiting for the manager's Confirm; the deal turns Won then",
		g_count_all: "Count every line (0 if none)", g_reason: "Reason", dmk_leads: "leads", dmk_quotation: "quotes", dmk_sales_order: "orders", dmk_requests: "requests", dmk_night: "night check", g_data_missing: "Data missing", r2_screen: "Round 2 on the tablet", r2_feel: "Your overall feel (1-5)", r2_note: "Your note (speak)", r2_final_note: "Your decision is final; Claude only combines it with Round 1 (40 / 60) in the Final card. No video, no face analysis: your eyes, your taps.", r2_claude_q: "Claude's question", r2_own: "your own question", r2_why: "Why this question", r2_evidence: "Round 1", r2_quality: "Answer quality", r2_confidence: "Confidence", r2_attitude: "Attitude", r2_flex: "Flexibility", r2_see: "What you see (tap any)", r2_my_note: "My note (hold to speak)", r2_add_own: "Add my own question (type or speak)", r2_combined: "combined", hiring: "Hiring", round2: "Round 2 (CEO)", interview: "Interview", hr_why: "Candidates from WhatsApp, WorkIndia or walk-in become ERPNext Job Applicants. Round 1 on the tablet or by the bot; Claude scores on its schedule; you send to SK or hold. No salary anywhere.", hr_bot_on: "WhatsApp bot on", hr_bot_off: "WhatsApp bot off: you tap Send by WhatsApp on the ready messages", hr_new: "New candidates", hr_today: "Today's interviews", hr_waiting: "Waiting for SK", hr_handed_list: "Need HR (bot handed over)", hr_handed: "needs HR", hr_add: "Add candidate (resume photo + voice note)", hr_job: "Job", hr_lang: "Language", hr_resume: "Resume (photo / PDF)", hr_note: "Note (speak)", hr_workindia: "Upload WorkIndia Excel", hr_workindia_why: "Export from WorkIndia (Job > Matches > Export to Excel). Age and gender columns are never read; the same mobile is not added twice.", hr_workindia_file: "WorkIndia Excel / CSV", hr_workindia_go: "Load candidates", hr_wi_made: "added", hr_wi_skipped: "skipped (duplicate / no mobile)", hr_console: "Bot test console (Mac)", hr_send_wa: "Send by WhatsApp", hr_free_replies: "free replies this month", hr_reply_by_hand: "reply by hand in the Business app", hr_apply_links: "Apply links per job (for WhatsApp / WorkIndia)", hr_console_why: "Talk to the bot as a candidate. The real WhatsApp link goes live after the hosting move.", hr_console_msg: "Message as the candidate", hr_console_photo: "send a resume photo", hr_console_voice: "send a voice note", hr_no_job: "no job yet", hr_start: "Start Round 1", hr_years: "years", hr_applied: "applied", hr_fit: "Resume fit", hr_fit_wait: "Resume not read yet (Claude's scheduled run reads it; until then HR reads it)", hr_claims: "Claims to check in Round 1", hr_result: "Round 1 result", hr_rank: "rank", hr_reliability: "Reliability", hr_strengths: "Strengths", hr_concerns: "Concerns", hr_resume_check: "Resume check", hr_ask_r2: "Ask in Round 2", hr_not_enough: "not enough answer", hr_scoring_wait: "answers sent; Claude scores at 9:47, 13:47 or 17:47", hr_answers: "Round 1 answers", hr_actions: "Actions", hr_send_sk: "Send to SK", hr_hold: "Hold", hr_selected: "Selected", hr_not_selected: "Not selected", hr_w2: "Received message", hr_w6: "On-hold message", hr_w7: "Not-selected message", hr_book_r1: "Book Round 1", hr_book_r2: "Book Round 2", hr_no_slot: "No free slot", hr_booked: "Booked", hr_added: "Candidate added", hr_status: "Status", hr_open_wa: "Open in WhatsApp and send", hr_claude_notes: "Claude's notes", tr_Attitude: "Attitude", "tr_Role Skill": "Role skill", "tr_Learning Ability": "Learning ability", tr_Flexibility: "Flexibility", tr_Communication: "Communication", iv_consent_en: "Your answers are recorded for hiring only. Kept 6 months if not selected.", iv_consent_mr: "तुमची उत्तरे फक्त भरतीसाठी रेकॉर्ड केली जातील. निवड न झाल्यास ६ महिने ठेवली जातील.", iv_agree: "I agree", iv_q: "Question", iv_hear: "Hear question", iv_speak: "Press and speak", iv_typed: "The answer appears here (or type it)", iv_photo: "Take photo of answer sheet", iv_steps: "Steps right (HR marks)", iv_repeat: "Repeat", iv_skip: "Skip", iv_next: "Next", iv_finish: "Finish, thank you", iv_end: "Finished, thank you", iv_teach_hint: "The app explains a small task; the candidate explains it back. HR marks how many of the 4 steps were right.", iv_hr_only: "HR only: Next saves the answer. The candidate never sees scores.", r2_today: "Round 2 today", r2_waiting: "Waiting for your decision", of: "of", rq_customer: "Customer requirement", rq_update: "Update", rq_none: "Not written yet: tap Update", rq_hint: "Size, type, qty, site, special needs. One line each. Speak or type.", read_none: "Could not read the photo, please type the boxes", nx_title: "Next call", adv_why: "Advances paid to staff and labour, and what was recovered, from ERPNext. Each person\u2019s balance comes from entries tagged with that employee. No salary is shown.", adv_total: "Total advances outstanding", adv_given: "Advance", adv_bills: "approved bills", adv_waiting: "bills waiting approval", adv_how: "Staff submit their bills against the advance in Leave & Expense → Expense (photo of each bill); SK approves them in the Approve tab; approved bills reduce the advance here.", adv_people: "People", adv_to_recover: "to recover", adv_extra: "recovered extra", adv_entries: "entries", adv_none_tagged: "No entry is tagged with an employee yet", adv_untagged: "Not tagged with an employee yet (Accounts to tag)", repeat_of: "Repeat of", quick_lost: "Lost", nx_tom: "Tomorrow", nx_3d: "In 3 days", nx_1w: "In 1 week", nx_when: "Date and time", nx_stage: "Stage now", nx_same: "No change", nx_skip: "Skip", nx_pick: "Pick a date or a stage, or tap Skip", nx_task: "Next call", lost_why: "why was it lost?", lost_reason: "Reason", lost_pick: "Pick a reason", lost_note: "Note (speak or type; needed for Other)", err_hint: "Not saved, please correct and try again · जतन झाले नाही, दुरुस्त करून पुन्हा प्रयत्न करा", ex_filled: "Filled from ERPNext (existing customer)", ex_sales: "salesperson", ex_last_order: "last order", ex_customer: "Customer", ex_old_lead: "old lead", ex_old_deal: "deal", ex_org: "CRM organization", ex_last_activity: "last activity",
		fl_so_saved: "Sales Order saved", fl_plan_why: "Confirmed orders without a Work Order. Make one per cabin; its stages become job cards.",
		fl_no_bom: "No BOM made (optional)", fl_make_wo: "Make Work Order", fl_wo_saved: "Work Order saved",
		more: "More", grp_work: "My work", grp_me: "Me", grp_help: "Help", leadership: "Leadership & Strategy",
		sas_self: "self score", sas_assessor: "assessor score", sas_no_assessor: "no assessor score yet", sas_raise: "Raise your SAS score: do these first",
		sas_weak: "Weakest points", sas_actions: "Actions in the app", sas_evidence: "Proof recorded this month",
		plan_today: "Today's plan from your target", plan_month: "Month", plan_calls: "Calls", plan_leads: "New leads", plan_quotes: "Quotes",
		plan_behind: "Behind this month's target by", bill_no_q: "Supplier bill / challan no",
	});
	Object.assign(T.Marathi, {
		co_flow: "कंपनी फ्लो", all_dash: "सर्व डॅशबोर्ड", to_plan: "प्लॅन करायच्या ऑर्डर", fl_order_received: "ऑर्डर मिळाली → सेल्स ऑर्डर", fl_confirm: "ऑर्डर निश्चित करा (फॅक्टरी प्लॅन करू शकते)",
		cq_title: "केबिन कोटेशन", cq_why: "SK च्या रेट कार्डनुसार किंमत: एकाच केबिनला कोणीही केले तरी एकच किंमत. किंमत टाइप करता येत नाही.",
		cq_type: "केबिन प्रकार", cq_design: "इतर (LGSF, मॉड्युलर, कंटेनर, मोठे): डिझाइनची किंमत", cq_l: "लांबी (फूट)", cq_w: "रुंदी (फूट)", cq_h: "उंची (फूट)",
		cq_opts: "पर्याय", cq_km: "तळेगाव प्लांटपासून अंतर (किमी)", cq_crane: "उतरवण्यासाठी क्रेन", cq_transport: "साइटपर्यंत वाहतूक जोडा", cq_disc: "सूट %", cq_disc_max: "तुम्ही देऊ शकता",
		cq_disc_sk: "त्यापेक्षा जास्त SK मंजूर करतात", cq_corr: "दुरुस्त रक्कम, सर्व केबिन (GST वगळून) – सुचवलेली रक्कम वापरायची असल्यास रिकामे ठेवा",
		cq_corr_how: "तुमची दुरुस्त रक्कम कोटेशनमध्ये जाते आणि या केबिनच्या स्पेसिफिकेशनसोबत जतन होते; SK मंजूर केल्यावर किंवा ऑर्डर आल्यावर पुढील तसेच कोटेशन त्यातून शिकते.",
		cq_suggested: "सुचवलेली रक्कम (रेट कार्ड, GST वगळून)", cq_learned: "मागील दुरुस्त्यांवरून शिकलेली रक्कम:", cq_from: "", cq_quotes: "कोटेशनवरून", cq_use: "हीच वापरा",
		cq_no_learn: "या आकारासाठी अजून शिकलेली रक्कम नाही", cq_corr_or: "दुरुस्त रक्कम किंवा सूट %, यापैकी एकच द्या", cq_below: "सुचवलेल्या रकमेपेक्षा कमी",
		cq_price: "किंमत (GST वगळून)", cq_revise: "सुधारणा", cq_new: "नवीन कोटेशन", cq_saved: "कोटेशन जतन झाले",
		cq_waiting: "सूट SK कडे मंजुरीसाठी पाठवली; कोटेशन सूटशिवाय जतन झाले", cq_design_go: "किंमत डिझाइनकडून येते (डीलवरील Design quote value). केबिन काय आहे व स्पेसिफिकेशन लिहा.", cq_not_saved: "कोटेशन ERPNext मध्ये जतन झाले नाही. पुन्हा प्रयत्न करा किंवा SK ला स्क्रीनशॉट पाठवा.", cq_design_what: "केबिन काय आहे (LGSF ऑफिस, कंटेनर ...)", cq_design_spec: "स्पेसिफिकेशन, एका ओळीत एक (कोटेशनवर छापते)",
		bq_type: "बिल्डिंग: PUF / EPS लेबर कॅम्प किंवा साइट ऑफिस (G+0 ते G+2)", bq_title: "बिल्डिंग कोटेशन (PUF / EPS)",
		bq_why: "SK च्या Quotation Calculator सारखीच पद्धत व दर: क्षेत्रफळ x रेट कार्ड. किंमत टाइप करता येत नाही.",
		bq_panel: "पॅनल", bq_elec: "इलेक्ट्रिकल काम SK कडे", bq_trans: "वाहतूक SK कडे", bq_zone: "डिलिव्हरी झोन", bq_delivery: "डिलिव्हरी वेळ",
		bq_payment: "पेमेंट अटी", bq_disc: "विशेष सूट रु / चौ फूट", bq_block: "बिल्डिंग", bq_name: "नाव (उदा. लेबर रूम)", bq_code: "स्ट्रक्चर कोड (ड्रॉइंग)",
		bq_l: "लांबी L (मी)", bq_w: "रुंदी W (मी)", bq_h: "उंची (मी)", bq_floors: "मजले", bq_nos: "अशा बिल्डिंग किती", bq_cw: "कॅनोपी / वॉकवे रुंदी (मी)",
		bq_cs: "कॅनोपी बाजू (0 / 1 समोर / 2 दोन्ही)", bq_sw: "जिना रुंदी (मी)", bq_sl: "जिना लांबी (मी)", bq_sn: "जिने किती",
		bq_rd: "खोली खोली (फूट)", bq_rw: "खोली रुंदी (फूट)", bq_pp: "प्रति खोली लोक", bq_ov: "दर बदल रु / चौ फूट (फक्त SK)", bq_addons: "इतर वस्तू",
		bq_area: "एकूण क्षेत्रफळ", bq_cap: "क्षमता", bq_beds: "सुचवलेले डबल बंक बेड", bq_margin: "मार्जिन", bq_minrate: "टार्गेट मार्जिनसाठी किमान दर",
		bq_ok: "पाठवायला ठीक", bq_need: "SK ची मंजुरी लागेल", bq_optional: "ऐच्छिक",
		np_help: "एका ओळीत बोला किंवा टाइप करा, उदा. “Cabin 10 x 30 x 8.8 subcontracted to AI Portable Cabin”. अ‍ॅपला काय समजले ते तपासा, मग जोडा.",
		np_line: "काय जोडायचे", np_read: "वाचा", np_type: "प्रॉडक्ट", np_new_type: "नवीन प्रॉडक्ट (पुढचा नंबर)", np_name: "प्रॉडक्ट नाव (फक्त नवीन)",
		np_vendor: "व्हेंडर (ERPNext मध्ये)", np_new_vendor: "किंवा नवीन व्हेंडर नाव", np_sub: "सबकॉन्ट्रॅक्ट: व्हेंडर बनवतो", np_add: "ERPNext मध्ये जोडा",
		np_will: "जोडले जाईल", np_have: "आधीच ERPNext मध्ये", np_added: "जोडले",
		cq_other: "इतर कोटेशन (नॉन-केबिन)", cq_rc: "रेट कार्ड", cq_disc_list: "कोटेशन सूट", cq_ok: "मंजूर", cq_no: "नाकारा",
		fl_new_quote: "कोटेशन बनवा", dq_price: "डिझाईनची किंमत", dq_one: "कोटेशन डील व डिझाईनच्या ड्रॉइंग माहितीवरून बनते: साइज, पर्याय व किंमत. पुन्हा काही टाइप करायचे नाही.", dq_other_price: "वेगळी किंमत?", dq_corr_how: "ग्राहकाशी वेगळी किंमत ठरली असेल तरच. खर्चापेक्षा कमी असल्यास SK च्या OK ची वाट पाहील.", dq_waits_sk: "कोटेशन जतन झाले. तुमची किंमत पाठवण्याआधी SK च्या OK ची वाट पाहत आहे.", dq_existing: "या डीलवर आधीच कोटेशन आहे", price_too_big: "ही किंमत चुकीची वाटते (खूप मोठी). कृपया नंबर तपासा", dq_ex_sent: "ग्राहकाला आधीच पाठवले", dq_ex_draft: "अजून पाठवले नाही", dq_ex_waiting: "किंमत SK च्या OK ची वाट पाहत आहे", dq_keep: "हीच किंमत ठेवा", dq_new_price: "नवीन किंमतीने बनवा", qg_design: "डिझाईन", qg_drawing_ok: "ड्रॉइंगला ग्राहकाचा OK: Drawing approved दाबा", qg_size: "रिक्वायरमेंटमध्ये केबिनचा साइज (लांबी x रुंदी)", qg_mobile_no: "ग्राहकाचा मोबाईल नंबर", qg_customer: "ग्राहकाची कंपनी किंवा नाव", dq_title: "SK App बाहेर बनवलेली कोटेशन PDF (फक्त संदर्भ)", dq_how: "ही PDF ग्राहकाला पाठवली जात नाही. वर कोटेशन बनवा दाबा आणि स्कोप व स्पेसिफिकेशन ओळी लिहा: कोटेशन SK फॉरमॅटमध्ये छापले जाते.", dq_amount: "कोटेशन रक्कम ₹ (GST आधी)", dq_make: "ERPNext कोटेशन बनवा", dq_done: "कोटेशन ERPNext मध्ये जतन ✓", fl_quote_why: "या ग्राहकासाठी ERPNext मध्ये कोटेशन म्हणून जतन होते (ग्राहक आपोआप बनतो). पाठवण्यासाठी PDF उघडते.",
		fl_add_item: "आयटम जोडा", fl_rate_blank: "रिकामे = किंमत यादी", fl_valid: "किती दिवस वैध", fl_desc: "वर्णन (Enter = नवी ओळ)", fl_terms: "अटी / नोंद", fl_quote_saved: "कोटेशन जतन झाले",
		fl_order_why: "ऑर्डर मिळाली = डील जिंकली. कोटेशनवरून सेल्स ऑर्डर बनून सबमिट होते.", fl_delivery: "दिलेली डिलिव्हरी तारीख", fl_po_no: "ग्राहकाचा PO नंबर",
		g_fill: "आधी हे भरा", g_missing: "माहिती अपूर्ण: भरल्याशिवाय पुढे जाता येणार नाही", g_save: "माहिती सेव्ह करा", g_locked: "बंद: आधी माहिती भरा",
		g_cust: "GST बिलासाठी ग्राहकाची माहिती", sg_title: "हा GSTIN आधीच ERPNext मध्ये आहे", sg_why: "GSTIN {0} खालील ग्राहकाचा आहे. तोच वापरा, म्हणजे कोटेशन, ऑर्डर व बिले एकाच ग्राहकावर जातील.",
		sg_use: "हाच ग्राहक वापरा", sg_after: "डीलची कंपनी व ग्राहक हाच होईल; डीलसाठी बनलेला रिकामा ग्राहक डुप्लिकेट म्हणून बंद होईल.", sg_done: "डील आता या ग्राहकावर",
		po_not_placed: "PO ड्राफ्ट ठेवली; भरण्यासाठी PO बनवणाऱ्याकडे पाठवली", df_approve: "ग्राहकाने ड्रॉइंग मंजूर केले", df_approved: "ड्रॉइंग मंजुरी नोंदली", df_quote_wait: "कोटेशन अजून बनवता येत नाही",
		df_submitted: "कोटेशन बनवले आणि सबमिट (पाठवले): PDF उघडते",
		wb_title: "डील जिंकली पण ERPNext मध्ये सेल्स ऑर्डर नाही", wb_need: "ग्राहकाचा PO नंबर + PO तारीख (किंवा PO प्रत), डिलिव्हरी तारीख व रक्कम असलेली सेल्स ऑर्डर, सबमिट केलेली",
		qb_title: "कोटेशन अजून ERPNext मध्ये नाही: कोणतीही कोटेशन PDF पाठवू नका", qb_missing: "राहिलेली माहिती", qb_who: "कोण भरणार", qb_you: "तुम्ही (डील मालक)",
		qb_fill: "आता ग्राहकाची माहिती भरा", qb_ready: "ग्राहकाची माहिती पूर्ण आहे. आता कोटेशन बनवा; त्याचीच PDF पाठवायची.",
		qb_why: "डिझाइनची PDF फक्त संदर्भासाठी आहे. इथे बनवलेले कोटेशनच ERPNext मध्ये जतन होते आणि तेच ग्राहकाला पाठवायचे.",
		cust_first: "आधी वर ग्राहकाची माहिती भरा (GSTIN किंवा GSTIN नाही, बिलिंग पत्ता, मोबाईल). मग कोटेशन बटणे दिसतील.", g_gstin: "GSTIN (15 अक्षरे / अंक)", g_unreg: "ग्राहकाकडे GSTIN नाही (अनरजिस्टर्ड)", g_unreg_why: "GSTIN का नाही",
		g_addr: "बिलिंग पत्ता", g_city: "शहर", g_state: "राज्य", g_pin: "पिन कोड", g_cmobile: "ग्राहकाचा मोबाईल", g_cust_ok: "ग्राहक माहिती पूर्ण ✓",
		g_qsubmit: "कोटेशन सबमिट करा (ग्राहकाला पाठवा)", g_qsubmitted: "कोटेशन सबमिट झाले ✓", g_order_date: "ऑर्डर तारीख", g_po_date: "PO तारीख",
		g_po_photo: "PO ची प्रत (फोटो / PDF)", g_po_or_photo: "ग्राहकाचा PO नंबर किंवा PO ची प्रत", g_won: "डील जिंकली ✓ सेल्स ऑर्डर सबमिट", g_wait_confirm: "सेव्ह झाले. मॅनेजरच्या Confirm ची वाट; मग डील जिंकली दिसेल",
		g_count_all: "प्रत्येक ओळ मोजा (नसेल तर 0)", g_reason: "कारण", dmk_leads: "लीड", dmk_quotation: "कोटेशन", dmk_sales_order: "ऑर्डर", dmk_requests: "मागण्या", dmk_night: "रात्रीची तपासणी", g_data_missing: "माहिती अपूर्ण", r2_screen: "टॅबलेटवर दुसरी फेरी", r2_feel: "तुमची एकूण भावना (१-५)", r2_note: "तुमची टीप (बोला)", r2_final_note: "तुमचा निर्णय अंतिम; Claude फक्त पहिल्या फेरीशी (४०/६०) जोडून Final कार्ड बनवतो. व्हिडिओ नाही, चेहरा-विश्लेषण नाही: तुमची नजर, तुमचे टॅप.", r2_claude_q: "Claude चा प्रश्न", r2_own: "तुमचा स्वतःचा प्रश्न", r2_why: "हा प्रश्न का", r2_evidence: "पहिली फेरी", r2_quality: "उत्तराचा दर्जा", r2_confidence: "आत्मविश्वास", r2_attitude: "वृत्ती", r2_flex: "लवचिकता", r2_see: "तुम्हाला काय दिसते (टॅप करा)", r2_my_note: "माझी टीप (दाबून बोला)", r2_add_own: "माझा स्वतःचा प्रश्न जोडा (लिहा किंवा बोला)", r2_combined: "एकत्रित", hiring: "भरती", round2: "दुसरी फेरी (CEO)", interview: "मुलाखत", hr_why: "WhatsApp, WorkIndia किंवा प्रत्यक्ष आलेले उमेदवार ERPNext Job Applicant होतात. पहिली फेरी टॅबलेटवर किंवा बॉटने; Claude ठरलेल्या वेळी गुण देतो; तुम्ही SK कडे पाठवा किंवा थांबवा. पगार कुठेही नाही.", hr_bot_on: "WhatsApp बॉट चालू", hr_bot_off: "WhatsApp बॉट बंद (टप्पा २): तयार संदेशावर तुम्ही Send दाबा", hr_new: "नवीन उमेदवार", hr_today: "आजच्या मुलाखती", hr_waiting: "SK ची वाट", hr_handed_list: "HR हवे (बॉटने सोपवले)", hr_handed: "HR हवे", hr_add: "उमेदवार जोडा (बायोडाटा फोटो + आवाज)", hr_job: "पद", hr_lang: "भाषा", hr_resume: "बायोडाटा (फोटो / PDF)", hr_note: "टीप (बोला)", hr_workindia: "WorkIndia एक्सेल अपलोड", hr_workindia_why: "WorkIndia मधून Export करा (Job > Matches > Export to Excel). वय व लिंगाचे कॉलम वाचले जात नाहीत; एकच मोबाइल दोनदा जोडला जात नाही.", hr_workindia_file: "WorkIndia एक्सेल / CSV", hr_workindia_go: "उमेदवार लोड करा", hr_wi_made: "जोडले", hr_wi_skipped: "वगळले (दुबार / मोबाइल नाही)", hr_console: "बॉट चाचणी (Mac)", hr_send_wa: "WhatsApp ने पाठवा", hr_free_replies: "या महिन्यातील मोफत उत्तरे", hr_reply_by_hand: "Business ॲपमधून हाताने उत्तर द्या", hr_apply_links: "पदानुसार अर्जाचे दुवे (WhatsApp / WorkIndia साठी)", hr_console_why: "उमेदवार म्हणून बॉटशी बोला. खरा WhatsApp दुवा होस्टिंग बदलल्यावर चालू होईल.", hr_console_msg: "उमेदवाराचा संदेश", hr_console_photo: "बायोडाटा फोटो पाठवा", hr_console_voice: "व्हॉइस नोट पाठवा", hr_no_job: "पद अजून नाही", hr_start: "पहिली फेरी सुरू", hr_years: "वर्षे", hr_applied: "अर्ज", hr_fit: "बायोडाटा जुळणी", hr_fit_wait: "बायोडाटा अजून वाचला नाही (Claude ठरलेल्या वेळी वाचतो; तोवर HR वाचते)", hr_claims: "पहिल्या फेरीत तपासायचे दावे", hr_result: "पहिल्या फेरीचा निकाल", hr_rank: "क्रमांक", hr_reliability: "विश्वासार्हता", hr_strengths: "बलस्थाने", hr_concerns: "शंका", hr_resume_check: "बायोडाटा तपासणी", hr_ask_r2: "दुसऱ्या फेरीत विचारा", hr_not_enough: "पुरेसे उत्तर नाही", hr_scoring_wait: "उत्तरे पाठवली; Claude ९:४७, १३:४७ किंवा १७:४७ ला गुण देतो", hr_answers: "पहिल्या फेरीची उत्तरे", hr_actions: "कृती", hr_send_sk: "SK कडे पाठवा", hr_hold: "थांबवा", hr_selected: "निवड झाली", hr_not_selected: "निवड नाही", hr_w2: "अर्ज मिळाला संदेश", hr_w6: "थांबवले संदेश", hr_w7: "निवड नाही संदेश", hr_book_r1: "पहिली फेरी ठरवा", hr_book_r2: "दुसरी फेरी ठरवा", hr_no_slot: "मोकळी वेळ नाही", hr_booked: "ठरले", hr_added: "उमेदवार जोडला", hr_status: "स्थिती", hr_open_wa: "WhatsApp मध्ये उघडा व पाठवा", hr_claude_notes: "Claude च्या नोंदी", tr_Attitude: "वृत्ती", "tr_Role Skill": "कामाचे कौशल्य", "tr_Learning Ability": "शिकण्याची क्षमता", tr_Flexibility: "लवचिकता", tr_Communication: "संवाद", iv_consent_en: "Your answers are recorded for hiring only. Kept 6 months if not selected.", iv_consent_mr: "तुमची उत्तरे फक्त भरतीसाठी रेकॉर्ड केली जातील. निवड न झाल्यास ६ महिने ठेवली जातील.", iv_agree: "मला मान्य आहे", iv_q: "प्रश्न", iv_hear: "प्रश्न ऐका", iv_speak: "दाबा आणि बोला", iv_typed: "उत्तर इथे येईल (किंवा लिहा)", iv_photo: "उत्तराचा फोटो घ्या", iv_steps: "बरोबर पायऱ्या (HR ने नोंदवायच्या)", iv_repeat: "पुन्हा", iv_skip: "वगळा", iv_next: "पुढे", iv_finish: "संपले, धन्यवाद", iv_end: "संपले, धन्यवाद", iv_teach_hint: "ॲप छोटे काम समजावते; उमेदवार ते परत सांगतो. ४ पैकी किती पायऱ्या बरोबर ते HR नोंदवते.", iv_hr_only: "फक्त HR: 'पुढे' उत्तर जतन करते. उमेदवाराला गुण दिसत नाहीत.", r2_today: "आज दुसरी फेरी", r2_waiting: "तुमच्या निर्णयाची वाट", of: "पैकी", rq_customer: "ग्राहकाची गरज", rq_update: "बदला", rq_none: "अजून लिहिलेले नाही: बदला दाबा", rq_hint: "आकार, प्रकार, संख्या, साइट, विशेष गरज. एका ओळीत एक. बोला किंवा लिहा.", read_none: "फोटो वाचता आला नाही, कृपया बॉक्स भरा", nx_title: "पुढचा कॉल", adv_why: "कर्मचारी व कामगारांना दिलेले ॲडव्हान्स व वसूल रक्कम, ERPNext मधून. प्रत्येकाची शिल्लक त्या कर्मचाऱ्याच्या नावाने टॅग केलेल्या नोंदींवरून. पगार दाखवला जात नाही.", adv_total: "एकूण बाकी ॲडव्हान्स", adv_given: "ॲडव्हान्स", adv_bills: "मंजूर बिले", adv_waiting: "मंजुरीसाठी थांबलेली बिले", adv_how: "कर्मचारी ॲडव्हान्सविरुद्ध बिले रजा व खर्च → खर्च येथे टाकतात (प्रत्येक बिलाचा फोटो); SK मंजूर करा टॅबमध्ये मंजूर करतात; मंजूर बिले इथे ॲडव्हान्समधून कमी होतात.", adv_people: "व्यक्ती", adv_to_recover: "वसूल करायचे", adv_extra: "जास्त वसूल", adv_entries: "नोंदी", adv_none_tagged: "अजून कोणतीही नोंद कर्मचाऱ्याच्या नावाने टॅग नाही", adv_untagged: "कर्मचाऱ्याचे नाव अजून टॅग नाही (लेखा विभागाने टॅग करावे)", repeat_of: "पुन्हा आलेला ग्राहक:", quick_lost: "गमावले", nx_tom: "उद्या", nx_3d: "३ दिवसांनी", nx_1w: "१ आठवड्याने", nx_when: "तारीख व वेळ", nx_stage: "आताचा टप्पा", nx_same: "बदल नाही", nx_skip: "वगळा", nx_pick: "तारीख किंवा टप्पा निवडा, किंवा वगळा दाबा", nx_task: "पुढचा कॉल", lost_why: "का गमावले?", lost_reason: "कारण", lost_pick: "कारण निवडा", lost_note: "टीप (बोला किंवा लिहा; Other साठी आवश्यक)", err_hint: "जतन झाले नाही, दुरुस्त करून पुन्हा प्रयत्न करा · Not saved, please correct and try again", ex_filled: "ERPNext मधून भरले (जुना ग्राहक)", ex_sales: "विक्रेता", ex_last_order: "शेवटची ऑर्डर", ex_customer: "ग्राहक", ex_old_lead: "जुनी लीड", ex_old_deal: "डील", ex_org: "CRM संस्था", ex_last_activity: "शेवटची हालचाल",
		fl_so_saved: "सेल्स ऑर्डर जतन झाली", fl_plan_why: "वर्क ऑर्डर नसलेल्या निश्चित ऑर्डर. प्रत्येक केबिनसाठी एक बनवा; त्याचे टप्पे जॉब कार्ड होतात.",
		fl_no_bom: "BOM बनवलेला नाही (ऐच्छिक)", fl_make_wo: "वर्क ऑर्डर बनवा", fl_wo_saved: "वर्क ऑर्डर जतन झाली",
		more: "अधिक", grp_work: "माझे काम", grp_me: "मी", grp_help: "मदत", leadership: "नेतृत्व व रणनीती",
		sas_self: "स्वतःचा स्कोअर", sas_assessor: "परीक्षकाचा स्कोअर", sas_no_assessor: "परीक्षकाचा स्कोअर अजून नाही", sas_raise: "SAS स्कोअर वाढवा: हे आधी करा",
		sas_weak: "सर्वात कमी गुण", sas_actions: "ॲपमधील कृती", sas_evidence: "या महिन्यात नोंदलेला पुरावा",
		plan_today: "टार्गेटनुसार आजचा प्लॅन", plan_month: "महिना", plan_calls: "कॉल", plan_leads: "नवीन लीड", plan_quotes: "कोटेशन",
		plan_behind: "या महिन्याच्या टार्गेटपेक्षा मागे", bill_no_q: "सप्लायर बिल / चलन नंबर",
	});
	// change list point 13: CEO live dashboards
	Object.assign(T.English, {
		dash_overview: "CEO Overview", dash_daily_review: "Daily Review", dash_sales: "Sales", dash_marketing: "Marketing", dash_machine_shifting: "Machine Shifting", dash_job_work: "Job Work", dash_cr100: "100 Cr", dash_finance: "Finance", dash_manufacturing: "Manufacturing", dash_purchase: "Purchase", dash_store: "Store", dash_quality: "Quality", dash_hr: "HR", dash_ai: "AI & ERP",
		live_dash: "📊 Live dashboards (ERPNext)", vs_last: "last month", dash_open: "Tap a number to see its list, then a row for the full record.",
		swipe_hint: "Swipe left / right for the next page", open_desk: "Open in ERPNext",
	});
	Object.assign(T.Marathi, {
		dash_overview: "CEO आढावा", dash_daily_review: "दैनिक आढावा", dash_sales: "विक्री", dash_marketing: "मार्केटिंग", dash_machine_shifting: "मशीन शिफ्टिंग", dash_job_work: "जॉब वर्क", dash_cr100: "100 कोटी", dash_finance: "वित्त", dash_manufacturing: "उत्पादन", dash_purchase: "खरेदी", dash_store: "स्टोअर", dash_quality: "गुणवत्ता", dash_hr: "एचआर", dash_ai: "AI आणि ERP",
		live_dash: "📊 लाईव्ह डॅशबोर्ड (ERPNext)", vs_last: "मागील महिना", dash_open: "यादीसाठी आकड्यावर टॅप करा, पूर्ण माहितीसाठी ओळीवर.",
		swipe_hint: "पुढील पानासाठी डावीकडे / उजवीकडे सरकवा", open_desk: "ERPNext मध्ये उघडा",
	});
	// change list point 5: customer complaints
	Object.assign(T.English, {
		complaints: "Complaints", new_complaint: "＋ New complaint", cp_mine: "My complaints", cp_to_fix: "To fix", cp_all: "All",
		cp_customer: "Customer (type a few letters)", cp_order: "Order / delivery", cp_type: "Complaint type", cp_what: "What is wrong (speak or write)",
		cp_files: "Photo / video / file", cp_sent: "Complaint sent to", cp_accept: "Accept", cp_fix_by: "Fix by", cp_fixed: "Fixed",
		cp_after: "After-fix photo", cp_done_what: "What was done", cp_ok: "Customer OK", cp_not_ok: "Customer NOT OK", cp_wa: "WhatsApp update to customer",
		cp_late: "late", st_Registered: "Registered", st_Accepted: "Accepted", st_Fixed: "Fixed", st_Closed: "Closed", "st_Not OK": "Not OK",
		cp_pick_customer: "Please pick the customer from the list", cp_note: "Customer says (speak or write)",
	});
	Object.assign(T.Marathi, {
		complaints: "तक्रारी", new_complaint: "＋ नवीन तक्रार", cp_mine: "माझ्या तक्रारी", cp_to_fix: "दुरुस्त करायच्या", cp_all: "सर्व",
		cp_customer: "ग्राहक (काही अक्षरे लिहा)", cp_order: "ऑर्डर / डिलिव्हरी", cp_type: "तक्रारीचा प्रकार", cp_what: "काय चुकले (बोला किंवा लिहा)",
		cp_files: "फोटो / व्हिडिओ / फाईल", cp_sent: "तक्रार पाठवली:", cp_accept: "स्वीकारा", cp_fix_by: "दुरुस्ती तारीख", cp_fixed: "दुरुस्त झाले",
		cp_after: "दुरुस्तीनंतरचा फोटो", cp_done_what: "काय केले", cp_ok: "ग्राहक समाधानी", cp_not_ok: "ग्राहक समाधानी नाही", cp_wa: "ग्राहकाला WhatsApp अपडेट",
		cp_late: "उशीर", st_Registered: "नोंदवली", st_Accepted: "स्वीकारली", st_Fixed: "दुरुस्त", st_Closed: "बंद", "st_Not OK": "समाधानी नाही",
		cp_pick_customer: "कृपया यादीतून ग्राहक निवडा", cp_note: "ग्राहक काय म्हणाला (बोला किंवा लिहा)",
	});
	// change list point 7: FAQ per function
	Object.assign(T.English, { faq_ask: "My question", faq_q: "Your question (speak or type)", faq_sent: "Question sent to", faq_to_answer: "Questions for you to answer",
		faq_answer: "Your answer (speak or type)", faq_add: "Add to the FAQ for everyone" });
	Object.assign(T.Marathi, { faq_ask: "माझा प्रश्न", faq_q: "तुमचा प्रश्न (बोला किंवा लिहा)", faq_sent: "प्रश्न पाठवला:", faq_to_answer: "तुम्ही उत्तर द्यायचे प्रश्न",
		faq_answer: "तुमचे उत्तर (बोला किंवा लिहा)", faq_add: "सर्वांसाठी FAQ मध्ये जोडा" });
	// change list point 8: product cards
	Object.assign(T.English, { product_asked: "Product asked (optional)", products_for: "Products for this customer", card_missing: "Card not made yet (photos, sizes, brochure needed)",
		brochure: "Brochure" });
	Object.assign(T.Marathi, { product_asked: "विचारलेले उत्पादन (ऐच्छिक)", products_for: "या ग्राहकासाठी उत्पादने", card_missing: "कार्ड अजून बनले नाही (फोटो, साईझ, ब्रोशर हवे)",
		brochure: "ब्रोशर" });
	// change list point 1: check before saving
	Object.assign(T.English, { check_before: "Check before saving (as in ERPNext)", check_red: "✗ Red lines are needed by ERPNext: please fill or correct them, then Save.",
		check_ok: "Looks right. Tap a suggestion to use it, then Save.", goes_to: "Goes to", photo_dark: "Photo is dark: retake in light?", photo_blur: "Photo looks blurred: retake?" });
	Object.assign(T.Marathi, { check_before: "सेव्ह करण्यापूर्वी तपासा (ERPNext प्रमाणे)", check_red: "✗ लाल ओळी ERPNext ला हव्या आहेत: भरा किंवा दुरुस्त करा, मग सेव्ह करा.",
		check_ok: "बरोबर दिसते. सूचना वापरायची असल्यास टॅप करा, मग सेव्ह करा.", goes_to: "कुठे जाईल", photo_dark: "फोटो अंधारात आहे: प्रकाशात पुन्हा घ्या?", photo_blur: "फोटो धूसर आहे: पुन्हा घ्या?" });
	// change list point 16 + HR draft Rev 2: attendance (Optick / thumb), leave, expenses
	Object.assign(T.English, { attendance: "Attendance", leave_expense: "Leave & Expense", att_in: "In", att_out: "Out", att_no_in: "No check-in yet",
		att_wait_file: "Check-in not here yet (HR uploads the Optick file)", att_leave: "On leave", att_off: "Day off", att_late: "late",
		att_my_month: "My attendance", att_present: "Present", att_absent: "Absent", att_half: "Half day", att_missed: "If Optick missed me",
		att_selfie: "🤳 Selfie check-in (backup)", att_ask_fix: "✋ Ask HR to fix", att_fix_what: "What to fix (e.g. I came at 9:05, Optick did not read)",
		att_today: "Today", att_month: "Month", att_upload: "Upload", att_late_after: "Late after", att_no_checkin: "No check-in",
		att_fix_req: "Fix requests", att_file: "Optick / thumb machine file (Excel or CSV)", att_device: "Machine", att_check_file: "Check file",
		att_save: "✅ Save check-ins", att_rows: "rows", att_matched: "matched", att_not_found: "not found: pick the employee once",
		att_missed_out: "missed out-punch (Optick 23:00 Auto Checkout)", att_already: "already in ERPNext", att_made: "check-ins saved",
		att_att_made: "attendance marked", att_reason: "Reason (speak or write)", att_fix: "Fix", att_status: "Status", att_skip: "skip",
		lv_leave: "Leave", lv_expense: "Expense", lv_to_approve: "To approve", lv_type: "Leave type", lv_from: "From", lv_to: "To",
		lv_half: "Half day", lv_reason: "Reason (speak or write)", lv_apply: "Apply for leave", lv_sent: "Sent for approval to", lv_left: "left",
		lv_mine: "My leave", ex_type: "Expense type", ex_amount: "Amount (Rs)", ex_date: "Date", ex_bill: "Bill photo", ex_note: "What for (speak or write)",
		ex_claim: "Send cash voucher to CEO", ex_mine: "My cash vouchers", ex_paid_to: "Paid to (shop / person)", ex_cabin: "Project / cabin code",
		ex_no_bill: "No bill? Say why", ex_help: "Every cash voucher goes to the CEO for approval. Then Accounts pays it.", ex_st_wait: "Waiting CEO", ex_st_ok: "Approved", ex_st_paid: "Paid", ex_st_no: "Rejected",
		ex_no_bill_tag: "No bill", lv_approve: "✓ Approve", lv_reject: "✗ Reject", ex_posted: "Approved: Accounts pays it",
		no_employee: "Your login is not linked to an ERPNext Employee yet. Please ask HR." });
	Object.assign(T.Marathi, { attendance: "हजेरी", leave_expense: "रजा व खर्च", att_in: "आत", att_out: "बाहेर", att_no_in: "अजून हजेरी नाही",
		att_wait_file: "हजेरी अजून आली नाही (HR ऑप्टिक फाईल अपलोड करते)", att_leave: "रजेवर", att_off: "सुट्टी", att_late: "उशीर",
		att_my_month: "माझी हजेरी", att_present: "हजर", att_absent: "गैरहजर", att_half: "अर्धा दिवस", att_missed: "ऑप्टिकने हजेरी घेतली नाही तर",
		att_selfie: "🤳 सेल्फी हजेरी (बॅकअप)", att_ask_fix: "✋ HR ला दुरुस्ती सांगा", att_fix_what: "काय दुरुस्त करायचे (उदा. मी 9:05 ला आलो, ऑप्टिकने घेतले नाही)",
		att_today: "आज", att_month: "महिना", att_upload: "अपलोड", att_late_after: "उशीर नंतर", att_no_checkin: "हजेरी नाही",
		att_fix_req: "दुरुस्ती विनंत्या", att_file: "ऑप्टिक / थंब मशीन फाईल (Excel किंवा CSV)", att_device: "मशीन", att_check_file: "फाईल तपासा",
		att_save: "✅ हजेरी सेव्ह करा", att_rows: "ओळी", att_matched: "जुळले", att_not_found: "सापडले नाही: एकदा कर्मचारी निवडा",
		att_missed_out: "बाहेर जाण्याची नोंद नाही (ऑप्टिक 23:00 Auto Checkout)", att_already: "आधीच ERPNext मध्ये", att_made: "हजेरी नोंदी सेव्ह",
		att_att_made: "हजेरी लावली", att_reason: "कारण (बोला किंवा लिहा)", att_fix: "दुरुस्त करा", att_status: "स्थिती", att_skip: "वगळा",
		lv_leave: "रजा", lv_expense: "खर्च", lv_to_approve: "मंजुरीसाठी", lv_type: "रजेचा प्रकार", lv_from: "पासून", lv_to: "पर्यंत",
		lv_half: "अर्धा दिवस", lv_reason: "कारण (बोला किंवा लिहा)", lv_apply: "रजेचा अर्ज करा", lv_sent: "मंजुरीसाठी पाठवले:", lv_left: "शिल्लक",
		lv_mine: "माझ्या रजा", ex_type: "खर्चाचा प्रकार", ex_amount: "रक्कम (रु)", ex_date: "तारीख", ex_bill: "बिलाचा फोटो", ex_note: "कशासाठी (बोला किंवा लिहा)",
		ex_claim: "कॅश व्हाउचर CEO कडे पाठवा", ex_mine: "माझी कॅश व्हाउचर", ex_paid_to: "कोणाला दिले (दुकान / व्यक्ती)", ex_cabin: "प्रोजेक्ट / केबिन कोड",
		ex_no_bill: "बिल नाही? कारण सांगा", ex_help: "प्रत्येक कॅश व्हाउचर CEO कडे मंजुरीसाठी जाते. मग अकाउंट्स पैसे देते.", ex_st_wait: "CEO कडे बाकी", ex_st_ok: "मंजूर", ex_st_paid: "पैसे दिले", ex_st_no: "नामंजूर",
		ex_no_bill_tag: "बिल नाही", lv_approve: "✓ मंजूर", lv_reject: "✗ नामंजूर", ex_posted: "मंजूर: अकाउंट्स पैसे देईल",
		no_employee: "तुमचे लॉगिन अजून ERPNext कर्मचाऱ्याशी जोडलेले नाही. कृपया HR ला सांगा." });
	Object.assign(T.English, { k_trend: "Trend", k_rising: "rising", k_falling: "falling", k_actual: "Actual", k_met: "Target met", k_missed: "Missed",
		auto_blank: "leave blank: app fills", auto_gstin: "from GSTIN if blank", fl_late: "late", fl_month: "Present month", fl_cum: "Cumulative (from 1 Apr)", d_fix: "Fix", d_plan: "Plan", d_open: "Open", md_next: "next", md_late: "Late", md_today: "Today" });
	Object.assign(T.Marathi, { k_trend: "कल", k_rising: "वाढत आहे", k_falling: "कमी होत आहे", k_actual: "प्रत्यक्ष", k_met: "लक्ष्य पूर्ण", k_missed: "लक्ष्य चुकले",
		auto_blank: "रिकामे ठेवा: ॲप भरेल", auto_gstin: "रिकामे असल्यास GSTIN वरून", fl_late: "उशीर", fl_month: "चालू महिना", fl_cum: "एकूण (१ एप्रिल पासून)", d_fix: "पूर्ण करा", d_plan: "नियोजन", d_open: "उघडा", md_next: "पुढील", md_late: "उशीर", md_today: "आज" });
	Object.assign(T.English, { send_design: "Send to design (AI drawing)", cust_interaction: "Customer interaction (calls and your notes)", system_notes: "System, design and mail updates", lead_send: "Make drawing: send to design (cabin) / for quote (machine shifting)", deal_send: "Make drawing: send to design", dr_change: "Make changes in drawing (send to Design)", design_sent: "Sent to design as deal", design_not_sent: "Not sent to design:" });
	Object.assign(T.English, { qr_quote: "Quotation made from the rate card", qr_disc: "Discount waits for approval", qr_pdf: "Open quotation PDF",
		qr_revise: "Change options / size: open the deal and tap Make quotation", qr_design: "Sent to design: the drawing and the quote price will come to you",
		qr_ms: "Sent for quote: the quotation will come to you", qr_none: "Not sent for quote yet" });
	Object.assign(T.Marathi, { qr_quote: "रेट कार्डवरून कोटेशन तयार", qr_disc: "डिस्काउंट मंजुरीसाठी थांबले आहे", qr_pdf: "कोटेशन PDF उघडा",
		qr_revise: "पर्याय / साईज बदला: डील उघडा आणि Make quotation दाबा", qr_design: "डिझाईनला पाठवले: ड्रॉइंग व कोटेशनची किंमत तुम्हाला येईल",
		qr_ms: "कोटेशनसाठी पाठवले: कोटेशन तुम्हाला येईल", qr_none: "अजून कोटेशनसाठी पाठवले नाही" });
	Object.assign(T.Marathi, { send_design: "डिझाईनला पाठवा (AI ड्रॉइंग)", cust_interaction: "ग्राहक संवाद (कॉल आणि तुमच्या नोंदी)", system_notes: "सिस्टम, डिझाईन आणि मेल अपडेट", lead_send: "ड्रॉइंग बनवा: डिझाईनला (केबिन) / कोटेशनसाठी (मशीन शिफ्टिंग) पाठवा", deal_send: "ड्रॉइंग बनवा: डिझाईनला पाठवा", dr_change: "ड्रॉइंगमध्ये बदल करा (डिझाईनला पाठवा)", design_sent: "डिझाईनला डील म्हणून पाठवले", design_not_sent: "डिझाईनला पाठवले नाही:" });
	T.English.mic_blocked = "Microphone / camera is blocked. Open Chrome → ⋮ → Settings → Site settings → Microphone (or Camera) → this site → Allow. Then come back and tap 🎤 again.";
	T.Marathi.mic_blocked = "माईक / कॅमेरा बंद आहे. Chrome → ⋮ → Settings → Site settings → Microphone (किंवा Camera) → ही साईट → Allow. मग परत येऊन 🎤 दाबा.";
	T.English.mic_network = "Voice needs internet. Check mobile data, or use the 🎤 on your phone keyboard (works offline for English).";
	T.Marathi.mic_network = "आवाजासाठी इंटरनेट हवे. मोबाईल डेटा तपासा, किंवा कीबोर्डवरील 🎤 वापरा.";
	Object.assign(T.English, { fl_workflow: "work flow", fl_loading: "live figures loading", fl_days: "days", fl_oldest: "oldest",
		fl_on_time: "all on time", fl_work: "Work on it", fl_first: "Showing the first", show_more: "Show more", loading: "Loading…", many_files: "you can add many screenshots / PDFs", add_si: "Add Sales Invoice", add_si_dn: "Add Sales Invoice from dispatch", add_pi: "Add Purchase bill", own_only_view: "This is your own screen; it is not part of the member's app. Exit the view to open it", fl_error: "Work flow could not load, AI team informed", ka_reason: "Why", tm_not_called: "leads not called after 24 h", tm_quotes_wait: "quotations waiting over 7 days", tm_behind: "most behind target", tm_due_today: "due by today", tm_all_leads: "All leads and deals", checked_submit: "Checked, submit", check_marked: "Read from the photo: check the coloured boxes (red = not sure), correct by typing or 🎤, then tap Checked, submit", convert_deal: "Convert to Deal", converted_ok: "Deal made ✓", no_gstin: "Customer has no GSTIN (unregistered / person)", optional: "optional" });
	Object.assign(T.Marathi, { fl_workflow: "कामाचा क्रम", fl_loading: "आकडे येत आहेत", fl_days: "दिवस", fl_oldest: "सर्वात जुने",
		fl_on_time: "सर्व वेळेवर", fl_work: "काम करा", fl_first: "पहिले दाखवले", show_more: "आणखी दाखवा", loading: "येत आहे…", many_files: "अनेक स्क्रीनशॉट / PDF जोडू शकता", add_si: "सेल्स इनव्हॉइस जोडा", add_si_dn: "डिस्पॅचवरून सेल्स इनव्हॉइस जोडा", add_pi: "खरेदी बिल जोडा", own_only_view: "ही तुमची स्वतःची स्क्रीन आहे; सदस्याच्या ॲपमध्ये नाही. ती उघडण्यासाठी व्ह्यू बंद करा", fl_error: "कामाचा क्रम उघडला नाही, AI टीमला कळवले", ka_reason: "कारण", tm_not_called: "24 तासांनंतरही कॉल न केलेले लीड", tm_quotes_wait: "7 दिवसांपेक्षा जास्त थांबलेली कोटेशन", tm_behind: "लक्ष्यापासून सर्वात मागे", tm_due_today: "आजपर्यंत अपेक्षित", tm_all_leads: "सर्व लीड व डील", checked_submit: "तपासले, सबमिट करा", check_marked: "फोटोवरून वाचले: रंगीत बॉक्स तपासा (लाल = खात्री नाही), टाइप किंवा 🎤 ने दुरुस्त करा, मग तपासले, सबमिट करा दाबा", convert_deal: "डील बनवा", converted_ok: "डील तयार ✓", no_gstin: "ग्राहकाकडे GSTIN नाही (नोंदणी नसलेला / व्यक्ती)", optional: "ऐच्छिक" });
	Object.assign(T.English, { lk_locked: "Locked", lk_touch: "Touch finger or look at the phone", lk_open_face: "Open with face / finger",
		lk_ask_ceo: "Not working or new phone? Ask the CEO to reset it.", lk_pin: "Your PIN (the one you log in with)", lk_open: "Open", lk_relogin: "Forgot PIN? Log in again", lk_use_pin: "Use PIN instead",
		lk_no_key: "Face / finger did not work on this phone: open with your PIN, then set it up again.",
		lk_cancelled: "Not checked. Tap the button and touch the finger sensor or look at the phone.",
		lk_setup: "Set up face / finger", lk_setup_why: "From now on you log in and open the app with your phone's fingerprint or face lock. Your PIN stays as the backup. Your finger and face stay on the phone; nothing is sent.",
		lk_setup_now: "Set up now", lk_setup_done: "Face / finger set up. Next time tap Login with fingerprint / face. The PIN still works as backup.",
		lk_reset: "Reset face / finger", lk_reset_q: "Reset face / finger? The person opens with the PIN once and sets it up again.", lk_reset_done: "Face / finger reset" });
	Object.assign(T.Marathi, { lk_locked: "लॉक आहे", lk_touch: "बोट लावा किंवा फोनकडे पहा", lk_open_face: "चेहरा / बोटाने उघडा",
		lk_ask_ceo: "चालत नाही किंवा नवीन फोन? CEO ला रीसेट करायला सांगा.", lk_pin: "तुमचा पिन (लॉगिनचा)", lk_open: "उघडा", lk_relogin: "पिन विसरलात? पुन्हा लॉगिन करा", lk_use_pin: "पिनने उघडा", lk_no_key: "या फोनवर चेहरा / बोट चालले नाही: पिनने उघडा, मग परत सेट करा.",
		lk_cancelled: "तपासले नाही. बटण दाबा आणि बोट लावा किंवा फोनकडे पहा.",
		lk_setup: "चेहरा / बोट लॉक सुरू करा", lk_setup_why: "आता पासून फोनच्या बोट / चेहरा लॉकने लॉगिन करा आणि ॲप उघडा. पिन बॅकअप म्हणून राहतो. बोट आणि चेहरा फोनवरच राहतात; काहीही पाठवले जात नाही.",
		lk_setup_now: "आत्ता सुरू करा", lk_setup_done: "चेहरा / बोट लॉक तयार. पुढच्या वेळी 'बोट / चेहरा वापरून लॉगिन' दाबा. पिन बॅकअप म्हणून चालतो.",
		lk_reset: "चेहरा / बोट रीसेट", lk_reset_q: "चेहरा / बोट रीसेट करायचे? ती व्यक्ती एकदा पिनने उघडून परत सुरू करेल.", lk_reset_done: "चेहरा / बोट रीसेट झाले" });
	// main screen Rev 2 (SK 26-Oct)
	Object.assign(T.English, { k_of: "of", k_no_target: "target not set", k_behind: "behind by", k_on_track: "on track", k_target: "target", k_off: "off target",
		k_no_data: "No data yet", k_day: "Day", k_per_day: "per day", k_board: "Order board", k_board_open: "1st of month", k_board_now: "now", k_week: "Week", k_month: "Month", kl_Orders: "Orders", kl_Invoices: "Invoices",
		ka_short: "Actions", ka_title: "Actions to improve the graph", ka_why: "Do these first: they lift your graph. Added by AI, your manager or the CEO, or by you.",
		ka_high: "High", ka_medium: "Medium", ka_low: "Low", ka_by_date: "by", ka_from: "from", ka_none: "No actions yet. Add the first one below.",
		ka_new: "New action (what will lift the graph?)", ka_add: "Add action", ka_what_done: "What did you do?", ka_proof: "Proof photo",
		d_title: "Decide now", d_gap: "gap to target", d_none: "Nothing late. Good work.",
		pp_projects: "projects", pp_correct: "P&L correct", pp_sale: "Sale", pp_cost: "Cost", pp_profit: "Profit", pp_loss: "Loss",
		pp_order: "Order", pp_invoiced: "invoiced", pp_wip: "Work in progress", pp_cost_missing: "cost missing", pp_miss: "Missing", pp_miss_order: "order", pp_miss_sale: "sale invoice", pp_miss_material: "material issue", pp_miss_bills: "bills / labour",
		el_points: "Electrical points", el_month: "Points this month", el_pts: "points", el_light: "Light points", el_fan: "Fan points",
		el_socket_5a: "5A sockets", el_socket_15a: "15A sockets", el_ac_point: "AC points", el_mcb_db: "MCB / DB", el_earthing: "Earthing", el_other_points: "Other points" });
	Object.assign(T.Marathi, { k_of: "पैकी", k_no_target: "टार्गेट ठरलेले नाही", k_behind: "मागे", k_on_track: "बरोबर चालू", k_target: "टार्गेट", k_off: "टार्गेटच्या बाहेर",
		k_no_data: "अजून डेटा नाही", k_day: "दिवस", k_per_day: "रोज", k_board: "ऑर्डर बोर्ड", k_board_open: "महिन्याच्या 1 तारखेला", k_board_now: "आता", k_week: "आठवडा", k_month: "महिना", kl_Orders: "ऑर्डर", kl_Invoices: "इनव्हॉइस",
		"kt_PO booking": "PO बुकिंग", "kt_Team PO booking": "टीम PO बुकिंग", "kt_Non-Cabin sale": "नॉन-केबिन विक्री", "kt_Order booking & invoices": "ऑर्डर बुकिंग व इनव्हॉइस",
		"kt_Days to build 100 sq ft": "100 चौ.फूट बनवायला दिवस", "kt_Projects with correct P&L": "बरोबर नफा-तोटा असलेले प्रोजेक्ट",
		"kt_Project profit & loss": "प्रोजेक्टनुसार नफा-तोटा", pp_projects: "प्रोजेक्ट", pp_correct: "नफा-तोटा बरोबर", pp_sale: "विक्री", pp_cost: "खर्च",
		pp_profit: "नफा", pp_loss: "तोटा", pp_order: "ऑर्डर", pp_invoiced: "इनव्हॉइस झाले", pp_wip: "काम चालू", pp_cost_missing: "खर्च नोंदवलेला नाही", pp_miss: "बाकी", pp_miss_order: "ऑर्डर", pp_miss_sale: "विक्री इनव्हॉइस",
		pp_miss_material: "माल इश्यू", pp_miss_bills: "बिल / मजुरी", "kt_Days to recruit": "भरतीसाठी दिवस",
		"kt_Stock accuracy": "स्टॉक अचूकता", "kt_Urgent buys without PO": "PO शिवाय तातडीची खरेदी", "kt_QC first-time pass": "QC पहिल्यांदा पास", "kt_POs received on time": "वेळेवर आलेले PO",
		"kt_ERP tasks finished": "पूर्ण ERP कामे", "kt_Jobs finished": "पूर्ण कामे",
		ka_short: "कृती", ka_title: "ग्राफ सुधारण्यासाठी कृती", ka_why: "हे आधी करा: यामुळे तुमचा ग्राफ वर जाईल. AI, मॅनेजर, CEO किंवा तुम्ही जोडलेले.",
		ka_high: "जास्त", ka_medium: "मध्यम", ka_low: "कमी", ka_by_date: "पर्यंत", ka_from: "कडून", ka_none: "अजून कृती नाही. खाली पहिली जोडा.",
		ka_new: "नवीन कृती (ग्राफ कशाने वर जाईल?)", ka_add: "कृती जोडा", ka_what_done: "काय केले?", ka_proof: "पुराव्याचा फोटो",
		d_title: "आता निर्णय घ्या", d_gap: "टार्गेटपासून फरक", d_none: "काहीही उशीर नाही. छान.",
		el_points: "इलेक्ट्रिकल पॉइंट", el_month: "या महिन्याचे पॉइंट", el_pts: "पॉइंट", el_light: "लाइट पॉइंट", el_fan: "फॅन पॉइंट",
		el_socket_5a: "5A सॉकेट", el_socket_15a: "15A सॉकेट", el_ac_point: "AC पॉइंट", el_mcb_db: "MCB / DB", el_earthing: "अर्थिंग", el_other_points: "इतर पॉइंट" });
	// SK 27-Oct purchase requisition
	Object.assign(T.English, { requisition: "Purchase requisition", rq_new: "New", rq_track: "Track", rq_planned: "Planned", rq_urgent: "Urgent",
		rq_stock: "stock", rq_moq: "min order", rq_reorder: "re-order level", rq_asked: "already asked", rq_last_rate: "last rate",
		rq_no_last: "no last rate", rq_quote: "quote", rq_no_quote: "no second quote yet", rq_cabin: "Project / cabin code",
		rq_why: "Why needed? (speak)", rq_send: "Send to CEO for approval", rq_sent: "sent to CEO", rq_need_item: "Please pick the item and quantity",
		rq_need_sup: "Please pick the supplier", rq_came_no_po: "Came without PO", rq_no_po_help: "Material came without a PO: it is not received yet. Give the supplier, items and challan photo; it goes to the CEO as an urgent requisition, then a PO is made and you receive against it.",
		rq_title: "Purchase requisitions", rq_to_approve: "To approve", rq_one_list: "One approval per purchase: you approve the requisition; its PO then goes without asking you again. A PO comes here only if it had no approved requisition or is more than 10% above what you approved.", rq_pos: "POs above the approved value", rq_pos_help: "A PO comes here only when it is more than 10% above the value you approved on the requisition.",
		rq_track_help: "Every requisition and where it is: Waiting CEO → Approved → PO made → Material in.",
		rq_st_waiting: "Waiting CEO", rq_st_approved: "Approved: PO to make", rq_st_po_draft: "PO draft", rq_st_po_ceo: "PO waiting CEO",
		rq_st_po_made: "PO made", rq_st_in: "Material in", rq_st_rejected: "Rejected", rq_make_po: "Make PO", rq_po_to_ceo: "above the approved value, sent to CEO" });
	Object.assign(T.Marathi, { requisition: "खरेदी मागणी", rq_new: "नवीन", rq_track: "स्थिती", rq_planned: "नियोजित", rq_urgent: "तातडीची",
		rq_stock: "स्टॉक", rq_moq: "किमान ऑर्डर", rq_reorder: "री-ऑर्डर लेव्हल", rq_asked: "आधी मागितले", rq_last_rate: "मागील दर",
		rq_no_last: "मागील दर नाही", rq_quote: "कोटेशन", rq_no_quote: "दुसरे कोटेशन अजून नाही", rq_cabin: "प्रोजेक्ट / केबिन कोड",
		rq_why: "का पाहिजे? (बोला)", rq_send: "मंजुरीसाठी CEO कडे पाठवा", rq_sent: "CEO कडे पाठवले", rq_need_item: "कृपया वस्तू आणि नग निवडा",
		rq_need_sup: "कृपया सप्लायर निवडा", rq_came_no_po: "PO शिवाय माल आला", rq_no_po_help: "PO शिवाय माल आला: तो अजून घेतलेला नाही. सप्लायर, वस्तू आणि चलनाचा फोटो द्या; तातडीची मागणी म्हणून CEO कडे जाईल, मग PO होईल आणि त्या PO वर माल घ्या.",
		rq_title: "खरेदी मागण्या", rq_to_approve: "मंजूर करायचे", rq_one_list: "प्रत्येक खरेदीला एकच मंजुरी: तुम्ही मागणी मंजूर करता; त्याची PO पुन्हा न विचारता जाते. मंजूर मागणी नसलेली किंवा मंजूर रकमेपेक्षा 10% पेक्षा जास्त PO फक्त इथे येते.", rq_pos: "मंजूर रकमेपेक्षा जास्त PO", rq_pos_help: "मागणीवर मंजूर केलेल्या रकमेपेक्षा 10% पेक्षा जास्त असेल तरच PO इथे येतो.",
		rq_track_help: "प्रत्येक मागणी कुठे आहे: CEO कडे → मंजूर → PO झाला → माल आला.",
		rq_st_waiting: "CEO कडे", rq_st_approved: "मंजूर: PO करायचा", rq_st_po_draft: "PO ड्राफ्ट", rq_st_po_ceo: "PO CEO कडे",
		rq_st_po_made: "PO झाला", rq_st_in: "माल आला", rq_st_rejected: "नाकारली", rq_make_po: "PO बनवा", rq_po_to_ceo: "मंजूर रकमेपेक्षा जास्त, CEO कडे पाठवला" });
	const ICON = {
		more: "⋯", leadership: "🧭", to_plan: "🗓️",
		my_day: "☀️", my_leads: "🎯", my_deals: "🤝", my_kpi: "⭐", work_book: "📒", dsi: "💡", problem: "🚩",
		job_cards: "🛠️", inspections: "✅", stock_alerts: "📦", material_requests: "🧾", invoice_photo: "📷",
		collections: "💰", team_scorecards: "👥", site_checklist: "📋", ceo_view: "📊",
		calendar: "📅", follow_up: "🔔", new_lead: "➕", training: "🎓", day_report: "📝", team_reports: "🗂️",
		calls: "📞", whatsapp: "💬", mail: "✉️", reminders: "⏰", library: "🏢", logins: "🔑", team_leads: "👥", sales_review: "📊",
		stock_check: "📦", receive: "🚚", issue: "📤", store_requests: "📋", dispatch: "🚛", low_stock: "⚠️", stock_count: "🔢", new_item: "🆕", to_submit: "✅",
		requisition: "📝", buy_requests: "📋", get_rates: "💬", compare: "⚖️", po_follow_up: "📞", suppliers: "🏭", bills: "📷", last_rates: "💹", po_approvals: "✅", questions: "❓", sub_bills: "🧾", my_bills: "🧾", service_jobs: "🏗️",
		order_board: "🏗️", job_cards: "🛠️", my_jobs: "🛠️", need_material: "📦", progress_photos: "📸", ready_dispatch: "🚛", lead_time: "⏱️", non_conformance: "❗",
		my_fixes: "🔧", inspect: "🔍", final_check: "🏁", el_points: "🔌",
		improvement_inbox: "📥", dept_visits: "🏢", erp_gaps: "🧩", app_users: "👥", change_list: "📋", projects: "🗂️",
		hiring: "🧑‍💼", round2: "🏆", interview: "🎙️", training_progress: "📈", erpnext_desk: "🖥️", lead_sources: "🧲", dir_expenses: "🧾", customers: "🏠", my_quotes: "📄", commission: "🤝", order_pnl: "📊", sales_owner: "🧑‍💼", new_joiner: "🪪", activities: "🎯", view_member: "👀", complaints: "🛠️", attendance: "🕘", leave_expense: "🌴",
		dash_overview: "🏁", dash_daily_review: "🗓️", dash_sales: "💼", dash_marketing: "📣", dash_machine_shifting: "🏗️", dash_job_work: "⚙️", dash_cr100: "🎯", dash_finance: "💰", dash_manufacturing: "🏭", dash_purchase: "🛒", dash_store: "📦", dash_quality: "✅", dash_hr: "👥", dash_ai: "🤖",
		gateway: "🏛️", day_book: "📅", cabin_discounts: "🏷️", new_product: "🆕", photo_entry: "📷", cold_calls: "🧊", marketing_list: "📇",
		cash_today: "💰", to_collect: "📥", to_pay: "📤", pay_approvals: "✅", bills_to_post: "🧾", invoices: "🧮", expenses: "💸", segment_pnl: "📊", month_close: "🗓️", advances: "🤝",
	};
	Object.assign(T.English, { lk_face_first: "Fingerprint / face (set up after PIN)", lk_or_pin: "or open with your PIN",
		lk_face_first_help: "Fingerprint / face is not set up on this phone yet. Type your PIN once below; the app then asks to set it up and next time it opens with your finger or face.",
		pc_btn: "Count from photo", pc_title: "Photo count", pc_counting: "Counting… this takes up to a minute", pc_ai: "Photo count",
		pc_check: "Check the dots: tap the photo to add a missed piece, tap a dot to remove a wrong one.", pc_pieces: "pieces",
		pc_use: "Use this number", pc_recount: "I counted by hand again (number differs by more than 5 %)", pc_recount_need: "Your number differs from the photo count by more than 5 %. Count by hand once more and tick the box.",
		pc_low: "Low confidence: this photo is hard to count. Count by hand or by weight.", pc_medium: "Check carefully: the two AI counts did not agree.", pc_high: "Good photo",
		pc_weight: "Count by weight (best for sheets)", pc_kg: "Weight on scale (kg)", pc_per_piece: "per piece", pc_no_weight: "This item has no weight per piece in ERPNext (Item → Weight Per Unit).",
		pc_tip: "Tip: one size per photo, all ends facing the camera, photo straight from the front, good light.", pc_second: "second count" });
	Object.assign(T.Marathi, { lk_face_first: "बोट / चेहरा (पिन नंतर सुरू करा)", lk_or_pin: "किंवा पिनने उघडा",
		lk_face_first_help: "या फोनवर बोट / चेहरा अजून सुरू नाही. खाली एकदा पिन टाका; मग ॲप ते सुरू करायला विचारेल आणि पुढच्या वेळी बोट / चेहऱ्याने उघडेल.",
		pc_btn: "फोटोवरून मोजा", pc_title: "फोटो मोजणी", pc_counting: "मोजत आहे… एक मिनिटापर्यंत लागू शकते", pc_ai: "फोटो मोजणी",
		pc_check: "ठिपके तपासा: राहिलेला नग जोडण्यासाठी फोटोवर टॅप करा, चुकीचा ठिपका काढण्यासाठी त्यावर टॅप करा.", pc_pieces: "नग",
		pc_use: "हा आकडा वापरा", pc_recount: "मी हाताने पुन्हा मोजले (आकडा ५ % पेक्षा जास्त वेगळा)", pc_recount_need: "तुमचा आकडा फोटो मोजणीपेक्षा ५ % पेक्षा जास्त वेगळा आहे. हाताने पुन्हा मोजा आणि बॉक्सवर टिक करा.",
		pc_low: "कमी खात्री: हा फोटो मोजायला कठीण आहे. हाताने किंवा वजनाने मोजा.", pc_medium: "नीट तपासा: दोन AI मोजण्या जुळल्या नाहीत.", pc_high: "चांगला फोटो",
		pc_weight: "वजनाने मोजा (पत्र्यासाठी उत्तम)", pc_kg: "काट्यावरील वजन (kg)", pc_per_piece: "प्रति नग", pc_no_weight: "या आयटमचे प्रति नग वजन ERPNext मध्ये नाही (Item → Weight Per Unit).",
		pc_tip: "टीप: एका फोटोत एकच साईज, सर्व टोके कॅमेऱ्याकडे, समोरून सरळ फोटो, चांगला उजेड.", pc_second: "दुसरी मोजणी" });
	Object.assign(T.English, { hp_btn: "Help / question", hp_title: "Ask about this screen", hp_screen: "Screen", hp_q: "What is the problem or question? (speak or type)",
		hp_shot: "Screenshot or photo of the screen", hp_shot_tip: "Take a phone screenshot first (power + volume down), then pick it from the gallery.",
		hp_similar: "Already answered (check first)", hp_send: "Send", hp_sent: "Sent. You will get the answer in My Day and in Problem / Suggestion → My requests.",
		hp_ai: "AI draft answer", hp_ai_wait: "AI draft is being written… open again in a minute", hp_ai_again: "Ask AI again", hp_screen_l: "Asked on",
		hp_how_to: "Answer only", hp_app_fix: "Needs SK App change", hp_erp_setting: "Needs ERPNext setting / role", hp_data_fix: "Needs data correction", hp_need_info: "Needs more detail",
		hp_use_mr: "Use Marathi answer", hp_use_en: "Use English answer" });
	Object.assign(T.Marathi, { hp_btn: "मदत / प्रश्न", hp_title: "या स्क्रीनबद्दल विचारा", hp_screen: "स्क्रीन", hp_q: "अडचण किंवा प्रश्न काय आहे? (बोला किंवा लिहा)",
		hp_shot: "स्क्रीनचा स्क्रीनशॉट किंवा फोटो", hp_shot_tip: "आधी फोनचा स्क्रीनशॉट घ्या (पॉवर + आवाज कमी), मग गॅलरीतून निवडा.",
		hp_similar: "आधीच उत्तर दिलेले (आधी पाहा)", hp_send: "पाठवा", hp_sent: "पाठवले. उत्तर माझा दिवस आणि समस्या / सूचना → माझ्या विनंत्या मध्ये मिळेल.",
		hp_ai: "AI चे मसुदा उत्तर", hp_ai_wait: "AI उत्तर लिहित आहे… एक मिनिटाने पुन्हा उघडा", hp_ai_again: "AI ला पुन्हा विचारा", hp_screen_l: "विचारले",
		hp_how_to: "फक्त उत्तर", hp_app_fix: "SK App मध्ये बदल हवा", hp_erp_setting: "ERPNext सेटिंग / रोल बदल हवा", hp_data_fix: "डेटा दुरुस्ती हवी", hp_need_info: "अधिक माहिती हवी",
		hp_use_mr: "मराठी उत्तर वापरा", hp_use_en: "इंग्रजी उत्तर वापरा" });
	// SK 29-Oct: Problem / Suggestion desk
	Object.assign(T.English, { dk_mine: "Send / My requests", dk_solve: "To solve", dk_ceo: "CEO approval", dk_what: "What is it?",
		dk_Problem: "🚩 Problem in my work", dk_Question: "❓ How do I…?", dk_Suggestion: "💡 Suggestion", dk_area: "Area",
		dk_text: "Tell us (speak or type, Marathi or English)", dk_send: "Send", dk_sent: "Sent", dk_reply_in: "Reply within 1 working day.",
		dk_pick_kind: "Pick Problem, Question or Suggestion", dk_my: "My requests", dk_st_sent: "Sent", dk_st_solving: "Being solved",
		dk_st_ceo: "Waiting CEO approval", dk_st_solved: "Solved: read the reply", dk_st_closed: "Closed", dk_from: "From", dk_with: "With",
		dk_by: "Reply by", dk_reply: "Reply", dk_solved: "✅ Solved", dk_not_solved: "❌ Not solved", dk_type: "Solution type", msq_btn: "Machine shifting quote", msq_why: "Attach what the customer sent and type our price. Claude writes the full quote from it (scope, terms) and you get Check and send within about an hour.", msq_rfq: "Customer RFQ / mail / screenshot (a mail to sales@ is already on the deal)", msq_vendor: "Vendor quote (if any)", msq_price: "Our price, lump sum, before GST (₹)", msq_note: "Anything to add", msq_send: "Send for quote", msq_sent: "Sent: the quote comes as Check and send on My Day", mq_more_opts: "More extras", mq_more: "More (height, transport, discount, corrected amount)", mq_make: "Make quote", mq_done: "Quote ready", rdq_title: "Asked often – tap for the answer", rdq_asked: "times asked", rdq_remove: "Remove this ready question", rdq_removed: "Removed", rdq_sent: "Sent to Claude as a new question",
		dk_major: "needs CEO approval", dk_note: "Note (optional)", dk_save_type: "Save type", dk_reply_q: "Reply to the person (speak or type)",
		dk_faq: "Add to the FAQ of this role", dk_solve_btn: "✅ Send reply and close", dk_wait_ceo: "Waiting for CEO approval before it can be closed.",
		dk_approve: "✅ Approve", dk_reject: "✖ Reject", dk_hold: "⏸ Hold", dk_open_erp: "Open in ERPNext", dk_steps: "Steps",
		sales_review: "Sales review", sr_other: "Other", sr_f_leads: "Leads received", sr_f_genuine: "Genuine (not junk)", sr_f_deals: "Deals opened", sr_f_quotes: "Quotations made", sr_f_orders: "Sales orders received", sr_f_draft_so: "Draft SO, not yet Won",
		sr_draft: "quotations still draft", sr_l2o: "Genuine lead → order", sr_since_oct: "since 1-Oct", sr_fy: "this FY", sr_avg: "Average order", sr_thin: "Pipeline too thin", sr_expected: "Expected orders",
		sr_normal: "Normal month (last 3 months average)", sr_normal_s: "normal month", sr_win: "Win", sr_reach: "reach a quote", sr_no_value: "open deals with no value", sr_so_value: "Order value",
		sr_t_funnel: "Sales funnel (since 1-Oct, before GST)", sr_t_expected: "Expected orders, next 3 months", sr_t_per_day: "Leads per day (30 days) + 7-day average", sr_t_sources_month: "Leads this month by source",
		sr_t_by_owner: "Leads by salesperson and status", sr_t_sources_all: "Where leads come from (all time)", sr_t_status: "Lead status split", sr_t_loss: "Deals lost (reason / person / segment)",
		sr_t_team: "Team scorecard (this month vs target)", sr_t_waiting: "Open quotes waiting", sr_t_customers: "Top customers (this FY)", sr_t_suggest: "Today's suggestions",
		sr_lost: "lost", sr_won: "won", sr_lost_n: "lost", sr_days: "days", sr_silent: "A-customers silent 90 days", sr_all: "Whole company", sr_team: "My team", sr_own: "My own",
		sr_rules: "Live CRM + ERPNext · amounts before GST · Won = submitted Sales Order, by its date (drafts shown apart) · call-list and marketing data are not leads · tap a box to see its list",
		dk_move_old: "Move old open problems and questions here", dk_moved: "Moved", dk_ai_use: "Use AI draft",
		dk_ans_title: "Claude's answer", dk_ans_wait: "Sent to Claude", dk_ans_outside: "Not your role", dk_ans_ok: "OK",
		dk_follow_q: "Still a question? Write or speak here", dk_follow_send: "Send", dk_current: "latest reply", dk_wait_hour: "Sent to Claude: reply here within 1 hour" });
	Object.assign(T.Marathi, { dk_mine: "पाठवा / माझ्या विनंत्या", dk_solve: "सोडवायचे", dk_ceo: "CEO मंजुरी", dk_what: "हे काय आहे?",
		dk_Problem: "🚩 माझ्या कामातील अडचण", dk_Question: "❓ हे कसे करायचे?", dk_Suggestion: "💡 सूचना", dk_area: "विभाग",
		dk_text: "सांगा (बोला किंवा लिहा, मराठी किंवा इंग्रजी)", dk_send: "पाठवा", dk_sent: "पाठवले", dk_reply_in: "1 कामाच्या दिवसात उत्तर.",
		dk_pick_kind: "अडचण, प्रश्न किंवा सूचना निवडा", dk_my: "माझ्या विनंत्या", dk_st_sent: "पाठवले", dk_st_solving: "सोडवत आहेत",
		dk_st_ceo: "CEO मंजुरीची वाट", dk_st_solved: "सोडवले: उत्तर वाचा", dk_st_closed: "बंद", dk_from: "कडून", dk_with: "कडे",
		dk_by: "उत्तर तारीख", dk_reply: "उत्तर", dk_solved: "✅ सुटले", dk_not_solved: "❌ सुटले नाही", dk_type: "उपायाचा प्रकार", msq_btn: "मशीन शिफ्टिंग कोटेशन", msq_why: "ग्राहकाने पाठवलेले जोडा आणि आपली किंमत लिहा. Claude त्यावरून पूर्ण कोटेशन (scope, अटी) बनवेल; सुमारे एका तासात Check and send येईल.", msq_rfq: "ग्राहकाचे RFQ / मेल / screenshot (sales@ वर आलेला मेल deal वर आधीच आहे)", msq_vendor: "Vendor चे कोटेशन (असल्यास)", msq_price: "आपली किंमत, lump sum, GST शिवाय (₹)", msq_note: "आणखी काही", msq_send: "कोटेशनसाठी पाठवा", msq_sent: "पाठवले: कोटेशन My Day वर Check and send म्हणून येईल", mq_more_opts: "इतर extras", mq_more: "अधिक (उंची, वाहतूक, सूट, बदललेली रक्कम)", mq_make: "कोटेशन बनवा", mq_done: "कोटेशन तयार", rdq_title: "नेहमी विचारले जाणारे – उत्तरासाठी टॅप करा", rdq_asked: "वेळा विचारले", rdq_remove: "हा तयार प्रश्न काढा", rdq_removed: "काढला", rdq_sent: "Claude कडे नवीन प्रश्न म्हणून पाठवला",
		dk_major: "CEO मंजुरी लागेल", dk_note: "टीप (हवी तर)", dk_save_type: "प्रकार जतन करा", dk_reply_q: "त्या व्यक्तीला उत्तर (बोला किंवा लिहा)",
		dk_faq: "या रोलच्या FAQ मध्ये जोडा", dk_solve_btn: "✅ उत्तर पाठवा आणि बंद करा", dk_wait_ceo: "बंद करण्याआधी CEO मंजुरीची वाट.",
		sales_review: "विक्री आढावा", sr_other: "इतर", sr_f_leads: "आलेले लीड", sr_f_genuine: "खरे लीड (जंक नाही)", sr_f_deals: "उघडलेल्या डील", sr_f_quotes: "केलेली कोटेशन", sr_f_orders: "मिळालेल्या सेल्स ऑर्डर", sr_f_draft_so: "ड्राफ्ट SO, अजून जिंकलेले नाही",
		sr_draft: "कोटेशन अजून ड्राफ्ट", sr_l2o: "खरा लीड → ऑर्डर", sr_since_oct: "1-ऑक्टोबरपासून", sr_fy: "या आर्थिक वर्षात", sr_avg: "सरासरी ऑर्डर", sr_thin: "पाइपलाइन कमी", sr_expected: "अपेक्षित ऑर्डर",
		sr_normal: "सामान्य महिना (मागील 3 महिन्यांची सरासरी)", sr_normal_s: "सामान्य महिना", sr_win: "जिंकणे", sr_reach: "कोटेशनपर्यंत", sr_no_value: "किंमत नसलेल्या उघड्या डील", sr_so_value: "ऑर्डर रक्कम",
		sr_t_funnel: "विक्री फनेल (1-ऑक्टोबरपासून, GST आधी)", sr_t_expected: "पुढील 3 महिन्यांच्या अपेक्षित ऑर्डर", sr_t_per_day: "रोजचे लीड (30 दिवस) + 7 दिवस सरासरी", sr_t_sources_month: "या महिन्याचे लीड स्रोतानुसार",
		sr_t_by_owner: "विक्रेता व स्थितीनुसार लीड", sr_t_sources_all: "लीड कुठून येतात (सर्व काळ)", sr_t_status: "लीड स्थिती", sr_t_loss: "गमावलेल्या डील (कारण / व्यक्ती / विभाग)",
		sr_t_team: "टीम स्कोअरकार्ड (या महिन्याचे टार्गेट)", sr_t_waiting: "थांबलेली उघडी कोटेशन", sr_t_customers: "मोठे ग्राहक (या आर्थिक वर्षात)", sr_t_suggest: "आजच्या सूचना",
		sr_lost: "गमावले", sr_won: "जिंकले", sr_lost_n: "गमावले", sr_days: "दिवस", sr_silent: "90 दिवस ऑर्डर नसलेले A-ग्राहक", sr_all: "संपूर्ण कंपनी", sr_team: "माझी टीम", sr_own: "माझे",
		sr_rules: "थेट CRM + ERPNext · GST आधीची रक्कम · जिंकले = सबमिट झालेली सेल्स ऑर्डर, तिच्या तारखेने (ड्राफ्ट वेगळे) · कॉल-लिस्ट व मार्केटिंग डेटा लीड नाही · यादी पाहण्यासाठी बॉक्स दाबा",
		dk_approve: "✅ मंजूर", dk_reject: "✖ नामंजूर", dk_hold: "⏸ थांबवा", dk_open_erp: "ERPNext मध्ये उघडा", dk_steps: "टप्पे",
		dk_move_old: "जुन्या उघड्या अडचणी व प्रश्न इथे आणा", dk_moved: "आणले", dk_ai_use: "AI मसुदा वापरा" , dk_ans_title: "Claude चे उत्तर", dk_ans_wait: "Claude कडे पाठवले", dk_ans_outside: "तुमचा रोल नाही", dk_ans_ok: "ठीक आहे",
		dk_follow_q: "अजून प्रश्न आहे? इथे लिहा किंवा बोला", dk_follow_send: "पाठवा", dk_current: "नवीन उत्तर", dk_wait_hour: "Claude कडे पाठवले: 1 तासात इथे उत्तर" });
	Object.assign(T.English, { to_submit: "Check & Submit", ds_why: "Drafts waiting for you. Tap Check, look at the numbers, then Submit.", ds_check: "Check",
		ds_none: "Nothing waiting to submit ✓", ds_item: "Item", ds_old: "Old qty", ds_new: "Counted", ds_diff: "Difference", ds_qty: "Qty", ds_total: "Total",
		ds_submit: "Submit in ERPNext", ds_sure: "Submit now? It cannot be changed after this.", ds_done: "submitted" });
	Object.assign(T.Marathi, { to_submit: "तपासा व सबमिट करा", ds_why: "तुमच्याकडे बाकी ड्राफ्ट. तपासा दाबा, आकडे पहा, मग सबमिट करा.", ds_check: "तपासा",
		ds_none: "सबमिट करायला काही बाकी नाही ✓", ds_item: "आयटम", ds_old: "जुना साठा", ds_new: "मोजलेला", ds_diff: "फरक", ds_qty: "नग", ds_total: "एकूण",
		ds_submit: "ERPNext मध्ये सबमिट करा", ds_sure: "आता सबमिट करायचे? नंतर बदलता येणार नाही.", ds_done: "सबमिट झाले" });
	Object.assign(T.English, { dbl_newreq: "New requirement for this customer", dbl_real: "Real duplicate, cancel", dbl_newreq_help: "Same customer again? If this is a NEW requirement, save it as a new lead linked to this customer. If it is the same enquiry, cancel and add your update on the earlier lead.", lead_next_call: "Lead saved (New). Next: call the customer, log the call, then mark it Qualified.", dbl_title: "Already in ERPNext: possible double entry" });
	Object.assign(T.Marathi, { dbl_newreq: "या ग्राहकाची नवीन गरज", dbl_real: "खरंच दुबार, रद्द करा", dbl_newreq_help: "तोच ग्राहक पुन्हा? ही नवीन गरज असल्यास या ग्राहकाशी जोडलेली नवीन लीड म्हणून सेव्ह करा. तीच चौकशी असल्यास रद्द करा आणि आधीच्या लीडवर अपडेट लिहा.", lead_next_call: "लीड सेव्ह झाली (नवीन). पुढे: ग्राहकाला कॉल करा, कॉल नोंदवा, मग Qualified करा.", dbl_title: "ERPNext मध्ये आधीच आहे: दुहेरी नोंद असू शकते" });
	Object.assign(T.English, { bs_title: "Bank statement", bs_help: "Upload the SBI statement PDF: every bank line goes into ERPNext, is matched with its payment and the UTR is filled. You see what does not match.",
		bs_file: "Statement PDF", bs_go: "Read statement", bs_lines: "bank lines", bs_matched: "matched with ERPNext", bs_already: "already matched earlier",
		bs_not_erp: "In the bank, not in ERPNext", bs_not_bank: "In ERPNext, not in the bank", bs_reco: "Open Bank Reconciliation Tool (Create Voucher fills UTR)" });
	Object.assign(T.Marathi, { bs_title: "बँक स्टेटमेंट", bs_help: "SBI स्टेटमेंट PDF अपलोड करा: प्रत्येक बँक नोंद ERPNext मध्ये जाते, तिच्या पेमेंटशी जुळते आणि UTR भरला जातो. न जुळणाऱ्या नोंदी दिसतात.",
		bs_file: "स्टेटमेंट PDF", bs_go: "स्टेटमेंट वाचा", bs_lines: "बँक नोंदी", bs_matched: "ERPNext शी जुळल्या", bs_already: "आधीच जुळलेल्या",
		bs_not_erp: "बँकेत आहे, ERPNext मध्ये नाही", bs_not_bank: "ERPNext मध्ये आहे, बँकेत नाही", bs_reco: "Bank Reconciliation Tool उघडा (Create Voucher ने UTR भरतो)" });
	Object.assign(T.English, { rp_retry: "Try again", rp_login: "Please log in again", rp_unreadable: "Could not load from ERPNext. Tap Try again; if it stays, send this screen to the CEO" });
	Object.assign(T.Marathi, { rp_retry: "पुन्हा प्रयत्न करा", rp_login: "कृपया पुन्हा लॉगिन करा", rp_unreadable: "ERPNext मधून माहिती आली नाही. पुन्हा प्रयत्न करा दाबा; तसेच राहिल्यास ही स्क्रीन CEO ला पाठवा" });
	Object.assign(T.English, { lk_forgot: "Forgot PIN?", lk_f_mail: "Send a code to my e-mail", lk_f_ceo: "Ask the CEO for a new PIN", lk_f_relogin: "Log in again" });
	Object.assign(T.Marathi, { lk_forgot: "पिन विसरलात?", lk_f_mail: "माझ्या ईमेलवर कोड पाठवा", lk_f_ceo: "CEO कडे नवीन पिन मागा", lk_f_relogin: "पुन्हा लॉगिन करा" });
	Object.assign(T.English, { nav_back: "Back", nav_fwd: "Forward", mode_pc: "PC view", mode_phone: "Phone view" });
	Object.assign(T.Marathi, { nav_back: "मागे", nav_fwd: "पुढे", mode_pc: "PC दृश्य", mode_phone: "फोन दृश्य" });
	Object.assign(T.English, { lk_setup_skip: "Not now, keep using my PIN" });
	Object.assign(T.Marathi, { lk_setup_skip: "आत्ता नको, पिनच वापरतो" });
	Object.assign(T.English, { lk_help: "How to open: fingerprint, face or PIN",
		lk_help_phone: "1. First time on this phone: type your PIN and tap Open. 2. The app asks \"Set up face / finger\": tap Set up now and touch the finger sensor or look at the camera. 3. Next time tap the fingerprint / face button. If a box asks to \"Use a phone or tablet\" or a security key, tap Cancel and type your PIN. Forgot PIN: use the e-mail code button below.",
		lk_help_pc: "On a computer, open with your PIN: type it and press Enter. Fingerprint / face works on a PC only if it has its own fingerprint reader or face camera, set up in Windows: Settings → Accounts → Sign-in options → Windows Hello. If a box appears asking to \"Use a phone or tablet\" or an external security key, click Cancel and type your PIN. Forgot PIN: use the e-mail code button below." });
	Object.assign(T.Marathi, { lk_help: "कसे उघडायचे: बोट, चेहरा किंवा पिन",
		lk_help_phone: "1. या फोनवर पहिल्यांदा: पिन टाका आणि उघडा दाबा. 2. ॲप \"चेहरा / बोट लॉक सुरू करा\" विचारेल: आत्ता सुरू करा दाबा आणि बोट सेन्सरला लावा किंवा कॅमेऱ्याकडे पहा. 3. पुढच्या वेळी बोट / चेहरा बटण दाबा. \"Use a phone or tablet\" किंवा security key विचारणारा बॉक्स आला तर Cancel दाबा आणि पिन टाका. पिन विसरलात: खालील ई-मेल कोड बटण वापरा.",
		lk_help_pc: "संगणकावर पिनने उघडा: पिन टाका आणि Enter दाबा. संगणकाला स्वतःचा फिंगरप्रिंट रीडर किंवा फेस कॅमेरा असेल आणि Windows मध्ये सुरू केला असेल तरच बोट / चेहरा चालतो: Settings → Accounts → Sign-in options → Windows Hello. \"Use a phone or tablet\" किंवा external security key विचारणारा बॉक्स आला तर Cancel दाबा आणि पिन टाका. पिन विसरलात: खालील ई-मेल कोड बटण वापरा." });
	Object.assign(T.English, { lk_mail_btn: "Forgot PIN? Send code to my e-mail", lk_mail_code: "Code from the e-mail",
		lk_mail_sent: "Code sent to your e-mail (check Spam too). Valid 10 minutes." });
	Object.assign(T.Marathi, { lk_mail_btn: "पिन विसरलात? ईमेलवर कोड पाठवा", lk_mail_code: "ईमेलमधील कोड",
		lk_mail_sent: "ईमेलवर कोड पाठवला (Spam पण पाहा). 10 मिनिटे चालेल." });
	Object.assign(T.English, { fp_btn: "Forgot PIN? Ask the CEO", fp_sent: "Request sent to the CEO. You will get a new PIN by WhatsApp or call.", fp_wait: "Too many tries. Please wait an hour.",
		fp_fail: "Could not send. Please call the CEO.", fp_requests: "Forgot PIN requests", fp_from: "from", fp_lock: "lock screen", fp_login: "login page",
		fp_check: "First make sure it is really this person (call them).", fp_give: "Give new PIN", fp_no: "Not approved", fp_no_q: "Close this request without a new PIN?" });
	Object.assign(T.Marathi, { fp_btn: "पिन विसरलात? CEO ला विचारा", fp_sent: "विनंती CEO कडे गेली. नवीन पिन WhatsApp किंवा कॉलवर मिळेल.", fp_wait: "खूप प्रयत्न झाले. एक तास थांबा.",
		fp_fail: "पाठवता आले नाही. CEO ना कॉल करा.", fp_requests: "पिन विसरल्याच्या विनंत्या", fp_from: "कुठून:", fp_lock: "लॉक स्क्रीन", fp_login: "लॉगिन पान",
		fp_check: "आधी खरंच हीच व्यक्ती आहे याची खात्री करा (कॉल करा).", fp_give: "नवीन पिन द्या", fp_no: "मंजूर नाही", fp_no_q: "नवीन पिन न देता ही विनंती बंद करायची?" });
	// SK 9-Nov: the status list says "Deal Lost"; the stored value stays "Deal Loss" (live CRM), only the label changes
	function stLabel(name) { return name === "Deal Loss" ? "Deal Lost" : name === "Demo/Making" ? "Drawing" : name; }  // SK 8-Dec: the stage is called Drawing
	const t = (k) => (T[state.lang] || T.English)[k] || k;
	const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

	// while the CEO views a member's app every reading screen runs as the member (their own permissions); saving is blocked
	const VIEW_OWN = new Set(["view_members", "view_suggest", "report_screen_error", "perf_log"]);
	// SK 8-Dec: view-only login (Director review): reading screens only; these few own calls still go (same list as the
	// server's sk_app.core.view_only.SELF_METHODS, which refuses everything else anyway)
	const RO_SELF = new Set(["perf_log", "report_screen_error", "set_language", "set_pin", "lock_now", "unlock_pin", "face_options", "face_setup",
		"face_unlock", "reset_face", "training_done", "training_ask", "desk_send", "desk_feedback", "desk_follow_up", "desk_ready_not_solved", "add_work"]);
	const RO = () => !!(state.home && state.home.view_only && !state.viewAs);
	// buttons that only move around the screens (everything else is hidden / refused for a view-only login)
	const RO_ACTS = new Set(["nav-back", "nav-fwd", "pcmode", "lang", "close-sheet", "cold-more", "mb-more", "mk-more",
		"dk-send", "dk-rq", "dk-rq-no", "dk-ok", "dk-follow", "lesson-done", "lib-copy", "pin-save", "face-setup", "face-skip"]);

	// SK 4-Nov layer 3 (Catalyst: two deals 17 s apart): a save is sent once. The button tapped for it is locked until
	// ERPNext answers, a second tap on a locked button does nothing, and the same save already on its way is not sent again.
	// For every screen, phone and PC, because every save goes through call(..., post).
	let lastTap = null;
	const inFlight = new Map();
	window.addEventListener("click", (ev) => {
		const b = ev.target.closest && ev.target.closest("button, .sk-btn, .sk-chip, [data-act]");
		if (!b) return;
		if (b.classList.contains("sk-busy")) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
		lastTap = { el: b, at: Date.now() };
		perfTaps++;
	}, true);
	function lockTapped() {
		const tap = lastTap;
		if (!tap || Date.now() - tap.at > 1500 || !tap.el.isConnected) return () => {};
		const el = tap.el, was = el.disabled;
		el.classList.add("sk-busy");
		if ("disabled" in el) el.disabled = true;
		return () => { el.classList.remove("sk-busy"); if ("disabled" in el && !was) el.disabled = false; };
	}
	// SK 4-Nov before / after scorecard: every server call's time (ms), errors, and the taps from one save to the next are
	// counted in the phone / PC and sent every 2 minutes (SK Perf Log), the same way on the old and the new path
	const PERF = {};
	let perfTaps = 0;
	function perfNote(method, ms, ok, save) {
		if (method === "perf_log") return;
		const p = PERF[method] || (PERF[method] = { calls: 0, ms: 0, max: 0, errors: 0, saves: 0, taps: 0 });
		p.calls++; p.ms += ms; p.max = Math.max(p.max, ms);
		if (!ok) p.errors++;
		if (save && ok) { p.saves++; p.taps += perfTaps; perfTaps = 0; }
	}
	async function perfFlush() {
		const rows = Object.entries(PERF).map(([method, p]) => ({ method, ...p, ms: Math.round(p.ms), max: Math.round(p.max) }));
		if (!rows.length) return;
		for (const k of Object.keys(PERF)) delete PERF[k];
		try { await send("perf_log", { rows: JSON.stringify(rows), device: isPc() ? "PC" : "Mobile" }, true, true); } catch (e) { /* next time */ }
	}
	setInterval(perfFlush, 2 * 60 * 1000);
	function timed(method, promise, save) {
		const t0 = performance.now();
		return promise.then((r) => { perfNote(method, performance.now() - t0, true, save); return r; },
			(e) => { perfNote(method, performance.now() - t0, !!(e && e.locked), save); throw e; }); // a locked app is not a screen error (6-Nov scorecard: all 37 "errors" were the lock)
	}
	async function call(method, args, post, background) {
		if (!post || background) return timed(method, send(method, args, post, background), false);
		const key = method + "|" + JSON.stringify(args || {});
		if (inFlight.has(key)) return inFlight.get(key);
		const unlock = lockTapped();
		const p = timed(method, send(method, args, post, background), true).finally(() => { inFlight.delete(key); unlock(); });
		inFlight.set(key, p);
		return p;
	}

	// SK 4-Nov layer 2: ERPNext stopped a possible double entry; its message carries the links of the entries already there
	function doubleSheet(msg) {
		const safe = String(msg).split(/<br\s*\/?>/i).map((line) => {
			let out = "", last = 0;
			const re = /<a href="([^"]+)">([^<]*)<\/a>/g;
			let m;
			while ((m = re.exec(line))) {
				out += esc(line.slice(last, m.index).replace(/<[^>]*>/g, ""));
				const url = /^(https?:\/\/[^/]*)?\//.test(m[1]) ? m[1] : "#";
				out += `<a class="sk-link" target="_blank" rel="noopener" href="${esc(url)}">${esc(m[2])}</a>`;
				last = re.lastIndex;
			}
			return out + esc(line.slice(last).replace(/<[^>]*>/g, ""));
		}).join("<br>");
		const newReq = S.dblFor === "new_lead" && /same customer/i.test(String(msg))
			? `<p class="sk-note">${t("dbl_newreq_help")}</p><button class="sk-btn ok wide" data-act="lead-new-req">➕ ${t("dbl_newreq")}</button><button class="sk-btn wide" data-act="close-sheet">✖ ${t("dbl_real")}</button>` : "";
		const box = `<h3 class="sk-h">⚠️ ${t("dbl_title")}</h3><div class="sk-libtext">${safe}</div>${newReq}`;
		// a form open in a pop-up keeps what was typed: the warning goes on top of it
		const open = root.querySelector(".sk-sheet");
		if (open) {
			const old = open.querySelector(".sk-dbl");
			if (old) old.remove();
			const el = document.createElement("div");
			el.className = "sk-dbl";
			el.innerHTML = box;
			open.prepend(el);
			el.scrollIntoView({ block: "start" });
		} else sheet(box + `<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	async function leadDone(name) {
		S.leadCustomer = null;
		const a = S.leadArgs || {};
		cardUrl = null;
		clearDraft();
		if (S.mkFrom) { await call("marketing_lead_made", { contact: S.mkFrom, lead: name }, true).catch(() => null); S.mkFrom = null; }
		// SK 21-Nov: the lead stays New; nothing is sent for a quote or design by itself
		return leadSaved({ name, title: a.organization || a.first_name, person: a.first_name, mobile: a.mobile_no, segment: a.segment, source: a.source,
			route: { route: "none", reason: t("lead_next_call") } });
	}
	async function send(method, args, post, background, retried) {
		const orig = [method, args, post, background];
		if (post && RO() && !RO_SELF.has(method)) throw new Error(t("view_only_login"));
		if (state.viewAs && !VIEW_OWN.has(method)) {
			// SK 14-Nov "Work as": the CEO's saves run as the member (record stays theirs, marked CEO); otherwise view only
			if (post && !state.viewAs.work) throw new Error(t("view_only"));
			args = { member: state.viewAs.user, method, args: JSON.stringify(args || {}), view: state.view };
			method = post ? "work_as" : "view_as";
			post = true;
		}
		const opts = { headers: { Accept: "application/json", "X-Frappe-CSRF-Token": CSRF }, credentials: "same-origin" };
		if (background) opts.headers["X-SK-Background"] = "1"; // the minute check does not keep the app unlocked
		let url = "/api/method/sk_app.api." + method;
		if (post) {
			opts.method = "POST";
			opts.headers["Content-Type"] = "application/json";
			opts.body = JSON.stringify(args || {});
		} else if (args) {
			// a null / undefined value would go as the text "null" (the mail search then found nothing): leave it out
			url += "?" + new URLSearchParams(Object.entries(args).filter(([, v]) => v !== null && v !== undefined));
		}
		let res = await fetch(url, opts);
		let data = await readReply(res);
		// SK 2-Nov (Shraddha's PC: blank "reading 'language'"): a reply that is not readable is tried again (reads only);
		// SK 26-Nov (CEO's phone, "home, 200"): up to 3 tries, 1.5 s apart, for a server that is restarting or a network
		// page in between
		for (let k = 0; res.ok && data === null && !post && k < 3; k++) {
			await new Promise((r) => setTimeout(r, 1500));
			res = await fetch(url, opts);
			data = await readReply(res);
		}
		if (res.ok && data === null) {
			if (res.redirected && /\/login/.test(res.url)) { location.href = "/login?redirect-to=/sk"; throw new Error(t("rp_login")); }
			// what came instead of data (first words of the page), so a screenshot tells the cause next time
			const peek = String(lastReplyText || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
			throw new Error(`${t("rp_unreadable")} (${method}, ${res.status}${peek ? ": " + peek : ", empty"})`);
		}
		data = data || {};
		if (!res.ok) {
			let msg = serverError(data, "Error");
			// SK 8-Dec (live: "Locked" on Make quote, the quote lost): a save that meets the lock opens the PIN screen, waits
			// for the unlock and is sent once more by itself; what was typed stays on the screen
			if (String(msg).includes("SK_LOCKED") && post && !background && !retried) { showLock(); await waitUnlock(); return send(...orig, true); }
			if (String(msg).includes("SK_LOCKED")) { if (!post && !background) lockHit = true; showLock(); const le = new Error(t("lk_locked")); le.locked = true; throw le; }
			if (post && /<a href=/.test(String(msg)) && /double entry|already has a deal|same customer/i.test(String(msg))) {
				try { doubleSheet(msg); } catch (e) { /* the toast below still shows it */ }
			}
			const err = new Error(String(msg).replace(/<[^>]*>/g, "")); // ERPNext messages carry <strong> tags
			err.save = !!(post && !background); // a refused save is always shown in red, even where no screen catches it
			throw err;
		}
		return data.message;
	}

	// SK 28-Oct (Rushi's quote): ERPNext sends small notes ("Item Price added …") before the real error; show the error
	// the server's reply as JSON, or null when it cannot be read (an HTML page, a cut-off reply).
	// Python writes NaN / Infinity for a bad number, which a browser cannot read: those become empty (null).
	let lastReplyText = "";
	async function readReply(res) {
		const text = await res.text().catch(() => "");
		lastReplyText = text;
		if (!text) return res.ok ? null : {};
		try { return JSON.parse(text); } catch (e) { /* below */ }
		try {
			const fixed = JSON.parse(text.replace(/([:\[,]\s*)(-?Infinity|NaN)(?=\s*[,\]}])/g, "$1null"));
			console.warn("SK App: the server sent NaN / Infinity, shown as empty");
			return fixed;
		} catch (e) { return res.ok ? null : {}; }
	}

	function serverError(data, fallback) {
		try {
			const msgs = JSON.parse(data._server_messages || "[]").map((m) => JSON.parse(m));
			const real = msgs.filter((m) => !m.alert);
			const pick = (real.length ? real : msgs).slice(-1)[0];
			if (pick && pick.message) return pick.message;
		} catch (e) { /* fall through */ }
		return data.exception ? String(data.exception).replace(/^[\w.]+(Error|Exception):\s*/, "") : fallback;
	}

	async function upload(file) {
		const fd = new FormData();
		fd.append("file", file, file.name);
		fd.append("is_private", "1");
		const res = await fetch("/api/method/upload_file", { method: "POST", body: fd, headers: { "X-Frappe-CSRF-Token": CSRF }, credentials: "same-origin" });
		const data = await res.json().catch(() => ({}));
		if (!res.ok) {
			const msg = serverError(data, "");
			throw new Error((t("upload_failed") + " " + String(msg).replace(/<[^>]*>/g, "")).trim());
		}
		return data.message.file_url;
	}

	function toast(msg, bad) {
		// point 6: an internal code is never shown; a locked app opens the lock screen instead
		if (String(msg).includes("SK_LOCKED")) { showLock(); msg = t("lk_locked"); }
		const el = document.createElement("div");
		el.className = "sk-toast" + (bad ? " bad" : "");
		// SK 20-Nov: a failed save is a clear red box that stays until tapped (or 8 s), never a quick green-sized flash
		el.textContent = bad ? "⚠️ " + msg : msg;
		if (bad) { el.setAttribute("role", "alert"); el.addEventListener("click", () => el.remove()); }
		document.body.appendChild(el);
		setTimeout(() => el.remove(), bad ? 8000 : 2600);
	}
	window.addEventListener("unhandledrejection", (ev) => {
		const e = ev.reason;
		if (!e || e.locked || !e.save) return;
		toast(`${t("err_hint")}: ${(e && e.message) || t("rp_unreadable")}`, true);
	});

	const micLang = {}; // per text box: "en" or "mr"; default follows the app language
	let listening = null; // the one running recognition: { rec, input, button, base, got }
	function micError(code) {
		return { "not-allowed": t("mic_blocked"), "service-not-allowed": t("mic_blocked"), network: t("mic_network"),
			"no-speech": t("mic_nospeech"), "audio-capture": t("mic_nomic") }[code] || t("mic_nospeech");
	}
	function stopListening() {
		if (!listening) return;
		try { listening.rec.stop(); } catch (e) { /* already stopped */ }
	}
	// Tap 🎤: it turns red "Listening… speak now", words appear in the box while you speak, and it keeps listening
	// until you stop talking (tap the red mic to stop early). Each failure says why (permission, internet, silence).
	function speakInto(input, button) {
		const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
		if (!SR) { toast(t("mic_unsupported"), true); return; }
		if (listening) { const same = listening.input === input; stopListening(); if (same) return; }
		const rec = new SR();
		const ml = micLang[input.id] || (state.lang === "Marathi" ? "mr" : "en");
		rec.lang = ml === "mr" ? "mr-IN" : "en-IN";
		rec.interimResults = true;
		rec.continuous = true;
		rec.maxAlternatives = 1;
		const L = { rec, input, button, base: input.value ? input.value.replace(/\s+$/, "") + " " : "", got: "", error: null };
		listening = L;
		rec.onstart = () => {
			if (button) { button.classList.add("on"); button.textContent = "●"; }
			const hint = document.createElement("div");
			hint.className = "sk-listening";
			hint.textContent = "🔴 " + t("listening");
			(input.closest(".sk-field") || input.parentElement).appendChild(hint);
			L.hint = hint;
			if (navigator.vibrate) navigator.vibrate(60);
		};
		rec.onresult = (e) => {
			let final = "", interim = "";
			for (let i = 0; i < e.results.length; i++) {
				const txt = e.results[i][0].transcript;
				if (e.results[i].isFinal) final += txt + " "; else interim += txt;
			}
			// Android repeats earlier final parts in continuous mode: keep the longest final text seen
			if (final.trim().length >= L.got.length) L.got = final.trim();
			input.value = L.base + (L.got + " " + interim).trim();
		};
		rec.onerror = (e) => { L.error = e.error; };
		rec.onend = () => {
			if (button) { button.classList.remove("on"); button.textContent = "🎤"; }
			if (L.hint) L.hint.remove();
			input.value = (L.base + L.got).trim() || input.value.trim();
			// number / mobile boxes: spoken words become digits ("दहा" → 10, "साडे तीन" → 3.5, "10 kilo" → 10)
			if (L.got && (input.type === "number" || input.type === "tel" || /numeric|decimal|tel/.test(input.inputMode || ""))) {
				input.value = input.type === "tel" ? spokenDigits(L.got) : spokenNumber(L.got);
			}
			// search-and-pick boxes search after speaking too, like after typing
			input.dispatchEvent(new Event("input", { bubbles: true }));
			if (listening === L) listening = null;
			if (L.error && L.error !== "aborted") toast(micError(L.error), true);
			else if (!L.got && !L.error) toast(t("mic_nospeech"), true);
		};
		try { rec.start(); } catch (e) { listening = null; toast(micError(""), true); }
	}

	const MR_DIGITS = { "०": 0, "१": 1, "२": 2, "३": 3, "४": 4, "५": 5, "६": 6, "७": 7, "८": 8, "९": 9 };
	const WORD_NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
		eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
		twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
		"शून्य": 0, "एक": 1, "दोन": 2, "तीन": 3, "चार": 4, "पाच": 5, "सहा": 6, "सात": 7, "आठ": 8, "नऊ": 9, "दहा": 10,
		"अकरा": 11, "बारा": 12, "तेरा": 13, "चौदा": 14, "पंधरा": 15, "सोळा": 16, "सतरा": 17, "अठरा": 18, "एकोणीस": 19, "वीस": 20,
		"पंचवीस": 25, "तीस": 30, "चाळीस": 40, "पन्नास": 50, "साठ": 60, "सत्तर": 70, "ऐंशी": 80, "नव्वद": 90, "शंभर": 100 };
	const MULT = { hundred: 100, thousand: 1000, lakh: 100000, "शंभर": 100, "हजार": 1000, "लाख": 100000 };
	function mrToAscii(text) { return String(text).replace(/[०-९]/g, (c) => MR_DIGITS[c]); }
	// "10 kilo" → 10, "two hundred fifty" → 250, "साडे तीन" → 3.5, "दीड" → 1.5, "अडीच" → 2.5
	function spokenNumber(text) {
		const s = mrToAscii(text).toLowerCase().replace(/,/g, "");
		const m = s.match(/-?\d+(\.\d+)?/);
		let half = /साडे|sade/.test(s) ? 0.5 : 0;
		if (/दीड/.test(s)) return "1.5";
		if (/अडीच/.test(s)) return "2.5";
		if (m) return String(Number(m[0]) + half);
		let total = 0, cur = 0, found = false;
		for (const w of s.split(/[\s-]+/)) {
			if (MULT[w] && w !== "hundred" && w !== "शंभर") { total += (cur || 1) * MULT[w]; cur = 0; found = true; }
			else if (w === "hundred" || w === "शंभर") { cur = (cur || 1) * 100; found = true; }
			else if (WORD_NUM[w] !== undefined) { cur += WORD_NUM[w]; found = true; }
			else if (w === "point" || w === "दशांश") { /* rare: ignore */ }
		}
		return found ? String(total + cur + half) : "";
	}
	// mobile numbers are spoken in groups ("98220 41234", "nine eight two two zero ..."): keep every digit in order
	function spokenDigits(text) {
		const s = mrToAscii(text).toLowerCase();
		let out = "";
		for (const w of s.split(/[\s,-]+/)) {
			if (/^\d+$/.test(w)) out += w;
			else if (WORD_NUM[w] !== undefined && WORD_NUM[w] < 10) out += WORD_NUM[w];
			else if (w === "double" && out) out += out.slice(-1);
		}
		return out;
	}
	// one mic + EN / मर switch next to any box (every 🎤 in the app uses this)
	function micBox(id, lang) {
		if (lang && !micLang[id]) micLang[id] = lang;
		return `<div class="sk-micbox"><button type="button" class="sk-mic" data-mic="${id}" title="${t("speak")}">🎤</button>
			<div class="sk-micsub"><button type="button" class="sk-miclang" data-miclang="${id}">${(micLang[id] || (state.lang === "Marathi" ? "mr" : "en")) === "en" ? "EN" : "मर"}</button>
			<button type="button" class="sk-ocr" data-ocr="${id}" title="${t("ocr_read")}">📷</button></div></div>`;
	}
	// mobile, e-mail and WhatsApp boxes get a 🎤 too (point 4): added after each screen is drawn
	// SK 28-Oct (Rev 1 point 3): every box in everyone's app: ✍ type · 🔽 pick (earlier entries and lists come up as you
	// type) · 🎤 speak · 📷 photo (the text is read on the phone, free)
	const BOXES = 'input[type="tel"], input[type="email"], main input:not([type]), main input[type="text"], main textarea, main input[type="number"]:not(.sk-qty)';
	function addMics(scope) {
		scope.querySelectorAll(BOXES).forEach((inp) => {
			if (inp.readOnly || inp.disabled || inp.closest(".sk-noenh, .sk-head, .sk-lock")) return;
			if (inp.tagName === "INPUT" && inp.id && !inp.getAttribute("list") && !inp.dataset.find && inp.type !== "number" && !inp.dataset.hist) {
				inp.dataset.hist = "1";
				const past = pastEntries(inp.id);
				if (past.length) {
					inp.setAttribute("list", "skh-" + inp.id);
					inp.insertAdjacentHTML("afterend", `<datalist id="skh-${esc(inp.id)}">${past.map((v) => `<option value="${esc(v)}">`).join("")}</datalist>`);
				}
			}
			if (!inp.id || inp.dataset.mic === "1" || (inp.parentElement && inp.parentElement.querySelector(".sk-micbox"))) return;
			inp.dataset.mic = "1";
			inp.insertAdjacentHTML("afterend", micBox(inp.id, "en"));
			const row = inp.parentElement;
			if (row && !row.classList.contains("sk-input-row")) {
				const wrap = document.createElement("div");
				wrap.className = "sk-input-row";
				inp.before(wrap);
				wrap.append(inp, inp.nextElementSibling);
			}
		});
	}

	// earlier entries of a box, newest first, kept on this phone only
	function pastEntries(id) {
		try { return JSON.parse(localStorage.getItem("skh:" + id) || "[]"); } catch (e) { return []; }
	}
	root.addEventListener("change", (ev) => {
		const el = ev.target;
		if (!el.dataset || el.dataset.hist !== "1" || !el.value.trim() || el.value.length > 120) return;
		try {
			const v = el.value.trim(), past = pastEntries(el.id).filter((x) => x !== v);
			localStorage.setItem("skh:" + el.id, JSON.stringify([v, ...past].slice(0, 15)));
		} catch (e) { /* private mode: no suggestions */ }
	});

	// one hidden camera input for 📷 read text, photo match and tap-to-count
	let camInput = null;
	function snap() {
		return new Promise((ok) => {
			if (!camInput) {
				camInput = document.createElement("input");
				Object.assign(camInput, { type: "file", accept: "image/*", hidden: true });
				camInput.setAttribute("capture", "environment");
				document.body.appendChild(camInput);
			}
			camInput.value = "";
			camInput.onchange = () => ok(camInput.files[0] || null);
			saveDraft();
			camInput.click();
		});
	}
	async function ocrInto(input) {
		if (!input) return;
		const f = await snap();
		if (!f) return;
		const hint = document.createElement("div");
		hint.className = "sk-listening";
		hint.textContent = "⏳ " + t("photo_reading");
		(input.closest(".sk-field") || input.parentElement).appendChild(hint);
		try {
			const d = await readOnPhone(f, (st, pr) => { hint.textContent = `⏳ ${t("photo_reading")} ${Math.round(pr * 100)}%`; });
			const txt = String(d.text || "").replace(/[ \t]+/g, " ").trim();
			if (!txt) { toast(t("ocr_nothing"), true); return; }
			if (input.type === "number") input.value = spokenNumber(txt);
			else if (input.type === "tel") input.value = d.mobile_no || spokenDigits(txt).slice(0, 13);
			else if (input.type === "email") input.value = d.email || input.value;
			else if (input.tagName === "TEXTAREA") input.value = (input.value ? input.value.replace(/\s+$/, "") + "\n" : "") + txt;
			else input.value = txt.replace(/\s*\n\s*/g, " ").slice(0, 140);
			input.dispatchEvent(new Event("input", { bubbles: true }));
			input.dispatchEvent(new Event("change", { bubbles: true }));
			toast("✓ " + t("ocr_done"));
		} catch (e) { toast(t("ocr_nothing"), true); }
		finally { hint.remove(); }
	}

	// SK 28-Oct (Rev 1 point 19): a material photo → a small signature (shape + colour), made on the phone (free)
	async function photoSig(file) {
		const img = await createImageBitmap(file);
		const c = document.createElement("canvas");
		const g = c.getContext("2d", { willReadFrequently: true });
		c.width = 9; c.height = 8;
		g.drawImage(img, 0, 0, 9, 8);
		const px = g.getImageData(0, 0, 9, 8).data, grey = (i) => px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
		let bits = "";
		for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += grey((y * 9 + x) * 4) > grey((y * 9 + x + 1) * 4) ? "1" : "0";
		let d = "";
		for (let k = 0; k < 64; k += 4) d += parseInt(bits.slice(k, k + 4), 2).toString(16);
		c.width = 32; c.height = 32;
		g.drawImage(img, 0, 0, 32, 32);
		const all = g.getImageData(0, 0, 32, 32).data, h = new Array(64).fill(0);
		for (let i = 0; i < all.length; i += 4) h[(all[i] >> 6) * 16 + (all[i + 1] >> 6) * 4 + (all[i + 2] >> 6)] += 1;
		return { d, h: h.map((v) => Math.round(v / 1024 * 10000) / 10000) };
	}
	const photoPending = {}; // finder id → { sig, url }: kept as the item's sample once the person picks the item
	async function photoMatch(id) {
		const f = await snap();
		if (!f) return;
		const sg = document.getElementById(id + "-sg");
		if (sg) sg.innerHTML = `<p class="sk-note">⏳ ${t("pm_looking")}</p>`;
		try {
			const [sig, url] = await Promise.all([photoSig(f), uploadRetry(await smallPhoto(f))]);
			photoPending[id] = { sig, url };
			const r = await call("item_photo_match", { sig: JSON.stringify(sig) }, true);
			if (sg) sg.innerHTML = (r.rows.length ? `<p class="sk-note">📷 ${t("pm_pick")}</p>` : `<p class="sk-note">📷 ${t("pm_first")}</p>`)
				+ r.rows.map((x) => suggRow(id, x, x.score + "%")).join("");
		} catch (e) { if (sg) sg.innerHTML = ""; toast(e.message, true); }
	}
	function suggRow(id, r, extra) {
		return `<button type="button" class="sk-sg" data-sgfor="${esc(id)}" data-sgval="${esc(r.item_code)}">${r.photo ? `<img src="${esc(r.photo)}" alt="">` : ""}
			<span><b>${esc(r.item_name)}</b><small>${esc(r.item_code)} · ${t("rq_stock")} ${num(r.stock != null ? r.stock : r.qty)} ${esc(r.uom || "")}${extra ? " · " + esc(extra) : ""}</small></span></button>`;
	}
	function pickSugg(id, value) {
		const inp = document.getElementById(id);
		if (!inp) return;
		inp.value = value;
		const sg = document.getElementById(id + "-sg");
		if (sg) sg.innerHTML = "";
		inp.dispatchEvent(new Event("change", { bubbles: true }));
		const p = photoPending[id];
		if (p) {
			delete photoPending[id];
			call("item_photo_save", { item_code: value, sig: JSON.stringify(p.sig), file_url: p.url }, true)
				.then(() => toast("✓ " + t("pm_saved"))).catch(() => {});
		}
	}

	// SK 28-Oct (Rev 1 point 19): count pieces on a photo: each tap marks one piece and the count fills the box
	async function photoCount(id, item, screen) {
		if (item && item.startsWith("#")) item = val(item.slice(1)) || "";
		const f = await snap();
		if (!f) return;
		const url = URL.createObjectURL(f);
		let dots = [], ai = 0, rec = null, weight = null;
		const el = sheet(`<h3 class="sk-h">📷 ${t("pc_title")}</h3>
			<div class="sk-tc" id="pc-box"><img src="${url}" alt=""><div class="sk-tc-dots sk-pc-dots"></div></div>
			<p class="sk-note" id="pc-msg">⏳ ${t("pc_counting")}</p><div id="pc-body"></div>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		const box = el.querySelector("#pc-box"), layer = el.querySelector(".sk-pc-dots"), msg = el.querySelector("#pc-msg"), body = el.querySelector("#pc-body");
		const draw = () => {
			layer.innerHTML = dots.map((p, k) => `<span class="${p.add ? "add" : ""}" style="left:${p.x}%;top:${p.y}%">${k + 1}</span>`).join("");
			const n = el.querySelector("#pc-n");
			if (n) n.value = dots.length;
		};
		const weightHtml = (w) => w && w.weight_per_unit > 0
			? `<details class="sk-gap" ${rec && rec.kind === "sheet_stack" ? "open" : ""}><summary>⚖ ${t("pc_weight")}</summary>
				<p class="sk-note">${num(w.weight_per_unit)} ${esc(w.weight_uom || "kg")} ${t("pc_per_piece")}</p>
				<label class="sk-field"><span>${t("pc_kg")}</span>${qtyBox("pc-kg")}</label><p class="sk-tc-n" id="pc-kgn"></p>
				<button type="button" class="sk-btn wide" data-pc="weight">✓ ${t("pc_use")}</button></details>`
			: (w && item ? `<p class="sk-note">⚖ ${t("pc_no_weight")}</p>` : "");
		const useNumber = async (final, method, kg) => {
			const tick = el.querySelector("#pc-re");
			const recounted = tick && tick.checked ? 1 : 0;
			if (rec && method === "photo" && ai > 0 && Math.abs(final - ai) / ai > 0.05 && !recounted) {
				el.querySelector("#pc-re-row").hidden = false;
				msg.textContent = "⚠ " + t("pc_recount_need");
				return;
			}
			if (rec) await call("photo_count_used", { name: rec.name, final_count: final, method, kg: kg || null, recounted }, true).catch(() => {});
			const inp = document.getElementById(id);
			if (inp) { inp.value = final; inp.dispatchEvent(new Event("change", { bubbles: true })); }
			URL.revokeObjectURL(url);
			closeSheet();
		};
		el.addEventListener("click", (ev) => {
			const b = ev.target.closest("[data-pc]");
			if (b) {
				ev.stopPropagation();
				if (b.dataset.pc === "use") return useNumber(Number(val("pc-n")) || 0, "photo");
				if (b.dataset.pc === "weight") {
					const kg = Number(val("pc-kg")) || 0;
					return useNumber(Math.round(kg / weight.weight_per_unit), "weight", kg);
				}
			}
		});
		el.addEventListener("input", (ev) => {
			if (ev.target.id === "pc-kg" && weight) el.querySelector("#pc-kgn").textContent = `${Math.round((Number(ev.target.value) || 0) / weight.weight_per_unit)} ${t("pc_pieces")}`;
		});
		box.addEventListener("click", (ev) => {
			if (!rec) return;
			const r = box.getBoundingClientRect();
			const x = ((ev.clientX - r.left) / r.width) * 100, y = ((ev.clientY - r.top) / r.height) * 100;
			// tap on a dot removes it (wrong piece); tap elsewhere adds a missed piece
			let near = -1, best = 2.5;
			dots.forEach((p, k) => { const d = Math.hypot((p.x - x) * r.width / 100, (p.y - y) * r.height / 100) / Math.min(r.width, r.height) * 100; if (d < best) { best = d; near = k; } });
			if (near >= 0) dots.splice(near, 1); else dots.push({ x, y, add: true });
			if (navigator.vibrate) navigator.vibrate(15);
			draw();
		});
		try {
			if (item) weight = await call("item_weight", { item_code: item }).catch(() => null);
			const big = /^image\//.test(f.type) ? await shrink(f, 2400).then((c) => new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85))) : f;
			const file = big instanceof File ? big : new File([big], "count.jpg", { type: "image/jpeg" });
			const fileUrl = await uploadRetry(file, msg);
			rec = await call("photo_count", { file_url: fileUrl, item_code: item || null, screen: screen || state.view }, true);
		} catch (e) {
			msg.textContent = "⚠ " + e.message;
			body.innerHTML = weightHtml(weight);
			return;
		}
		ai = rec.count;
		dots = (rec.points || []).map((p) => ({ x: p[0], y: p[1] }));
		msg.textContent = t("pc_check");
		body.innerHTML = `<div class="sk-pc-conf ${esc(rec.confidence)}">${t("pc_" + rec.confidence)}${rec.material ? " · " + esc(rec.material) : ""}
				· ${t("pc_ai")} ${ai}${rec.second_count ? ` (${t("pc_second")} ${rec.second_count})` : ""}</div>
			${rec.advice ? `<p class="sk-note">💡 ${esc(rec.advice)}</p>` : ""}
			<label class="sk-field"><span>${t("pc_pieces")}</span>${qtyBox("pc-n", ai)}</label>
			<label class="sk-check" id="pc-re-row" hidden><input type="checkbox" id="pc-re"> ${t("pc_recount")}</label>
			<button type="button" class="sk-btn ok wide" data-pc="use">✓ ${t("pc_use")}</button>
			${weightHtml(rec.weight_per_unit ? rec : weight)}<p class="sk-note">${t("pc_tip")}</p>`;
		if (rec.weight_per_unit) weight = rec;
		draw();
	}
	// SK 28-Oct: ❓ on every screen. The question goes to the CEO with the screen's name and a screenshot; similar FAQ
	// answers show while typing; Claude drafts the answer for the CEO, and the answer can go into the FAQ for everyone.
	function helpButton() {
		if (document.getElementById("sk-help-fab")) return;
		const b = document.createElement("button");
		b.id = "sk-help-fab";
		b.className = "sk-fab";
		b.type = "button";
		b.title = t("hp_btn");
		b.setAttribute("aria-label", t("hp_btn"));
		b.textContent = "❓";
		b.addEventListener("click", (ev) => { ev.stopPropagation(); helpSheet(); });
		document.body.appendChild(b);
	}
	function screenName() {
		const tt = root.querySelector(".sk-title");
		const title = tt ? (tt.childNodes[0] && tt.childNodes[0].textContent || tt.textContent).trim() : "";
		return [title, state.view].filter(Boolean).join(" · ").slice(0, 50);
	}
	function helpSheet() {
		const screen = screenName();
		const el = sheet(`<h3 class="sk-h">❓ ${t("hp_title")}</h3><p class="sk-note">${t("hp_screen")}: <b>${esc(screen)}</b></p>
			${formField("hp-q", t("hp_q"), true)}<div id="hp-similar"></div>
			${photoField("hp-shot", "📸 " + t("hp_shot"), false, true)}<p class="sk-note">${t("hp_shot_tip")}</p>
			<button class="sk-btn ok wide" data-act="hp-send" data-screen="${esc(screen)}">✓ ${t("hp_send")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		similarFaq(el, "hp-q", "hp-similar");
	}
	// matching FAQ answers show while the person types, so the same question need not be sent again
	function similarFaq(el, inputId, boxId) {
		let timer = null;
		el.addEventListener("input", (ev) => {
			if (ev.target.id !== inputId) return;
			clearTimeout(timer);
			timer = setTimeout(async () => {
				const q = val(inputId);
				const box = el.querySelector("#" + boxId);
				if (!box) return;
				const words = (q || "").split(/\s+/).filter((w) => w.length > 3).slice(0, 3);
				if (!words.length) { box.innerHTML = ""; return; }
				const seen = new Map();
				for (const w of words) {
					const d = await call("training_faq", { q: w }).catch(() => null);
					((d && d.rows) || []).forEach((r) => { if (!seen.has(r.name)) seen.set(r.name, r); });
				}
				const rows = [...seen.values()].slice(0, 3);
				const mr = state.lang === "Marathi";
				box.innerHTML = rows.length ? `<details class="sk-gap" open><summary>💡 ${t("hp_similar")} (${rows.length})</summary>${rows.map((r) =>
					`<details class="sk-faq"><summary>${esc((mr && r.title_marathi) || r.title)}</summary><div class="sk-note">${esc(String((mr && r.text_marathi) || r.text || "").replace(/<[^>]*>/g, " "))}</div></details>`).join("")}</details>` : "";
			}, 600);
		});
	}
	async function tapCount(id) {
		const f = await snap();
		if (!f) return;
		const url = URL.createObjectURL(f);
		const dots = [];
		const el = sheet(`<h3 class="sk-h">👆 ${t("tc_title")}</h3><p class="sk-note">${t("tc_help")}</p>
			<div class="sk-tc"><img src="${url}" alt=""><div class="sk-tc-dots"></div></div>
			<p class="sk-tc-n"><b id="tc-n">0</b> ${t("tc_pieces")}</p>
			<div class="sk-contact sk-two"><button type="button" class="sk-btn" data-tc="undo">↩ ${t("tc_undo")}</button>
			<button type="button" class="sk-btn ok" data-tc="done">✓ ${t("tc_use")}</button></div>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		const box = el.querySelector(".sk-tc"), layer = el.querySelector(".sk-tc-dots");
		const draw = () => {
			layer.innerHTML = dots.map((p, k) => `<span style="left:${p.x}%;top:${p.y}%">${k + 1}</span>`).join("");
			el.querySelector("#tc-n").textContent = dots.length;
		};
		box.addEventListener("click", (ev) => {
			const r = box.getBoundingClientRect();
			dots.push({ x: ((ev.clientX - r.left) / r.width) * 100, y: ((ev.clientY - r.top) / r.height) * 100 });
			if (navigator.vibrate) navigator.vibrate(20);
			draw();
		});
		el.addEventListener("click", (ev) => {
			const b = ev.target.closest("[data-tc]");
			if (!b) return;
			ev.stopPropagation();
			if (b.dataset.tc === "undo") { dots.pop(); return draw(); }
			const inp = document.getElementById(id);
			if (inp) { inp.value = dots.length; inp.dispatchEvent(new Event("change", { bubbles: true })); }
			URL.revokeObjectURL(url);
			closeSheet();
		});
	}
	// a quantity box with 👆 count-from-photo next to it
	const countBtn = (id) => `<button type="button" class="sk-chip sk-count" data-tcount="${id}" title="${t("tc_title")}">👆</button>`;
	// SK 28-Oct: 📷 count from a photo (Store / Production / Quality). item = item code, or "#<input id>" to read it at tap time
	const pcBtn = (id, item, screen) => `<button type="button" class="sk-chip sk-pcount" data-pcount="${id}" data-pcitem="${esc(item || "")}" data-pcscreen="${esc(screen || "")}" title="${t("pc_btn")}">📷</button>`;


	function readAloud(text) {
		if (!window.speechSynthesis) return;
		const u = new SpeechSynthesisUtterance(text);
		u.lang = state.lang === "Marathi" ? "mr-IN" : "en-IN";
		speechSynthesis.cancel();
		speechSynthesis.speak(u);
	}

	function whoAmI() {
		const h = state.home || {};
		const fn = h.home && h.home.label ? (h.home.label[state.lang] || h.home.label.English) : "";
		return [h.full_name || h.user, fn].filter(Boolean).join(" · ");
	}

	// fixed at the top on every screen: back / logo, screen title, the person's name and function, language
	function header(title) {
		const ceo = state.own && state.own.home && (state.own.home.functions || []).includes("Management");
		const bar = state.viewAs ? `<div class="sk-viewbar ${state.viewAs.work ? "work" : ""}"><span>${state.viewAs.work ? `✍️ ${t("working_as")} ${esc(state.viewAs.name)} · ${t("work_mark")}` : `👀 ${t("viewing")} ${esc(state.viewAs.name)} ${t("viewing_app")}`}</span>
			${ceo ? `<button data-act="view-work">${state.viewAs.work ? "👀 " + t("view_only_short") : "✍️ " + t("work_as")}</button>` : ""}<button data-act="view-idea">💡</button><button data-act="view-exit">✕ ${t("exit_view")}</button></div>` : "";
		document.body.classList.toggle("sk-readonly", RO());
		return bar + `<header class="sk-head">
			${state.view !== "home" || nav.idx > 0 ? `<button class="sk-back" data-act="nav-back" title="${t("nav_back")}">‹</button>` : `<img src="/assets/sk_app/icons/icon-192.png" class="sk-logo" alt="SK">`}
			<button class="sk-back sk-fwd" data-act="nav-fwd" title="${t("nav_fwd")}" ${nav.idx < nav.max ? "" : "disabled"}>›</button>
			<div class="sk-title">${esc(title)}<small>${esc(whoAmI())}</small></div>
			${pcCapable() ? `<button class="sk-lang sk-modesw" data-act="pcmode" title="${t(isPc() ? "mode_phone" : "mode_pc")}">${isPc() ? "📱" : "🖥️"}</button>` : ""}
			<button class="sk-lang" data-act="lang">${t("lang")}</button>
		</header>`;
	}
	// SK 29-Oct: separate PC path (same content, more on one page). Auto from 1024 px wide; the 🖥️ / 📱 button in the
	// header switches it by hand and this device remembers the choice. Phones stay on the phone path.
	const pcCapable = () => window.innerWidth >= 900;
	function isPc() {
		let m = "";
		try { m = localStorage.getItem("sk_mode") || ""; } catch (e) { /* private window */ }
		return pcCapable() && (m === "pc" || (m !== "phone" && window.innerWidth >= 1024));
	}
	function applyMode() { document.body.classList.toggle("sk-pc", isPc()); }
	applyMode();
	window.addEventListener("resize", applyMode);

	function fitHead() {
		const h = root.querySelector(".sk-head");
		if (h) { document.body.style.paddingTop = h.offsetHeight + "px"; document.body.style.setProperty("--hh", h.offsetHeight + "px"); }
	}
	new MutationObserver(() => { fitHead(); addMics(root); }).observe(root, { childList: true, subtree: true });
	window.addEventListener("resize", fitHead);

	function cardHtml(card) {
		if (!card) return `<section class="sk-card"><div class="sk-card-label">${t("now")}</div><button class="sk-btn" data-act="newcard">${t("refresh")}</button></section>`;
		const answered = card.response ? `<div class="sk-answered">✓ ${esc(card.response)}</div>` : "";
		return `<section class="sk-card">
			<div class="sk-card-label">${t("now")} <button class="sk-icon" data-act="read" title="Read aloud">🔊</button></div>
			<div class="sk-card-text">${esc(card.card_text)}</div>
			<div class="sk-card-meta">${esc(card.minutes || "")} ${t("min")} · ${esc(card.source || "")}</div>
			${answered}
			<div class="sk-card-actions">
				<button class="sk-btn go" data-resp="Started">▶ ${t("start")}</button>
				<button class="sk-btn ok" data-resp="Done">✓ ${t("done")}</button>
				<button class="sk-btn" data-resp="Need more time">⏱ ${t("more_time")}</button>
				<button class="sk-btn bad" data-resp="Problem">⚠ ${t("trouble")}</button>
			</div>
			<button class="sk-link" data-act="newcard">↻ ${t("refresh")}</button>
		</section>`;
	}

	// Home is only small icons (SK). Alerts become a red count on their icon: new drawings on Follow-up, reminders
	// due now on Reminders, the evening Day Report on its icon. The "What to do now" card lives in My Day.
	function fileBanners() {
		return ((state.home && state.home.new_files) || []).map((f) => `<button class="sk-banner new" data-open="${esc(f.doctype)}" data-name="${esc(f.attached_to_name)}">📐 ${t("new_drawing")}: ${esc(f.title)}<br><small>${esc(f.file_name)}</small></button>`).join("");
	}
	function renderHome() {
		const h = state.home;
		if (!h) { root.innerHTML = header("SK App") + `<main><p class="sk-note">${t("loading")}</p></main>`; return; } // ISS-31: Home data still coming
		const fn = h.home;
		// point 15: red = late or must-do not done, amber = due today, blue = new, green ✓ = all done today
		const badge = homeBadges();
		if (h.must_set_pin && !state.viewAs) return renderSetPin();
		// never draw the last person's chart or flow (View Member App)
		if (kpiWho !== whoKey()) { kpiWho = whoKey(); kpiData = null; kpiLoading = false; decideData = null; }
		if (flowWho !== whoKey()) { flowWho = whoKey(); flowData = null; flowLoading = false; }
		const tile = (k) => tileBtn(k, badge);
		const plain = (keys) => `<div class="sk-tiles small">${keys.map(tile).join("")}</div>`;
		// point 13: the CEO's live dashboards sit in their own row on top
		const tiles = (keys) => {
			const dash = keys.filter((k) => k.startsWith("dash_"));
			const rest = keys.filter((k) => !k.startsWith("dash_"));
			return (dash.length ? `<h3 class="sk-h sk-fn-row">${t("live_dash")}</h3>${plain(dash)}${rest.length ? `<div class="sk-gap"></div>` : ""}` : "") + (rest.length ? plain(rest) : "");
		};
		if (!h.sections) { root.innerHTML = header("SK App") + `<main>${tiles(fn.tiles)}</main>`; return; }
		// SK 26-Oct: the main screen is short and needs no scrolling: essentials only, the rest one level inside, in the
		// order the work goes. One function: its flow + main icons. Several: one big icon per function (level 2 = its page).
		const sects = h.sections.sections.filter((x) => x.tiles.length);
		// main screen Rev 2 (SK 26-Oct): the whole phone screen, decision data first: KPI chart against target, the
		// work flow as 3D arrows, 4 own icons, "Decide now", the common row, Call / WhatsApp / Mail, My Day + DSI + More
		const S2 = h.sections;
		const moreDot = moreBadge(badge);
		const moreTile = `<button class="sk-tile ${moreDot ? "c-red" : ""}" data-go="more"><span class="sk-tile-icon">${ICON.more}</span><span>${t("more")}</span>${moreDot ? `<b class="sk-dot red">${moreDot}</b>` : ""}</button>`;
		const row = (keys, cls) => keys.length ? `<div class="sk-tiles small ${cls}">${keys.map(tile).join("")}</div>` : "";
		const contact = `<div class="sk-contact">${(S2.main_contact || []).map((k) => `<button class="sk-cbig c-${k}" data-go="${k}">${ICON[k]} ${t(k)}${redCount(badge[k]) ? `<b class="sk-dot red">${redCount(badge[k])}</b>` : ""}</button>`).join("")}</div>`;
		const bottom = `<div class="sk-tiles small sk-bottom">${(S2.main_shared || ["my_day"]).map(tile).join("")}${moreTile}</div>`;
		let middle, flowPart = "", ownPart = "";
		if (sects.length === 1) {
			const x = sects[0];
			flowPart = `<div class="sk-flowbox sk-f3" data-fn="${esc(x.function)}" data-mode="3d">${flow3dHtml(x.function)}</div>`;
			ownPart = row(x.main || x.tiles, "sk-own");
			middle = flowPart + ownPart;
		} else {
			// several functions: the main function's 3D arrows stay on Home (SK 1-Nov "why arrow is gone from Aditya & Aarti":
			// adding a second function took them away), then one big icon per function (level 2 = its page with its flow)
			flowPart = `<div class="sk-flowbox sk-f3" data-fn="${esc(sects[0].function)}" data-mode="3d">${flow3dHtml(sects[0].function)}</div>`;
			middle = `<div class="sk-tiles small sk-fns sk-own">${sects.map((x) => {
				const red = (x.tiles || []).reduce((n, k) => n + redCount(badge[k]), 0);
				return `<button class="sk-tile ${red ? "c-red" : ""}" data-fnpage="${esc(x.function)}"><span class="sk-tile-icon">${FN_ICON[x.function] || "📁"}</span><span>${esc(fnLabel(x.label))}</span>${red ? `<b class="sk-dot red">${red}</b>` : ""}</button>`;
			}).join("")}</div>`;
			ownPart = middle;
			middle = flowPart + ownPart;
		}
		if (isPc()) {
			// SK 1-Nov "make as per pdf": PC Home = two columns with fixed shares that end on one line and fit one screen
			const n = (ownPart.match(/class="sk-tile[ "]/g) || []).length;
			root.innerHTML = header("SK App") + `<main class="sk-l1 sk-home2 sk-pchome"><div class="sk-pcl"><div class="sk-kpibox">${kpiHtml()}</div>${flowPart}
				<div class="sk-decide">${decideHtml()}</div></div><div class="sk-pcr ${n <= 4 ? "own-2c" : "own-4c"}">${ownPart}${row(S2.main_common || [], "sk-common")}${contact}
				<div class="sk-mydaybox">${homeDayHtml()}</div>${bottom}</div></main>`;
			loadHomeDay();
			loadKpi();
			loadFlows();
			return;
		}
		root.innerHTML = header("SK App") + `<main class="sk-l1 sk-home2"><div class="sk-kpibox">${kpiHtml()}</div>${middle}
			<div class="sk-decide">${decideHtml()}</div>${row(S2.main_common || [], "sk-common")}${contact}${bottom}</main>`;
		fitHome();
		loadKpi();
		loadFlows();
	}
	// SK 1-Nov PC Rev 2: on PC, Home shows "My Day · next" (the next items of My Day) so the right column has no empty space
	let homeDay = null, homeDayAt = 0, homeDayWho = null;
	async function loadHomeDay() {
		if (homeDayWho !== whoKey()) { homeDayWho = whoKey(); homeDay = null; }
		if (homeDay && Date.now() - homeDayAt < 5 * 60 * 1000) return paintHomeDay();
		const who = homeDayWho;
		try { homeDay = await call("my_day", {}, false, true); } catch (e) { homeDay = { items: [] }; }
		if (who !== whoKey()) return;
		homeDayAt = Date.now();
		paintHomeDay();
	}
	function paintHomeDay() {
		const b = state.view === "home" && root.querySelector(".sk-mydaybox");
		if (!b) return;
		b.innerHTML = homeDayHtml();
		// only whole rows: a row that does not fit the box is left out (no half-cut row)
		const l = b.querySelector(".sk-mdl");
		if (l) { const lim = l.getBoundingClientRect().bottom + 1; l.querySelectorAll(".sk-mdrow").forEach((r) => { if (r.getBoundingClientRect().bottom > lim) r.remove(); }); }
	}
	function homeDayHtml() {
		if (!homeDay) return `<div class="sk-h">☀️ ${t("my_day")} · ${t("md_next")}</div><p class="sk-note">… ${t("fl_loading")}</p>`;
		const now = new Date().toISOString().slice(0, 16).replace("T", " ");
		const rows = (homeDay.items || []).slice(0, 7).map((i) => {
			const late = i.due && i.due.slice(0, 16) < now;
			const hhmm = i.due ? i.due.slice(11, 16) : "";
			const tm = !i.due ? "—" : hhmm && hhmm !== "00:00" ? esc(hhmm) : esc(new Date(i.due.slice(0, 10) + "T00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short" }));
			const open = (i.doctype === "CRM Lead" || i.doctype === "CRM Deal") && i.name ? `data-open="${esc(i.doctype)}" data-name="${esc(i.name)}"`
				: i.kind === "day_report" ? `data-go="day_report"` : `data-go="my_day"`;
			return `<button class="sk-mdrow ${late ? "late" : ""}" ${open}><span class="sk-mdt">${tm}</span><span class="sk-mdx">${esc(i.title)}<small>${esc(String(i.kind || "").replace("_", " "))}${i.customer && i.customer !== i.title ? " · " + esc(i.customer) : ""}</small></span><span class="sk-mdst ${late ? "r" : "a"}">${t(late ? "md_late" : "md_today")}</span></button>`;
		}).join("");
		return `<div class="sk-h">☀️ ${t("my_day")} · ${t("md_next")}</div><div class="sk-mdl">${rows || `<p class="sk-note">✓ ${t("nothing")}</p>`}</div>`;
	}
	// SK 27-Oct: no empty space under the Home icons: Home fills the phone screen, the icons grow taller to fill it
	function fitHome() {
		const m = root.querySelector("main.sk-home2");
		if (m) m.style.minHeight = Math.max(0, window.innerHeight - m.getBoundingClientRect().top - window.scrollY) + "px";
	}
	window.addEventListener("resize", fitHome);
	const fnLabel = (l) => (l && (l[state.lang] || l.English)) || "";
	const FN_ICON = { Sales: "💼", Marketing: "📣", Production: "🏭", Quality: "✅", Stores: "📦", Purchase: "🛒", Accounts: "💰", HR: "👥",
		Subcontractor: "🔧", AI: "🤖", Management: "🏁", "Machine Shifting": "🏗️", Design: "📐", "IT / ERP": "💻", "Sales Review": "📊" };
	const redCount = (m) => (m && typeof m === "object" ? (m.c === "red" ? Number(m.n) || 0 : 0) : Number(m) || 0);
	// red count on More = red items on the icons that live inside it
	function moreBadge(badge) {
		const h = state.home || {}, inside = new Set();
		if (!h.sections) return 0;
		(h.sections.more_groups || []).forEach((g) => g.tiles.forEach((k) => inside.add(k)));
		const sects = (h.sections.sections || []).filter((x) => x.tiles.length);
		if (sects.length === 1) (sects[0].more || []).forEach((k) => inside.add(k));
		return [...inside].reduce((n, k) => n + redCount(badge[k]), 0);
	}
	function homeBadges() {
		const h = state.home, badge = { ...(h.badges || {}) };
		if (dueNow().length) badge.reminders = { n: dueNow().length, c: "red" };
		if (!badge.follow_up && (h.new_files || []).length) badge.follow_up = { n: h.new_files.length, c: "blue" };
		return badge;
	}
	function tileBtn(k, badge) {
		const m = badge[k];
		const o = m && typeof m === "object" ? m : m ? { n: m, c: "red" } : null;
		const dot = !o ? "" : o.c === "green" ? `<b class="sk-dot green">✓</b>` : `<b class="sk-dot ${o.c}">${esc(o.n)}</b>`;
		return `<button class="sk-tile ${o ? "c-" + o.c : ""} ${o && o.blink ? "blink" : ""}" data-go="${k}"><span class="sk-tile-icon">${ICON[k] || "•"}</span><span>${t(k)}</span>${dot}</button>`;
	}
	// level 2: one function's page = its flow, its main icons, then its other icons (SK 26-Oct)
	let fnPage = null;
	function renderFnPage(fn) {
		fnPage = fn || fnPage;
		// ISS-31 (8-Dec): the home data is not there yet (back button after a reload, View Member switch): go to Home
		const x = (((state.home || {}).sections || {}).sections || []).find((s) => s.function === fnPage);
		if (!x) return go("home");
		state.view = "fnpage";
		const badge = homeBadges();
		const row = (keys, seq) => keys.length ? `<div class="sk-tiles small ${seq ? "sk-seq" : ""}">${keys.map((k) => tileBtn(k, badge)).join("")}</div>` : "";
		root.innerHTML = header(`${FN_ICON[x.function] || ""} ${fnLabel(x.label)}`) + `<main class="sk-l1">
			<div class="sk-flowbox" data-fn="${esc(x.function)}">${flowHtml(x.function)}</div>
			${row(x.main || x.tiles, true)}${(x.more || []).length ? `<h3 class="sk-h sk-fn-row">${t("more")}</h3>${row(x.more, true)}` : ""}</main>`;
		loadFlows();
	}
	// level 3 "More": the rest in groups, in the order of a working day
	function renderMore() {
		if (!state.home) return go("home"); // ISS-31: same guard as the function page
		const h = state.home, badge = homeBadges();
		const sects = h.sections ? h.sections.sections.filter((x) => x.tiles.length) : [];
		const groups = [];
		let big = "";
		if (sects.length === 1 && (sects[0].more || []).length) {
			const x = sects[0];
			// a long list (CEO: all dashboards) goes one level deeper so this page needs no scrolling (SK 26-Oct)
			if (x.more.length > 8) {
				const red = x.more.filter((k) => badge[k] && (typeof badge[k] !== "object" || badge[k].c === "red")).length;
				big = `<h3 class="sk-h sk-fn-row">${esc(fnLabel(x.label))}</h3><div class="sk-tiles small"><button class="sk-tile ${red ? "c-red" : ""}" data-fnpage="${esc(x.function)}">
					<span class="sk-tile-icon">📊</span><span>${t("all_dash")} (${x.more.length})</span>${red ? `<b class="sk-dot red">${red}</b>` : ""}</button></div>`;
			} else groups.push([fnLabel(x.label), x.more, true]);
		}
		(h.sections ? h.sections.more_groups || [] : []).forEach((g) => groups.push([t(g.group), g.tiles, false]));
		root.innerHTML = header(`${ICON.more} ${t("more")}`) + `<main class="sk-l1 sk-more">${big ? `<div class="sk-mgroup">${big}</div>` : ""}${groups.map(([title, keys, seq]) => `<div class="sk-mgroup"><h3 class="sk-h sk-fn-row">${esc(title)}</h3>
			<div class="sk-tiles small ${seq ? "sk-seq" : ""}">${keys.map((k) => tileBtn(k, badge)).join("")}</div></div>`).join("")}</main>`;
	}
	// ---------- main screen Rev 2 (SK 26-Oct): one KPI chart against target, 3D flow, "Decide now" ----------
	let kpiData = null, kpiAt = 0, kpiLoading = false, kpiView = "week", decideData = null;
	const kAmt = (v) => (Math.abs(v) >= 1e7 ? `${(v / 1e7).toFixed(1)} Cr` : Math.abs(v) >= 1e5 ? `${(v / 1e5).toFixed(1)} L` : Math.abs(v) >= 1e3 ? `${Math.round(v / 1e3)} K` : `${Math.round(v)}`);
	// SK 27-Oct: everyone got the Sales graph in View Member App: the chart and the flow were kept from the person
	// viewed before. They are kept per person now (the login, or the member being viewed).
	let kpiWho = null;
	const whoKey = () => (state.viewAs ? state.viewAs.user : "");
	async function loadKpi(force) {
		if (kpiWho !== whoKey()) { kpiWho = whoKey(); kpiData = null; kpiLoading = false; decideData = null; }
		if (kpiLoading || (!force && kpiData && Date.now() - kpiAt < 5 * 60 * 1000)) return paintKpi();
		kpiLoading = true;
		const who = kpiWho;
		let d;
		// rebuild PR B (Path Switch Home): the "Decide now" items come in one call, read live from ERPNext
		const decP = newPath("Home") && !state.viewAs ? call("home_decide", {}, false, true).catch(() => null) : Promise.resolve(null);
		try { d = await call("my_home_kpi", {}, false, true); } catch (e) { d = { chart: null }; }
		const dec = await decP;
		if (who !== whoKey()) return; // switched person while loading
		kpiData = d; kpiAt = Date.now(); kpiLoading = false; decideData = dec;
		paintKpi();
	}
	let pcResizeT = 0;
	window.addEventListener("resize", () => { clearTimeout(pcResizeT); pcResizeT = setTimeout(() => { if (isPc() && root.querySelector(".sk-pchome")) paintKpi(); }, 200); });
	function paintKpi() {
		if (state.view !== "home") return;
		const b = root.querySelector(".sk-kpibox");
		if (b) b.innerHTML = kpiHtml();
		const d = root.querySelector(".sk-decide");
		if (d) d.innerHTML = decideHtml();
	}
	// the chart's value now and the gap to target (for the "Decide now" strip)
	function kpiNow() {
		const c = kpiData && kpiData.chart;
		if (!c) return null;
		// SK 29-Oct: Accounts, % of projects whose sale and cost are both posted
		if (c.kind === "projects") return c.invoiced ? { actual: c.pct, target: c.target, gap: Math.max(0, c.target - c.pct), unit: "%", month: "" } : null;
		if (c.kind === "money") {
			const w = c.week, pts = w.lines[0].points, n = pts.length;
			const actual = n ? pts[n - 1] : 0, due = n ? w.target[n - 1] : 0;
			return { actual, target: c.target, gap: c.target ? Math.max(0, due - actual) : 0, money: true };
		}
		const v = [...c.points].reverse().find((p) => p.v != null);
		if (!v) return null;
		const off = c.good_low ? v.v - c.target : c.target - v.v;
		return { actual: v.v, target: c.target, gap: Math.max(0, off), unit: c.unit, month: v.m };
	}
	function kpiHtml() {
		if (!kpiData) return `<p class="sk-note">… ${t("fl_loading")}</p>`;
		const c = kpiData.chart;
		if (!c) return "";
		const now = kpiNow();
		let sub = "";
		if (c.kind === "money") {
			sub = `₹${kAmt(now.actual)}${c.target ? ` ${t("k_of")} ₹${kAmt(c.target)}` : ` · ${t("k_no_target")}`}${now.gap ? ` · <b class="sk-due">${t("k_behind")} ₹${kAmt(now.gap)}</b>` : c.target ? ` · <b class="sk-ok">${t("k_on_track")}</b>` : ""}`;
			if (c.daily_target && kpiView === "day") sub += ` · ${t("k_per_day")} ₹${kAmt(c.daily_target)}`;
			if (!now.actual && c.need) sub += `<br><span class="sk-due">${esc(c.need)}</span>`;
			// SK 28-Oct (Rev 1 point 4): order board (open orders not yet delivered) on the 1st and today
			if (c.board) sub += `<br>📋 ${t("k_board")}: ${t("k_board_open")} ₹${kAmt(c.board.open)} · ${t("k_board_now")} <b>₹${kAmt(c.board.now)}</b>`;
		} else if (c.kind === "projects") {
			const tt = c.total;
			// SK 29-Oct "P&L is applicable after invoice only": invoiced projects give the P&L, the rest is work in progress
			sub = `<b>${c.count}</b> ${t("pp_projects")} · ${c.invoiced} ${t("pp_invoiced")}${c.invoiced ? ` (${c.correct}/${c.invoiced} ${t("pp_correct")}) · ${t("pp_sale")} ₹${kAmt(tt.sale)} · ${t("pp_cost")} ₹${kAmt(tt.cost)} · `
				+ `<b class="${tt.profit < 0 ? "sk-due" : "sk-ok"}">${t(tt.profit < 0 ? "pp_loss" : "pp_profit")} ₹${kAmt(Math.abs(tt.profit))}</b>` : ""}`
				+ `${tt.sale_no_cost ? ` · <b class="sk-due">${t("pp_cost_missing")} (${t("pp_sale")} ₹${kAmt(tt.sale_no_cost)})</b>` : ""}`
				+ ` · ${t("pp_wip")} ₹${kAmt(tt.wip)}`;
			if (c.invoiced && c.correct < c.invoiced && c.need) sub += `<br><span class="sk-due">${esc(c.need)}</span>`;
		} else if (now) {
			sub = `${now.month}: ${now.actual}${c.unit} · ${t("k_target")} ${c.target}${c.unit}${now.gap ? ` · <b class="sk-due">${t("k_off")}</b>` : ` · <b class="sk-ok">${t("k_on_track")}</b>`}`;
		} else sub = `<span class="sk-due">${esc(c.need || t("k_no_data"))}</span>`;
		// SK 27-Oct: Day / Week / Month on everyone's graph, the target split by working days
		const tabs = c.kind === "money" || c.day ? `<span class="sk-ktabs">${["day", "week", "month"].map((v) => `<button class="sk-chip ${kpiView === v ? "on" : ""}" data-kview="${v}">${t("k_" + v)}</button>`).join("")}</span>` : "";
		// SK 26-Oct: the actions that lift this graph, from AI, the manager or the CEO, one tap away
		const n = kpiData.actions || 0;
		const act = `<button class="sk-kact ${n ? "on" : ""}" data-go="kpi_actions">🎯 ${t("ka_short")}${n ? ` <b>${n}</b>` : ""}</button>`;
		// SK 27-Oct: the Actions button sits inside the graph, in its open top-left corner
		return `<div class="sk-kcard"><div class="sk-khead"><b>${esc(t("kt_" + c.title) !== "kt_" + c.title ? t("kt_" + c.title) : c.title)}</b>${tabs}</div><small>${sub}</small>
			<div class="sk-kplot">${act}${c.kind === "money" ? moneySvg(c) : c.kind === "projects" ? (c.points ? trendSvg(c) : "") + projectsHtml(c) : trendSvg(c)}</div></div>`;
	}
	// amount up the side, weeks (running total this month) or months along the bottom (SK 26-Oct)
	function moneySvg(c) {
		const v = c[kpiView] || c.week;
		const pc = isPc(), sz = pcChartSize();
		const W = pc ? sz.W : 320, H = pc ? sz.H : 150, L = pc ? 46 : 34, B = pc ? 24 : 18, T = pc ? 26 : 12;
		const tgt = kpiView === "month" ? v.labels.map(() => c.target) : v.target;
		const all = [...v.lines.flatMap((l) => l.points), ...(c.target ? tgt : [])];
		const mx = Math.max(1, ...all) * 1.1, n = v.labels.length;
		const X = (i) => (n === 1 ? (L + W) / 2 : L + i * (W - L - 16) / (n - 1)), Y = (val) => H - B - (val / mx) * (H - B - T);
		let g = "";
		(Math.max(0, ...all) ? [0, mx / 2, mx / 1.1] : [0]).forEach((val) => { g += `<line x1="${L}" x2="${W - 4}" y1="${Y(val)}" y2="${Y(val)}" class="sk-grid"/><text x="2" y="${Y(val) + 3}" class="sk-ax">${kAmt(val)}</text>`; });
		if (c.target) g += `<polyline points="${tgt.map((val, i) => `${X(i)},${Y(val)}`).join(" ")}" class="sk-tline"/><text x="${W - 6}" y="${Y(tgt[n - 1]) - 4}" text-anchor="end" class="sk-tlabel">${t("k_target")} ₹${kAmt(tgt[n - 1])}</text>`;
		if (pc) {
			// SK 1-Nov PC Rev 2: line diagram, trend line, a value pill on every point, latest point big
			g += pcTrend(v.lines[0] ? v.lines[0].points : [], X, Y);
			const all2 = v.lines.map((l) => l.points);
			v.lines.forEach((l, li) => { g += pcSeries(l.points, X, Y, l.c || "b", (x) => kAmt(x), li === 0, null, v.lines.length > 1 ? (i) => labelSide(all2, li, i) : null); });
			v.labels.forEach((m, i) => { g += `<text x="${X(i)}" y="${H - 6}" text-anchor="middle" class="sk-ax">${m}</text>`; });
			const leg = `<div class="sk-klegend">${v.lines.map((l) => `<span class="k-${l.c}">● ${t("kl_" + l.label)}</span>`).join("")}<span class="k-t">··· ${t("k_trend")}</span></div>`;
			return `<svg viewBox="0 0 ${W} ${H}" class="sk-ksvg sk-pcchart">${PC_DEFS}${g}</svg>${leg}`;
		}
		const allP = v.lines.map((l) => l.points);
		v.lines.forEach((l, li) => {
			g += `<polyline points="${l.points.map((val, i) => `${X(i)},${Y(val)}`).join(" ")}" class="sk-kline k-${l.c}"/>`;
			l.points.forEach((val, i) => { g += `<circle cx="${X(i)}" cy="${Y(val)}" r="3.5" class="sk-kdot k-${l.c}"/>`; });
			// SK 21-Nov: every point's amount, the higher line above its dot and the lower below (two lines never hide each other)
			l.points.forEach((val, i) => {
				// ISS-06 (Swati): the amount on every green and orange dot; a long day view labels every 2nd dot (and the last) so none overlap
				if (val == null || (n > 12 && i % 2 && i !== n - 1)) return;
				const below = labelSide(allP, li, i) === "below";
				const anchor = i === 0 ? "start" : i === n - 1 ? "end" : "middle";
				const y = below ? Math.min(Y(val) + 13, H - B - 1) : Math.max(Y(val) - 6, 9);
				g += `<text x="${X(i)}" y="${y}" text-anchor="${anchor}" class="sk-kval k-${l.c}" style="fill:${KC[l.c] || KC.b}">${kAmt(val)}</text>`;
			});
		});
		v.labels.forEach((m, i) => { g += `<text x="${X(i)}" y="${H - 4}" text-anchor="middle" class="sk-ax">${m}</text>`; });
		const legend = v.lines.length > 1 ? `<div class="sk-klegend">${v.lines.map((l) => `<span class="k-${l.c}">● ${t("kl_" + l.label)}</span>`).join("")}</div>` : "";
		return `<svg viewBox="0 0 ${W} ${H}" class="sk-ksvg">${g}</svg>${legend}`;
	}
	// SK 29-Oct (Shraddha): one row per project, its sale (green) against its cost (orange) and the profit or loss;
	// what is not yet posted to the project shows under it. A tap opens the Project in ERPNext.
	function projectsHtml(c) {
		const mx = Math.max(1, ...c.projects.map((r) => Math.max(r.sale, r.cost, r.order)));
		const pct = (v) => Math.round(Math.max(0, v) * 100 / mx);
		const rows = c.projects.map((r) => `<a class="sk-prow" target="_blank" href="/app/project/${encodeURIComponent(r.name)}">
			<span class="n">${esc(r.label)}</span>
			<span class="b">${r.order ? `<em style="width:${pct(r.order)}%" title="${t("pp_order")} ₹${kAmt(r.order)}"></em>` : ""}<i class="s" style="width:${pct(r.sale)}%"></i><i class="c" style="width:${pct(r.cost)}%"></i></span>
			<b class="${!r.invoiced ? "" : r.cost_missing ? "bad" : r.profit < 0 ? "bad" : "ok"}">${r.cost_missing ? `<small>${t("pp_cost_missing")}</small>`
				: r.invoiced ? `${r.profit < 0 ? "−" : ""}₹${kAmt(Math.abs(r.profit))} <small>${r.margin}%</small>`
				: `<small>${t("pp_wip")}</small> ${r.cost ? "₹" + kAmt(r.cost) : "—"}`}${r.month ? ` <small>${esc(r.month)}</small>` : ""}</b>
			${r.invoiced && r.missing.length ? `<small class="m">${t("pp_miss")}: ${r.missing.map((k) => t("pp_miss_" + k)).join(", ")}</small>` : ""}</a>`).join("");
		return `<div class="sk-plist">${rows || `<p class="sk-note">${t("k_no_data")}</p>`}</div>
			<div class="sk-klegend"><span class="k-g">● ${t("pp_sale")}</span><span class="k-o">● ${t("pp_cost")}</span><span class="k-n">▭ ${t("pp_order")}</span></div>`;
	}
	// month by month against target: green dot = on target, red = not (SK 26-Oct: "trend monitoring")
	function trendSvg(c) {
		const pc = isPc(), sz = pcChartSize();
		const W = pc ? sz.W : 320, H = pc ? sz.H : 150, L = pc ? 42 : 30, B = pc ? 24 : 18, T = pc ? 30 : 20;
		const points = (kpiView !== "month" && c[kpiView]) || c.points;
		const tg = (p) => (p.t != null ? p.t : c.target);
		const vals = points.map((p) => p.v).filter((x) => x != null);
		const tgts = points.map(tg);
		const lo = Math.min(...tgts, ...vals) * 0.85, n = points.length;
		let hi = Math.max(...tgts, ...vals, lo + 1) * 1.08;
		if (c.unit === "%") hi = Math.max(Math.min(hi, 100), Math.max(...tgts) + 1);
		const X = (i) => L + i * (W - L - 14) / (n - 1), Y = (v) => H - B - ((v - lo) / (hi - lo)) * (H - B - T);
		const lastT = tgts[n - 1];
		let g = `<polyline points="${tgts.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}" class="sk-tline"/><text x="${W - 6}" y="${Y(lastT) - 4}" text-anchor="end" class="sk-tlabel">${t("k_target")} ${lastT}${c.unit}</text>`;
		[lo, hi].forEach((v) => { g += `<text x="2" y="${Y(v) + 3}" class="sk-ax">${Math.round(v)}</text>`; });
		if (pc) {
			// SK 1-Nov PC Rev 2: line, trend line, value pills; green dot = target met, red = missed
			const idx = points.map((p, i) => (p.v == null ? null : i)).filter((i) => i != null);
			g += pcTrend(points.map((p) => p.v), X, Y);
			g += pcSeries(points.map((p) => p.v), X, Y, "b", (x) => `${x}${c.unit === "%" ? "%" : ""}`, true,
				(i) => (c.good_low ? points[i].v <= tg(points[i]) : points[i].v >= tg(points[i])));
			points.forEach((p, i) => {
				g += `<text x="${X(i)}" y="${H - 6}" text-anchor="middle" class="sk-ax">${p.m}</text>`;
				if (p.note && idx.includes(i)) g += `<text x="${X(i)}" y="${Y(p.v) + 22}" text-anchor="middle" class="sk-ax">${esc(p.note)}</text>`;
			});
			return `<svg viewBox="0 0 ${W} ${H}" class="sk-ksvg sk-pcchart">${PC_DEFS}${g}</svg><div class="sk-klegend"><span class="k-b">● ${t("k_actual")}</span><span class="k-g">● ${t("k_met")}</span><span class="k-r">● ${t("k_missed")}</span><span class="k-t">··· ${t("k_trend")}</span></div>`;
		}
		const pts = points.map((p, i) => (p.v == null ? null : `${X(i)},${Y(p.v)}`)).filter(Boolean);
		if (pts.length > 1) g += `<polyline points="${pts.join(" ")}" class="sk-kline k-o"/>`;
		points.forEach((p, i) => {
			g += `<text x="${X(i)}" y="${H - 4}" text-anchor="middle" class="sk-ax">${p.m}</text>`;
			if (p.v == null) return;
			const ok = c.good_low ? p.v <= tg(p) : p.v >= tg(p);
			g += `<circle cx="${X(i)}" cy="${Y(p.v)}" r="4.5" class="sk-kdot ${ok ? "ok" : "bad"}"/><text x="${X(i)}" y="${Y(p.v) - 8}" text-anchor="middle" class="sk-kval">${p.v}</text>`;
			// Accounts: "12/20" projects right of those finished (SK 26-Oct)
			if (p.note) g += `<text x="${X(i)}" y="${Y(p.v) + 14}" text-anchor="middle" class="sk-ax">${esc(p.note)}</text>`;
		});
		return `<svg viewBox="0 0 ${W} ${H}" class="sk-ksvg">${g}</svg>`;
	}
	// ---------- SK 1-Nov PC Rev 2 (PC only, phone unchanged): line charts with trend, 3D block arrows ----------
	// the chart is drawn at the real pixel size of its box, so its text stays 12 px and it never overflows (SK 1-Nov)
	function pcChartSize() {
		const box = root.querySelector(".sk-pchome .sk-kpibox");
		if (!box || !box.clientWidth) return { W: 800, H: 236 };
		const head = box.querySelector(".sk-khead"), sub = box.querySelector(".sk-kcard > small"), leg = box.querySelector(".sk-klegend");
		// SK 9-Nov: the legend row under the chart counts too, else it is cut off at the card's bottom
		const used = 12 + 8 + (head ? head.offsetHeight : 26) + (sub ? sub.offsetHeight : 18) + 26 + (leg ? leg.offsetHeight + 6 : 24);
		return { W: Math.max(320, box.clientWidth - 34), H: Math.max(120, Math.min(420, box.clientHeight - used)) };
	}
	const KC = { b: "#1878a8", g: "#1e8e3e", o: "#e07b00", r: "#c82030", n: "#5a6472" };
	const PC_DEFS = `<defs><filter id="skls" x="-5%" y="-20%" width="110%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#0b1e33" flood-opacity=".28"/></filter>
		<radialGradient id="skgdot" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ff8a95"/><stop offset="1" stop-color="#b3101f"/></radialGradient>
		<radialGradient id="skgok" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#7fe0a0"/><stop offset="1" stop-color="#157a34"/></radialGradient></defs>`;
	// least-squares trend over the points that have a value (purple dotted, SK 1-Nov "trend line in each graph")
	function pcTrend(vals, X, Y) {
		const pts = vals.map((v, i) => [i, v]).filter(([, v]) => v != null && !isNaN(v));
		if (pts.length < 2) return "";
		const n = pts.length, sx = pts.reduce((a, [i]) => a + i, 0), sy = pts.reduce((a, [, v]) => a + v, 0);
		const sxx = pts.reduce((a, [i]) => a + i * i, 0), sxy = pts.reduce((a, [i, v]) => a + i * v, 0);
		const k = (n * sxy - sx * sy) / ((n * sxx - sx * sx) || 1), b0 = (sy - k * sx) / n;
		const i0 = pts[0][0], i1 = pts[n - 1][0];
		return `<line x1="${X(i0)}" y1="${Y(b0 + k * i0)}" x2="${X(i1)}" y2="${Y(b0 + k * i1)}" class="sk-trend"/>`
			+ `<text x="${X(0)}" y="14" class="sk-trendl">··· ${t("k_trend")} ${k >= 0 ? "▲" : "▼"} ${t(k >= 0 ? "k_rising" : "k_falling")}</text>`;
	}
	// one series: shadowed line with a white core, glossy dots, a value pill on each point, the latest point big
	// SK 21-Nov ("unable to see both amounts of Nov"): with two lines, at each point the higher value's label sits above
	// its dot and the lower one's below, so both amounts are always readable
	function labelSide(lines, li, i) {
		const v = lines[li][i];
		if (v == null) return "above";
		const others = lines.filter((_, k) => k !== li).map((l) => l[i]).filter((x) => x != null);
		return !others.length || v > Math.max(...others) || (v === Math.max(...others) && li === 0) ? "above" : "below";
	}
	function pcSeries(vals, X, Y, c, fmt, main, okAt, sideAt) {
		const col = KC[c] || KC.b;
		const pts = vals.map((v, i) => (v == null || isNaN(v) ? null : [i, v])).filter(Boolean);
		if (!pts.length) return "";
		const line = pts.map(([i, v]) => `${X(i)},${Y(v)}`).join(" ");
		let g = `<polyline points="${line}" fill="none" stroke="${col}" stroke-width="${main ? 5 : 4}" stroke-linejoin="round" stroke-linecap="round" filter="url(#skls)"/>`
			+ `<polyline points="${line}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2" stroke-linejoin="round"/>`;
		const last = pts[pts.length - 1][0];
		pts.forEach(([i, v]) => {
			const big = i === last, ok = okAt ? okAt(i) : null;
			const fill = ok === true ? "url(#skgok)" : ok === false || big ? "url(#skgdot)" : "#fff";
			g += `<circle cx="${X(i)}" cy="${Y(v)}" r="${big ? 8 : 5.5}" fill="${fill}" stroke="${col}" stroke-width="2.2" filter="url(#skls)"/>`;
			if (!main && !big && !sideAt) return;
			const below = sideAt && sideAt(i) === "below";
			const txt = fmt(v), w = String(txt).length * 7.2 + 14, y = below ? Y(v) + (big ? 11 : 8) : Y(v) - (big ? 30 : 26);
			g += `<g class="sk-vpill"><rect x="${X(i) - w / 2}" y="${y}" width="${w}" height="19" rx="9.5" fill="${big ? col : "#fff"}" stroke="${col}" stroke-width="1.6"/>`
				+ `<text x="${X(i)}" y="${y + 13.5}" text-anchor="middle" fill="${big ? "#fff" : col}">${esc(txt)}</text></g>`;
		});
		return g;
	}
	// one 3D block arrow (same drawing as the PC draft): lit front, top face up-right, dark tip side, floor shadow
	const AR3D = { g: ["#5fd17f", "#178a36", "#0d5a22", "#a8f0bd"], a: ["#ffc35c", "#d97f00", "#8f5300", "#ffe2a8"],
		r: ["#f0646f", "#bf1c2c", "#7c111c", "#ffb0b7"], b: ["#5cb8e6", "#156e9c", "#0b4565", "#b4e1f7"] };
	let ar3id = 0;
	function ar3Svg(c, first) {
		const [ft, fb, sd, bv] = AR3D[c] || AR3D.b, id = "skar" + (++ar3id);
		const w = 200, h = 74, tip = 26, dx = 14, dy = -16, x0 = 2, y0 = 20, notch = first ? 0 : tip;
		const A = [x0, y0], B = [x0 + w - tip, y0], C = [x0 + w, y0 + h / 2], D = [x0 + w - tip, y0 + h], E = [x0, y0 + h], F = [x0 + notch, y0 + h / 2];
		const o = (q) => [q[0] + dx, q[1] + dy], P = (a) => a.map((q) => q.join(",")).join(" ");
		return `<svg class="sk-ar3svg" viewBox="0 0 ${w + dx + 10} ${h + y0 + 10}" preserveAspectRatio="none" aria-hidden="true">
			<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ft}"/><stop offset=".5" stop-color="${fb}"/><stop offset="1" stop-color="${fb}"/></linearGradient></defs>
			<polygon points="${P([A, B, C, D, E, F])}" transform="translate(6,7)" fill="#0b1e33" opacity=".28"/>
			<polygon points="${P([A, B, o(B), o(A)])}" fill="${bv}"/><polygon points="${P([B, C, o(C), o(B)])}" fill="${sd}" opacity=".8"/><polygon points="${P([C, D, o(D), o(C)])}" fill="${sd}"/>
			<polygon points="${P([A, B, C, D, E, F])}" fill="url(#${id})" stroke="${sd}" stroke-width=".8"/>
			<polygon points="${P([[A[0] + notch * .3, y0 + 6], [B[0] + 3, y0 + 6], [C[0] - 10, y0 + h * .42], [F[0] + 2, y0 + h * .42]])}" fill="#fff" opacity=".16"/></svg>`;
	}
	// the work flow as 3D arrows (SK 26-Oct "more attractive 3D shape"); the CEO gets one arrow per function
	function flow3dHtml(fn) {
		if (!flowData) return `<p class="sk-note">… ${t("fl_loading")}</p>`;
		const flows = flowData.flows.map((f, i) => [f, i]).filter(([f]) => f.function === fn);
		if (!flows.length) return "";
		const col = (c) => ({ red: "r", amber: "a", green: "g" }[c] || "b");
		let arrows, arrowsN = 0;
		if (fn === "Management") {
			// SK 13-Nov ("how 371, sub totals do not match"): big number = open total of the boxes (393), small line = late (371)
			arrows = flows.map(([f]) => {
				const late = f.stages.reduce((n, st) => n + (st.late || 0), 0);
				const open = f.stages.reduce((n, st) => n + (st.in_total === false ? 0 : st.count || 0), 0);
				return `<button class="sk-ar3 ${late ? "r" : "g"}" data-fnpage="Management">${isPc() ? ar3Svg(late ? "r" : "g", !arrowsN++) : ""}<b>${open}</b><span>${esc(f.label || f.function)}</span>${late ? `<em>${late} ${t("fl_late")}</em>` : ""}</button>`;
			});
		} else {
			const [f, fi] = flows[0];
			if (f.error) return `<p class="sk-note">⚠️ ${t("fl_error")}: ${esc(f.error)}</p>`;
			arrows = f.stages.map((st, si) => `<button class="sk-ar3 ${col(st.c)}" data-flow="${fi}:${si}">${isPc() ? ar3Svg(col(st.c), si === 0) : ""}<b>${st.count}</b><span>${esc(st.label)}</span>${isPc() && st.late ? `<em>${st.late} ${t("fl_late")}</em>` : ""}</button>`);
		}
		return periodHtml() + `<div class="sk-flow3d" style="--n:${arrows.length}" data-many="${arrows.length > 7 ? 1 : 0}">${arrows.join("")}</div>`;
	}
	// "Decide now" (SK 26-Oct: data needed for taking decisions on the main screen): the gap to target and the three
	// most delayed stages of the person's flows; each opens its list
	function decideHtml() {
		const cells = [];
		// SK 28-Oct mandatory gate: records with data missing / drafts not submitted come first on the main screen
		const gp = state.home && state.home.gate_pending;
		if (gp && gp.total) cells.push(`<button class="sk-dec bad" data-go="data_missing"><b>${gp.total}</b><span>⚠️ ${t("g_data_missing")}</span><small>${gp.groups.map((g) => `${g.n} ${t("dmk_" + g.key)}`).join(" · ")}</small><em class="sk-go">✅ ${t("d_fix")}</em></button>`);
		if (decideData) { // New path of Home: the same cells, the items from home_decide
			decideData.slice(0, 4 - cells.length).forEach((x) => cells.push(`<button class="sk-dec bad" data-go="${esc(x.go)}"><b>${x.n}</b><span>${esc(x.label)}</span><em class="sk-go">📂 ${t("d_open")}</em></button>`));
			return cells.length ? `<div class="sk-h sk-dech">⚡ ${t("d_title")}</div><div class="sk-decs">${cells.join("")}</div>` : `<div class="sk-dec ok wide"><b>✓</b><span>${t("d_none")}</span></div>`;
		}
		const now = kpiNow();
		if (now && now.target) {
			cells.push(`<button class="sk-dec ${now.gap ? "bad" : "ok"}" data-go="my_kpi"><b>${now.gap ? (now.money ? "₹" + kAmt(now.gap) : Math.round(now.gap * 10) / 10 + (now.unit || "")) : "✓"}</b><span>${now.gap ? t("d_gap") : t("k_on_track")}</span>${now.gap ? `<em class="sk-go b">🗓️ ${t("d_plan")}</em>` : ""}</button>`);
		}
		// badges come back as {n, c} once coloured (point 15): show the number, never the object
		const mlRaw = state.home && (state.home.badges || {}).mail_late;
		const ml = mlRaw && typeof mlRaw === "object" ? Number(mlRaw.n) || 0 : Number(mlRaw) || 0;
		if (ml) cells.push(`<button class="sk-dec bad" data-go="mail"><b>${ml}</b><span>${t("mb_late")}</span><small>&gt; 1 ${t("fl_days")}</small><em class="sk-go">✉️ ${t("d_open")}</em></button>`);
		if (flowData) {
			const late = [];
			flowData.flows.forEach((f, fi) => f.stages.forEach((st, si) => { if (st.late) late.push({ st, fi, si, f }); }));
			late.sort((a, b) => b.st.late - a.st.late || b.st.oldest - a.st.oldest);
			late.slice(0, 4 - cells.length).forEach(({ st, fi, si, f }) => {
				cells.push(`<button class="sk-dec bad" data-flow="${fi}:${si}"><b>${st.late}</b><span>${esc(st.label)}${f.label ? ` · ${esc(f.label)}` : ""}</span><small>${st.oldest} ${t("fl_days")}</small><em class="sk-go">📂 ${t("d_open")}</em></button>`);
			});
		}
		if (!cells.length) return kpiData && flowData ? `<div class="sk-dec ok wide"><b>✓</b><span>${t("d_none")}</span></div>` : "";
		return `<div class="sk-h sk-dech">⚡ ${t("d_title")}</div><div class="sk-decs">${cells.join("")}</div>`;
	}
	document.addEventListener("click", (ev) => {
		const b = ev.target.closest("[data-kview]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		kpiView = b.dataset.kview;
		paintKpi();
	}, true);

	// ---------- Actions to improve the graph (SK 26-Oct): input by AI, the manager, the CEO; done with proof ----------
	let kaData = null, kaMember = null;
	async function renderKpiActions() {
		kaData = await call("kpi_actions", kaMember ? { member: kaMember } : {});
		const pick = kaData.team.length > 1 ? `<select class="sk-select" id="ka-member">${kaData.team.map((p) => `<option value="${esc(p.user)}" ${p.user === kaData.member ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>` : "";
		const mine = kaData.member === state.home.user;
		root.innerHTML = header(`🎯 ${t("ka_title")}`) + `<main><p class="sk-note">${t("ka_why")}</p>${pick}
			<ul class="sk-list">${kaData.actions.map((a, i) => `<li class="sk-item ${a.done ? "" : a.late ? "k-lead_new" : "k-deal"}"><div>
				<div class="sk-item-title">${a.done ? "✅ " : a.late ? "🔴 " : a.priority === "High" ? "🟠 " : ""}${a.ai ? `<span class="sk-badge">🤖 AI</span> ` : ""}${esc(a.text)}</div>
				${a.why ? `<div class="sk-item-meta">📊 ${t("ka_reason")}: ${esc(a.why)}</div>` : ""}
				<div class="sk-item-meta">${a.term ? `${esc(a.term)} · ` : ""}${t("ka_" + a.priority.toLowerCase())} · ${a.date ? `${t("ka_by_date")} ${esc(a.date)}` : ""} · ${t("ka_from")} ${esc(a.ai ? "AI" : a.by)}</div></div>
				${!a.done && mine ? `<button class="sk-btn ok" data-kadone="${i}">✓</button>` : ""}</li>`).join("") || `<li class="sk-empty">${t("ka_none")}</li>`}</ul>
			<div class="sk-form" id="ka-add">${formField("ka-text", t("ka_new"), true)}
				<div class="sk-chips">${["High", "Medium", "Low"].map((p) => `<button class="sk-chip ${p === "High" ? "on" : ""}" data-q="${p}" data-kaprio="${p}">${t("ka_" + p.toLowerCase())}</button>`).join("")}</div>
				<label class="sk-field"><span>${t("ka_by_date")}</span><input id="ka-date" type="date"></label>
				<button class="sk-btn go wide" data-kaadd="1">＋ ${t("ka_add")}</button></div>
			<button class="sk-btn wide" data-go="home">‹ ${t("back")}</button></main>`;
		const m = document.getElementById("ka-member");
		if (m) m.onchange = () => { kaMember = m.value; renderKpiActions(); };
	}
	function renderKpiDone(i) {
		const a = kaData.actions[i];
		root.innerHTML = header(`✅ ${t("ka_title")}`) + `<main class="sk-form"><p class="sk-item-title">${esc(a.text)}</p>
			${formField("ka-note", t("ka_what_done"), true)}${photoField("ka-photo", t("ka_proof"))}
			<button class="sk-btn ok wide" data-kafinish="${i}">✓ ${t("done")}</button><button class="sk-btn wide" data-go="kpi_actions">‹ ${t("back")}</button></main>`;
	}
	document.addEventListener("click", async (ev) => {
		const b = ev.target.closest("[data-kadone],[data-kaadd],[data-kafinish]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		if (b.dataset.kadone !== undefined) return renderKpiDone(Number(b.dataset.kadone));
		b.disabled = true;
		try {
			if (b.dataset.kaadd) {
				const prio = (root.querySelector("[data-kaprio].on") || {}).dataset;
				await call("add_kpi_action", { text: val("ka-text"), member: kaData.member, priority: prio ? prio.kaprio : "Medium", date: val("ka-date") || null }, true);
			} else {
				const a = kaData.actions[Number(b.dataset.kafinish)];
				await call("finish_kpi_action", { name: a.name, note: val("ka-note") || null, photo: await photoUrl("ka-photo") }, true);
			}
			toast(t("saved"));
			kpiData = null;
			go("kpi_actions");
		} catch (e) { toast(e.message, true); b.disabled = false; }
	}, true);

	// ---------- Electrical points (SK 26-Oct): Satish enters the points done in each cabin with a photo ----------
	let elData = null, elJob = null;
	async function renderElPoints() {
		elData = await call("el_jobs");
		elJob = null;
		root.innerHTML = header(`${ICON.el_points} ${t("el_points")}`) + `<main><p class="sk-note">${t("el_month")}: <b>${elData.month_total}</b></p>
			<ul class="sk-list">${elData.jobs.map((j, i) => `<li class="sk-item ${j.points ? "" : "k-lead_new"}"><button class="sk-fu-main" data-eljob="${i}">
				<div class="sk-item-title">${esc(j.item_name || j.work_order || j.name)}</div>
				<div class="sk-item-meta">${esc(j.name)} · ${esc(j.operation || "")} · ${esc(j.status)}</div></button>
				<b>${j.points ? j.points.total_points : "＋"}</b></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}
	function renderElJob(i) {
		const j = elData.jobs[i];
		elJob = j;
		const p = j.points || {};
		root.innerHTML = header(`${ICON.el_points} ${esc(j.item_name || j.name)}`) + `<main class="sk-form"><p class="sk-note">${esc(j.name)} · ${esc(j.work_order || "")}</p>
			${elData.types.map((k) => `<div class="sk-elrow"><span>${t("el_" + k)}</span><button type="button" class="sk-btn" data-elstep="${k}" data-d="-1">−</button>
				<input id="el-${k}" type="number" autocomplete="off" inputmode="numeric" min="0" value="${Number(p[k]) || 0}"><button type="button" class="sk-btn" data-elstep="${k}" data-d="1">＋</button></div>`).join("")}
			${photoField("el-photo")}${formField("el-note", t("note_q"))}
			<button class="sk-btn ok wide" data-elsave="1">${t("save")}</button><button class="sk-btn wide" data-go="el_points">‹ ${t("back")}</button></main>`;
	}
	document.addEventListener("click", async (ev) => {
		const b = ev.target.closest("[data-eljob],[data-elstep],[data-elsave]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		if (b.dataset.eljob !== undefined) return renderElJob(Number(b.dataset.eljob));
		if (b.dataset.elstep) {
			const inp = document.getElementById("el-" + b.dataset.elstep);
			inp.value = Math.max(0, (Number(inp.value) || 0) + Number(b.dataset.d));
			return;
		}
		b.disabled = true;
		try {
			const points = {};
			elData.types.forEach((k) => { points[k] = Number(document.getElementById("el-" + k).value) || 0; });
			const r = await call("save_el_points", { job_card: elJob.name, points: JSON.stringify(points), photo: await photoUrl("el-photo"), note: val("el-note") || null }, true);
			toast(`${t("saved")} · ${r.total_points} ${t("el_pts")}`);
			go("el_points");
		} catch (e) { toast(e.message, true); b.disabled = false; }
	}, true);
	// ---------- Point 17: live process flow ----------
	let flowData = null, flowAt = 0, flowLoading = false;
	// SK 6-Nov: "Present month / Cumulative" on every person's screen, so the arrows equal the review Excel
	let flowPeriod = "cumulative";
	try { flowPeriod = localStorage.getItem("sk_flow_period") === "month" ? "month" : "cumulative"; } catch (e) { /* private window */ }
	function periodHtml() {
		return `<div class="sk-chips sk-period">${[["month", t("fl_month")], ["cumulative", t("fl_cum")]].map(([k, l]) =>
			`<button class="sk-chip ${flowPeriod === k ? "on" : ""}" data-period="${k}">${l}</button>`).join("")}</div>`;
	}
	document.addEventListener("click", (ev) => {
		const b = ev.target.closest("[data-period]");
		if (!b || !root.contains(b) || b.dataset.period === flowPeriod) return;
		ev.stopPropagation();
		flowPeriod = b.dataset.period;
		try { localStorage.setItem("sk_flow_period", flowPeriod); } catch (e) { /* private window */ }
		// SK 2-Dec (Team Leads: Present month / Cumulative changed nothing): a screen that is not Home re-renders itself
		if (state.view !== "home" && state.view !== "fnpage" && LIVE_VIEWS[state.view]) { flowData = null; return LIVE_VIEWS[state.view](); }
		loadFlows(true);
	}, true);
	const shortMoneyF = (v) => (Math.abs(v) >= 1e7 ? `₹${(v / 1e7).toFixed(2)} Cr` : Math.abs(v) >= 1e5 ? `₹${(v / 1e5).toFixed(1)} L` : `₹${Math.round(v).toLocaleString("en-IN")}`);
	function flowHtml(fn) {
		if (!flowData) return `<p class="sk-note">… ${t("fl_loading")}</p>`;
		const flows = flowData.flows.map((f, i) => [f, i]).filter(([f]) => f.function === fn);
		if (!flows.length) return "";
		return periodHtml() + flows.map(([f, fi]) => `${f.label ? `<div class="sk-flow-name">${esc(f.label)}</div>` : ""}<div class="sk-flow">${f.stages.map((st, si) =>
			`${si ? `<span class="sk-flow-arrow">➜</span>` : ""}<button class="sk-flow-box ${st.c ? "c-" + st.c : ""}" data-flow="${fi}:${si}">
				<span class="sk-flow-icon">${st.icon}</span><span class="sk-flow-label">${esc(st.label)}</span>
				<b class="sk-flow-n">${st.count}</b>${st.value ? `<small>${shortMoneyF(st.value)}</small>` : ""}
				${st.late ? `<small class="sk-flow-late">${st.late} ${t("late")} · ${st.oldest} ${t("fl_days")}</small>` : ""}</button>`).join("")}</div>`).join("");
	}
	let flowWho = null;
	async function loadFlows(force) {
		if (flowWho !== whoKey()) { flowWho = whoKey(); flowData = null; flowLoading = false; }
		if (flowLoading || (!force && flowData && Date.now() - flowAt < 60 * 1000)) return paintFlows();
		flowLoading = true;
		const who = flowWho;
		let d;
		try { d = await call("my_flow", { period: flowPeriod }); } catch (e) { d = flowData || { flows: [] }; }
		if (who !== whoKey()) return;
		flowData = d; flowAt = Date.now(); flowLoading = false;
		paintFlows();
	}
	function paintFlows() {
		if (state.view !== "home" && state.view !== "fnpage") return;
		root.querySelectorAll(".sk-flowbox").forEach((el) => { el.innerHTML = el.dataset.mode === "3d" ? flow3dHtml(el.dataset.fn) : flowHtml(el.dataset.fn); });
		const d = root.querySelector(".sk-decide");
		if (d) d.innerHTML = decideHtml();
	}
	// SK 27-Oct: "total leads 260 but showing 60 only" — every list shows all, 60 at a time, with search
	const PAGE = 60;
	let flowShown = PAGE, flowQ = "", flowKey = "";
	async function renderFlowStage(fi, si) {
		const f = flowData.flows[fi], st = f.stages[si];
		const key = `${fi}:${si}`;
		if (flowKey !== key) { flowKey = key; flowShown = PAGE; flowQ = ""; }
		state.view = "flow";
		if (st.count > st.rows.length && !st.all) {
			root.innerHTML = header(`${st.icon} ${st.label}`) + `<main><p class="sk-note">${t("loading")}</p></main>`;
			try { const d = await call("flow_stage", { src: f.src || f.function, key: st.key, period: flowPeriod }); st.rows = d.rows; st.all = true; } catch (e) { st.all = true; }
			if (state.view !== "flow" || flowKey !== key) return;
		}
		const q = flowQ.toLowerCase();
		const all = st.rows.filter((r) => hitQ(q, [r.title, r.meta, r.name, r.mobile]));
		root._flowRows = all;
		const rows = all.slice(0, flowShown);
		root.innerHTML = header(`${st.icon} ${st.label}`) + `<main>
			<p class="sk-note">${st.count} · ${st.value ? shortMoneyF(st.value) + " · " : ""}${st.late ? `<span class="sk-due">${st.late} ${t("late")}, ${t("fl_oldest")} ${st.oldest} ${t("fl_days")}</span>` : t("fl_on_time")}</p>
			${st.go && ICON[st.go] ? `<button class="sk-btn go wide" data-go="${esc(st.go)}">${ICON[st.go]} ${t("fl_work")}: ${t(st.go)}</button>` : ""}
			${st.rows.length > 10 ? `<label class="sk-field"><span>🔍 ${t("search")}</span><input id="flow-q" value="${esc(flowQ)}"></label>` : ""}
			<ul class="sk-list">${rows.map((r, j) => `<li class="sk-item ${r.c ? "k-" + r.c : ""}"><button class="sk-fu-main" data-flowrow="${j}">
				<div class="sk-item-title">${r.c === "red" ? "🔴 " : r.c === "amber" ? "🟠 " : ""}${esc(r.title)}</div>
				<div class="sk-item-meta">${esc(r.meta || "")}</div></button>
				${r.value != null && r.value !== 0 ? `<b>${typeof r.value === "number" ? shortMoneyF(r.value) : esc(r.value)}</b>` : ""}</li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
			${moreBtn(all.length, rows.length, "flow")}
			<button class="sk-btn wide" data-go="home">‹ ${t("back")}</button></main>`;
		const inp = root.querySelector("#flow-q");
		if (inp) inp.addEventListener("input", debounceSearch(() => { flowQ = inp.value; flowShown = PAGE; return renderFlowStage(fi, si); }, "#flow-q"));
	}
	// SK 20-Nov (Rushi, "Brahma" did not find Bramha Corp): every list search matches company, person, mobile, number and
	// requirement, any case, part of a word, spaces ignored, and spelling variants (vowels / h dropped: brahma = bramha)
	function skel(x) { return String(x || "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, ""); }
	function loose(x) { return skel(x).replace(/[aeiouhy]/g, ""); }
	function hitQ(q, parts) {
		if (!q) return true;
		const h = parts.filter((v) => v !== null && v !== undefined && v !== "").join(" ");
		if (h.toLowerCase().includes(q)) return true;
		const a = skel(q);
		if (a && skel(h).includes(a)) return true;
		const b = loose(q);
		return a.length >= 4 && b.length >= 3 && loose(h).includes(b);
	}
	function moreBtn(total, shown, kind) {
		return total > shown ? `<p class="sk-note">${shown} / ${total}</p><button class="sk-btn wide" data-more="${kind}">⬇ ${t("show_more")} (${total - shown})</button>` : "";
	}
	// keep the cursor in the search box after the list re-draws
	function debounceSearch(fn, sel) {
		let tm;
		// SK 20-Nov: the list re-draw is async; focusing before it finished left the cursor in the old (removed) box
		return () => { clearTimeout(tm); tm = setTimeout(async () => { try { await fn(); } finally { const el = root.querySelector(sel); if (el && el !== document.activeElement) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) { /* number input */ } } } }, 250); };
	}
	document.addEventListener("click", (ev) => {
		const b = ev.target.closest("[data-more]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		if (b.dataset.more === "flow") { flowShown += PAGE; const [fi, si] = flowKey.split(":").map(Number); return renderFlowStage(fi, si); }
		if (b.dataset.more === "daybook") { dbShown += PAGE; return renderDayBook(true); }
		if (b.dataset.more === "wa") { waShown += PAGE; return renderWhatsApp(); }
		if (b.dataset.more === "my_leads" || b.dataset.more === "my_deals") { leadShown += PAGE; return renderLeads(b.dataset.more, true); }
		if (b.dataset.more === "so") { soShown += PAGE; return renderSalesOwner(true); }
		if (b.dataset.more === "dash") { dashShown += PAGE; return renderDashList(dashI); }
	}, true);
	document.addEventListener("click", (ev) => {
		const b = ev.target.closest("[data-flow],[data-flowrow]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		if (b.dataset.flow) { const [fi, si] = b.dataset.flow.split(":").map(Number); return renderFlowStage(fi, si); }
		const r = root._flowRows[Number(b.dataset.flowrow)];
		if (!r || !r.doctype || !r.name || r.doctype === "User") return;
		if (r.doctype === "CRM Lead" || r.doctype === "CRM Deal") { current = { doctype: r.doctype, name: r.name }; return go("detail"); }
		window.open(`/app/${r.doctype.toLowerCase().replace(/ /g, "-")}/${encodeURIComponent(r.name)}`, "_blank");
	}, true);

	function renderSetPin() {
		state.view = "home";
		root.innerHTML = header(t("set_pin")) + `<main class="sk-form">
			<p class="sk-note">🔑 ${t("set_pin_why")}</p>
			${state.home && state.home.pin_free ? "" : `<label class="sk-field"><span>${t("old_pin")}</span><input id="p-old" type="password" inputmode="numeric" autocomplete="current-password"></label>`}
			<label class="sk-field"><span>${t("new_pin")}</span><input id="p-new" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8"></label>
			<label class="sk-field"><span>${t("new_pin2")}</span><input id="p-new2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8"></label>
			<button class="sk-btn ok wide" data-act="pin-save">${t("save")}</button></main>`;
	}

	// The CEO (point 20; HR until then): every login is made from the person's mobile number; the app gives a first PIN
	let loginOpts = null;
	async function renderLogins() {
		const people = await call("hr_people");
		root._people = people;
		const none = people.filter((p) => p.state === "none");
		const fnLabel = (f) => { const o = loginOpts && loginOpts.functions.find((x) => x.name === f); return o ? (o.label[state.lang] || o.label.English || f) : f; };
		const row = (p, i) => {
			const sub = [p.designation, p.mobile, p.functions.map(fnLabel).join(" + ")].filter(Boolean).join(" · ") +
				(p.roles && p.roles.length ? ` · ${t("erp_roles")}: ${p.roles.join(", ")}` : "");
			const warn = p.state === "active" && p.must_set_pin ? ` <span class="sk-due">${t("pin_set_pending")}</span>` : "";
			const btn = p.state === "none" ? `<button class="sk-chip on" data-act="login-new" data-i="${i}">+ ${t("make_login")}</button>`
				: p.state === "closed" ? `<button class="sk-chip" data-act="login-new" data-i="${i}">↺ ${t("make_login")}</button>`
				: `<button class="sk-chip" data-act="login-new" data-i="${i}">✏️ ${t("edit_login")}</button>
					<button class="sk-chip" data-act="login-reset" data-i="${i}">🔑 ${t("reset_pin")}</button>
					<button class="sk-chip" data-act="login-face" data-i="${i}">🙂 ${t("lk_reset")}</button>
					<button class="sk-chip bad" data-act="login-close" data-i="${i}">✕ ${t("close_login")}</button>`;
			return `<li class="sk-item sk-person"><div><b>${esc(p.name)}</b>${warn}<div class="sk-item-meta">${esc(sub)}</div></div><div class="sk-row sk-wrap">${btn}</div></li>`;
		};
		const group = (title, st) => {
			const rows = people.map((p, i) => (p.state === st ? row(p, i) : "")).join("");
			return rows ? `<h3 class="sk-h">${title}</h3><ul class="sk-list">${rows}</ul>` : "";
		};
		const reqs = root._pinReqs = await call("pin_requests").catch(() => []);
		const reqHtml = reqs.length ? `<h3 class="sk-h">🔑 ${t("fp_requests")} (${reqs.length})</h3><ul class="sk-list">${reqs.map((r, i) =>
			`<li class="sk-item k-lead_new"><div class="sk-grow"><div class="sk-item-title">${esc(r.name)}</div>
			<div class="sk-item-meta">${esc(r.mobile)} · ${esc(r.function)} · ${esc(r.asked)} · ${t("fp_from")} ${esc(r.where === "lock screen" ? t("fp_lock") : t("fp_login"))}</div>
			<p class="sk-note">${t("fp_check")}</p></div><div class="sk-col"><button class="sk-chip on" data-act="pin-req-ok" data-i="${i}">✓ ${t("fp_give")}</button>
			<button class="sk-chip bad" data-act="pin-req-no" data-i="${i}">✕ ${t("fp_no")}</button></div></li>`).join("")}</ul>` : "";
		root.innerHTML = header(t("logins")) + `<main>${reqHtml}
			<p class="sk-note">${people.length} ${t("people_n")} · ${none.length} ${t("without_login")}</p>
			<button class="sk-btn go wide" data-act="login-new">➕ ${t("new_login")}</button>
			<button class="sk-btn wide" data-act="login-bulk-open">📋 ${t("bulk_logins")}</button>
			${group(t("no_login"), "none")}${group(t("has_login"), "active")}${group(t("closed_login"), "closed")}</main>`;
		if (!loginOpts) loginOpts = await call("hr_login_options").catch(() => null);
	}

	async function loginSheet(p) {
		if (!loginOpts) loginOpts = await call("hr_login_options");
		p = p || { functions: [] };
		const have = new Set(p.functions.length ? p.functions : (p.home ? [p.home] : []));
		const fns = loginOpts.functions.map((f) => `<button class="sk-chip ${have.has(f.name) ? "on" : ""}" data-fnpick="${esc(f.name)}">${esc(f.label[state.lang] || f.label.English || f.name)}</button>`).join("");
		const mgr = `<option value="">-</option>` + loginOpts.managers.map((m) => `<option value="${esc(m.user)}" ${m.user === p.manager ? "selected" : ""}>${esc(m.full_name || m.user)}</option>`).join("");
		const ws = `<option value="">-</option>` + loginOpts.workstations.map((w) => `<option ${w === p.workstation ? "selected" : ""}>${esc(w)}</option>`).join("");
		sheet(`<h3 class="sk-h">🔑 ${p.name ? esc(p.name) : t("new_login")}</h3>
			<label class="sk-field"><span>${t("name")}</span><input id="g-name" value="${esc(p.name || "")}" ${p.employee ? "readonly" : ""}></label>
			<label class="sk-field"><span>${t("mobile")}</span><input id="g-mobile" type="tel" inputmode="numeric" value="${esc(p.mobile || "")}" placeholder="98XXXXXXXX"></label>
			<div class="sk-field"><span>${t("functions_pick")}</span><div class="sk-row sk-wrap" id="g-fns">${fns}</div></div>
			<label class="sk-field" id="g-ws-row"><span>${t("workstation")}</span><select id="g-ws" class="sk-select">${ws}</select></label>
			<label class="sk-field"><span>${t("reports_to")}</span><select id="g-mgr" class="sk-select">${mgr}</select></label>
			${(loginOpts.companies || []).length > 1 ? `<label class="sk-field"><span>🏢 ${t("company")}</span><select id="g-co" class="sk-select"><option value="">-</option>${loginOpts.companies.map((c) => `<option ${c === p.company ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>` : ""}
			<label class="sk-field"><span>${t("language")}</span><select id="g-lang" class="sk-select"><option>English</option><option value="Marathi" ${state.lang === "Marathi" ? "selected" : ""}>मराठी</option></select></label>
			<button class="sk-btn ok wide" data-act="login-make" data-emp="${esc(p.employee || "")}">${t("make_login")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		showWorkstation();
	}
	function showWorkstation() {
		const on = !!root.querySelector('[data-fnpick="Subcontractor"].on');
		const r = document.getElementById("g-ws-row");
		if (r) r.style.display = on ? "" : "none";
	}

	function pinSheet(r) {
		const msg = `${t("login_link")}: ${location.origin}/sk\n${t("mobile")}: ${r.mobile}\n${t("first_pin")}: ${r.pin}`;
		root._pinMsg = { mobile: r.mobile, text: msg };
		sheet(`<h3 class="sk-h">✅ ${t("login_ready")}</h3>
			<p class="sk-big">${t("mobile")}: <b>${esc(r.mobile || "")}</b><br>${r.pin ? `${t("first_pin")}: <b>${esc(r.pin)}</b>` : t("keeps_password")}</p>
			<p class="sk-note">${t("pin_note")}</p>
			<button class="sk-btn ok wide" data-act="login-wa">💬 ${t("send")} WhatsApp</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("done")}</button>`);
	}

	// many logins at once: HR pastes the staff list, one line per person
	function bulkSheet() {
		sheet(`<h3 class="sk-h">📋 ${t("bulk_logins")}</h3><p class="sk-note">${t("bulk_help")}</p>
			<textarea id="g-bulk" enterkeyhint="enter" class="sk-bulk" rows="10" placeholder="Yogesh B. | 9970960806 | Stores | HR-EMP-00009"></textarea>
			<button class="sk-btn ok wide" data-act="login-bulk">${t("make_logins")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	function bulkResult(rows) {
		root._bulk = rows;
		const ok = rows.filter((r) => !r.error).length;
		root.innerHTML = header(t("bulk_logins")) + `<main><p class="sk-note">✅ ${ok} / ${rows.length} ${t("logins_made")}. ${t("bulk_pin_note")}</p>
			<ul class="sk-list">${rows.map((r, i) => `<li class="sk-item ${r.error ? "k-lead_new" : ""}"><div><div class="sk-item-title">${esc(r.full_name)}</div>
				<div class="sk-item-meta">${esc(r.mobile)} · ${r.error ? `<span class="sk-due">${esc(r.error)}</span>` : r.pin ? `${t("first_pin")}: <b>${esc(r.pin)}</b>` : t("keeps_password")}</div></div>
				${r.pin ? `<button class="sk-chip on" data-act="login-bulk-wa" data-i="${i}">💬 WhatsApp</button>` : ""}</li>`).join("")}</ul>
			<button class="sk-btn wide" data-go="logins">${t("back")}</button></main>`;
	}

	function itemRow(i) {
		const due = i.due ? `<span class="sk-due">${t("due")} ${esc(i.due.slice(5, 16))}</span>` : "";
		// SK 26-Nov (PC: a task row opened "404 Not Found"): a lead / deal opens in the app; a task with no record behind it
		// (an AI action, a CRM task on nothing) has nothing to open; other records open in ERPNext
		const leadDeal = i.doctype === "CRM Lead" || i.doctype === "CRM Deal";
		const link = i.doctype && i.name && !leadDeal && !["ToDo", "CRM Task"].includes(i.doctype) ? `/app/${i.doctype.toLowerCase().replace(/ /g, "-")}/${encodeURIComponent(i.name)}` : "";
		let open = link ? `<a class="sk-open" href="${link}" target="_blank">›</a>` : "";
		if (leadDeal && i.name) open = `<button class="sk-open" data-open="${esc(i.doctype)}" data-name="${esc(i.name)}">›</button>`;
		if (i.kind === "day_report") open = `<button class="sk-open" data-go="day_report">›</button>`;
		if (i.kind === "send_file") open = `<button class="sk-open" data-open="${esc(i.ref_doctype)}" data-name="${esc(i.ref_name)}">›</button>`;
		return `<li class="sk-item k-${esc(i.kind)}"><div><div class="sk-item-title">${i.by_ceo ? `<span class="sk-ceo" title="${t("by_ceo")}">👑</span> ` : ""}${esc(i.title)}</div><div class="sk-item-meta">${i.kind === "deal" && i.customer && i.customer !== i.title ? `👤 ${esc(i.customer)} · ` : ""}${(i.kind === "deal" || i.kind.startsWith("lead_")) && i.status ? esc(i.status) + " · " : ""}${esc(i.kind.replace("_", " "))} · ${esc(i.minutes)} ${t("min")} ${due}</div>${i.doctype && i.doctype.startsWith("CRM ") && (i.mobile || i.email) ? contactButtons(i) : ""}</div>${open}</li>`;
	}

	async function renderMyDay() {
		const d = await call("my_day");
		if (!state.card || Date.now() - new Date(String(state.card.slot_start).replace(" ", "T")).getTime() > 10 * 60 * 1000) {
			state.card = await call("next_card", {}, true).catch(() => state.card);
		}
		const done = (d.done || []).map((x) => `<li class="sk-item k-done"><div><div class="sk-item-title">✓ ${esc(x.title)}</div><div class="sk-item-meta">${esc(hm(x.time))}</div></div></li>`).join("");
		S.att = d.attendance;
		const plan = await call("my_day_plan", {}, true).catch(() => null);
		const t480 = await call("my_time", {}, true).catch(() => null);  // SK 8-Dec: Today X / 480 min + the day's plan
		// today's time plan: the function's routine (manual checklist), meetings and open work in the free time
		const today = await renderCalToday().catch(() => `<h3 class="sk-h">${t("to_do")}</h3><ul class="sk-list">${d.items.map(itemRow).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
			<h3 class="sk-h">✓ ${t("done_today")}</h3><ul class="sk-list">${done || `<li class="sk-empty">—</li>`}</ul>`);
		calTab = "today";
		// SK 26-Oct (point 15): My Day and My Calendar are one icon: Today here, Week / Month as tabs
		root.innerHTML = header(t("my_day")) + `<main>${ring480Html(t480)}${calTabs()}${attLine(d.attendance)}${planHtml(plan)}${cardHtml(state.card || d.card)}
			<button class="sk-btn go wide" data-go="work_book">${t("did_extra")}</button>
			${today}</main>`;
	}
	// SK 8-Dec 480-minute day: the ring (minutes counted from ERPNext, of 480), score, the plan with minutes, one-tap work types
	const MR480 = (x) => (state.lang === "Marathi" && x.label_mr ? x.label_mr : x.label);
	function ringSvg(v, of, c) {
		const r = 34, L = 2 * Math.PI * r, p = Math.max(0, Math.min(1, (v || 0) / (of || 480)));
		return `<svg viewBox="0 0 84 84" class="sk-ring"><circle cx="42" cy="42" r="${r}" class="sk-ring-bg"/><circle cx="42" cy="42" r="${r}" class="sk-ring-fg c-${c}"
			stroke-dasharray="${(L * p).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="40" text-anchor="middle" class="sk-ring-v">${v || 0}</text>
			<text x="42" y="56" text-anchor="middle" class="sk-ring-of">/ ${of || 480}</text></svg>`;
	}
	function planRow480(x) {
		const open = x.doctype && x.name ? `data-open="${esc(x.doctype)}" data-name="${esc(x.name)}"` : "";
		return `<li class="sk-p480 ${x.done ? "done" : ""} ${x.late >= 2 ? "late" : ""}"><button class="sk-link sk-grow" ${open}>${x.done ? "✓ " : ""}${esc(x.title)}${x.moved_from ? ` <small>↪ ${t("t480_from")}</small>` : ""}</button>
			<small>${x.late >= 2 ? `⚠ ${x.late} ${t("t480_late")} · ` : ""}${x.minutes} ${t("min")}</small></li>`;
	}
	function ring480Html(d) {
		if (!d) return "";
		const pc = d.minutes >= 384 ? "green" : d.minutes >= 240 ? "amber" : "red";
		const plan = (d.plan || []).filter((x) => !x.moved_to);
		return `<section class="sk-480"><div class="sk-row">${ringSvg(d.minutes, d.of, pc)}<div class="sk-grow">
			<b>${t("t480_today")} ${d.minutes} / ${d.of} ${t("min")}</b><div class="sk-item-meta">${t("t480_score")} <b class="c-${d.c}">${d.score}</b> · ${t("t480_plan_short")} ${d.plan_done}/${d.plan_total}</div>
			${d.ai ? `<div class="sk-note">🤖 ${esc(d.ai)}</div>` : ""}</div></div>
			${(d.rows || []).length ? `<div class="sk-chips sk-gap">${d.rows.slice(0, 6).map((r) => `<span class="chip2">${esc(MR480(r))} ${r.count} · ${r.minutes} ${t("min")}</span>`).join("")}</div>` : ""}
			<div class="sk-item-meta sk-gap">${t("t480_tap")}</div><div class="sk-chips">${(d.work_types || []).map((w) => `<button class="sk-chip" data-act="t480-tap" data-wt="${esc(w.key)}">+ ${esc(state.lang === "Marathi" ? w.mr : w.en)}</button>`).join("")}</div>
			${plan.length ? `<details class="sk-gap" ${plan.some((x) => !x.done) ? "open" : ""}><summary><b>${t("t480_plan")}</b></summary><ul class="sk-list sk-p480s">${plan.map(planRow480).join("")}</ul></details>` : ""}</section>`;
	}
	// Target Action Plan: today's calls / new leads / quotes from the monthly target, done vs plan; red from the 10th if behind
	function planHtml(p) {
		if (!p) return "";
		return `<section class="sk-plan ${p.behind ? "behind" : ""}"><div class="sk-row"><b class="sk-grow">🎯 ${t("plan_today")}</b>
			<small>${t("plan_month")} ${Math.round(p.orders_done / 1e5 * 10) / 10} / ${Math.round(p.target / 1e5 * 10) / 10} L</small></div>
			<div class="sk-plan-row">${p.rows.map((r) => `<div class="c-${r.c}"><b>${r.done}/${r.plan}</b><small>${t("plan_" + r.key)}</small></div>`).join("")}</div>
			${p.behind ? `<div class="sk-note bad">🔴 ${t("plan_behind")} ₹${Math.round(p.gap / 1e5 * 10) / 10} L</div>` : ""}</section>`;
	}

	// SK 17-Nov sales list (approved 23-Nov): a repeat of a Won / Lost customer is flagged; one-tap Lost on every card
	function leadRow(r) {
		const row = r.repeat ? { ...r, title: `🔁 ${t("repeat_of")} ${r.repeat} · ${r.title}` } : r;
		if (!r.doctype || !r.doctype.startsWith("CRM ") || !r.name) return itemRow(row);
		const lost = r.doctype === "CRM Lead" ? "Deal Loss" : "Lost";
		const chip = `<button class="sk-chip bad" data-act="row-lost" data-doctype="${esc(r.doctype)}" data-name="${esc(r.name)}" data-status="${lost}">✖ ${t("quick_lost")}</button>`;
		return itemRow(row).replace(/<\/li>$/, chip + "</li>");
	}
	// point 12: My Leads has tabs New today (the lead just made is on top, NEW) · To call · All
	let leadTab = "new_today", leadQ = "", leadShown = 60, leadData = null;
	async function renderLeads(which, again) {
		const d = again && leadData ? leadData : (leadData = await call("my_leads"));
		let rows = which === "my_deals" ? d.deals : d.leads;
		let tabs = "";
		if (which === "my_leads") {
			const today = new Date().toISOString().slice(0, 10);
			const local = (x) => { const c = new Date(String(x.created || "").replace(" ", "T")); return isNaN(c) ? "" : `${c.getFullYear()}-${pad2(c.getMonth() + 1)}-${pad2(c.getDate())}`; };
			const now = new Date(); const day = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
			const groups = {
				new_today: rows.filter((r) => local(r) === day || (r.created || "").slice(0, 10) === today).sort((a, b) => String(b.created).localeCompare(String(a.created))),
				to_call: rows.filter((r) => r.kind === "lead_new" || (r.due && new Date(r.due.replace(" ", "T")) <= now)),
				all: rows,
			};
			if (!groups[leadTab].length && leadTab === "new_today") leadTab = groups.to_call.length ? "to_call" : "all";
			tabs = `<div class="cal-tabs">${Object.keys(groups).map((k) => `<button class="${leadTab === k ? "on" : ""}" data-ltab="${k}">${t(k)} ${groups[k].length}</button>`).join("")}</div>`;
			rows = groups[leadTab].map((r) => ({ ...r, title: (local(r) === day ? "🆕 " : "") + r.title }));
		}
		// SK 27-Oct: search by name, company, status or lead number; all leads, 60 at a time
		const q = leadQ.toLowerCase();
		if (q) rows = rows.filter((r) => hitQ(q, [r.title, r.status, r.customer, r.source, r.name, r.mobile, r.email, r.product]));
		const total = rows.length;
		rows = rows.slice(0, leadShown);
		root.innerHTML = header(t(which)) + `<main>${which === "my_leads" && d.cold ? `<button class="sk-btn wide" data-go="cold_calls">🧊 ${t("cold_calls")}${d.cold ? ` (${d.cold})` : ""} ›</button>` : ""}${tabs}
			<div class="sk-input-row sk-gap"><input id="lead-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(leadQ)}"></div>
			<ul class="sk-list">${rows.map(leadRow).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>${moreBtn(total, rows.length, which)}</main>`;
		const inp = root.querySelector("#lead-q");
		inp.addEventListener("input", debounceSearch(() => { leadQ = inp.value; leadShown = 60; return renderLeads(which, true); }, "#lead-q"));
	}

	// SK 12-Dec Approve Rev2: cold calling from the Marketing-list Contacts (never CRM Leads). Each Monday the app gives the
	// week's calls (40 a day); after a call one tap saves the result; Interested opens New Lead filled in.
	let coldQ = "", coldShown = 60;
	const COLD_RES = [["Not picked", "cc_not_picked", "📵"], ["Not interested", "cc_not_int", "✖"], ["Call later", "cc_later", "⏰"], ["Interested", "cc_interested", "🔥"]];
	async function renderColdCalls(again) {
		if (!again) S.cold = await call("cold_calls", coldQ ? { q: coldQ } : null);
		const d = S.cold || { rows: [] };
		const rows = (d.rows || []).slice(0, coldShown);
		root.innerHTML = header(t("cold_calls")) + `<main><p class="sk-note">${t("cold_help")}</p>
			<p class="sk-note">📞 <b>${d.done || 0}</b> ${t("cc_done")} · 🔥 <b>${d.interested || 0}</b> ${t("cc_int_n")} · <b>${d.left || 0}</b> ${t("cc_left")}</p>
			<div class="sk-input-row sk-gap"><input id="cold-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(coldQ)}"></div>
			<ul class="sk-list">${rows.map((r) => `<li class="sk-item"><div class="sk-grow">
				<div class="sk-item-title">${esc(r.title)}${r.person && r.person !== r.title ? " · " + esc(r.person) : ""}</div>
				<div class="sk-item-meta">${[r.city, r.segment, r.last_result ? `${t("last")} ${r.last_date}: ${r.last_result}` : t("cold_never")].filter(Boolean).map(esc).join(" · ")}</div>
				<div class="sk-contact">${r.mobile ? `<a class="sk-cbtn" href="tel:${esc(String(r.mobile).replace(/[^\d+]/g, ""))}">📞</a>
					<a class="sk-cbtn" href="https://wa.me/${esc(waNumber(r.mobile))}" target="_blank" rel="noopener">💬</a>` : ""}
					${RO() || state.viewAs ? "" : `<button class="sk-cbtn" data-act="cc-profile" data-c="${esc(r.name)}" title="${esc(t("cc_profile"))}">📄</button>`}</div>
				${RO() ? "" : `<div class="sk-chips sk-gap">${COLD_RES.map(([v, k, ic]) => `<button class="sk-chip" data-act="cc-res" data-c="${esc(r.name)}" data-v="${v}">${ic} ${t(k)}</button>`).join("")}</div>
				<div class="sk-input-row sk-gap" id="cc-later-${esc(r.name)}" style="display:none"><input type="date" id="cc-date-${esc(r.name)}">
					<button class="sk-btn ok" data-act="cc-later-save" data-c="${esc(r.name)}">${t("save")}</button></div>`}</div></li>`).join("") || `<li class="sk-empty">${t("cc_none")}</li>`}</ul>
			${(d.rows || []).length > rows.length ? `<button class="sk-btn wide" data-act="cold-more">${t("show_more")} (${d.rows.length - rows.length})</button>` : ""}</main>`;
		const inp = root.querySelector("#cold-q");
		inp.addEventListener("input", debounceSearch(() => { coldQ = inp.value; coldShown = 60; return renderColdCalls(); }, "#cold-q"));
	}
	async function coldSave(contact, result, later) {
		const r = await call("cold_result", { contact, result, later: later || null }, true);
		toast(`✓ ${result}${r.next ? " → " + r.next : ""}`);
		if (r.prefill) { S.mkPrefill = r.prefill; return go("new_lead"); }
		return renderColdCalls();
	}

	// SK 27-Oct: Marketing list = potential customers (not leads) for festival greetings and promotions. Saved as ERPNext
	// Contacts; greetings one by one from the person's own WhatsApp (free), each send counted; "Make lead" when interested.
	const MK_FEST = ["diwali", "new_year", "sankranti", "republic", "holi", "gudi_padwa", "independence", "ganesh", "dussehra", "promotion"];
	let mkQ = "", mkShown = 60, mkFest = "diwali";
	async function renderMarketing(again) {
		if (!again) S.mk = await call("marketing_list");
		const d = S.mk, q = mkQ.toLowerCase();
		let rows = q ? d.rows.filter((r) => hitQ(q, [r.title, r.person, r.mobile, r.city, r.email, r.name])) : d.rows;
		const total = rows.length;
		rows = rows.slice(0, mkShown);
		root.innerHTML = header(t("marketing_list")) + `<main><p class="sk-note">${t("mk_help")}</p>
			<p class="sk-note"><b>${d.rows.length}</b> ${t("mk_people")} · <b>${d.today}</b> ${t("mk_sent_today")}</p>
			<details class="sk-gap" ${d.rows.length ? "" : "open"}><summary>➕ ${t("mk_add")}</summary><div class="sk-form">
				${photoField("mk-card", "📷 " + t("card_photo"))}
				${formField("mk-name", t("cust_name") + " *")}${formField("mk-org", t("company"))}
				<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="mk-mobile" type="tel"></div></label>
				<label class="sk-field"><span>${t("email")}</span><div class="sk-input-row"><input id="mk-email" type="email"></div></label>
				${formField("mk-city", t("mk_city"))}
				<button class="sk-btn ok wide" data-act="mk-save">${t("save")}</button></div></details>
			<details class="sk-gap"><summary>📄 ${t("mk_upload")}</summary><div class="sk-form"><p class="sk-note">${t("mk_upload_help")}</p>
				${photoField("mk-file", "📄 " + t("upload_list"), true)}
				<button class="sk-btn ok wide" data-act="mk-upload">⬆ ${t("upload_list")}</button></div></details>
			<h3 class="sk-h">💬 ${t("mk_greeting")}</h3>
			<div class="sk-row sk-wrap">${MK_FEST.map((f) => `<button class="sk-chip ${f === mkFest ? "on" : ""}" data-act="mk-fest" data-f="${f}">${t("mkf_" + f)}</button>`).join("")}</div>
			${mkFest === "promotion" ? formField("mk-text", t("mk_promo_text"), true) : ""}
			<div class="sk-row sk-wrap sk-gap"><a class="sk-chip" href="${esc(d.newsletter)}" target="_blank">📧 ${t("mk_mail_all")}</a>
				${d.erpnext ? `<a class="sk-chip" href="${esc(d.erpnext)}" target="_blank">📋 ${t("open_erpnext")}</a>` : ""}</div>
			<div class="sk-input-row sk-gap"><input id="mk-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(mkQ)}"></div>
			<ul class="sk-list">${rows.map((r) => `<li class="sk-item"><div class="sk-grow">
				<div class="sk-item-title">${esc(r.title)}</div>
				<div class="sk-item-meta">${[r.person !== r.title ? r.person : "", r.city, r.mobile].filter(Boolean).map(esc).join(" · ")}</div>
				<div class="sk-item-meta">${r.greetings ? `💬 ${r.greetings} · ${t("last")} ${when(r.last)} · ${esc(r.last_what || "")}` : t("mk_not_sent")}</div>
				<div class="sk-row sk-wrap sk-gap"><button class="sk-chip on" data-act="mk-greet" data-c="${esc(r.name)}" ${r.mobile ? "" : "disabled"}>💬 ${t("mk_send")}</button>
				<button class="sk-chip" data-act="mk-lead" data-c="${esc(r.name)}">🔥 ${t("mk_make_lead")}</button></div></div></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
			${total > rows.length ? `<button class="sk-btn wide" data-act="mk-more">${t("show_more")} (${total - rows.length})</button>` : ""}</main>`;
		const inp = root.querySelector("#mk-q");
		inp.addEventListener("input", debounceSearch(() => { mkQ = inp.value; mkShown = 60; return renderMarketing(true); }, "#mk-q"));
	}

	// SK 1-Nov: what happened to the lead's quote, in plain words (quote PDF / sent to design / sent for quote / why not)
	function routeCard(x) {
		if (!x) return "";
		if (x.route === "quote") return `<section class="sk-card"><div class="sk-card-label">📝 ${t("qr_quote")}</div>
			<div class="sk-card-text">${esc(x.ref || x.quotation)} · ${money(x.grand_total)}</div>${x.discount_waiting ? `<div class="sk-card-meta">${t("qr_disc")}</div>` : ""}
			<a class="sk-btn ok wide" href="${esc(x.pdf)}" target="_blank">📄 ${t("qr_pdf")}</a><div class="sk-card-meta">${t("qr_revise")}</div></section>`;
		if (x.route === "design") return `<section class="sk-card"><div class="sk-card-label">✏️ ${t("qr_design")}</div><div class="sk-card-meta">${esc(x.deal || "")}</div></section>`;
		if (x.route === "ms_quote") return `<section class="sk-card"><div class="sk-card-label">🏗️ ${t("qr_ms")}</div><div class="sk-card-meta">${esc(x.deal || "")}</div></section>`;
		return `<section class="sk-card"><div class="sk-card-label sk-due">⚠ ${t("qr_none")}</div><div class="sk-card-meta">${esc(x.reason || "")}</div></section>`;
	}

	// point 12: after Save the person sees where the lead went, its number, and what to do next
	function leadSaved(r) {
		state.view = "lead_saved";
		const now = new Date();
		root.innerHTML = header(t("new_lead")) + `<main><section class="sk-card sk-saved">
			<div class="sk-card-label">✅ ${t("lead_saved")}</div>
			<div class="sk-card-text">${esc(r.title)}${r.person && r.person !== r.title ? " · " + esc(r.person) : ""}</div>
			<div class="sk-card-meta">${t("lead_no")} <b>${esc(r.name)}</b> · ${t("owner")} ${esc((state.home && state.home.full_name) || "")} · ${pad2(now.getHours())}:${pad2(now.getMinutes())}</div>
			<div class="sk-card-meta">${[r.segment, r.source].filter(Boolean).map(esc).join(" · ")}</div></section>
			${routeCard(r.route)}
			${r.mobile ? `<button class="sk-btn ok wide" data-contact="Call" data-doctype="CRM Lead" data-name="${esc(r.name)}" data-mobile="${esc(r.mobile)}">📞 ${t("call_now")}</button>
			<button class="sk-btn wide" data-contact="WhatsApp" data-doctype="CRM Lead" data-name="${esc(r.name)}" data-mobile="${esc(r.mobile)}">💬 WhatsApp</button>` : ""}
			<button class="sk-btn wide" data-open="CRM Lead" data-name="${esc(r.name)}">📄 ${t("open_lead")}</button>
			<a class="sk-btn wide" href="/crm/leads/${encodeURIComponent(r.name)}">${t("open_erp")}</a>
			<button class="sk-btn go wide" data-go="new_lead">＋ ${t("another_lead")}</button></main>`;
	}

	async function renderKpi() {
		const d = await call("my_kpi");
		const rows = d.kpis.map((k) => {
			const pct = k.monthly_target ? Math.min(100, Math.round((k.actual / k.monthly_target) * 100)) : 0;
			const fmt = (v) => (k.unit === "Rs" ? "₹" + (v / 100000).toFixed(1) + " L" : k.unit === "%" ? v + "%" : v);
			return `<li class="sk-kpi c-${k.colour}"><div class="sk-kpi-top"><span>${esc(k.kpi_label)}</span><span>${k.weight}%</span></div>
				<div class="sk-bar"><div style="width:${pct}%"></div></div>
				<div class="sk-kpi-num">${k.live ? `${t("actual")} ${fmt(k.actual)} / ${t("target")} ${fmt(k.monthly_target)}` : t("not_live")}</div></li>`;
		}).join("");
		const stars = "★".repeat(Math.min(5, Math.round(d.total_score / 20))) + "☆".repeat(5 - Math.min(5, Math.round(d.total_score / 20)));
		// SK 26-Oct: the TLC SAS score next to My Score (self now; assessor once TLC gives it)
		const sas = (d.sas || []).map((x) => `<div class="sk-score sas"><div>TLC SAS · ${esc(x.name)}</div>
			<div class="sk-score-num">${x.assessor_pct != null ? x.assessor_pct : x.self_pct}%</div><small>${x.assessor_pct != null ? t("sas_assessor") : t("sas_self")} · ${t("target")} ${x.target_pct}%</small></div>`).join("");
		const weak = (d.sas || []).flatMap((x) => x.weakest).slice(0, 3);
		root.innerHTML = header(t("my_kpi")) + `<main><div class="sk-scores"><div class="sk-score"><div>${t("score")} · ${esc(d.month)}</div><div class="sk-score-num">${d.total_score}%</div><div class="sk-stars">${stars}</div></div>${sas}</div>
			<ul class="sk-list">${rows}</ul>${weak.length ? `<h3 class="sk-h">${t("sas_raise")}</h3><ul class="sk-list">${weak.map((w) => `<li class="sk-item k-amber"><div><div class="sk-item-title">${esc(w.topic)} · ${w.score}/4</div><div class="sk-item-meta">${esc(w.text)}</div></div></li>`).join("")}</ul>` : ""}</main>`;
	}

	// SK 26-Oct: the CEO's Leadership & Strategy page (TLC SAS) at the second level
	async function renderLeadership() {
		const d = await call("leadership");
		const bar = (p, tgt) => `<div class="sk-bar sas"><div style="width:${Math.min(100, p)}%"></div><i style="left:${tgt}%"></i></div>`;
		root.innerHTML = header(`${ICON.leadership} ${t("leadership")}`) + `<main>
			<div class="sk-score"><div>TLC SAS · ${esc(d.level)} · ${t("sas_self")} ${esc(d.assessed_on)}</div><div class="sk-score-num">${d.self_pct}%</div><small>${t("target")} ${d.target_pct}% · ${t("sas_no_assessor")}</small></div>
			${d.subjects.map((x) => `<details class="sk-sas"><summary><b>${esc(x.name)}</b> <span>${x.self_pct}%</span>${bar(x.self_pct, x.target_pct)}<small>${esc(x.owner)}</small></summary>
				${x.topics.map((tp) => `<div class="sk-row"><span class="sk-grow">${esc(tp.topic)}</span><b>${tp.score}/${tp.out_of}</b></div>${bar(tp.pct, x.target_pct)}`).join("")}
				<h3 class="sk-h">${t("sas_weak")}</h3><ul class="sk-list">${x.weakest.map((w) => `<li class="sk-item ${w.score <= 1 ? "k-red" : "k-amber"}"><div><div class="sk-item-title">${esc(w.topic)} · ${w.score}/4</div><div class="sk-item-meta">${esc(w.text)}</div></div></li>`).join("")}</ul>
				<h3 class="sk-h">${t("sas_actions")}</h3><ul class="sk-list">${x.actions.map((a) => `<li class="sk-item"><div class="sk-item-title">▶ ${esc(a)}</div></li>`).join("")}</ul>
				<h3 class="sk-h">${t("sas_evidence")}</h3><div class="sk-row sk-wrap">${x.evidence.map((e) => `<span class="sk-chip">${esc(e.label)}: <b>${e.value}</b></span>`).join("")}</div></details>`).join("")}</main>`;
	}

	function formField(id, label, big) {
		return `<label class="sk-field"><span>${esc(label)}</span><div class="sk-input-row">
			${big ? `<textarea id="${id}" enterkeyhint="enter" rows="3" enterkeyhint="enter"></textarea>` : `<input id="${id}">`}
			${micBox(id)}</div></label>`;
	}

	// Every photo button (point 4): 📷 Camera · 🖼 Gallery / screenshot · 📄 PDF, a preview with ✕ / 🔄, the photo made
	// small on the phone (about 300 KB, paper stays readable) and sent at once in the background, retrying by itself
	const ANY_FILE = "image/*,application/pdf,.dwg,.dxf,.xlsx,.xls,.csv,.docx,.doc";
	// ISS-41 (8-Dec, acc): multi = several screenshots / PDFs on one request; each pick adds to the list, each has its own ✕
	function photoField(id, label, anyFile, multi) {
		id = id || "f-photo";
		return `<div class="sk-field sk-photo"><span>${esc(label || t("photo"))}${multi ? ` <small>(${t("many_files")})</small>` : ""}</span>
			<input id="${id}" type="file" class="sk-file" data-any="${anyFile ? 1 : 0}" ${multi ? `data-multi="1" multiple` : ""} accept="image/*,application/pdf" hidden>
			<div class="sk-row sk-wrap"><button type="button" class="sk-chip" data-pick="${id}" data-how="camera">📷 ${t("camera")}</button>
			<button type="button" class="sk-chip" data-pick="${id}" data-how="gallery">🖼 ${t("gallery")}</button>
			<button type="button" class="sk-chip" data-pick="${id}" data-how="file">📄 ${t("pdf_file")}</button></div>
			<div class="sk-preview" id="${id}-pv"></div></div>`;
	}
	function pickFile(id, how) {
		const inp = document.getElementById(id);
		if (!inp) return;
		inp.removeAttribute("capture");
		if (how === "camera") { inp.accept = "image/*"; inp.setAttribute("capture", "environment"); }
		else if (how === "gallery") inp.accept = "image/*";
		else inp.accept = inp.dataset.any === "1" ? ANY_FILE : "application/pdf,image/*";
		saveDraft(); // low-memory phones may close the page while the camera is open
		inp.click();
	}
	async function smallPhoto(file) {
		if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type) || file.size < 400 * 1024) return file;
		try {
			const c = await shrink(file, 1600);
			const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.72));
			return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
		} catch (e) { return file; }
	}
	async function uploadRetry(file, note) {
		for (let n = 0; ; n++) {
			try { return await upload(file); } catch (e) {
				if (n >= 3) throw e;
				if (note) note.textContent = "⏳ " + t("upload_retry");
				await new Promise((ok) => setTimeout(ok, 2000 * 2 ** n));
			}
		}
	}
	function multiPicked(inp) {
		const pv = document.getElementById(inp.id + "-pv");
		inp._list = inp._list || [];
		[...inp.files].forEach((f) => {
			const item = { f, id: Math.random().toString(36).slice(2, 9) };
			item.up = smallPhoto(f).then((small) => uploadRetry(small)).then((url) => { item.url = url; drawMulti(inp); return url; },
				(e) => { item.err = e.message; drawMulti(inp); return null; });
			inp._list.push(item);
		});
		inp.value = ""; // the same file can be picked again; the list keeps what was picked
		if (pv) drawMulti(inp);
	}
	function drawMulti(inp) {
		const pv = document.getElementById(inp.id + "-pv");
		if (!pv) return;
		pv.innerHTML = (inp._list || []).map((it) => `<div class="sk-row sk-multi">${it.f.type.startsWith("image/") ? `<img src="${it.src || (it.src = URL.createObjectURL(it.f))}" alt="">` : `<span class="sk-filechip">📄 ${esc(it.f.name)}</span>`}
			<small class="sk-upnote">${it.err ? "⚠ " + esc(it.err) : it.url ? t("uploaded") : "⏳ " + t("uploading")}</small>
			<button type="button" class="sk-chip bad" data-unmulti="${inp.id}" data-mid="${it.id}">✕</button></div>`).join("");
	}
	async function photoUrls(id) {
		const f = document.getElementById(id);
		if (!f) return [];
		if (!f.dataset.multi) { const one = await photoUrl(id); return one ? [one] : []; }
		return (await Promise.all((f._list || []).map((it) => it.up))).filter(Boolean);
	}
	function photoPicked(inp) {
		if (inp.dataset.multi) return multiPicked(inp);
		const pv = document.getElementById(inp.id + "-pv");
		const f = inp.files[0];
		inp._up = null;
		if (!pv) return;
		if (!f) { pv.innerHTML = ""; return; }
		const isImg = f.type.startsWith("image/");
		pv.innerHTML = `${isImg ? `<img src="${URL.createObjectURL(f)}" alt="">` : `<div class="sk-filechip">📄 ${esc(f.name)} · ${Math.round(f.size / 1024)} KB</div>`}
			<div class="sk-row"><small class="sk-upnote">⏳ ${t("uploading")}</small>
			<button type="button" class="sk-chip" data-pick="${inp.id}" data-how="${isImg ? "camera" : "file"}">🔄 ${t("retake")}</button>
			<button type="button" class="sk-chip bad" data-unpick="${inp.id}">✕ ${t("remove")}</button></div>`;
		const note = pv.querySelector(".sk-upnote");
		inp._up = smallPhoto(f).then((small) => uploadRetry(small, note)).then((url) => { note.textContent = t("uploaded"); return url; },
			(e) => { note.textContent = "⚠ " + e.message; inp._up = null; throw e; });
		inp._up.catch(() => {});
	}
	root.addEventListener("change", (ev) => { if (ev.target.classList && ev.target.classList.contains("sk-file")) { photoPicked(ev.target); photoNote(ev.target); docRead(ev.target); } }, true);
	// SK 1-Nov minimum input: the bill / PO photo the person takes fills its form; empty boxes only, the person checks it
	const DOC_READ = { "ex-photo": ["bill", { amount: "ex-amt", date: "ex-date", paid_to: "ex-paid", what: "ex-note" }],
		"fo-pophoto": ["po", { po_no: "fo-po", po_date: "fo-podate", delivery_date: "fo-date" }] };
	async function docRead(inp) {
		const spec = DOC_READ[inp.id];
		if (!spec || !inp.files[0] || !/^image\//.test(inp.files[0].type)) return;
		const [kind, map] = spec;
		let d = {};
		try { d = (await call("read_doc_photo", { file_url: await (inp._up || photoUrl(inp.id)), kind }, true)) || {}; } catch (e) { d = {}; }
		// SK 20-Nov "free camera reading": no paid AI on the site, so the phone reads the photo itself (same free reader
		// as the visiting card) and only labelled fields are taken; the person checks them
		if (kind === "bill" && !Object.values(d).some((v) => String(v || "").trim())) return; // readPaper fills bills (free reader)
		if (!Object.values(d).some((v) => String(v || "").trim())) {
			const hint = document.createElement("div");
			hint.className = "sk-listening";
			hint.textContent = "⏳ " + t("photo_reading");
			(inp.closest(".sk-field") || inp.parentElement).appendChild(hint);
			try {
				const r = await readOnPhone(inp.files[0], (st, pr) => { hint.textContent = `⏳ ${t("photo_reading")} ${Math.round(pr * 100)}%`; });
				d = window.skParseDoc(r.text, kind);
			} catch (e) { d = {}; } finally { hint.remove(); }
		}
		let n = 0;
		Object.entries(map).forEach(([k, id]) => {
			const box = document.getElementById(id), v = String(d[k] || "").trim();
			if (!box || box.value || !v) return;
			const x = box.type === "number" ? v.replace(/[^0-9.]/g, "") : box.type === "date" ? (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "") : v;
			if (x) { box.value = x; box.classList.add("sk-autofilled"); n++; }
		});
		if (n) toast(t("read_ok")); else toast(t("read_none"), true);
	}

	async function photoUrl(id) {
		const f = document.getElementById(id || "f-photo");
		if (!f || !f.files[0]) return null;
		return f._up ? f._up : uploadRetry(await smallPhoto(f.files[0]));
	}

	// a draft of the open form is kept on the phone; if the page was closed (camera on low-memory phones) it comes back
	const DRAFT = "sk_draft";
	function saveDraft() {
		if (!state.view || state.view === "home" || state.view === "detail") return;
		const values = {};
		root.querySelectorAll("main input[id], main textarea[id], main select[id]").forEach((el) => {
			if (el.type !== "file" && el.type !== "password" && el.value) values[el.id] = el.value;
		});
		try { localStorage.setItem(DRAFT, JSON.stringify({ view: state.view, at: Date.now(), values })); } catch (e) { /* private mode */ }
	}
	function clearDraftIfOther(view) {
		try { const d = JSON.parse(localStorage.getItem(DRAFT) || "null"); if (d && d.view !== view) clearDraft(); } catch (e) { /* fine */ }
	}
	function clearDraft() { try { localStorage.removeItem(DRAFT); } catch (e) { /* fine */ } }
	let draftTimer = null;
	root.addEventListener("input", () => { clearTimeout(draftTimer); draftTimer = setTimeout(saveDraft, 500); });
	async function restoreDraft() {
		let d = null;
		try { d = JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch (e) { d = null; }
		if (!d || Date.now() - d.at > 20 * 60 * 1000 || !LIVE_VIEWS[d.view] || !Object.keys(d.values || {}).length) return;
		await go(d.view);
		Object.entries(d.values).forEach(([id, v]) => { const el = document.getElementById(id); if (el && !el.value) el.value = v; });
		toast(t("draft_back"));
	}

	// Machine Shifting Site Checklist (SK 10-Nov): pick the deal, 8 Yes / No points, a site photo -> one note on the deal
	async function renderSiteChecklist() {
		const [d, checks] = await Promise.all([leadData ? leadData : (leadData = await call("my_leads")), call("site_checks")]);
		const deals = (d.deals || []).filter((x) => x.doctype === "CRM Deal");
		if (!deals.length) { root.innerHTML = header(t("site_checklist")) + `<main><p class="sk-soon">${t("sc_none")}</p></main>`; return; }
		const mr = state.lang === "Marathi";
		root.innerHTML = header(t("site_checklist")) + `<main class="sk-form">
			<label class="sk-field"><span>${t("sc_deal")} *</span><select id="sc-deal">${deals.map((x) => `<option value="${esc(x.name)}">${esc(x.title)}</option>`).join("")}</select></label>
			${checks.map((c) => `<div class="sk-field"><span>${esc(mr ? c.mr : c.en)} *</span><div class="sk-chips" data-sc="${c.key}">
				<button class="sk-chip" data-act="sc-ans" data-v="Yes">${t("sc_yes")}</button><button class="sk-chip" data-act="sc-ans" data-v="No">${t("sc_no")}</button></div></div>`).join("")}
			${formField("f-sc-note", t("sc_note"), true)}${photoField()}
			<button class="sk-btn ok wide" data-act="save-sc">${t("save")}</button></main>`;
	}

	function renderDsi() {
		// SK 29-Oct: what the DSI saved is mandatory, so the monthly summary can add it up; a problem goes to the desk
		const types = opts("dsi_saving", ["Time", "Cost", "Quality", "Safety", "Customer"]);
		root.innerHTML = header(t("dsi")) + `<main class="sk-form">${formField("f-what", t("dsi_q"), true)}
			<p class="sk-note">${t("dsi_problem")} <button class="sk-link" data-go="problem">🚩 ${t("problem")}</button></p>
			${formField("f-before", t("before"))}${formField("f-after", t("after"))}
			<h3 class="sk-h">${t("dsi_saved_q")} *</h3><div class="sk-chips" id="dsi-type">${types.map((x) => `<button class="sk-chip" data-ptype="${x}">${t("sv_" + x)}</button>`).join("")}</div>
			<label class="sk-field"><span>${t("dsi_value")}</span><input id="f-saving" type="number" autocomplete="off" inputmode="decimal" min="0"></label>${photoField()}
			<button class="sk-btn ok wide" data-act="save-dsi">${t("save")}</button></main>`;
	}

	async function renderWork(kind) {
		const problem = kind === "problem";
		const types = opts("problem_type", ["Machine breakdown", "Material shortage", "Quality issue", "Safety", "Customer complaint", "IT / app", "Leave", "Other"]);
		const pick = problem ? `<div class="sk-chips">${types.map((p) => `<button class="sk-chip" data-ptype="${p}">${p}</button>`).join("")}</div>` : "";
		let log = "";
		if (!problem) {
			const rows = await call("my_work_log", { days: 7 });
			log = `<ul class="sk-list">${rows.map((r) => `<li class="sk-item"><div><div class="sk-item-title">${esc(r.description)}</div><div class="sk-item-meta">${esc(r.date)} · ${esc(r.entry_type)} · ${esc(r.status)}</div></div></li>`).join("")}</ul>`;
		}
		root.innerHTML = header(t(kind)) + `<main class="sk-form">${pick}${formField("f-desc", problem ? t("problem_q") : t("work_q"), true)}${photoField()}
			<button class="sk-btn ${problem ? "bad" : "ok"} wide" data-act="save-work" data-kind="${problem ? "Problem" : "Extra Work"}">${t("save")}</button>${log}</main>`;
	}

	function renderSoon(k) {
		const desk = (state.home.home && state.home.home.desk) || "/app";
		root.innerHTML = header(t(k)) + `<main><p class="sk-soon">${t("soon")}</p><a class="sk-btn wide" href="${desk}">${t("open_erp")}</a></main>`;
	}

	// ---------- CRM on the phone ----------
	let crmOpts = null;
	let pending = null; // contact the person just started (call / WhatsApp / email), to log on return
	// kept on the phone too: Android often reloads the app during a long call, and the lock screen can come first
	function setPending(p) {
		pending = p;
		try { if (p) localStorage.setItem("sk_pending", JSON.stringify(p)); else localStorage.removeItem("sk_pending"); } catch (e) { /* private mode */ }
	}
	function askPending() {
		if (!pending) {
			try {
				const p = JSON.parse(localStorage.getItem("sk_pending") || "null");
				if (p && Date.now() - p.at < 6 * 60 * 60 * 1000) pending = p; else localStorage.removeItem("sk_pending");
			} catch (e) { /* private mode */ }
		}
		if (!pending || state.viewAs || document.getElementById("sk-lock") || root.querySelector(".sk-sheet-wrap") || Date.now() - pending.at < 1500) return;
		if (!pending.back) pending.back = Date.now();
		outcomeSheet(pending);
	}
	let current = null; // lead or deal open on the detail screen

	async function options() {
		if (!crmOpts) crmOpts = await call("crm_options");
		return crmOpts;
	}

	function waNumber(m) {
		let d = String(m || "").replace(/\D/g, "");
		if (d.length === 11 && d[0] === "0") d = d.slice(1);
		return d.length === 10 ? "91" + d : d;
	}

	function contactButtons(r) {
		const b = (ch, icon, ok) => `<button class="sk-cbtn" ${ok ? "" : "disabled"} data-contact="${ch}" data-doctype="${esc(r.doctype)}" data-name="${esc(r.name)}" data-mobile="${esc(r.mobile || "")}" data-email="${esc(r.email || "")}">${icon}</button>`;
		return `<div class="sk-contact">${b("Call", "📞", r.mobile)}${b("WhatsApp", "💬", r.mobile)}${b("Email", "✉️", r.email)}</div>`;
	}

	function when(s) { return s ? esc(String(s).slice(5, 16)) : ""; }

	// Swati 26-Oct: from the Calls icon, Follow-up shows only calls to make now (new, late or due today); a search box
	// finds any customer by name, person or mobile
	let fuCalls = false, fuQuery = "";
	async function renderFollowUp() {
		let rows = await call("follow_up");
		const end = new Date(); end.setHours(23, 59, 59);
		if (fuCalls) rows = rows.filter((r) => r.mobile && (r.new || r.overdue || (r.due && new Date(String(r.due).replace(" ", "T")) <= end)));
		const q = fuQuery.toLowerCase();
		if (q) rows = rows.filter((r) => hitQ(q, [r.title, r.person, r.mobile, r.name, r.status, r.email, r.product]));
		const li = rows.map((r) => `<li class="sk-fu ${r.overdue ? "late" : r.new ? "new" : ""}">
			<button class="sk-fu-main" data-open="${esc(r.doctype)}" data-name="${esc(r.name)}">
				<div class="sk-item-title">${esc(r.title)} ${r.new ? `<span class="sk-badge">${t("new_badge")}</span>` : ""}${r.overdue ? `<span class="sk-badge bad">${t("overdue")}</span>` : ""}</div>
				${r.product ? `<div class="sk-item-meta sk-req">🧾 ${esc(r.product)}</div>` : ""}
				<div class="sk-item-meta">${esc(r.person || "")} · ${esc(r.status || "")} · ${r.doctype === "CRM Deal" ? t("deals") : t("leads")}</div>
				${r.next || r.due ? `<div class="sk-item-meta">${t("next")}: ${esc(r.next || "")} ${r.due ? "· " + when(r.due) : ""}</div>` : ""}
				${r.last ? `<div class="sk-item-meta">${t("last")}: ${esc(r.last.text)} · ${when(r.last.on)}</div>` : ""}
			</button>${contactButtons(r)}</li>`).join("");
		root.innerHTML = header(fuCalls ? `📞 ${t("follow_up")}` : t("follow_up")) + `<main>${fileBanners()}<button class="sk-btn go wide" data-go="new_lead">➕ ${t("new_lead")}</button>
			<div class="sk-input-row sk-gap"><input id="fu-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(fuQuery)}">${micBox("fu-q")}</div>
			<ul class="sk-list sk-gap">${li || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}

	function erpDocRow(doctype, d, mobile) {
		// SK rule: a quotation shows its value before GST, never a GST amount
		const value = doctype === "Quotation" && d.net_total != null ? d.net_total : d.grand_total;
		const amt = value ? "₹" + Number(value).toLocaleString("en-IN") + (doctype === "Quotation" ? " + GST" : "") : "";
		return `<li class="sk-item"><div><div class="sk-item-title">${esc(d.name)}</div><div class="sk-item-meta">${esc(d.status || "")} · ${esc(d.transaction_date || "")} · ${amt}</div>
			<div class="sk-row">
				<a class="sk-chip" href="${esc(d.pdf)}" target="_blank">📄 ${t("pdf")}</a>
				<button class="sk-chip" data-act="wa-send" data-doctype="${doctype}" data-name="${esc(d.name)}" data-mobile="${esc(mobile || "")}">💬 ${t("send_customer")}</button>
				<button class="sk-chip" data-act="share-pdf" data-pdf="${esc(d.pdf)}" data-file="${esc(d.name)}.pdf">↗ ${t("share_pdf")}</button>
			</div>${flowButtons(doctype, d)}</div></li>`;
	}
	// ERP flow in the app (SK 26-Oct): the next ERPNext step of each document, done by its owner here
	function flowButtons(doctype, d) {
		// SK 28-Oct mandatory gate: a draft quotation is submitted first (all data there); the order comes from a submitted one
		if (doctype === "Quotation" && d.docstatus === 0)
			return `<button class="sk-btn go wide" data-act="fl-qsubmit" data-name="${esc(d.name)}" data-pdf="${esc(d.pdf || "")}">📤 ${t("g_qsubmit")}</button>`;
		if (doctype === "Quotation" && d.docstatus === 1 && !["Ordered", "Lost", "Expired"].includes(d.status))
			return `<button class="sk-btn ok wide" data-act="fl-order" data-name="${esc(d.name)}">✅ ${t("fl_order_received")}</button>`;
		if (doctype === "Sales Order" && d.docstatus === 0)
			return `<button class="sk-btn go wide" data-act="fl-confirm" data-name="${esc(d.name)}">✔ ${t("fl_confirm")}</button>`;
		return "";
	}
	// SK 28-Oct mandatory gate: everything the person (manager: team, CEO: all) must still complete or submit
	async function renderDataMissing() {
		const d = await call("data_missing");
		const slug = (dt) => dt.toLowerCase().replace(/ /g, "-");
		const row = (r) => r.doctype.startsWith("CRM ")
			? `<li class="sk-item k-lead_new"><button class="sk-fu-main" data-open="${esc(r.doctype)}" data-name="${esc(r.name)}"><div class="sk-item-title">${esc(r.title)}</div><div class="sk-item-meta">${esc(r.meta)}</div></button></li>`
			: `<li class="sk-item k-lead_new"><a class="sk-fu-main" href="/app/${slug(r.doctype)}/${encodeURIComponent(r.name)}"><div class="sk-item-title">${esc(r.title)} · ${esc(r.name)}</div><div class="sk-item-meta">${esc(r.meta)}</div></a></li>`;
		root.innerHTML = header(`⚠️ ${t("g_data_missing")}`) + `<main><p class="sk-note">${t("g_missing")}</p>
			${d.groups.map((g) => `<details class="sk-gap" ${d.groups.length === 1 ? "open" : ""}><summary class="sk-h">${esc(g.label)} (${g.n})</summary>
				<ul class="sk-list">${g.rows.slice(0, 200).map(row).join("")}</ul></details>`).join("") || `<p class="sk-empty">${t("nothing")}</p>`}</main>`;
	}
	// SK 28-Oct mandatory gate: the lead's missing data, filled right here (old "Enquiry" leads too)
	function gateCard(d, o) {
		const miss = (d.gate && d.gate.missing) || [];
		if (!miss.length) return "";
		const opt = (items) => `<option value=""></option>${(items || []).map((x) => `<option>${esc(x)}</option>`).join("")}`;
		const input = (m) => {
			const id = "g-" + m.key;
			if (m.key === "mobile_no") return `<label class="sk-field"><span>${esc(m.text)}</span><div class="sk-input-row"><input id="${id}" type="tel"></div></label>`;
			if (m.key === "source") return `<label class="sk-field"><span>${esc(m.text)}</span><select id="${id}" class="sk-select">${opt(o.sources)}</select></label>`;
			if (m.key === "sk_segment") return segmentSelect(id, o.segment_tree, o.segments);
			if (m.key === "lead_owner") return `<p class="sk-note">👤 ${esc(m.text)}: ${t("g_save")} ✓</p>`;
			return formField(id, m.text);
		};
		S.gateKeys = miss.map((m) => m.key);
		return `<div class="sk-card sk-gate sk-gap"><div class="sk-item-title">⚠️ ${t("g_missing")}</div>${miss.map(input).join("")}
			<button class="sk-btn go wide" data-act="gate-save">${t("g_save")}</button></div>`;
	}
	// the deal's ERPNext customer: GSTIN (or unregistered + why), billing address with state / PIN, mobile
	// SK 23-Nov (approved): the quote buttons show only when the deal's customer is complete (GSTIN / No GSTIN, address, mobile)
	// SK 3-Dec deal flow: the quote buttons appear only when the drawing is approved (cabin) and the customer is complete
	function quoteMissing(d) { return d.quote_gate ? d.quote_gate.missing || [] : (custReady(d) ? [] : (d.customer && d.customer.missing) || [t("cust_first")]); }
	function quoteOk(d) { return !quoteMissing(d).length; }
	function custReady(d) { return !!(d.customer && !(d.customer.missing || []).length); }
	// SK 27-Nov (Swati, deal 00190): design's quote PDF is not the quote; say plainly that the quote is not in ERPNext,
	// what is missing, who must fill it, and give the button to the exact place. Shown first on the deal.
	// SK 8-Dec (one entry): a cabin deal with Design's price is quoted from the deal in one press: no cabin type / size /
	// options again, one price. Other deals keep the rate-card quote screen.
	function oneEntry(d) { return !!(d.quote_gate && d.quote_gate.mode === "design" && d.quote_gate.design_price > 0); }
	function makeQuoteBtn(d, doctype, name, label) {
		return oneEntry(d) ? `<button class="sk-btn go wide" data-act="dq-make" data-name="${esc(name)}">📝 ${esc(label)}</button>`
			: `<button class="sk-btn go wide" data-act="fl-cabinq" data-dt="${esc(doctype)}" data-name="${esc(name)}">📝 ${esc(label)}</button>`;
	}
	// SK 8-Dec: the red line is always on the deal: what is missing, who fills it, and the button to the place to fill it
	function missingCard(d) {
		const rows = (d.quote_gate && d.quote_gate.rows) || quoteMissing(d).map((m) => ({ key: "", who: "you", text: m }));
		const go = (r) => r.key === "drawing_ok" && d.quote_gate.can_approve_drawing ? `<button class="sk-chip" data-act="drawing-ok" data-name="${esc(d.deal || current.name)}">✅ ${t("df_approve")}</button>`
			: r.key === "size" ? `<button class="sk-chip" data-act="req-edit">✏️ ${t("rq_update")}</button>`
			: ["customer", "customer_name", "mobile_no", "segment"].includes(r.key) ? `<button class="sk-chip" data-act="go-custcard">🧾 ${t("qb_fill")}</button>` : "";
		return `<div class="sk-card sk-gap sk-block sk-redline"><div class="sk-item-title sk-due">⛔ ${t("df_quote_wait")}</div>
			<ul class="sk-list">${rows.map((r) => `<li class="sk-item"><div><div class="sk-item-title sk-due">• ${esc(t("qg_" + r.key) !== "qg_" + r.key ? t("qg_" + r.key) : r.text)}</div>
				<div class="sk-item-meta">${t("qb_who")}: <b>${r.who === "design" ? t("qg_design") : t("qb_you")}</b></div></div>${go(r)}</li>`).join("")}</ul></div>`;
	}
	// one press: Design's price is shown; a different price only through the corrected amount (below cost waits for SK)
	// SK 8-Dec (live: the cabin phone number landed in the price box): a typed price above 3x the suggested
	// price or above Rs 5 crore is refused at once, never sent
	function priceTooBig(amount, suggested) { return amount > 50000000 || (suggested > 0 && amount > 3 * suggested); }
	function dealQuoteSheet(name) {
		const g = (S.detailD && S.detailD.quote_gate) || {};
		const ex = g.keep && g.existing; // SK 8-Dec: a quote already on the deal with its own (or SK-approved) price is kept, never replaced silently
		const inr = (x) => "₹" + Number(x || 0).toLocaleString("en-IN");
		sheet(`<h3 class="sk-h">📝 ${t("fl_new_quote")}</h3>
			${ex ? `<div class="sk-card"><div class="sk-card-label">${t("dq_existing")} · ${esc(ex.name)}</div><div class="sk-card-text">${inr(ex.net_total)} + GST</div>
				<div class="sk-card-meta">${ex.waiting ? "⏳ " + t("dq_ex_waiting") : ex.docstatus === 1 ? t("dq_ex_sent") : t("dq_ex_draft")}</div></div>
				<p class="sk-note">${t("dq_price")}: ${inr(g.design_price)} + GST</p>
				${ex.waiting ? "" : `<button class="sk-btn ok wide" data-act="dq-keep" data-name="${esc(name)}">✅ ${t("dq_keep")} ${inr(ex.net_total)}</button>`}`
			: `<div class="sk-card"><div class="sk-card-label">${t("dq_price")}</div><div class="sk-card-text">${inr(g.design_price)} + GST</div></div>
			<p class="sk-note">${t("dq_one")}</p>`}
			<details class="sk-cq-more" ${ex ? "open" : ""}><summary>✏️ ${t("dq_other_price")}</summary>
			<label class="sk-field"><span>${t("cq_corr")}</span>${qtyBox("dq-corr", "")}</label><p class="sk-note">${t("dq_corr_how")}</p></details>
			<button class="sk-btn ${ex ? "" : "ok"} wide" data-act="dq-make-go" data-name="${esc(name)}">📝 ${ex ? t("dq_new_price") : t("mq_make")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	function quoteBlockCard(d, doctype, name) {
		const q = d.quote_pending;
		const so = (d.sales_orders || []).some((o) => o.docstatus === 1);
		if (doctype === "CRM Deal" && d.doc && d.doc.status === "Won" && !so) // SK 27-Nov: Won = order in ERPNext; say what is missing
			return `<div class="sk-card sk-gap sk-block"><div class="sk-item-title sk-due">⛔ ${t("wb_title")}</div>
				<p class="sk-note"><b>${t("qb_missing")}:</b><br>• ${t("wb_need")}</p><p class="sk-note"><b>${t("qb_who")}:</b> ${t("qb_you")}</p></div>`;
		if (doctype !== "CRM Deal" || !q) return "";
		const miss = q.missing || [];
		const who = q.owner && q.owner === (state.home && state.home.user) ? t("qb_you") : esc(q.owner_name || q.owner || "");
		return `<div class="sk-card sk-gap sk-block"><div class="sk-item-title sk-due">⛔ ${t("qb_title")}</div>
			${miss.length ? `<p class="sk-note"><b>${t("qb_missing")}:</b><br>${miss.map((m) => "• " + esc(m)).join("<br>")}</p>
				<p class="sk-note"><b>${t("qb_who")}:</b> ${who}</p>
				<button class="sk-btn go wide" type="button" onclick="(document.getElementById('sk-custcard')||{}).scrollIntoView&&document.getElementById('sk-custcard').scrollIntoView({behavior:'smooth'})">🧾 ${t("qb_fill")}</button>`
			: `<p class="sk-note">${t("qb_ready")}</p>${makeQuoteBtn(d, "CRM Deal", name, t("fl_new_quote"))}`}
			<p class="sk-note">${t("qb_why")}</p></div>`;
	}
	function customerCard(d) {
		if (!d.deal || (d.customer && !d.customer.missing.length)) return d.customer ? `<p class="sk-note">✅ ${t("g_cust_ok")}: ${esc(d.customer.name)}</p>` : "";
		// SK 3-Dec "approve": a quote needs only name + mobile; GSTIN / address / PIN are asked on the Order received screen
		if (quoteOk(d)) return "";
		const miss = d.customer ? d.customer.missing : [];
		// SK 29-Oct (Aditya: details asked 3 times): only what the customer still lacks; the lead's mobile is already there
		const keys = d.customer && d.customer.keys ? d.customer.keys : ["gstin", "address", "mobile_no"];
		const want = (k) => keys.includes(k);
		const mob = (d.doc && (d.doc.mobile_no || d.doc.phone)) || "";
		return `<div class="sk-card sk-gate sk-gap" id="sk-custcard"><div class="sk-item-title">🧾 ${t("g_cust")}</div>
			${miss.length ? `<p class="sk-note">${miss.map(esc).join(" · ")}</p>` : ""}
			<div ${want("gstin") ? "" : "hidden"}>${formField("gc-gstin", t("g_gstin"))}
			<label class="sk-check"><input id="gc-unreg" type="checkbox"> ${t("g_unreg")}</label>${formField("gc-why", t("g_unreg_why") + ` (${t("optional")})`)}</div>
			<div ${want("address") ? "" : "hidden"}>${formField("gc-addr", t("g_addr"), true)}${formField("gc-city", t("g_city"))}
			<label class="sk-field"><span>${t("g_state")} <small>(${t("auto_gstin")})</small></span><select id="gc-state" class="sk-select"><option value=""></option>${opts("gst_states", GST_STATES).map((x) => `<option>${esc(x)}</option>`).join("")}</select></label>
			<label class="sk-field"><span>${t("g_pin")}</span><div class="sk-input-row"><input id="gc-pin" type="tel" maxlength="6"></div></label></div>
			<div ${want("mobile_no") ? "" : "hidden"}><label class="sk-field"><span>${t("g_cmobile")}</span><div class="sk-input-row"><input id="gc-mobile" type="tel" value="${esc(mob)}"></div></label></div>
			<button class="sk-btn go wide" data-act="gate-customer" data-deal="${esc(d.deal)}">${t("g_save")}</button></div>`;
	}
	function quoteLine(k) {
		// SK 27-Oct: the description takes new lines (Enter), like WhatsApp: size, specs, scope one per line
		return `<div class="sk-qline" data-k="${k}">${finder("ql-item" + k, t("item"), "item")}${formField("ql-desc" + k, t("fl_desc"), true)}
			<div class="sk-row"><label class="sk-field"><span>${t("qty")}</span>${qtyBox("ql-qty" + k, 1)}</label>
			<label class="sk-field"><span>${t("rate")} (${t("fl_rate_blank")})</span>${qtyBox("ql-rate" + k)}</label></div></div>`;
	}
	function quotationSheet(deal, lead) {
		S.qLines = 1;
		S.qDeal = deal;
		S.qLead = lead || null;
		sheet(`<h3 class="sk-h">📝 ${t("fl_new_quote")}</h3><p class="sk-note">${t("fl_quote_why")}</p><div id="ql-box">${quoteLine(0)}</div>
			<button class="sk-btn wide" data-act="fl-addline">＋ ${t("fl_add_item")}</button>
			<label class="sk-field"><span>${t("fl_valid")}</span>${qtyBox("ql-valid", 15)}</label>${formField("ql-note", t("fl_terms"), true)}
			<button class="sk-btn ok wide" data-act="fl-quote-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	// SK 27-Oct: standard cabin quotation: price from the rate card only (same cabin = same price from anyone)
	async function cabinQuoteSheet(doctype, name) {
		const o = await call("cabin_quote_options");
		const open = await call("cabin_quote_open", doctype === "CRM Lead" ? { lead: name } : { deal: name }).catch(() => []);
		const pre = doctype === "CRM Deal" ? await call("cabin_quote_prefill", { deal: name }).catch(() => null) : null; // SK 3-Dec (A)
		S.cq = { doctype, name, o };
		const top = o.top && o.top.length ? o.top : o.options.slice(0, 4).map((x) => x.key);
		const pinned = (x) => top.includes(x.key) || !!(pre && pre.options && pre.options[x.key]);
		const opt = (x) => {
			const each = x.unit === "each" || x.unit === "running ft";
			return `<div class="sk-row sk-cq-opt"><label class="sk-check"><input type="checkbox" id="cq-o-${x.key}" data-cq="1"> ${esc(x.label)}</label>
				${each ? qtyBox("cq-n-" + x.key, 1, x.unit) : `<small>${esc(x.unit)}</small>`}</div>`;
		};
		sheet(`<h3 class="sk-h">📝 ${t("cq_title")}</h3><p class="sk-note">${t("cq_why")} · ${t("cq_rc")} ${esc(o.version)}</p>
			${open.length ? pick("cq-rev", t("cq_revise"), [{ value: "", label: t("cq_new") }, ...open.map((q) => ({ value: q.name, label: `${q.sk_quote_ref} R${q.sk_rev || 0} · ${money(q.net_total)}` }))]) : ""}
			${pick("cq-type", t("cq_type"), [...o.types.map((x) => ({ value: x.key, label: x.label + (x.sizes.length ? ` (${x.sizes.join(", ")})` : "") })), { value: "building", label: t("bq_type") }, { value: "design", label: t("cq_design") }], 'data-cq="1"')}
			<div id="cq-design" hidden><p class="sk-note">${t("cq_design_go")}</p>${formField("cq-title", t("cq_design_what"))}${formField("cq-spec", t("cq_design_spec"), true)}</div>
			<div class="sk-row"><label class="sk-field"><span>${t("cq_l")}</span>${qtyBox("cq-l", 20)}</label><label class="sk-field"><span>${t("cq_w")}</span>${qtyBox("cq-w", 10)}</label></div>
			<div class="sk-row"><label class="sk-field"><span>${t("qty")}</span>${qtyBox("cq-q", 1)}</label></div>
			<h3 class="sk-h">${t("cq_opts")}</h3>${o.options.filter(pinned).map(opt).join("")}
			<details class="sk-cq-more"><summary>➕ ${t("mq_more_opts")}</summary>${o.options.filter((x) => !pinned(x)).map(opt).join("")}</details>
			<div id="cq-price" class="sk-card"></div>
			<details class="sk-cq-more"><summary>⚙️ ${t("mq_more")}</summary>
			<div class="sk-row"><label class="sk-field"><span>${t("cq_h")}</span>${qtyBox("cq-h", o.height)}</label></div>
			<div class="sk-row"><label class="sk-field"><span>${t("cq_km")}</span>${qtyBox("cq-km", 0)}</label>
			<label class="sk-check"><input type="checkbox" id="cq-tr" data-cq="1"> ${t("cq_transport")}</label>
			<label class="sk-check"><input type="checkbox" id="cq-crane" data-cq="1"> ${t("cq_crane")}</label></div>
			<label class="sk-field"><span>${t("cq_disc")} (${t("cq_disc_max")} ${o.max_discount}%, ${t("cq_disc_sk")})</span>${qtyBox("cq-disc", 0)}</label>
			<label class="sk-field"><span>${t("cq_corr")}</span>${qtyBox("cq-corr", "")}</label><p class="sk-note">${t("cq_corr_how")}</p></details>
			<button class="sk-btn ok wide" data-act="fl-cabinq-save">📝 ${t("mq_make")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		if (pre) { // SK 3-Dec (A): filled from the deal / drawing; the person only checks it
			const setv = (id, v) => { const e = document.getElementById(id); if (e && v != null && v !== "") e.value = v; };
			if (pre.type && o.types.some((x) => x.key === pre.type)) setv("cq-type", pre.type);
			setv("cq-l", pre.length); setv("cq-w", pre.width); setv("cq-h", pre.height); setv("cq-q", pre.qty);
			Object.entries(pre.options || {}).forEach(([k, n]) => { const c = document.getElementById("cq-o-" + k); if (c) c.checked = true; setv("cq-n-" + k, n); });
		}
		const box = document.querySelector(".sk-sheet") || document;
		const rerun = debounceSearch(cabinPrice, "#cq-l-none");
		box.querySelectorAll("input, select").forEach((el) => { el.addEventListener("input", rerun); el.addEventListener("change", rerun); });
		cabinPrice();
	}
	// SK 3-Dec "approve" (E): the quote is the app's output: open it or send it to the customer in one tap
	function quoteDoneSheet(r) {
		if (!r || !r.name || !r.pdf) return;
		const mobile = (current && current.mobile) || "";
		sheet(`<h3 class="sk-h">✅ ${t("mq_done")}: ${esc(r.name)}</h3>
			<a class="sk-btn wide" href="${esc(r.pdf)}" target="_blank">📄 ${t("pdf")}</a>
			<button class="sk-btn ok wide" data-act="wa-send" data-doctype="Quotation" data-name="${esc(r.name)}" data-mobile="${esc(mobile)}">💬 ${t("send_customer")}</button>
			<button class="sk-btn wide" data-act="share-pdf" data-pdf="${esc(r.pdf)}" data-file="${esc(r.name)}.pdf">↗ ${t("share_pdf")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	function cabinReq() {
		const options = {};
		for (const x of S.cq.o.options) {
			const on = document.getElementById("cq-o-" + x.key);
			if (on && on.checked) { const n = document.getElementById("cq-n-" + x.key); options[x.key] = n ? Number(n.value || 1) : 1; }
		}
		return { type: val("cq-type"), length: Number(val("cq-l")), width: Number(val("cq-w")), height: Number(val("cq-h")) || S.cq.o.height,
			qty: Number(val("cq-q")) || 1, options, km: Number(val("cq-km")) || 0, crane: document.getElementById("cq-crane").checked,
			title: val("cq-title"), spec: val("cq-spec"), corrected: Number(val("cq-corr")) || 0, // SK 27-Nov: corrected amount, before GST
			transport: !!(document.getElementById("cq-tr") || {}).checked }; // SK 21-Nov: transport optional, off unless ticked
	}
	async function cabinPrice() {
		const box = document.getElementById("cq-price");
		if (!box) return;
		const req = cabinReq();
		if (req.type === "building") return buildingQuoteSheet(S.cq.doctype, S.cq.name);
		const own = document.getElementById("cq-design"); // SK 24-Nov: outside the rate card = design's price + its own specification
		if (own) own.hidden = req.type !== "design";
		if (!req.type) { box.innerHTML = ""; return; }
		try {
			const p = await call("cabin_quote_price", { req: JSON.stringify(req), [S.cq.doctype === "CRM Lead" ? "lead" : "deal"]: S.cq.name });
			const disc = Number(val("cq-disc")) || 0;
			const corr = req.corrected; // SK 27-Nov: suggested amount, learned amount beside it, corrected amount goes into the quote
			S.cqTotal = p.total;
			const below = corr && corr < p.total ? Math.round((p.total - corr) * 10000 / p.total) / 100 : 0;
			const lr = p.learned;
			box.innerHTML = `<div class="sk-card-label">${t("cq_suggested")}</div><div class="sk-card-text">${money(p.total)}</div>
				${lr ? `<p class="sk-note">${t("cq_learned")} <b>${money(lr.total)}</b> (${lr.pct > 0 ? "+" : ""}${lr.pct}% · ${t("cq_from")} ${lr.n} ${t("cq_quotes")})
					<button class="sk-btn" type="button" id="cq-use-learned">${t("cq_use")}</button></p>` : `<p class="sk-note">${t("cq_no_learn")}</p>`}
				<ul class="sk-list">${p.lines.map((l) => `<li class="sk-item"><div><div class="sk-item-meta">${esc(l.desc)}</div></div><b>${l.qty} × ${money(l.rate)}</b></li>`).join("")}</ul>
				<div class="sk-card-label">${t("cq_price")}</div><div class="sk-card-text">${money(corr || p.total * (1 - Math.min(disc, S.cq.o.max_discount) / 100))}</div>
				${corr && disc ? `<p class="sk-note sk-due">${t("cq_corr_or")}</p>` : ""}
				${disc > S.cq.o.max_discount || below > S.cq.o.max_discount ? `<p class="sk-note sk-due">${below ? `${below}% ${t("cq_below")} · ` : ""}${t("cq_disc_sk")}</p>` : ""}`;
			const use = document.getElementById("cq-use-learned");
			if (use) use.onclick = () => { const c = document.getElementById("cq-corr"); c.value = Math.round(lr.total); cabinPrice(); };
		} catch (e) { box.innerHTML = `<div class="sk-card-text sk-due">${esc(e.message || "")}</div>`; }
	}
	// SK 27-Oct: PUF / EPS buildings, same method as SK's Quotation Calculator Excel
	async function buildingQuoteSheet(doctype, name) {
		const o = await call("building_quote_options");
		const open = await call("cabin_quote_open", doctype === "CRM Lead" ? { lead: name } : { deal: name }).catch(() => []);
		S.bq = { doctype, name, o };
		const num = (id, label, v) => `<label class="sk-field"><span>${label}</span>${qtyBox(id, v)}</label>`;
		const txt = (id, label) => `<label class="sk-field"><span>${label}</span><input id="${id}"></label>`;
		const block = (k) => `${txt(`bq-name-${k}`, t("bq_name"))}${txt(`bq-code-${k}`, t("bq_code"))}
			<div class="sk-row">${num(`bq-l-${k}`, t("bq_l"))}${num(`bq-w-${k}`, t("bq_w"))}</div>
			<div class="sk-row">${pick(`bq-f-${k}`, t("bq_floors"), o.floors)}${num(`bq-h-${k}`, t("bq_h"))}</div>
			<div class="sk-row">${num(`bq-nos-${k}`, t("bq_nos"), 1)}${num(`bq-pp-${k}`, t("bq_pp"))}</div>
			<div class="sk-row">${num(`bq-rd-${k}`, t("bq_rd"))}${num(`bq-rw-${k}`, t("bq_rw"))}</div>
			<div class="sk-row">${num(`bq-cw-${k}`, t("bq_cw"), 0)}${pick(`bq-cs-${k}`, t("bq_cs"), ["0", "1", "2"])}</div>
			<div class="sk-row">${num(`bq-sw-${k}`, t("bq_sw"), 0)}${num(`bq-sl-${k}`, t("bq_sl"), 0)}</div>
			${num(`bq-sn-${k}`, t("bq_sn"), 0)}${o.may_override ? num(`bq-ov-${k}`, t("bq_ov")) : ""}`;
		sheet(`<h3 class="sk-h">🏗️ ${t("bq_title")}</h3><p class="sk-note">${t("bq_why")} · ${t("cq_rc")} ${esc(o.version)}</p>
			${open.length ? pick("bq-rev", t("cq_revise"), [{ value: "", label: t("cq_new") }, ...open.map((q) => ({ value: q.name, label: `${q.sk_quote_ref} R${q.sk_rev || 0} · ${money(q.net_total)}` }))]) : ""}
			<div class="sk-row">${pick("bq-panel", t("bq_panel"), o.panels)}${pick("bq-zone", t("bq_zone"), o.zones)}</div>
			<label class="sk-check"><input type="checkbox" id="bq-elec" checked> ${t("bq_elec")}</label>
			<label class="sk-check"><input type="checkbox" id="bq-trans" checked> ${t("bq_trans")}</label>
			${pick("bq-del", t("bq_delivery"), o.delivery)}${pick("bq-pay", t("bq_payment"), o.payment)}
			<h3 class="sk-h">${t("bq_block")} 1</h3>${block(1)}
			<details class="sk-gap"><summary>${t("bq_block")} 2 (${t("bq_optional")})</summary>${block(2)}</details>
			<details class="sk-gap"><summary>${t("bq_block")} 3 (${t("bq_optional")})</summary>${block(3)}</details>
			<h3 class="sk-h">${t("bq_addons")}</h3>${o.addons.map((a, i) => `<div class="sk-row sk-cq-opt"><span>${esc(a.item)} <small>${esc(a.size)} · ${money(a.rate)}</small></span>${qtyBox("bq-a-" + i, 0)}</div>`).join("")}
			${num("bq-disc", `${t("bq_disc")} (${t("cq_disc_max")} ${o.max_disc_sqft}, ${t("cq_disc_sk")})`, 0)}
			<div id="bq-sum" class="sk-card"></div>
			<button class="sk-btn ok wide" data-act="fl-bq-save">${t("save")} + PDF</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		const box = document.querySelector(".sk-sheet") || document;
		["bq-panel", "bq-zone", "bq-del", "bq-pay"].forEach((id, i) => { const el = document.getElementById(id); if (el) el.value = [o.panels, o.zones, o.delivery, o.payment][i][0]; });
		[1, 2, 3].forEach((k) => { const f = document.getElementById(`bq-f-${k}`); if (f) f.value = "G+1"; const c = document.getElementById(`bq-cs-${k}`); if (c) c.value = "1"; });
		let tm;
		const rerun = () => { clearTimeout(tm); tm = setTimeout(buildingPrice, 400); };
		box.querySelectorAll("input, select").forEach((el) => { el.addEventListener("input", rerun); el.addEventListener("change", rerun); });
	}
	function buildingReq() {
		const n = (id) => Number(val(id)) || 0;
		const blocks = [1, 2, 3].map((k) => ({ name: val(`bq-name-${k}`), code: val(`bq-code-${k}`), length: n(`bq-l-${k}`), width: n(`bq-w-${k}`),
			height: n(`bq-h-${k}`), floors: val(`bq-f-${k}`), nos: n(`bq-nos-${k}`) || 1, people: n(`bq-pp-${k}`), room_depth: n(`bq-rd-${k}`),
			room_width: n(`bq-rw-${k}`), canopy_width: n(`bq-cw-${k}`), canopy_sides: n(`bq-cs-${k}`), stair_width: n(`bq-sw-${k}`),
			stair_length: n(`bq-sl-${k}`), stairs: n(`bq-sn-${k}`), rate_override: n(`bq-ov-${k}`) })).filter((b) => b.length > 0 && b.width > 0);
		const addons = {};
		S.bq.o.addons.forEach((a, i) => { const q = n("bq-a-" + i); if (q > 0) addons[a.item] = q; });
		return { panel: val("bq-panel"), zone: val("bq-zone"), electrical: document.getElementById("bq-elec").checked, transport: document.getElementById("bq-trans").checked,
			delivery: val("bq-del"), payment: val("bq-pay"), special_discount: n("bq-disc"), blocks, addons };
	}
	async function buildingPrice() {
		const box = document.getElementById("bq-sum");
		if (!box) return;
		const req = buildingReq();
		if (!req.blocks.length) { box.innerHTML = ""; return; }
		try {
			const p = await call("building_quote_price", { req: JSON.stringify(req) });
			box.innerHTML = `<div class="sk-card-label">${t("cq_price")}</div><div class="sk-card-text">${money(p.total)}</div>
				<ul class="sk-list">${p.blocks.map((b) => `<li class="sk-item"><div><div class="sk-item-meta">${esc(b.name || t("bq_block"))} · ${b.floors_label} · ${Math.round(b.area)} sq ft</div></div><b>${money(b.total_rate)}/sq ft</b></li>`).join("")}
				${p.addons.map((a) => `<li class="sk-item"><div><div class="sk-item-meta">${esc(a.item)}</div></div><b>${a.qty} × ${money(a.rate)}</b></li>`).join("")}</ul>
				<p class="sk-note">${t("bq_area")}: ${Math.round(p.total_area)} sq ft · ${t("bq_cap")}: ${p.rooms} rooms / ${p.people} people · ${p.beds} ${t("bq_beds")}</p>
				${p.margin !== undefined ? `<p class="sk-note">${t("bq_margin")}: ${(p.margin * 100).toFixed(1)}% · ${t("bq_minrate")}: ${money(p.min_rate)}/sq ft</p>` : ""}
				<p class="sk-note ${p.approval.length ? "sk-due" : ""}">${p.approval.length ? `${t("bq_need")}: ${esc(p.approval.join("; "))}` : `✅ ${t("bq_ok")}`}</p>`;
		} catch (e) { box.innerHTML = `<div class="sk-card-text sk-due">${esc(e.message || "")}</div>`; }
	}
	// SK 27-Oct: new product + vendor from one line (Shraddha); the app reads it, she checks, then it goes into ERPNext
	function renderNewProduct() {
		root.innerHTML = header(t("new_product")) + `<main class="sk-form"><p class="sk-note">${t("np_help")}</p>${formField("np-line", t("np_line"), true)}
			<button class="sk-btn go wide" data-act="np-read">🤖 ${t("np_read")}</button><div id="np-form"></div></main>`;
	}
	function newProductForm(d) {
		S.np = d;
		const box = document.getElementById("np-form");
		box.innerHTML = `${pick("np-tpl", t("np_type"), [...d.templates.map((x) => ({ value: x.item_code, label: `${x.item_code} · ${x.item_name}` })), { value: "", label: t("np_new_type") }])}
			<label class="sk-field"><span>${t("np_name")}</span><input id="np-name"></label>
			<div class="sk-row"><label class="sk-field"><span>${t("cq_l")}</span>${qtyBox("np-l", d.length)}</label><label class="sk-field"><span>${t("cq_w")}</span>${qtyBox("np-w", d.width)}</label></div>
			<label class="sk-field"><span>${t("cq_h")}</span>${qtyBox("np-h", d.height || 8.6)}</label>
			${finder("np-vendor", t("np_vendor"), "supplier")}<label class="sk-field"><span>${t("np_new_vendor")}</span><input id="np-newv"></label>
			<label class="sk-check"><input type="checkbox" id="np-sub" ${d.subcontracted ? "checked" : ""}> ${t("np_sub")}</label>
			<div id="np-prev" class="sk-card"></div><button class="sk-btn ok wide" data-act="np-save">✓ ${t("np_add")}</button>`;
		document.getElementById("np-tpl").value = d.template || "";
		document.getElementById("np-vendor").value = d.vendor || "";
		if (!d.vendor && d.vendor_text) document.getElementById("np-newv").value = d.vendor_text;
		let tm;
		box.querySelectorAll("input, select").forEach((el) => el.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(newProductPreview, 400); }));
		box.querySelectorAll("select").forEach((el) => el.addEventListener("change", newProductPreview));
		newProductPreview();
	}
	async function newProductPreview() {
		const p = await call("product_preview", { template: val("np-tpl"), length: val("np-l"), width: val("np-w"), height: val("np-h"), item_name: val("np-name") }).catch(() => null);
		const box = document.getElementById("np-prev");
		if (box && p) box.innerHTML = `<div class="sk-card-label">${p.exists ? t("np_have") : t("np_will")}</div><div class="sk-card-text">${esc(p.item_code)}</div><p class="sk-note">${esc(p.item_name)}</p>`;
	}
	async function renderCabinDiscounts() {
		const rows = await call("cabin_discounts");
		root.innerHTML = header(t("cq_disc_list")) + `<main><ul class="sk-list">${rows.map((q) => `<li class="sk-item"><div><div class="sk-item-title">${esc(q.sk_quote_ref)} · ${esc(q.customer_name)}</div>
			<div class="sk-item-meta">${money(q.net_total)} · ${q.sk_discount_pct ? `${t("cq_disc")} ${q.sk_discount_pct}% · ` : ""}${esc(q.owner)}</div>
			${q.why ? `<div class="sk-item-meta">${esc(q.why)}</div>` : ""}
			<div class="sk-row"><button class="sk-btn ok" data-act="fl-cqdisc" data-name="${esc(q.name)}" data-ok="1">✅ ${t("cq_ok")}</button>
			<button class="sk-btn" data-act="fl-cqdisc" data-name="${esc(q.name)}" data-ok="0">✖ ${t("cq_no")}</button></div></div></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}
	// SK 26-Nov: staff advances, one balance per person (SK and Accounts only; no salary)
	async function renderAdvances() {
		const d = await call("staff_advances");
		const money0 = (x) => "₹" + Math.round(Number(x) || 0).toLocaleString("en-IN");
		root.innerHTML = header(t("advances")) + `<main><p class="sk-note">${t("adv_why")}</p>
			<div class="sk-card"><div class="sk-card-label">${t("adv_total")}</div><div class="sk-card-text">${money0(d.total)}</div></div>
			<p class="sk-note">🧾 ${t("adv_how")}</p><button class="sk-btn wide" data-go="leave_expense">💸 ${t("leave_expense")}</button>
			<h3 class="sk-h">${t("adv_people")} (${d.people.length})</h3>
			<ul class="sk-list">${d.people.map((p) => `<li class="sk-item ${p.balance > 0 ? "k-red" : ""}"><div><div class="sk-item-title">${esc(p.name)}</div>
				<div class="sk-item-meta">${t("adv_given")} ${money0(p.balance)}${p.claimed ? ` − ${t("adv_bills")} ${money0(p.claimed)}` : ""} = <b>${p.left >= 0 ? t("adv_to_recover") : t("adv_extra")} ${money0(Math.abs(p.left))}</b>${p.waiting ? ` · ⏳ ${t("adv_waiting")} ${money0(p.waiting)}` : ""} · ${p.entries} ${t("adv_entries")}${p.last ? " · " + esc(p.last) : ""}</div></div></li>`).join("") || `<li class="sk-empty">${t("adv_none_tagged")}</li>`}</ul>
			${d.untagged.length ? `<details class="sk-gap" open><summary class="sk-h">⚠️ ${t("adv_untagged")} (${d.untagged.length} · ${money0(d.untagged_total)})</summary>
				<ul class="sk-list">${d.untagged.map((u) => `<li class="sk-item"><a class="sk-fu-main" href="/app/${u.doctype.toLowerCase().replace(/ /g, "-")}/${encodeURIComponent(u.voucher)}" target="_blank">
					<div class="sk-item-title">${money0(u.amount)} · ${esc(u.date)}</div><div class="sk-item-meta">${esc(u.remark)} · ${esc(u.voucher)}</div></a></li>`).join("")}</ul></details>` : ""}</main>`;
	}
	async function renderToPlan() {
		const rows = await call("flow_orders_to_plan");
		S.toPlan = rows;
		root.innerHTML = header(t("to_plan")) + `<main><p class="sk-note">${t("fl_plan_why")}</p><ul class="sk-list">${rows.map((r, i) => `<li class="sk-item ${r.late ? "k-red" : ""}"><div>
			<div class="sk-item-title">${r.late ? "🔴 " : ""}${esc(r.customer)} · ${esc(r.item_name)}</div>
			<div class="sk-item-meta">${t("qty")} ${r.qty} · ${t("due")} ${esc(r.delivery_date)} · ${r.bom ? "BOM " + esc(r.bom) : `<span class="sk-due">${t("fl_no_bom")}</span>`}</div>
			${r.bom ? `<button class="sk-btn go wide" data-act="fl-wo" data-i="${i}">🏭 ${t("fl_make_wo")}</button>` : ""}</div></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}

	async function renderDetail(doctype, name) {
		const [d, o, mails] = await Promise.all([call("crm_detail", { doctype, name }), options(), call("mail_thread", { doctype, name }).catch(() => [])]);
		const doc = d.doc;
		S.detailDoc = doc;
		S.detailD = d;
		current = { doctype, name, mobile: doc.mobile_no || doc.phone, email: doc.email };
		const statuses = (doctype === "CRM Lead" ? o.lead_statuses : o.deal_statuses) || [];
		// SK 28-Oct mandatory gate: a status whose data is not there yet is locked (🔒) and says what to fill
		const locked = (d.gate && d.gate.locked) || {};
		const chips = statuses.map((s) => locked[s.name] && s.name !== doc.status
			? `<button class="sk-chip sk-locked" data-act="status-locked" data-why="${esc(locked[s.name].join(" · "))}">🔒 ${esc(stLabel(s.name))}</button>`
			: `<button class="sk-chip ${s.name === doc.status ? "on" : ""}" data-act="status" data-status="${esc(s.name)}" ${s.type === "Lost" ? `data-lost="1"` : ""}>${esc(stLabel(s.name))}</button>`).join("");
		const files = d.files.map((f) => `<li class="sk-item"><div><a class="sk-item-title" href="${esc(f.file_url)}" target="_blank">📎 ${esc(f.file_name)}</a><div class="sk-item-meta">${esc(f.owner)} · ${when(f.creation)}</div></div>
			<button class="sk-open ${f.for_customer ? "sk-send" : ""}" data-act="share-pdf" data-pdf="${esc(f.file_url)}" data-file="${esc(f.file_name)}" ${f.for_customer ? `data-fileid="${esc(f.name)}"` : ""}>${f.for_customer ? "💬 " + t("send") : "↗"}</button>
			${f.for_customer ? `<button class="sk-open sk-fix" data-act="correction" data-fileid="${esc(f.name)}" data-file="${esc(f.file_name)}">✏️</button>` : ""}</li>`).join("");
		const tasks = d.tasks.map((x) => `<li class="sk-item"><div><div class="sk-item-title">${esc(x.title)}</div><div class="sk-item-meta">${esc(x.status)} · ${when(x.due_date)}</div></div></li>`).join("");
		const calls = d.calls.map((x) => `<li class="sk-item"><div><div class="sk-item-title">📞 ${esc(x.type)} · ${esc(x.status)}</div><div class="sk-item-meta">${when(x.creation)}${x.duration ? " · " + t("talk_time") + " " + dur(x.duration) : ""}</div></div></li>`).join("");
		// SK 21-Nov: the salesperson's own customer interaction (manual notes + calls) first; system / design / automatic
		// notes and mails apart, collapsed, one line each
		const sysNote = (n) => n.owner === "Administrator" || /claude|bot|noreply|no-reply/i.test(n.owner || "")
			|| /^\s*(design\b|drawing\b|bom\b|again from|sk app|kept as draft|photo entry|auto|system|rule|gap)/i.test(n.title || "");
		const talk = [...d.notes.filter((n) => !sysNote(n)).map((n) => ({ on: n.creation, html: `<li class="sk-item"><div><div class="sk-item-title">📝 ${esc(n.title)}</div>${n.content && n.content !== n.title ? `<div>${esc(n.content)}</div>` : ""}<div class="sk-item-meta">${esc(n.owner)} · ${when(n.creation)}</div></div></li>` })),
			...d.calls.map((x) => ({ on: x.creation, html: `<li class="sk-item"><div><div class="sk-item-title">📞 ${esc(x.type)} · ${esc(x.status)}</div><div class="sk-item-meta">${when(x.creation)}${x.duration ? " · " + t("talk_time") + " " + dur(x.duration) : ""}</div></div></li>` }))]
			.sort((a, b) => String(b.on).localeCompare(String(a.on))).map((x) => x.html).join("");
		const oneLine = (icon, title, meta) => `<li class="sk-item sk-oneline"><div><div class="sk-item-title">${icon} ${esc(String(title || "").slice(0, 90))}</div><div class="sk-item-meta">${meta}</div></div></li>`;
		const other = [...d.notes.filter(sysNote).map((n) => ({ on: n.creation, html: oneLine("⚙️", n.title, `${esc(n.owner)} · ${when(n.creation)}`) })),
			...mails.map((m) => ({ on: m.communication_date, html: oneLine(m.sent_or_received === "Received" ? "📥" : "📤", m.subject, `${esc(m.sender || "")} · ${when(m.communication_date)}`) }))]
			.sort((a, b) => String(b.on).localeCompare(String(a.on)));
		const notes = "";
		const sec = (title, body) => body ? `<h3 class="sk-h">${title}</h3><ul class="sk-list">${body}</ul>` : "";
		const mobile = current.mobile;
		root.innerHTML = header((d.by_ceo ? "👑 " : "") + (doc.organization || doc.lead_name || name)) + `<main>
			<div class="sk-info"><div class="sk-item-title">${esc(doc.lead_name || "")}</div>
				<div class="sk-item-meta">${esc(mobile || "")} ${doc.email ? "· " + esc(doc.email) : ""}</div>
				<div class="sk-item-meta">${[doc.status, doc.source, doc.sk_segment, doc.deal_value ? "₹" + Number(doc.deal_value).toLocaleString("en-IN") : ""].filter(Boolean).map(esc).join(" · ")}</div>
				${doc.next_step ? `<div class="sk-item-meta">${t("next")}: ${esc(doc.next_step)}</div>` : ""}
				${doc.design_status ? `<div class="sk-item-meta">📐 ${t("design_status")}: <b>${esc(doc.design_status)}</b></div>` : ""}
				${oneEntry(d) ? `<div class="sk-item-meta">💰 ${t("dq_price")}: <b>₹${Number(d.quote_gate.design_price).toLocaleString("en-IN")} + GST</b></div>` : ""}
				${RO() ? "" : contactButtons({ doctype, name, mobile, email: doc.email })}</div>
			<div class="sk-card sk-gap sk-reqcard"><div class="sk-row"><b class="sk-grow">🧾 ${t("rq_customer")}</b>
				<button class="sk-chip" data-act="req-edit">✏️ ${t("rq_update")}</button></div>
				<div class="sk-card-text">${doc.sk_product ? esc(doc.sk_product) : `<span class="sk-due">${t("rq_none")}</span>`}</div></div>
			${quoteBlockCard(d, doctype, name)}${gateCard(d, o)}${customerCard(d)}
			${RO() ? "" : `<h3 class="sk-h">${t("status")}</h3><div class="sk-chips">${chips}</div>`}
			${doctype === "CRM Lead" && !doc.converted && doc.status && doc.status !== "New" ? `<button class="sk-btn go wide sk-gap" data-act="convert-deal">🤝 ${t("convert_deal")}</button>` : ""}
			${doctype === "CRM Lead" && !doc.converted && doc.sk_cold !== undefined ? `<button class="sk-btn wide sk-gap" data-act="cold-set" data-lead="${esc(name)}" data-cold="${doc.sk_cold ? 0 : 1}">${doc.sk_cold ? "🔥 " + t("cold_interested") : "🧊 " + t("cold_move")}</button>` : ""}
			${RO() ? "" : `<div class="sk-form">${formField("f-note", t("note_q"), true)}${photoField("f-photo", t("attach"), true)}
				<button class="sk-btn ok wide" data-act="save-note">${t("add_note")}</button>
				<button class="sk-btn wide sk-gap" data-act="reminder-new" data-doctype="${esc(doctype)}" data-name="${esc(name)}">⏰ + ${t("reminder")}</button></div>`}
			${(d.products || []).length ? `<h3 class="sk-h">${t("products_for")}</h3>${productStrip(d.products)}` : ""}
			${doctype === "CRM Lead" && !RO() && !doc.converted && ["", "Not Required"].includes(doc.design_status || "") ? `<button class="sk-btn go wide" data-act="fl-lead-send" data-name="${esc(name)}">📐 ${t("lead_send")}</button>` : ""}
			${!RO() && !["", "Not Required", "Sent to Design"].includes(doc.design_status || "") ? `<button class="sk-btn wide sk-gap" data-act="correction" data-file="" data-fileid="">✏️ ${t("dr_change")}</button>` : ""}
			${doctype === "CRM Deal" && !RO() && /cabin/i.test(doc.sk_segment || "cabin") && !/non/i.test(doc.sk_segment || "") && ["", "Not Required"].includes(doc.design_status || "") && !/won|lost|loss/i.test(doc.status || "") ? `<button class="sk-btn go wide sk-gap" data-act="fl-deal-send" data-name="${esc(name)}">📐 ${t("deal_send")}</button>` : ""}
			${doctype === "CRM Deal" && d.quote_gate && d.quote_gate.can_approve_drawing ? `<button class="sk-btn go wide" data-act="drawing-ok" data-name="${esc(name)}">✅ ${t("df_approve")}</button>` : ""}
			${doctype === "CRM Deal" && !quoteOk(d) ? missingCard(d) : ""}
			${doctype === "CRM Deal" && quoteOk(d) ? makeQuoteBtn(d, doctype, name, t("fl_new_quote") + (oneEntry(d) ? "" : ": " + t("cq_title"))) : ""}
			${doctype === "CRM Deal" && !/cabin/i.test(doc.sk_segment || "") ? `<button class="sk-btn go wide" data-act="fl-msq" data-name="${esc(name)}">🚚 ${t("msq_btn")}</button>` : ""}
			${doctype === "CRM Deal" && quoteOk(d) && !oneEntry(d) ? `<button class="sk-btn wide" data-act="fl-quote" data-dt="${esc(doctype)}" data-name="${esc(name)}">📝 ${t("cq_other")}</button>` : ""}
			${d.quote_pending && d.quote_pending.file ? `<div class="sk-card sk-gap"><div class="sk-item-title">📄 ${t("dq_title")}</div><div class="sk-item-meta">${esc(d.quote_pending.file)}</div>
				<p class="sk-note">${t("dq_how")}</p></div>` : ""}
			${sec(t("quotations"), d.quotations.map((q) => erpDocRow("Quotation", q, mobile)).join(""))}
			${sec(t("sales_orders"), d.sales_orders.map((q) => erpDocRow("Sales Order", q, mobile)).join(""))}
			${sec("🗣 " + t("cust_interaction"), talk) || `<h3 class="sk-h">🗣 ${t("cust_interaction")}</h3><p class="sk-note">${t("nothing")}</p>`}
			${sec(t("files"), files)}${sec(t("tasks"), tasks)}
			${other.length ? `<details class="sk-gap"><summary class="sk-h">⚙️ ${t("system_notes")} (${other.length})</summary><ul class="sk-list">${other.map((x) => x.html).join("")}</ul></details>` : ""}
			${RO() || !d.crm_url ? "" : `<a class="sk-btn wide" href="${esc(d.crm_url)}">${t("open_crm")}</a>`}</main>`;
	}

	function sheet(html) {
		const had = root.querySelector(".sk-sheet-wrap");
		if (had) had.remove(); // one pop-up replaces another in the same history step
		else navPush(state.view, { sheet: 1 });
		const el = document.createElement("div");
		el.className = "sk-sheet-wrap";
		el.innerHTML = `<div class="sk-sheet sk-form">${html}</div>`;
		root.appendChild(el);
		return el;
	}
	// SK 20-Nov (Swati: the card stayed "First call · Overdue" after her call): after a call or note, the next call date and
	// the stage go on the lead / deal, so the card shows the real next step; Skip keeps it as it is
	async function askNext(doctype, name, back) {
		if (doctype !== "CRM Lead" && doctype !== "CRM Deal") return go(back);
		const o = await options();
		const st = ((doctype === "CRM Lead" ? o.lead_statuses : o.deal_statuses) || []).filter((x) => x.type !== "Lost" && x.type !== "Won");
		S.next = { doctype, name, back };
		sheet(`<h3 class="sk-h">📅 ${t("nx_title")}</h3>
			<div class="sk-chips">${[[1, "nx_tom"], [3, "nx_3d"], [7, "nx_1w"]].map(([n, k]) => `<button class="sk-chip" data-act="nx-day" data-n="${n}">${t(k)}</button>`).join("")}</div>
			<label class="sk-field"><span>${t("nx_when")}</span><input id="nx-when" type="datetime-local"></label>
			<label class="sk-field"><span>${t("nx_stage")}</span><select id="nx-stage"><option value="">${t("nx_same")}</option>
			${st.map((x) => `<option value="${esc(x.name)}">${esc(stLabel(x.name))}</option>`).join("")}</select></label>
			<button class="sk-btn go wide" data-act="nx-save">${t("save")}</button>
			<button class="sk-btn wide" data-act="nx-skip">${t("nx_skip")}</button>`);
	}
	function closeSheet() {
		const s = root.querySelector(".sk-sheet-wrap");
		if (!s) return;
		s.remove();
		// closed by its own button: its history step is dropped too, so Back then goes to the previous screen
		if (!nav.popping && history.state && history.state.sheet && (!nav.leaving || nav.dropSheet)) { nav.silent = true; history.back(); }
	}

	function outcomeSheet(p) {
		const outs = p.channel === "Call" ? ((crmOpts && crmOpts.call_outcomes) || ["Talked", "No answer", "Busy", "Missed", "Call back later", "Wrong number"]) : [];
		// time away on the call, rounded to half minutes; the person corrects it if the phone rang long
		const away = Math.max(0, Math.round(((p.back || Date.now()) - p.at) / 30000) / 2);
		sheet(`<h3 class="sk-h">${t("what_happened")} (${t(p.channel.toLowerCase())})</h3>
			<div class="sk-chips">${outs.map((x) => `<button class="sk-chip" data-ptype="${esc(x)}">${esc(x)}</button>`).join("")}</div>
			${p.channel === "Call" ? `<label class="sk-field"><span>${t("talk_min")}</span><input id="f-outmin" type="number" autocomplete="off" inputmode="decimal" min="0" step="0.5" value="${away}"></label>` : ""}
			${formField("f-out", t("note_q"), true)}${photoField("f-outphoto")}
			<button class="sk-btn ok wide" data-act="save-contact">${t("save")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("skip")}</button>`);
	}

	function waSheet(doctype, name, mobile) {
		const self = (state.home && state.home.mobile) || "";
		sheet(`<h3 class="sk-h">${t("send_to")}</h3>
			<div class="sk-contact sk-two">
				<button class="sk-chip" data-wa-pick="${esc(self)}">👤 1) ${t("self")}</button>
				<button class="sk-chip on" data-wa-pick="${esc(mobile || "")}">🧑‍💼 2) ${t("customer")}</button>
			</div>
			<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="f-wa" type="tel" value="${esc(mobile || "")}"></div></label>
			<button class="sk-btn ok wide" data-act="wa-go" data-doctype="${esc(doctype)}" data-name="${esc(name)}">💬 ${t("send")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	async function sharePdf(url, fileName) {
		const res = await fetch(url, { credentials: "same-origin" });
		if (!res.ok) throw new Error("Could not get the file");
		const blob = await res.blob();
		const file = new File([blob], fileName, { type: blob.type || "application/pdf" });
		if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: fileName });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = fileName;
		a.click();
	}

	// two levels like Tally (point 2): Cabin → Standard / LGSF / Modular, Non-Cabin → Machine Shifting / Job Work / Other
	function segmentSelect(id, tree, flat) {
		const groups = tree ? Object.entries(tree).map(([main, subs]) => `<optgroup label="${esc(t(main))}">${subs.map((x) => `<option>${esc(x)}</option>`).join("")}</optgroup>`).join("")
			: (flat || []).map((x) => `<option>${esc(x)}</option>`).join("");
		return `<label class="sk-field"><span>${t("segment")} *</span><select id="${id}" class="sk-select"><option value=""></option>${groups}</select></label>`;
	}

	async function renderNewLead() {
		const o = await options();
		const sel = (id, label, items) => `<label class="sk-field"><span>${esc(label)}</span><select id="${id}" class="sk-select"><option value=""></option>${(items || []).map((x) => `<option>${esc(x)}</option>`).join("")}</select></label>`;
		root.innerHTML = header(t("new_lead")) + `<main class="sk-form">
			${photoField("f-card", "📷 " + t("card_photo"))}
			${formField("f-first", t("cust_name") + " *")}${formField("f-org", t("company"))}
			<div class="sk-sugg" id="f-org-sg"></div><p class="sk-note" id="f-org-note" hidden></p>
			<label class="sk-check"><input id="f-nogst" type="checkbox"> ${t("no_gstin")}</label>
			<label class="sk-field"><span>${t("mobile")} *</span><div class="sk-input-row"><input id="f-mobile" type="tel"></div></label>
			<label class="sk-field"><span>${t("email")}</span><div class="sk-input-row"><input id="f-email" type="email"></div></label>
			${sel("f-source", t("source") + " *", o.sources)}${segmentSelect("f-segment", o.segment_tree, o.segments)}${(o.products || []).length ? sel("f-product", t("product_asked"), o.products) : ""}

			${formField("f-req", t("requirement"), true)}
			<button class="sk-btn ok wide" data-act="save-lead">${t("save")}</button>
			<details class="sk-gap"><summary>📄 ${t("upload_list")}</summary>${uploadBox()}</details></main>`;
		document.getElementById("f-card").addEventListener("change", readCard);
		// "Make lead" from the Marketing list: the form comes filled in; the person picks segment / source and saves
		S.mkFrom = S.mkPrefill ? S.mkPrefill.contact : null;
		if (S.mkPrefill) {
			const p = S.mkPrefill;
			[["f-first", p.person], ["f-org", p.company], ["f-mobile", p.mobile], ["f-email", p.email]].forEach(([id, v]) => { const el = document.getElementById(id); if (el && v) el.value = v; });
			const src = document.getElementById("f-source");
			const o = src && ([...src.options].find((x) => p.source && x.value === p.source) || [...src.options].find((x) => /marketing|reference|existing/i.test(x.value)));
			if (o && !src.value) src.value = o.value;
			S.mkPrefill = null;
		}
	}

	let cardUrl = null;
	// Free reading on the phone itself (tesseract, bundled in the app; loaded only now, then cached by the phone).
	// Claude is used instead only if the company adds its key later.
	let ocrWorker = null;
	function loadScript(src) {
		return new Promise((ok, bad) => { const el = document.createElement("script"); el.src = src; el.onload = ok; el.onerror = bad; document.head.appendChild(el); });
	}
	async function shrink(file, max) {
		const img = await createImageBitmap(file);
		const k = Math.min(1, max / Math.max(img.width, img.height));
		const c = document.createElement("canvas");
		c.width = Math.round(img.width * k);
		c.height = Math.round(img.height * k);
		c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
		return c;
	}
	async function readOnPhone(file, progress) {
		const base = "/assets/sk_app/ocr/";
		if (!window.Tesseract) await loadScript(base + "tesseract.min.js");
		if (!ocrWorker) {
			ocrWorker = await Tesseract.createWorker("eng", 1, { workerPath: base + "worker.min.js", corePath: base, langPath: base.slice(0, -1),
				gzip: true, logger: (m) => { if (m.status && m.progress != null) progress(m.status, m.progress); } });
			// read line by line across the page: keeps invoice / spec table rows together (default mode splits columns)
			await ocrWorker.setParameters({ tessedit_pageseg_mode: "4", preserve_interword_spaces: "1" });
		}
		const page = await shrink(file, 2000);
		let best = await ocrWorker.recognize(page);
		// SK 27-Oct test: 7 of 16 photos were taken sideways and read nothing. When little is read, the photo is turned
		// a quarter at a time and the best reading kept.
		const score = (d) => (d.text.match(/[A-Za-z]{3,}/g) || []).length * Math.max(d.confidence, 1);
		if (score(best.data) < 40 * 60) {
			for (const deg of [90, 270, 180]) {
				progress("turning photo", deg / 360);
				const r = await ocrWorker.recognize(turn(page, deg));
				if (score(r.data) > score(best.data)) best = r;
			}
		}
		const data = best.data;
		const words = (data.words || []).map((w) => ({ text: w.text, conf: w.confidence }));
		return { ...window.skParseCard(data.text, { gstins: state.home && state.home.own_gstins }), text: data.text, words };
	}
	function turn(canvas, deg) {
		const c = document.createElement("canvas");
		const side = deg % 180 !== 0;
		c.width = side ? canvas.height : canvas.width;
		c.height = side ? canvas.width : canvas.height;
		const g = c.getContext("2d");
		g.translate(c.width / 2, c.height / 2);
		g.rotate(deg * Math.PI / 180);
		g.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
		return c;
	}
	async function readCard(ev) {
		const f = ev.target.files[0];
		if (!f) return;
		const fill = (d) => {
			const set = (id, v) => { const el = document.getElementById(id); if (el && v && !el.value) { el.value = v; markRead(el, v, d.words); } };
			set("f-first", d.first_name); set("f-org", d.organization); set("f-mobile", d.mobile_no); set("f-email", d.email); set("f-req", d.requirement);
			// source / segment: pick the list entry whose name contains the word found (IndiaMART, Cabin, Machine Shifting...)
			const pick = (id, word) => {
				const el = document.getElementById(id);
				if (!el || !word || el.value) return;
				const o = [...el.options].find((x) => x.value && x.value.toLowerCase().replace(/\s+/g, "").includes(word.replace(/\s+/g, "")));
				if (o) el.value = o.value;
			};
			pick("f-source", d.source); pick("f-segment", d.segment);
			return !!(d.first_name || d.organization || d.mobile_no || d.email || d.requirement);
		};
		const note = document.createElement("div");
		note.className = "sk-listening";
		note.textContent = "⏳ " + t("photo_reading");
		ev.target.after(note);
		try {
			const up = (ev.target._up || uploadRetry(f)).then((u) => { cardUrl = u; return u; });
			let d = {};
			try { d = (await call("read_photo", { file_url: await up }, true)) || {}; } catch (e) { d = {}; }
			if (!fill(d)) {
				d = await readOnPhone(f, (st, pr) => { note.textContent = `⏳ ${t("photo_reading")} ${Math.round(pr * 100)}%`; });
				await up;
				if (!fill(d)) { toast(t("read_none"), true); return; }
			}
			toast(t("read_ok"));
			runCheck();
		} catch (e) { toast(t("read_none"), true); } finally { note.remove(); }
	}

	// Point 1: "Check before saving". Each value next to its ERPNext field: green ✓ fits, amber ⚠ suggestion, red ✗ needed.
	// Suggestions come from ERPNext (nearest supplier / customer, duplicate mobile or bill, GSTIN / plate format);
	// a picked suggestion is remembered for next time. The form's own Save still does the saving.
	const CHECKS = [
		{ anchor: "f-first", kind: "lead", ids: { first_name: "f-first", organization: "f-org", mobile_no: "f-mobile", email: "f-email", segment: "f-segment" },
			learn: { organization: "customer" } },
		{ anchor: "ns-name", kind: "supplier", ids: { supplier_name: "ns-name", gstin: "ns-gstin", mobile: "ns-mobile" }, learn: { supplier_name: "supplier" } },
		{ anchor: "b-no", kind: "bill", ids: { supplier: "b-sup", bill_no: "b-no", amount: "b-amt" }, learn: { supplier: "supplier" } },
		{ anchor: "d-vehicle", kind: "plate", ids: { vehicle_no: "d-vehicle" } },
		// SK 26-Oct: every photo form is checked the ERPNext way before submit, editable, with suggestions
		{ anchor: "ex-amt", kind: "expense", ids: { expense_type: "ex-type", amount: "ex-amt", expense_date: "ex-date" } },
		{ anchor: "pv-amt", kind: "voucher", ids: { spent_on: "pv-text", amount: "pv-amt", account: "pv-exp" } },
		{ anchor: "q-rate", kind: "quote", ids: { supplier: "q-sup", item: "q-item", rate: "q-rate" }, learn: { supplier: "supplier", item: "item" } },
		{ anchor: "r-billno", kind: "receipt", ids: () => Object.fromEntries([["bill_no", "r-billno"], ...((S.po && S.po.items) || []).map((_r, k) => [`qty_${k}`, "r-q" + k])]),
			extra: () => ({ po: S.po && S.po.name, text: root._ocrText || "" }) },
		{ anchor: "r-reason", kind: "receive", ids: { supplier: "r-sup", item: "r-item", qty: "r-qty", reason: "r-reason" }, learn: { supplier: "supplier", item: "item" } },
	];
	const checkSpec = () => CHECKS.find((c) => document.getElementById(c.anchor));
	let checkTimer = null;
	async function runCheck() {
		const spec = checkSpec();
		if (!spec) return;
		const ids = typeof spec.ids === "function" ? spec.ids() : spec.ids;
		const values = {};
		Object.entries(ids).forEach(([k, id]) => { values[k] = val(id); });
		if (!Object.values(values).some(Boolean)) return;
		if (spec.extra) Object.assign(values, spec.extra());
		const d = await call("photo_check", { kind: spec.kind, values: JSON.stringify(values) }).catch(() => null);
		if (!d || !checkSpec()) return;
		let box = document.getElementById("chk-box");
		if (!box) {
			box = document.createElement("section");
			box.id = "chk-box";
			box.className = "sk-chkbox";
			const save = root.querySelector("main .sk-btn.ok, main .sk-btn.go");
			if (save) save.before(box); else root.querySelector("main").appendChild(box);
		}
		const icon = { green: "✓", amber: "⚠", red: "✗" };
		box.innerHTML = `<h3 class="sk-h">🔍 ${t("check_before")}</h3>${d.rows.map((r) => `<div class="sk-chk ${r.state}">
			<div class="sk-row"><b>${icon[r.state]}</b><span class="sk-grow">${esc(r.label)}: <b>${esc(r.value == null ? "" : r.value)}</b></span><small class="sk-muted">${esc(r.field)}</small></div>
			${r.note ? `<div class="sk-item-meta">${esc(r.note)}</div>` : ""}
			${(r.options || []).length ? `<div class="sk-row sk-wrap">${r.options.map((o) => `<button type="button" class="sk-chip" data-apply="${esc(ids[r.field] || "")}" data-val="${esc(o)}" data-learn="${esc((spec.learn || {})[r.field] || "")}">${esc(o)}</button>`).join("")}</div>` : ""}
			</div>`).join("")}${d.red ? `<p class="sk-note bad">${t("check_red")}</p>` : `<p class="sk-note">${t("check_ok")}</p>`}`;
	}
	root.addEventListener("change", (ev) => {
		const spec = checkSpec();
		if (spec && Object.values(typeof spec.ids === "function" ? spec.ids() : spec.ids).includes(ev.target.id)) { clearTimeout(checkTimer); checkTimer = setTimeout(runCheck, 300); }
	});
	// Bill / GST certificate photo: read it on the phone and fill the empty boxes, then check (free reader)
	async function readPaper(inp) {
		const f = inp.files[0];
		if (!f || !f.type.startsWith("image/")) return;
		const map = { "ns-photo": (d) => ({ "ns-name": d.organization, "ns-gstin": d.invoice && d.invoice.gstin, "ns-mobile": d.mobile_no }),
			"b-photo": (d) => ({ "b-no": d.invoice && d.invoice.number, "b-amt": d.invoice && d.invoice.total, "b-sup": d.organization }),
			"ex-photo": (d) => ({ "ex-amt": d.invoice && d.invoice.total, "ex-date": d.invoice && /^\d{4}-\d{2}-\d{2}$/.test(d.invoice.date || "") ? d.invoice.date : null }),
			"pv-photo": (d) => ({ "pv-amt": d.invoice && d.invoice.total, "pv-text": d.organization }),
			"q-photo": (d) => ({ "q-sup": d.organization }),
			"mk-card": (d) => ({ "mk-name": d.first_name, "mk-org": d.organization, "mk-mobile": d.mobile_no, "mk-email": d.email }),
			"nj-photo1": joinerFill, "nj-photo2": joinerFill,
			"r-challan": (d) => { root._ocrText = d.text || ""; return { "r-sup": d.organization, "r-billno": d.invoice && d.invoice.number }; } };
		if (!map[inp.id]) return;
		try {
			const d = await readOnPhone(f, () => {});
			const gst = (d.invoice && d.invoice.gstin) || ((d.requirement || "").match(/\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/) || [])[0];
			if (gst) d.invoice = { ...(d.invoice || {}), gstin: gst };
			Object.entries(map[inp.id](d)).forEach(([id, v]) => { const el = document.getElementById(id); if (el && v && !el.value) { el.value = v; markRead(el, v, d.words); } });
			runCheck();
		} catch (e) { /* reading is a help only; the person can type */ }
	}
	// SK 27-Oct point 12: "handwriting can be poor, hence show the user before submitting, with a correction option;
	// after validation submit". Every box filled from a photo is marked (amber = check it, red = the phone was unsure);
	// the first tap on the form's green button only shows what to check, the second ("Checked, submit") saves.
	function markRead(el, value, words) {
		const toks = String(value).toLowerCase().split(/\s+/).filter(Boolean);
		const confs = (words || []).filter((w) => toks.includes(String(w.text).toLowerCase().replace(/[^\w@.\-\/]/g, ""))).map((w) => w.conf);
		const low = !confs.length || Math.min(...confs) < 70;
		el.classList.add("sk-fromphoto");
		el.classList.toggle("sk-lowconf", low);
		el.dataset.read = "1";
	}
	root.addEventListener("input", (ev) => {
		const el = ev.target;
		if (el.dataset && el.dataset.read) el.classList.remove("sk-fromphoto", "sk-lowconf");  // corrected by hand
	});
	document.addEventListener("click", (ev) => {
		const btn = ev.target.closest(".sk-btn.ok, .sk-btn.go");
		if (!btn || !root.contains(btn) || btn.dataset.checked || btn.dataset.go) return;
		const form = btn.closest("main, .sk-sheet, .sk-form") || root;
		const marked = [...form.querySelectorAll("[data-read]")];
		if (!marked.length) return;
		ev.preventDefault(); ev.stopImmediatePropagation();
		btn.dataset.checked = "1";
		btn.dataset.label = btn.innerHTML;
		btn.innerHTML = `✔ ${t("checked_submit")}`;
		marked.forEach((el) => el.removeAttribute("data-read"));
		const first = form.querySelector(".sk-lowconf") || form.querySelector(".sk-fromphoto");
		if (first) { first.scrollIntoView({ block: "center" }); first.focus(); }
		toast(t("check_marked"), true);
	}, true);

	// Proof photos: where it goes, and a warning if it is too dark or blurred to read later
	const RECORD_OF = { service_jobs: "Purchase Order (service)", receive: "Purchase Receipt (draft)", issue: "Stock Entry", dispatch: "Delivery Note", stock_count: "Stock Reconciliation",
		new_item: "Item", job_cards: "Job Card", my_jobs: "Job Card", progress_photos: "Work Order", non_conformance: "Non Conformance", my_fixes: "Non Conformance",
		inspect: "Quality Inspection", final_check: "Quality Inspection", dsi: "SK DSI Entry", problem: "SK Work Log", day_report: "SK Day Report",
		detail: "CRM note / file", new_lead: "CRM Lead", complaints: "Issue (complaint)", bills: "Purchase Invoice (draft)", suppliers: "Supplier",
		to_collect: "Payment Entry (draft)", to_pay: "Payment Entry (draft)", expenses: "Journal Entry (draft)", my_day: "Employee Checkin (selfie)",
		leave_expense: "Expense Claim" };
	async function photoQuality(file) {
		const img = await createImageBitmap(file);
		const c = document.createElement("canvas");
		c.width = 64; c.height = Math.max(1, Math.round(64 * img.height / img.width));
		const g = c.getContext("2d");
		g.drawImage(img, 0, 0, c.width, c.height);
		const px = g.getImageData(0, 0, c.width, c.height).data;
		const lum = [];
		for (let i = 0; i < px.length; i += 4) lum.push(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
		const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
		let edge = 0;
		for (let i = 1; i < lum.length; i++) edge += Math.abs(lum[i] - lum[i - 1]);
		edge /= lum.length;
		return mean < 45 ? "dark" : edge < 4 ? "blur" : "";
	}
	async function photoNote(inp) {
		const pv = document.getElementById(inp.id + "-pv");
		const f = inp.files[0];
		if (!pv || !f) return;
		const to = RECORD_OF[state.view];
		let warn = "";
		if (f.type.startsWith("image/")) { try { warn = await photoQuality(f); } catch (e) { warn = ""; } }
		const div = document.createElement("div");
		div.className = "sk-item-meta";
		div.innerHTML = [to ? `➜ ${t("goes_to")}: <b>${esc(to)}</b>` : "", warn ? `<span class="sk-amber">⚠ ${t("photo_" + warn)}</span>` : ""].filter(Boolean).join(" · ");
		if (div.innerHTML) pv.appendChild(div);
		readPaper(inp);
	}

	// Training: 1) My function (e.g. Sales Manual lessons) 2) App usage 3) customer FAQ; managers also see their team
	let lessons = [], trainTab = "My function";
	let faqQuery = "";
	async function renderTraining() {
		const mr = state.lang === "Marathi";
		const tabs = [["My function", t("my_function")], ["App usage", t("app_usage")], ["FAQ", t("faq")]];
		if (hasTeam()) tabs.push(["Team", t("team")]);
		const bar = `<div class="cal-tabs">${tabs.map(([k, l]) => `<button class="${trainTab === k ? "on" : ""}" data-train="${k}">${l}</button>`).join("")}</div>`;
		let body = "";
		if (trainTab === "FAQ") {
			// point 7: FAQ of each of my functions, search by voice, "Ask a question" to the function owner
			const d = await call("training_faq", faqQuery ? { q: faqQuery } : {});
			S.faqAsk = d.to_answer;
			body = `<div class="sk-input-row sk-gap"><input id="faq-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(faqQuery)}">${micBox("faq-q")}</div>
				${d.to_answer.length ? `<h3 class="sk-h">❓ ${t("faq_to_answer")}</h3><ul class="sk-list">${d.to_answer.map((a, i) => `<li class="sk-item k-amber"><button class="sk-fu-main" data-act="faq-answer" data-i="${i}">
					<div class="sk-item-title">${esc(a.question)}</div><div class="sk-item-meta">${esc(a.by)}</div></button></li>`).join("")}</ul>` : ""}
				${libraryList(d.rows)}
				<button class="sk-btn go wide" data-act="faq-ask">❓ ${t("faq_ask")}</button>`;
		} else if (trainTab === "Team") {
			const d = await call("team_training");
			body = `<ul class="sk-list">${d.people.map((p) => `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${esc(p.full_name)}</div>
				<div class="sk-bar"><div style="width:${p.total ? Math.round((100 * p.done) / p.total) : 0}%"></div></div>
				<div class="sk-item-meta">${p.done} / ${p.total} ${t("lessons_done")}</div></div></li>`).join("") || `<li class="sk-empty">${t("none")}</li>`}</ul>`;
		} else {
			lessons = await call("training_lessons");
			const rows = lessons.filter((l) => l.lesson_type === trainTab);
			const done = rows.filter((l) => l.done).length;
			body = `<div class="sk-item-meta">${done} / ${rows.length} ${t("lessons_done")}</div><ul class="sk-list">${rows.map((l) => `<li class="sk-item"><button class="sk-fu-main" data-lesson="${esc(l.name)}">
				<div class="sk-item-title">${l.done ? "✅" : "🎓"} ${esc((mr && l.title_marathi) || l.title)}</div>
				<div class="sk-item-meta">${esc(l.topic || "")} · ${esc(l.minutes || 2)} ${t("min")}${l.score ? " · " + esc(l.score) : ""}</div></button></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>`;
		}
		root.innerHTML = header(t("training")) + `<main>${bar}${body}</main>`;
	}

	async function renderLesson(name) {
		navPush("lesson", { lesson: name }); // SK 29-Oct: Back from a lesson returns to the list
		const l = await call("training_lesson", { name });
		const mr = state.lang === "Marathi";
		state.view = "lesson";
		const video = l.video_url ? `<a class="sk-btn wide" href="${esc(l.video_url)}" target="_blank">▶ Video</a>` : "";
		const pages = l.pages_url ? `<a class="sk-btn wide" href="${esc(l.pages_url)}" target="_blank">📖 ${t("read_pages")}</a>` : "";
		const qs = (l.questions || []).map((q, i) => `<div class="sk-q"><div class="sk-item-title">${i + 1}. ${esc(q.question)}</div>
			<div class="sk-chips">${q.choices.map((c, j) => `<button class="sk-chip" data-q="${i}" data-choice="${j + 1}">${esc(c)}</button>`).join("")}</div></div>`).join("");
		const finish = l.questions && l.questions.length
			? `<h3 class="sk-h">✍️ ${t("check")}</h3>${qs}<button class="sk-btn ok wide" data-act="lesson-done" data-lesson="${esc(l.name)}" data-n="${l.questions.length}">✓ ${t("check_answers")}</button>`
			: `<button class="sk-btn ok wide" data-act="lesson-done" data-lesson="${esc(l.name)}">✓ ${t("lesson_done")}</button>`;
		// lesson HTML is written by HR / managers in ERPNext (SK Training Lesson)
		root.innerHTML = header((mr && l.title_marathi) || l.title) + `<main><div class="sk-lesson">${(mr && l.content_marathi) || l.content || ""}</div>${pages}${video}
			${l.done ? `<div class="sk-answered">✅ ${t("done_tick")}</div>` : ""}${finish}
			<button class="sk-btn wide" data-go="training">‹ ${t("training")}</button></main>`;
	}

	// ---------- Day Report ----------
	function factChips(c) {
		const keys = ["cards_done", "calls_made", "talk_minutes", "missed_calls", "notes_added", "leads_created", "work_entries"];
		return `<div class="sk-facts">${keys.map((k) => `<div><b>${esc(c[k] || 0)}</b><span>${t(k)}</span></div>`).join("")}
			<div><b>${c.dsi_done ? "✓" : "✗"}</b><span>${t("dsi_done")}</span></div><div><b>${esc(c.kpi_score || 0)}%</b><span>${t("kpi_score")}</span></div></div>`;
	}

	// SK 27-Oct point 11: the day's sales activities from SK's sheet, each against its daily target; counts ERPNext has
	// fill by themselves (calls by lead step, quotations), the rest is one tap
	const isSales = () => (state.home.functions || []).some((f) => f === "Sales" || f === "Marketing");
	function activitiesHtml(a) {
		if (!a) return "";
		const mr = state.lang === "Marathi";
		return `<h3 class="sk-h">🎯 ${t("act_title")} · <b class="${a.hit === a.total ? "sk-ok" : "sk-due"}">${a.hit}/${a.total}</b></h3>
			<ul class="sk-list sk-acts">${a.rows.map((r) => `<li class="sk-item k-${r.c === "green" ? "g" : r.c === "amber" ? "a" : "r"}"><div class="sk-grow">
				<div class="sk-item-title">${esc(mr ? r.label_mr : r.label)}</div>
				<div class="sk-item-meta"><b>${r.done}</b> / ${r.target}${r.auto ? ` · ${r.auto} ${t("act_auto")}` : ""}</div></div>
				<button class="sk-chip" data-acttap="${r.key}" data-step="-1" ${r.tap ? "" : "disabled"}>−</button><button class="sk-chip on" data-acttap="${r.key}" data-step="1">＋</button></li>`).join("")}</ul>`;
	}
	document.addEventListener("click", async (ev) => {
		const b = ev.target.closest("[data-acttap]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		b.disabled = true;
		const a = await call("activity_tap", { key: b.dataset.acttap, step: b.dataset.step }, true);
		const box = root.querySelector(".sk-actbox");
		if (box) box.innerHTML = activitiesHtml(a);
	}, true);
	async function renderActivities() {
		const a = await call("activity_today");
		root.innerHTML = header(t("activities")) + `<main><div class="sk-actbox">${activitiesHtml(a)}</div>
			<h3 class="sk-h">📞 ${t("call_list")}</h3><p class="sk-note">${t("call_list_why")}</p>
			<input id="cl-file" type="file" accept=".csv,.xlsx,.xls,text/csv" class="sk-file">
			<button class="sk-btn go wide" data-act="call-list-up">⬆ ${t("call_list_up")}</button></main>`;
	}
	async function renderDayReport() {
		const [d, hist, acts] = await Promise.all([call("my_day_report"), call("my_day_reports", { days: 14 }), isSales() ? call("activity_today").catch(() => null) : null]);
		const r = d.report || {};
		const c = d.captured;
		root.innerHTML = header(t("day_report")) + `<main class="sk-form">
			${r.submitted_on ? `<div class="sk-answered">✓ ${t("report_sent")} · ${when(r.submitted_on)}</div>` : ""}
			${acts ? `<div class="sk-actbox">${activitiesHtml(acts)}</div>` : ""}
			<h3 class="sk-h">${t("captured")}</h3>${factChips(c)}
			${c.auto_summary ? `<pre class="sk-pre">${esc(c.auto_summary)}</pre>` : ""}
			${formField("f-done", t("report_q"), true)}${formField("f-prob", t("problems_q"), true)}${formField("f-plan", t("plan_q"), true)}${photoField()}
			<button class="sk-btn ok wide" data-act="save-report">${t("send_report")}</button>
			<h3 class="sk-h">${t("history")}</h3><ul class="sk-list">${hist.map((h) => `<li class="sk-item"><div><div class="sk-item-title">${esc(h.date)} ${h.on_time ? "· " + t("on_time") : "· " + t("late")}</div>
				<div>${esc(h.work_done)}</div>${h.manager_rating || h.manager_comment ? `<div class="sk-item-meta">⭐ ${esc(h.manager_rating || "")} ${esc(h.manager_comment || "")}</div>` : ""}</div></li>`).join("")}</ul></main>`;
		document.getElementById("f-done").value = r.work_done || "";
		document.getElementById("f-prob").value = r.problems || "";
		document.getElementById("f-plan").value = r.plan_tomorrow || "";
	}

	let teamDay = null, teamTab = "reports";
	const tabs480 = () => `<div class="cal-tabs">${["reports", "time"].map((k) => `<button class="${teamTab === k ? "on" : ""}" data-act="tr-tab" data-tab="${k}">${t("tr_" + k)}</button>`).join("")}</div>`;
	// SK 8-Dec: Team Reports → Time: name first, thumb in / out, minutes / 480, score, top gap, AI action; tap for the day's records
	async function renderTeamTime() {
		const d = await call("team_day_time", teamDay ? { day: teamDay } : {});
		const presence = d.scope === "presence";
		const hhmm = (s) => (s ? String(s).slice(11, 16) : "—");
		const rows = d.people.map((p) => `<li class="sk-item sk-t480 ${p.pct < 50 ? "k-lead_new" : ""}"><button class="sk-fu-main" data-act="t480-person" data-user="${esc(p.user)}">
			<div class="sk-item-title"><span class="sk-owner">${esc(p.full_name)}</span> · ${p.minutes} / ${p.of} ${t("min")}${presence ? "" : ` · ${t("t480_score")} <b class="c-${p.c}">${p.score}</b>`}</div>
			<div class="sk-item-meta">${esc(p.function || "")} · ${t("t480_thumb")} ${hhmm(p.thumb_in)}–${hhmm(p.thumb_out)}${presence ? "" : ` · ${t("t480_plan_short")} ${p.plan_done}/${p.plan_total}`}</div>
			${!presence && p.gap ? `<div class="sk-item-meta">${t("t480_gap")}: ${esc(p.gap)}</div>` : ""}${!presence && p.ai ? `<div class="sk-note">🤖 ${esc(p.ai)}</div>` : ""}</button>
			<div class="sk-t480-more" id="t480-${esc(p.user.replace(/[^a-z0-9]/gi, "_"))}"></div></li>`).join("");
		const line = d.trend.some((x) => x.v != null) ? trendSvg({ points: d.trend, target: 480, unit: "" }) : "";
		return `<div class="sk-score"><input type="date" id="f-day" class="sk-date" value="${esc(d.date)}"><div class="sk-score-num">${d.under} / ${d.total}</div><div>${t("t480_under")}</div></div>
			${presence ? `<p class="sk-note">${t("t480_presence")}</p>` : ""}<h3 class="sk-h">${t("t480_trend")}</h3>${line || `<p class="sk-item-meta">${t("t480_none")}</p>`}
			<ul class="sk-list">${rows || `<li class="sk-empty">${t("none")}</li>`}</ul>`;
	}
	async function personTime(user) {
		const box = document.getElementById("t480-" + user.replace(/[^a-z0-9]/gi, "_"));
		if (!box) return;
		if (box.innerHTML) { box.innerHTML = ""; return; }
		const d = await call("time_day_detail", { user, ...(teamDay ? { day: teamDay } : {}) });
		const move = (x) => d.can_move && !x.done && !x.moved_to && d.members.length ? `<select class="sk-select sk-t480-mv" data-row="${esc(x.row)}"><option value="">⇄ ${t("t480_move")}</option>
			${d.members.map((m) => `<option value="${esc(m.user)}">${esc(m.full_name)} · ${m.free} ${t("t480_free")}</option>`).join("")}</select>` : "";
		box.innerHTML = `<h4 class="sk-h">${t("t480_my_trend")}</h4>${d.trend.some((x) => x.v != null) ? trendSvg({ points: d.trend, target: 480, unit: "" }) : ""}
			${d.rows.length ? `<h4 class="sk-h">${t("t480_records")}</h4><ul class="sk-list">${d.rows.map((r) => `<li class="sk-item"><div class="sk-grow">${esc(MR480(r))} × ${r.count} · <b>${r.minutes} ${t("min")}</b>
				${r.example ? `<div class="sk-item-meta">${esc(r.example)}</div>` : ""}</div></li>`).join("")}</ul>` : ""}
			${d.plan.length ? `<h4 class="sk-h">${t("t480_plan")}</h4><ul class="sk-list sk-p480s">${d.plan.map((x) => planRow480(x).replace("</li>", (x.moved_to ? `<small>${t("t480_moved")} ✓</small>` : move(x)) + "</li>")).join("")}</ul>` : ""}`;
		box.querySelectorAll(".sk-t480-mv").forEach((sel) => sel.addEventListener("change", async () => {
			if (!sel.value) return;
			await call("time_move_item", { row: sel.dataset.row, to_user: sel.value }, true);
			toast(t("saved"));
			box.innerHTML = "";
			personTime(user);
		}));
	}
	const dsiMonth = (p) => `${p.dsi_month || 0} / ${Math.round(p.dsi_target || 26)} ${t("dsi_this_month")}`;
	async function renderTeamReports() {
		if (teamTab === "time") {
			root.innerHTML = header(t("team_reports")) + `<main>${tabs480()}${await renderTeamTime()}</main>`;
			document.getElementById("f-day").addEventListener("change", (e) => { teamDay = e.target.value; go("team_reports"); });
			return;
		}
		const d = await call("team_day_reports", teamDay ? { day: teamDay } : {});
		if (!d.total && teamTab === "reports" && !renderTeamReports.seen) { renderTeamReports.seen = 1; teamTab = "time"; return renderTeamReports(); }  // HR presence: no team of their own
		const ratings = opts("rating", ["Good", "OK", "Needs improvement"]);
		const people = d.people.map((p) => {
			const r = p.report;
			if (!r) return `<li class="sk-item k-lead_new"><div><div class="sk-item-title">${esc(p.full_name)}</div><div class="sk-item-meta">${esc(p.function || "")} · ❌ ${t("not_sent")} · 💡 ${dsiMonth(p)}</div></div></li>`;
			return `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${esc(p.full_name)} · ${r.on_time ? "✅ " + t("on_time") : "⏰ " + t("late")}</div>
				<div class="sk-item-meta">${esc(p.function || "")} · ${when(r.submitted_on)} · 💡 ${dsiMonth(p)}</div>
				${factChips(r)}<div>${esc(r.work_done)}</div>
				${r.problems ? `<div class="sk-prob">⚠ ${esc(r.problems)}</div>` : ""}
				${r.plan_tomorrow ? `<div class="sk-item-meta">${t("plan_q")}: ${esc(r.plan_tomorrow)}</div>` : ""}
				${r.photo ? `<a href="${esc(r.photo)}" target="_blank">📷 ${t("photo")}</a>` : ""}
				<div class="sk-chips sk-gap">${ratings.map((x) => `<button class="sk-chip ${r.manager_rating === x ? "on" : ""}" data-rate="${esc(r.name)}" data-rating="${x}">${x}</button>`).join("")}</div>
				<div class="sk-input-row"><input id="c-${esc(r.name)}" placeholder="${t("comment")}" value="${esc(r.manager_comment || "")}">${micBox("c-" + r.name)}</div>
				<button class="sk-btn wide" data-act="save-review" data-report="${esc(r.name)}">${t("save_review")}</button></div></li>`;
		}).join("");
		root.innerHTML = header(t("team_reports")) + `<main>${tabs480()}<div class="sk-score"><input type="date" id="f-day" class="sk-date" value="${esc(d.date)}"><div class="sk-score-num">${d.sent} / ${d.total}</div><div>${t("sent_of")}</div></div>
			<ul class="sk-list">${people || `<li class="sk-empty">${t("none")}</li>`}</ul></main>`;
		document.getElementById("f-day").addEventListener("change", (e) => { teamDay = e.target.value; go("team_reports"); });
	}

	// ---------- Calendars: Today / My Week / My Month ----------
	let calTab = "today", calDay = null, calMonth = null;
	const hm = (s) => (s ? String(s).slice(11, 16) : "");
	const lakh = (v) => "₹" + (Number(v || 0) / 100000).toFixed(1) + " L";
	const KIND_CLS = { lead_new: "red", send_file: "red", day_report: "red", dsi: "green", lunch: "grey", event: "yel" };

	function calTabs() {
		return `<div class="cal-tabs">${["today", "week", "month"].map((k) => `<button class="${calTab === k ? "on" : ""}" data-cal="${k}">${t("cal_" + k)}</button>`).join("")}</div>`;
	}

	function evRow(x) {
		const it = x.item || x;
		let open = "";
		if (it.kind === "send_file") open = `data-open="${esc(it.ref_doctype)}" data-name="${esc(it.ref_name)}"`;
		else if ((it.doctype === "CRM Lead" || it.doctype === "CRM Deal") && it.name) open = `data-open="${esc(it.doctype)}" data-name="${esc(it.name)}"`;
		else if (it.kind === "day_report") open = `data-go="day_report"`;
		else if (it.kind === "dsi") open = `data-go="dsi"`;
		return `<button class="ev ${KIND_CLS[x.kind || it.kind] || ""}" ${open}>${esc(x.title || it.title)}<small>${esc((it.kind || x.kind || "").replace("_", " "))}${it.minutes ? " · " + esc(it.minutes) + " " + t("min") : ""}</small></button>`;
	}

	async function renderCalToday() {
		const d = await call("cal_today");
		const now = hm(d.now);
		let html = d.all_day.map((x) => `<span class="chip2 navy">${esc(x)}</span>`).join("");
		if (d.done.length) html += `<h3 class="sk-h">✓ ${t("done_today")}</h3>` + d.done.map((x) => `<div class="slot"><div class="t">${hm(x.time)}</div><div class="ev green">${esc(x.title)}</div></div>`).join("");
		html += `<h3 class="sk-h">${t("plan")}</h3><div class="now">${t("now_word")} ${now}</div>`;
		html += d.slots.map((x) => `<div class="slot"><div class="t">${hm(x.start)}</div>${evRow(x)}</div>`).join("") || `<div class="sk-empty">${t("nothing")}</div>`;
		if (d.later.length) html += `<h3 class="sk-h">${d.now.slice(11, 16) >= String(d.work_end).slice(0, 5) ? t("tomorrow") : t("later")}</h3>` + d.later.map((x) => `<div class="slot"><div class="t"></div>${evRow(x)}</div>`).join("");
		return html;
	}

	async function renderCalWeek() {
		const d = await call("cal_week", calDay ? { day: calDay } : {});
		root._week = d.days;
		let html = `<div class="sk-score sk-cal-head"><button class="sk-nav" data-week="${esc(d.start)}" data-step="-7">‹</button>
			<div><div>${t("week")} ${d.week_no} · ${esc(d.start.slice(8))}/${esc(d.start.slice(5, 7))} – ${esc(d.end.slice(8))}/${esc(d.end.slice(5, 7))}</div>
			<small>${d.orders_target ? `${t("orders")} ${lakh(d.orders)} / ${lakh(d.orders_target)} · ` : ""}${d.open_items} ${t("open_items")}</small></div>
			<button class="sk-nav" data-week="${esc(d.start)}" data-step="7">›</button></div>`;
		html += d.days.map((x) => {
			const chips = x.company.map((c) => `<span class="chip2 navy">${esc(c)}</span>`).join("") +
				x.events.map((e) => `<span class="chip2 yel">${e.time ? esc(e.time) + " " : ""}${esc(e.title)}</span>`).join("") +
				(x.orders ? `<span class="chip2 green">${t("order")} ${lakh(x.orders)}</span>` : "") + (x.dsi ? `<span class="chip2 green">DSI ✓</span>` : "") +
				(x.routine || []).map((r) => `<span class="chip2 navy">🔁 ${r.at ? esc(r.at) + " " : ""}${esc(r.title)}</span>`).join("") +
				x.due.map((i) => `<span class="chip2 ${i.overdue ? "red" : ""}"><button class="sk-link" ${(i.doctype === "CRM Lead" || i.doctype === "CRM Deal") ? `data-open="${esc(i.doctype)}" data-name="${esc(i.name)}"` : ""}>${i.overdue ? "⚠ " : ""}${i.moved ? "↪ " : ""}${esc(i.title)}</button>
					<button class="sk-link" data-move="${esc(i.key)}" data-title="${esc(i.title)}" title="${t("move_to")}">⇄</button></span>`).join("");
			const h = (m) => `${Math.floor(m / 60)}h${m % 60 ? " " + pad2(m % 60) : ""}`;
			const load = x.capacity ? `<span class="sk-item-meta ${x.over ? "sk-amber" : ""}">${t("load")} ${h(x.load)} / ${h(x.capacity)}</span>` : "";
			return `<div class="day ${x.today ? "today" : ""} ${x.working ? "" : "off"} ${x.over ? "over" : ""}"><h4><span>${t("d_" + x.day)} ${esc(x.date.slice(8))}</span><span class="sk-item-meta">${x.due.length} ${t("open_items")}</span>${load}</h4>${chips || `<span class="sk-item-meta">—</span>`}</div>`;
		}).join("");
		return html;
	}

	function moveSheet(key, title) {
		const days = (root._week || []).filter((x) => x.working && x.capacity);
		sheet(`<h3 class="sk-h">⇄ ${t("move_to")}</h3><p class="sk-note">${esc(title)}</p>
			<div class="sk-row sk-wrap">${days.map((x) => `<button class="sk-chip" data-moveday="${esc(x.date)}" data-key="${esc(key)}">${t("d_" + x.day)} ${esc(x.date.slice(8))}</button>`).join("")}
			<button class="sk-chip" data-moveday="" data-key="${esc(key)}">↺</button></div>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	async function renderCalMonth() {
		const d = await call("cal_month", calMonth || {});
		let html = `<div class="sk-score sk-cal-head"><button class="sk-nav" data-month="${d.year}-${d.month}" data-step="-1">‹</button>
			<div><div>${esc(d.label)}</div><small>${t("score")} ${d.score}%${d.orders_target ? ` · ${t("orders")} ${lakh(d.orders)} / ${lakh(d.orders_target)}` : ""} · ${d.dsi} DSI</small></div>
			<button class="sk-nav" data-month="${d.year}-${d.month}" data-step="1">›</button></div><div class="grid">`;
		html += ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => `<div class="h">${t("d_" + w)}</div>`).join("");
		html += '<div class="cell off"></div>'.repeat(d.days[0].weekday);
		html += d.days.map((x) => `<button class="cell ${x.today ? "today" : ""}" data-calday="${esc(x.date)}"><b>${x.day}</b>
			${x.company.map((c) => `<span class="dot m">${esc(c)}</span>`).join("")}${x.events.map((e) => `<span class="dot y">${esc(e)}</span>`).join("")}
			${x.orders ? `<span class="dot g">${lakh(x.orders)}</span>` : ""}${x.due ? `<span class="dot ${x.overdue ? "r" : "m"}">${x.due} ${t("due")}</span>` : ""}${x.dsi ? `<span class="dot g">DSI</span>` : ""}</button>`).join("");
		html += `</div><div class="legend"><span class="chip2 navy">${t("company_dates")}</span><span class="chip2 green">${t("done_word")}</span><span class="chip2 red">${t("due_overdue")}</span> · ${t("tap_day")}</div>`;
		return html;
	}

	async function renderCalendar() {
		const body = calTab === "week" ? await renderCalWeek() : calTab === "month" ? await renderCalMonth() : await renderCalToday();
		root.innerHTML = header(t("my_day")) + `<main>${calTabs()}${body}</main>`;
	}

	// ---------- shared ----------
	const hasTeam = () => !!(state.home && state.home.home && state.home.home.tiles.includes("team_reports"));
	const pad2 = (n) => String(n).padStart(2, "0");
	const dur = (sec) => `${Math.floor((sec || 0) / 60)}:${pad2((sec || 0) % 60)}`;
	const store = { get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
		set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: fine */ } } };
	let contacts = null; // the person's open leads / deals, for pickers (loaded once per visit)
	async function myContacts() {
		if (!contacts) contacts = await call("follow_up");
		return contacts;
	}
	function contactSelect(id, selected) {
		return `<label class="sk-field"><span>${t("pick_customer")}</span><select id="${id}" class="sk-select"><option value=""></option>${(contacts || []).map((c) =>
			`<option value="${esc(c.doctype)}|${esc(c.name)}" data-mobile="${esc(c.mobile || "")}" data-email="${esc(c.email || "")}" ${selected === c.name ? "selected" : ""}>${esc(c.title)}${c.person ? " · " + esc(c.person) : ""}</option>`).join("")}</select></label>`;
	}
	const lockedRow = (what) => `<div class="sk-locked">🔒 <b>${esc(what)}</b><br><small>${t("locked")}</small></div>`;

	// ---------- Reminders ----------
	function dueNow() {
		const seen = store.get("sk_rem_seen") || {};
		return ((state.home && state.home.due_reminders) || []).filter((r) => !(seen[r.name + r.at] > Date.now()));
	}
	function reminderBanners() {
		return dueNow().map((r) => `<div class="sk-banner rem">⏰ ${esc(r.title)} <small>${esc(hm(r.at))}</small>
			<div class="sk-row"><button class="sk-chip" data-act="rem-done" data-doctype="${esc(r.doctype)}" data-name="${esc(r.name)}">✓ ${t("done")}</button>
			<button class="sk-chip" data-act="rem-snooze" data-key="${esc(r.name + r.at)}">⏱ ${t("snooze")}</button>
			${r.ref_doctype ? `<button class="sk-chip" data-open="${esc(r.ref_doctype)}" data-name="${esc(r.ref_name)}">›</button>` : ""}</div></div>`).join("");
	}
	async function reminderSheet(doctype, name) {
		const now = new Date(Date.now() + 60 * 60 * 1000);
		const day = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
		const team = hasTeam() ? await call("my_team").catch(() => []) : [];
		sheet(`<h3 class="sk-h">⏰ ${t("reminder")}</h3>${formField("f-rem", t("what_remind"), true)}
			<div class="sk-two-col"><label class="sk-field"><span>${t("date")}</span><input id="f-remdate" type="date" value="${day}"></label>
			<label class="sk-field"><span>${t("time")}</span><input id="f-remtime" type="time" value="${pad2(now.getHours())}:00"></label></div>
			<label class="sk-field"><span>${t("repeat")}</span><select id="f-remrep" class="sk-select"><option value="">${t("no_repeat")}</option>
				<option value="Daily">${t("daily")}</option><option value="Weekly">${t("weekly")}</option><option value="Monthly">${t("monthly")}</option></select></label>
			${team.length ? `<label class="sk-field"><span>${t("for_whom")}</span><select id="f-remfor" class="sk-select"><option value="">${t("me")}</option>${team.map((p) => `<option value="${esc(p.user)}">${esc(p.full_name)}</option>`).join("")}</select></label>` : ""}
			<button class="sk-btn ok wide" data-act="rem-save" data-doctype="${esc(doctype || "")}" data-name="${esc(name || "")}">⏰ ${t("set_reminder")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	async function renderReminders() {
		const rows = await call("my_reminders", { days: 7 });
		root.innerHTML = header(t("reminders")) + `<main>${reminderBanners()}<button class="sk-btn go wide" data-act="reminder-new">⏰ + ${t("reminder")}</button>
			<h3 class="sk-h">${t("upcoming")}</h3><ul class="sk-list">${rows.map((r) => `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${esc(r.title)}</div>
			<div class="sk-item-meta">${esc(r.at.slice(8, 10))}/${esc(r.at.slice(5, 7))} ${esc(hm(r.at))}${r.repeat ? " · ↻ " + esc(r.repeat) : ""}</div></div>
			${r.ref_doctype ? `<button class="sk-open" data-open="${esc(r.ref_doctype)}" data-name="${esc(r.ref_name)}">›</button>` : ""}
			<button class="sk-open" data-act="rem-done" data-doctype="${esc(r.doctype)}" data-name="${esc(r.name)}">✓</button></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}

	// ---------- Calls: free (phone dialer + log with talk time); recording is Phase 2 ----------
	function talkBox(label, x) {
		return `<div><b>${x.calls}</b><span>${label}: ${t("calls_n")}</span></div><div><b>${x.talked}</b><span>${t("talked")}</span></div><div><b>${dur(x.talk_seconds)}</b><span>${t("talk_time")}</span></div><div><b>${x.missed || 0}</b><span>${t("missed")}</span></div><div><b>${x.whatsapp || 0}</b><span>💬 WhatsApp</span></div><div><b>${x.mails || 0}</b><span>✉️ ${t("mails_n")}</span></div>`;
	}
	async function renderCalls() {
		const [d] = await Promise.all([call("my_calls"), myContacts()]);
		let team = "";
		if (hasTeam()) {
			const tc = await call("team_calls");
			team = `<h3 class="sk-h">👥 ${t("team_talk")}</h3><ul class="sk-list">${tc.people.map((p) => `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${esc(p.full_name)}</div>
				<div class="sk-item-meta">${t("today")}: ${p.day.calls} ${t("calls_n")} · ${dur(p.day.talk_seconds)} · ${p.day.missed || 0} ${t("missed")} · 💬 ${p.day.whatsapp || 0} · ✉️ ${p.day.mails || 0} · ${t("this_week")}: ${p.week.calls} · ${dur(p.week.talk_seconds)} · ${p.week.missed || 0} ${t("missed")}</div></div></li>`).join("") || `<li class="sk-empty">${t("none")}</li>`}</ul>`;
		}
		const rows = d.calls.map((c) => `<li class="sk-item"><button class="sk-fu-main" ${c.reference_doctype ? `data-open="${esc(c.reference_doctype)}" data-name="${esc(c.reference_docname)}"` : ""}>
			<div class="sk-item-title">${c.type === "Incoming" ? "📥" : "📤"} ${esc(c.title)} · ${esc(c.status)}</div>
			<div class="sk-item-meta">${when(c.creation)} · ${t("talk_time")} ${dur(c.duration)}${c.note_text ? " · " + esc(c.note_text) : ""}</div></button></li>`).join("");
		root.innerHTML = header(t("calls")) + `<main>
			<div class="sk-facts">${talkBox(t("today"), d.today)}</div><div class="sk-facts">${talkBox(t("this_week"), d.week)}</div>
			<button class="sk-btn go wide" data-act="call-follow">📞 ${t("follow_up")}</button>
			<button class="sk-btn wide sk-gap" data-act="call-add">➕ ${t("add_call")}</button>
			${team}<h3 class="sk-h">${t("history")}</h3><ul class="sk-list">${rows || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
			${lockedRow(t("rec_locked"))}</main>`;
	}
	function addCallSheet() {
		const outs = (crmOpts && crmOpts.call_outcomes) || ["Talked", "No answer", "Busy", "Missed", "Call back later", "Wrong number"];
		sheet(`<h3 class="sk-h">➕ ${t("add_call")}</h3>
			<div class="sk-input-row"><input id="f-callq" type="search" placeholder="🔎 ${t("search")}" data-filter="f-callwho">${micBox("f-callq")}</div>${contactSelect("f-callwho")}
			<div class="sk-contact sk-two"><button class="sk-chip on" data-dir="Outgoing">📤 ${t("outgoing")}</button><button class="sk-chip" data-dir="Incoming">📥 ${t("incoming")}</button></div>
			<div class="sk-chips">${outs.map((x, i) => `<button class="sk-chip ${i === 0 ? "on" : ""}" data-ptype="${esc(x)}">${esc(x)}</button>`).join("")}</div>
			<label class="sk-field"><span>${t("talk_min")}</span><input id="f-callmin" type="number" autocomplete="off" inputmode="decimal" min="0" step="0.5" value="1"></label>
			${formField("f-callnote", t("note_q"), true)}
			<button class="sk-btn ok wide" data-act="call-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	// ---------- WhatsApp: free (opens WhatsApp); inbox inside the app is Phase 2 ----------
	let waFilter = "", waShown = 60;
	async function renderWhatsApp() {
		const [rows, tpl] = await Promise.all([myContacts(), call("library", { category: "Message Template" })]);
		const q = waFilter.toLowerCase();
		const list = rows.filter((r) => r.mobile && hitQ(q, [r.title, r.person, r.mobile, r.name]));
		const waAll = list.length;
		list.splice(waShown);
		root.innerHTML = header(t("whatsapp")) + `<main>
			<label class="sk-field"><span>🔍 ${t("search")}</span><input id="f-wasearch" value="${esc(waFilter)}"></label>
			<ul class="sk-list">${list.map((r) => `<li class="sk-item"><button class="sk-fu-main" data-open="${esc(r.doctype)}" data-name="${esc(r.name)}">
				<div class="sk-item-title">${esc(r.title)}</div><div class="sk-item-meta">${esc(r.person || "")} · ${esc(r.mobile)}</div></button>
				<button class="sk-cbtn" data-contact="WhatsApp" data-doctype="${esc(r.doctype)}" data-name="${esc(r.name)}" data-mobile="${esc(r.mobile)}">💬</button></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
			${moreBtn(waAll, list.length, "wa")}
			<h3 class="sk-h">${t("any_number")}</h3>
			<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="f-wanum" type="tel"></div></label>
			${formField("f-wamsg", t("message"), true)}
			${tpl.length ? `<div class="sk-chips">${tpl.map((x) => `<button class="sk-chip" data-tpl="${esc(x.name)}">${esc(x.title)}</button>`).join("")}</div>` : ""}
			<button class="sk-btn ok wide" data-act="wa-free">💬 ${t("open_chat")}</button>
			${lockedRow(t("wa_locked"))}</main>`;
		root._tpl = tpl;
		const box = document.getElementById("f-wasearch");
		box.addEventListener("input", () => { waFilter = box.value; waShown = 60; clearTimeout(box._t); box._t = setTimeout(() => go("whatsapp").then(() => { const b = document.getElementById("f-wasearch"); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }), 400); });
	}

	// ---------- Mail: free once the company Email Account is connected in ERPNext ----------
	// point 14: Team mailbox (cabin@ for the sales team, service@ for Aditya, acc@ Accounts, sales@ CEO, info@ HR) and
	// My customers (mails on my own leads / deals). Each team mail shows New → Taken by … → Replied / Lead made.
	let mailTab = "team", mailBox = "", mailQ = "", mailShown = 0;
	// SK 27-Oct: "all mail need to show on respective app": every mail of the person's boxes (Show more, search), a count
	// per box (today, leads, replied, waiting) and one-tap Move to another team
	async function renderMail(again) {
		const team = again && S.tmailData ? S.tmailData : await call("team_mail", { box: mailBox || null, q: mailQ || null }).catch(() => ({ boxes: [], mails: [], counts: [] }));
		S.tmailData = team;
		if (!team.boxes.length) mailTab = "mine";
		const tabs = team.boxes.length ? `<div class="cal-tabs"><button class="${mailTab === "team" ? "on" : ""}" data-mailtab="team">📥 ${t("team_box")}${team.new ? ` (${team.new})` : ""}</button>
			<button class="${mailTab === "mine" ? "on" : ""}" data-mailtab="mine">👤 ${t("my_customers")}</button></div>` : "";
		if (mailTab === "team") {
			S.tmail = team.mails;
			const chip = (m) => `<span class="chip2 ${m.status === "New" || m.status === "Complaint" ? "red" : m.status === "Taken" ? "yel" : "green"}">${t("st_" + m.status)}${m.status === "Taken" && m.taken_by_name ? " · " + esc(m.taken_by_name) : ""}</span>`;
			const boxRow = (team.counts || []).map((c) => `<button class="sk-dec ${c.late ? "bad" : "ok"} ${mailBox === c.box ? "on" : ""}" data-act="mb-box" data-box="${esc(c.box)}">
				<b>${c.waiting}</b><span>${esc(c.box.split("@")[0])}@</span><small>${t("mb_today")} ${c.today} · ${t("mb_leads")} ${c.leads_today} · ${t("mb_replied")} ${c.replied_today}</small></button>`).join("");
			root.innerHTML = header(t("mail")) + `<main>${tabs}
				<p class="sk-note">${t("mb_waiting_help")}</p><div class="sk-decs">${boxRow}</div>
				${mailBox ? `<button class="sk-chip on" data-act="mb-box" data-box="">✕ ${esc(mailBox)}</button>` : ""}
				<div class="sk-input-row sk-gap"><input id="mb-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(mailQ)}"></div>
				<ul class="sk-list">${team.mails.map((m, i) => `<li class="sk-item ${m.status === "New" ? "k-lead_new" : ""}"><button class="sk-fu-main" data-tmail="${i}">
					<div class="sk-item-title">${m.source ? `<span class="chip2 navy">${esc(m.source)}</span> ` : ""}${esc(m.subject || "")}</div>
					<div class="sk-item-meta">${esc(m.sender_full_name || m.sender || "")} · ${when(m.communication_date)}${m.has_attachment ? " · 📎" : ""} · ${chip(m)}${team.boxes.length > 1 ? ` · ${esc(m.box || "")}` : ""}</div>
					<div class="sk-item-meta">${esc(m.preview || "")}</div></button></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
				${team.more ? `<button class="sk-btn wide" data-act="mb-more">${t("show_more")}</button>` : ""}</main>`;
			const inp = root.querySelector("#mb-q");
			inp.addEventListener("input", debounceSearch(() => { mailQ = inp.value; return renderMail(); }, "#mb-q"));
			return;
		}
		const d = await call("my_mail");
		root.innerHTML = header(t("mail")) + `<main>${tabs}${d.ready ? "" : `<div class="sk-locked">✉️ ${t("mail_not_ready")}</div>`}
			<ul class="sk-list">${d.mails.map((m) => `<li class="sk-item"><button class="sk-fu-main" data-open="${esc(m.reference_doctype)}" data-name="${esc(m.reference_name)}">
				<div class="sk-item-title">${m.sent_or_received === "Received" ? "📥" : "📤"} ${esc(m.subject || "")}</div>
				<div class="sk-item-meta">${esc(m.title)} · ${when(m.communication_date)}${m.has_attachment ? " · 📎" : ""}</div>
				<div class="sk-item-meta">${esc(m.preview || "")}</div></button></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}
	async function teamMailSheet(i) {
		const m = S.tmail[i];
		const d = await call("team_mail_read", { comm: m.name });
		S.tmailOpen = d;
		const lead = d.reference_doctype && d.reference_doctype.startsWith("CRM ") && d.reference_name;
		sheet(`<h3 class="sk-h">✉️ ${esc(d.subject || "")}</h3><p class="sk-item-meta">${esc(d.from_name || d.sender || "")} → ${esc(d.box)} · ${esc(d.date.slice(0, 16))}</p>
			<div class="sk-libtext sk-mailtext">${esc(d.text)}</div>
			${d.files.map((f) => `<a class="sk-chip" href="${esc(f.file_url)}" target="_blank">📎 ${esc(f.file_name)}</a>`).join("")}
			<div class="sk-row sk-wrap sk-gap">
				${d.sk_mail_status !== "Taken" || d.sk_taken_by !== state.home.user ? `<button class="sk-chip on" data-act="tm-take" data-comm="${esc(d.name)}">✋ ${t("take")}</button>` : ""}
				${lead ? `<button class="sk-chip" data-open="${esc(d.reference_doctype)}" data-name="${esc(d.reference_name)}">📄 ${t("open_lead")}</button>`
					: `<button class="sk-chip on" data-act="tm-lead" data-comm="${esc(d.name)}">➕ ${t("make_lead_btn")}</button><button class="sk-chip" data-act="tm-notlead" data-comm="${esc(d.name)}">✕ ${t("not_lead")}</button>`}
			</div>
			${d.sk_mail_status === "Complaint" ? `<p class="sk-note bad">⚠ ${t("mb_complaint_help")}</p><button class="sk-btn wide" data-go="complaints">🛠 ${t("complaints")}</button>` : ""}
			${hasTeam() && d.people.length ? `<label class="sk-field"><span>${t("give_to")}</span><select id="tm-give" class="sk-select"><option value=""></option>${d.people.map((p) => `<option value="${esc(p.user)}">${esc(p.full_name || p.user)}</option>`).join("")}</select></label>
				<button class="sk-btn wide" data-act="tm-give" data-comm="${esc(d.name)}">👉 ${t("give_to")}</button>` : ""}
			${(d.move_to || []).length ? `<label class="sk-field"><span>${t("mb_move")}</span><select id="tm-move" class="sk-select"><option value=""></option>${d.move_to.map((b) => `<option>${esc(b)}</option>`).join("")}</select></label>
				<button class="sk-btn wide" data-act="tm-move" data-comm="${esc(d.name)}">↪ ${t("mb_move")}</button>` : ""}
			${formField("tm-reply", t("reply_q"), true)}
			<button class="sk-btn ok wide" data-act="tm-reply" data-comm="${esc(d.name)}">✉️ ${t("reply")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	// CEO live dashboards (point 13): one page per function, live from ERPNext; number → its list → the full record
	let dashMonth = null, dashSeg = "", dashCo = "", dashData = null;
	const shortMoney = (x) => {
		const v = Number(x || 0), a = Math.abs(v);
		return a >= 1e7 ? `Rs ${(v / 1e7).toFixed(2)} Cr` : a >= 1e5 ? `Rs ${(v / 1e5).toFixed(1)} L` : money(v);
	};
	function dashValue(kind, v) {
		if (v == null) return "—";
		return kind === "money" ? shortMoney(v) || "—" : kind === "pct" ? `${v}%` : Number(v).toLocaleString("en-IN");
	}
	function bars(rows) {
		const max = Math.max(1, ...rows.map((r) => Number(r.value || 0)));
		return `<div class="sk-vbars">${rows.map((r) => `<div class="sk-vbar" title="${esc(r.title)}: ${esc(r.value)}"><i style="height:${Math.round(Number(r.value || 0) * 100 / max)}%"></i><small>${esc(r.title)}</small></div>`).join("")}</div>`;
	}
	// SK 26-Oct "need graphical": month-wise line / bar chart, target line, values on the points, FY Apr..Mar
	const CH_COL = { orange: "#f07f22", teal: "#2a9d8f", purple: "#8e5bd6", blue: "#1565c0", green: "#2e7d32", red: "#c62828" };
	function chartSvg(c) {
		const W = 320, H = 150, L = 26, B = 18, T = 10;
		const all = c.series.flatMap((s) => s.values.filter((v) => v != null)).concat(c.target ? [c.target] : []);
		const mx = Math.max(1, ...all) * 1.15, mn = Math.min(0, ...all);
		const n = c.labels.length, X = (i) => L + i * (W - L - 8) / (n - 1), Y = (v) => H - B - (v - mn) / (mx - mn) * (H - B - T);
		let g = "";
		for (let k = 0; k <= 3; k++) { const v = mn + (mx - mn) * k / 3; g += `<line x1="${L}" x2="${W - 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e7ee"/><text x="2" y="${Y(v) + 3}" font-size="8" fill="#889">${mx < 6 ? Math.round(v * 10) / 10 : Math.round(v)}</text>`; }
		if (mn < 0) g += `<line x1="${L}" x2="${W - 4}" y1="${Y(0)}" y2="${Y(0)}" stroke="#99a"/>`;
		c.labels.forEach((l, i) => { g += `<text x="${X(i)}" y="${H - 4}" font-size="8" text-anchor="middle" fill="#667">${esc(l)}</text>`; });
		if (c.target) g += `<line x1="${L}" x2="${W - 4}" y1="${Y(c.target)}" y2="${Y(c.target)}" stroke="#4a90d9" stroke-width="1.5" stroke-dasharray="5 3"/><text x="${W - 6}" y="${Y(c.target) - 3}" font-size="8" text-anchor="end" fill="#4a90d9">${t("target")} ${c.target}</text>`;
		const k = c.series.length;
		c.series.forEach((s, si) => {
			const col = CH_COL[s.c] || s.c;
			if (c.bars) {
				const bw = Math.max(3, (W - L) / n / (k + 1));
				s.values.forEach((v, i) => { if (v == null) return; const x = X(i) - bw * k / 2 + si * bw, y0 = Y(0), y1 = Y(v);
					g += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${bw - 1}" height="${Math.max(1, Math.abs(y0 - y1))}" fill="${v < 0 ? "#e57373" : col}" rx="1"/>`; });
				return;
			}
			const pts = s.values.map((v, i) => (v == null ? null : [X(i), Y(v), v])).filter(Boolean);
			g += `<polyline points="${pts.map((p) => p[0] + "," + p[1]).join(" ")}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
			pts.forEach((p, pi) => { const i = s.values.findIndex((_, j) => X(j) === p[0]); const below = k === 2 && labelSide(c.series.map((x) => x.values), si, i) === "below";
				g += `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${col}"/>${k <= 2 ? `<text x="${p[0]}" y="${below ? p[1] + 10 : p[1] - 5}" font-size="8" text-anchor="middle" fill="${k === 2 ? col : "#333"}">${p[2]}</text>` : ""}`; });
		});
		const legend = c.series.map((s) => `<span style="color:${CH_COL[s.c] || s.c}">●</span> ${esc(s.name)}`).join(" &nbsp;") + (c.target ? ` &nbsp;<span style="color:#4a90d9">┅</span> ${t("target")}` : "");
		return `<svg viewBox="0 0 ${W} ${H}" class="sk-chart" role="img">${g}</svg><small class="sk-chart-leg">${legend}${c.unit === "L" ? " · ₹ L" : ""}</small>`;
	}
	async function renderDash(key) {
		const d = await call("dash_page", { key, ...(dashMonth ? { month: dashMonth } : {}), ...(dashSeg ? { segment: dashSeg } : {}), ...(dashCo ? { company: dashCo } : {}) });
		if (state.view !== "dash_" + key) return;
		dashData = d;
		const title = d.title[state.lang] || d.title.English;
		const m = new Date(d.month);
		const segs = ["machine_shifting", "job_work"].includes(key) ? "" : `<div class="sk-row sk-wrap">${[["", t("seg_all")], ["Cabin", t("seg_cabin")], ["Non-Cabin", t("seg_noncabin")]]
			.map(([k, label]) => `<button class="sk-chip ${dashSeg === k ? "on" : ""}" data-dashseg="${k}">${label}</button>`).join("")}</div>`;
		// SK 28-Oct (Rev 1 point 5): SK Ind Tech / SK Enterprises / Both, once the second company is in ERPNext
		const cos = (d.companies || []).length > 1 ? `<div class="sk-row sk-wrap">${[["", t("co_both")], ...d.companies.map((c) => [c, c.replace(/ (Pvt|Private) .*$/i, "")])]
			.map(([k, label]) => `<button class="sk-chip ${dashCo === k ? "on" : ""}" data-dashco="${esc(k)}">${esc(label)}</button>`).join("")}</div>` : "";
		root.innerHTML = header(title) + `<main class="sk-dash">${cos}
			<div class="sk-row"><button class="sk-chip" data-dashmonth="-1">‹</button><b style="flex:1;text-align:center">${m.toLocaleString(state.lang === "Marathi" ? "mr-IN" : "en-IN", { month: "long", year: "numeric" })}</b><button class="sk-chip" data-dashmonth="1">›</button></div>
			${segs}
			<div class="sk-dash-cards">${d.cards.map((c, i) => {
				const diff = c.prev != null && c.kind === "money" && c.prev ? Math.round((c.value - c.prev) * 100 / Math.abs(c.prev)) : null;
				return `<button class="sk-dash-card ${c.c ? "c-" + c.c : ""} ${c.kind === "series" || c.kind === "chart" ? "wide" : ""}" data-dcard="${i}">
					<span class="sk-dash-label">${esc(c.label)}</span>
					${c.kind === "chart" ? chartSvg(c) : c.kind === "series" ? bars(c.rows || []) : c.kind === "list" ? `<span class="sk-dash-mini">${(c.rows || []).slice(0, 4).map((r) => `${esc(r.title)}: <b>${esc(typeof r.value === "number" && r.value > 9999 ? shortMoney(r.value) : r.value == null ? "" : r.value)}</b>`).join("<br>")}</span>`
						: `<b class="sk-dash-value">${dashValue(c.kind, c.value)}</b>`}
					${c.prev != null ? `<small>${t("vs_last")}: ${dashValue(c.kind, c.prev)}${diff != null ? ` (${diff >= 0 ? "▲" : "▼"} ${Math.abs(diff)}%)` : ""}</small>` : ""}</button>`;
			}).join("")}</div>
			<p class="sk-note">${t("dash_open")} ${t("swipe_hint")} · ${esc(d.refreshed_at)}</p></main>`;
	}
	let dashShown = 60, dashQ = "", dashI = -1;
	function renderDashList(i) {
		const c = dashData.cards[i];
		if (dashI !== i) { dashI = i; dashShown = 60; dashQ = ""; }
		const q = dashQ.toLowerCase();
		const all = (c.rows || []).map((r, j) => [r, j]).filter(([r]) => hitQ(q, [r.title, r.meta, r.name]));
		const rows = all.slice(0, dashShown);
		root.innerHTML = header(c.label) + `<main><button class="sk-btn wide" data-go="${esc(state.view)}">‹ ${esc(dashData.title[state.lang] || dashData.title.English)}</button>
			${(c.rows || []).length > 10 ? `<label class="sk-field"><span>🔍 ${t("search")}</span><input id="dash-q" value="${esc(dashQ)}"></label>` : ""}
			<ul class="sk-list">${rows.map(([r, j]) => `<li class="sk-item ${r.c ? "k-" + r.c : ""}"><button class="sk-fu-main" data-drow="${j}" data-dcardi="${i}">
				<div class="sk-item-title">${r.c === "red" ? "🔴 " : r.c === "amber" ? "🟠 " : r.c === "green" ? "🟢 " : ""}${esc(r.title)}</div>
				<div class="sk-item-meta">${esc(r.meta || "")}</div></button>
				${r.value != null && r.value !== 0 ? `<b>${typeof r.value === "number" && Math.abs(r.value) > 9999 ? shortMoney(r.value) : esc(r.value)}</b>` : ""}</li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>${moreBtn(all.length, rows.length, "dash")}</main>`;
		const inp = root.querySelector("#dash-q");
		if (inp) inp.addEventListener("input", debounceSearch(() => { dashQ = inp.value; dashShown = 60; return renderDashList(i); }, "#dash-q"));
	}
	function openDashRow(i, j) {
		const r = dashData.cards[i].rows[j];
		if (!r.doctype || !r.name) return;
		return openSkRow(r);  // SK 8-Dec: inside SK App (lead / deal screen or the PDF), never /app
	}
	// ---------- SK 8-Dec Sales review: funnel, expected orders and 12 tiles (Rakesh, SK, Rushi's team, each salesperson, Aditya) ----------
	// phone = funnel + pies, PC = 3D arrows + trend lines; never bars. Owner name first in blue. Tap a tile → its list here.
	let srSeg = null, srData = null, srKey = null;
	const SR_COL = ["#1565c0", "#f07f22", "#2a9d8f", "#8e5bd6", "#c62828", "#2e7d32", "#d4a017", "#5a6472", "#e91e63", "#00838f"];
	const srMoney = (v) => (v ? shortMoneyF(v) : "₹0");
	const srOwner = (o) => (o ? `<b style="color:#1565c0">${esc(o)}</b> · ` : "");
	function pieSvg(slices) {
		const tot = slices.reduce((a, s) => a + s[1], 0);
		if (!tot) return `<p class="sk-note">${t("nothing")}</p>`;
		let a0 = -Math.PI / 2, g = "";
		const top = slices.slice(0, 7), rest = slices.slice(7).reduce((a, s) => a + s[1], 0);
		const parts = rest ? [...top, [t("sr_other"), rest]] : top;
		parts.forEach((s, i) => {
			const a1 = a0 + (s[1] / tot) * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
			const p = (a) => `${60 + 52 * Math.cos(a)},${60 + 52 * Math.sin(a)}`;
			g += parts.length === 1 ? `<circle cx="60" cy="60" r="52" fill="${SR_COL[0]}"/>` : `<path d="M60,60 L${p(a0)} A52,52 0 ${big} 1 ${p(a1)} Z" fill="${SR_COL[i % SR_COL.length]}" stroke="#fff" stroke-width="1.5"/>`;
			a0 = a1;
		});
		const leg = parts.map((s, i) => `<span><i style="background:${SR_COL[i % SR_COL.length]}"></i>${esc(s[0])} <b>${s[1]}</b> (${Math.round(s[1] * 100 / tot)}%)</span>`).join("");
		return `<div class="sk-pie"><svg viewBox="0 0 120 120" role="img">${g}<circle cx="60" cy="60" r="24" fill="#fff"/><text x="60" y="65" text-anchor="middle" font-size="15" font-weight="700" fill="#223">${tot}</text></svg><div class="sk-pie-leg">${leg}</div></div>`;
	}
	// line chart for the review: thin lines, only the last value written, a dotted trend line on the first series (no bars)
	function srLine(labels, series, target) {
		const W = isPc() ? 640 : 340, H = isPc() ? 170 : 190, L = 30, B = 18, T = 14, n = labels.length;  // phone: narrower drawing, so the text stays readable
		const all = series.flatMap((s) => s.values).concat(target ? [target] : []);
		const mx = Math.max(1, ...all) * 1.15, X = (i) => L + i * (W - L - 40) / Math.max(1, n - 1), Y = (v) => H - B - (v / mx) * (H - B - T);
		let g = "";
		for (let k = 0; k <= 3; k++) { const v = mx * k / 3; g += `<line x1="${L}" x2="${W - 30}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e7ee"/><text x="2" y="${Y(v) + 4}" font-size="10" fill="#889">${Math.round(v * 10) / 10}</text>`; }
		const step = Math.ceil(n / (isPc() ? 10 : 6));
		labels.forEach((l, i) => { if (i % step === 0 || i === n - 1) g += `<text x="${X(i)}" y="${H - 3}" font-size="10" text-anchor="middle" fill="#667">${esc(l)}</text>`; });
		if (target) g += `<line x1="${L}" x2="${W - 30}" y1="${Y(target)}" y2="${Y(target)}" stroke="#4a90d9" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W - 32}" y="${Y(target) - 4}" font-size="10" text-anchor="end" fill="#4a90d9">${t("sr_normal_s")} ${target}</text>`;
		series.forEach((s, si) => {
			const col = CH_COL[s.c] || s.c, pts = s.values.map((v, i) => [X(i), Y(v), v]);
			g += `<polyline points="${pts.map((p) => p[0] + "," + p[1]).join(" ")}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;
			const lp = pts[pts.length - 1];
			// ISS-06 (horizontal): every dot with its value, on the same steps as the dates below (the last one bold)
			pts.forEach((p, i) => { if (p === lp || !(i % step === 0)) return;
				const below = series.length > 1 && labelSide(series.map((x) => x.values), si, i) === "below";
				g += `<circle cx="${p[0]}" cy="${p[1]}" r="2.8" fill="${col}"/><text x="${p[0]}" y="${below ? p[1] + 12 : p[1] - 5}" font-size="9" text-anchor="middle" fill="${col}">${p[2]}</text>`; });
			if (lp) g += `<circle cx="${lp[0]}" cy="${lp[1]}" r="4" fill="${col}"/><text x="${lp[0] + 6}" y="${lp[1] + (si ? 12 : -4)}" font-size="11" font-weight="700" fill="${col}">${lp[2]}</text>`;
			if (si === 0 && pts.length > 2) {
				const m = pts.length, sx = pts.reduce((a, _, i) => a + i, 0), sy = s.values.reduce((a, v) => a + v, 0), sxx = pts.reduce((a, _, i) => a + i * i, 0), sxy = s.values.reduce((a, v, i) => a + i * v, 0);
				const k = (m * sxy - sx * sy) / ((m * sxx - sx * sx) || 1), b0 = (sy - k * sx) / m;
				g += `<line x1="${X(0)}" y1="${Y(Math.max(0, b0))}" x2="${X(m - 1)}" y2="${Y(Math.max(0, b0 + k * (m - 1)))}" stroke="#8e5bd6" stroke-width="1.6" stroke-dasharray="3 3"/>`;
			}
		});
		const leg = series.map((s) => `<span style="color:${CH_COL[s.c] || s.c}">●</span> ${esc(s.name)}`).join(" &nbsp;") + ` &nbsp;<span style="color:#8e5bd6">┅</span> ${t("k_trend")}`;
		return `<svg viewBox="0 0 ${W} ${H}" class="sk-srline" role="img">${g}</svg><small class="sk-chart-leg">${leg}</small>`;
	}
	function srFunnel(f) {
		const st = f.stages, pc = isPc();
		const cell = (s, i) => {
			const val = s.value != null ? srMoney(s.value) : "";
			const keep = s.keep == null || s.keep > 100 ? "" : `▼ ${s.drop}%`;  // more orders than quotes (repeat orders without a new quote): no drop shown
			return [s, i, val, keep];
		};
		const cells = st.map(cell);
		const body = pc
			? `<div class="sk-flow3d" style="--n:${st.length}">${cells.map(([s, i, val, keep]) => `<button class="sk-ar3 ${["b", "b", "a", "a", "g"][i]}" data-srlist="funnel:${s.key}">${ar3Svg(["b", "b", "a", "a", "g"][i], i === 0)}<b>${s.count}</b><span>${t("sr_f_" + s.key)}</span><em>${val}${val && keep ? " · " : ""}${keep}</em></button>`).join("")}</div>`
			: `<div class="sk-funnel">${cells.map(([s, i, val, keep]) => `<button class="sk-fun" style="width:${100 - i * 13}%;background:${SR_COL[i]}" data-srlist="funnel:${s.key}"><b>${s.count}</b> ${t("sr_f_" + s.key)}${val ? ` · ${val}` : ""}${keep ? `<small>${keep}</small>` : ""}</button>`).join("")}</div>`;
		const dso = f.draft_so && f.draft_so.count ? `<button class="sk-chip" style="border-color:#e07b00;color:#8a5300" data-srlist="funnel:draft_so">🟠 ${t("sr_f_draft_so")} (${f.draft_so.count} · ${srMoney(f.draft_so.value)})</button>` : "";
		return body + dso + `<p class="sk-note">📝 ${f.draft.count} ${t("sr_draft")} (${srMoney(f.draft.value)}) · ${t("sr_l2o")}: <b>${f.lead_to_order ?? "–"}%</b> ${t("sr_since_oct")}, <b>${f.lead_to_order_fy ?? "–"}%</b> ${t("sr_fy")} · ${t("sr_avg")}: <b>${srMoney(f.avg_order)}</b></p>`;
	}
	function srExpected(e) {
		const months = e.months.map((v, i) => `<div class="sk-srbox ${e.thin[i] ? "bad" : "ok"}"><span>${esc(e.month_names[i])}</span><b>${srMoney(v)}</b>${e.thin[i] ? `<small>⚠️ ${t("sr_thin")}</small>` : ""}</div>`).join("");
		const line = isPc() ? srLine(e.month_names, [{ name: `${t("sr_expected")} (₹ L)`, values: e.months.map((v) => Math.round(v / 1e5 * 10) / 10), c: "blue" }],
			Math.round(e.normal / 1e5 * 10) / 10) : pieSvg(Object.entries(e.by_segment).map(([k, v]) => [k, Math.round(v / 1e5 * 10) / 10]));
		return `<div class="sk-srboxes">${months}</div>${line}
			<p class="sk-note">${t("sr_normal")}: <b>${srMoney(e.normal)}</b> · ${t("sr_win")} ${e.win}% · ${t("sr_reach")} ${e.reach}% · <span style="color:#c62828">${e.no_value} ${t("sr_no_value")}</span>
			· ${Object.entries(e.by_segment).map(([k, v]) => `${esc(k)} ${srMoney(v)}`).join(" · ")}</p>`;
	}
	function srTile(x) {
		const head = (k, n) => `<h3 class="sk-h">${t("sr_t_" + k)}${n != null ? ` <small>(${n})</small>` : ""}</h3>`;
		const open = (k) => `data-srlist="${k}"`;
		if (x.kind === "funnel") return `<section class="sk-srt wide">${head("funnel")}${srFunnel(x)}</section>`;
		if (x.kind === "expected") return `<section class="sk-srt wide" ${open("expected")}>${head("expected")}${srExpected(x)}</section>`;
		if (x.kind === "trend") return `<section class="sk-srt wide" ${open(x.key)}>${head(x.key, x.value)}${srLine(x.labels, x.series)}</section>`;
		if (x.kind === "pie") return `<section class="sk-srt" ${open(x.key)}>${head(x.key, x.value)}${pieSvg(x.slices)}${x.money && x.money.length ? `<p class="sk-note">${t("sr_so_value")}: ${x.money.slice(0, 4).map(([k, v]) => `${esc(k)} <b>${srMoney(v)}</b>`).join(" · ")}</p>` : ""}</section>`;
		if (x.kind === "loss") return `<section class="sk-srt" ${open("loss")}>${head("loss", x.value)}<p><b style="color:#c62828">${srMoney(x.lost_value)}</b> ${t("sr_lost")}</p>${pieSvg(x.slices)}
			<p class="sk-note">${x.by.owner.slice(0, 5).map(([n, c, v]) => `${srOwner(n)}${c} (${srMoney(v)})`).join("<br>")}</p><p class="sk-note">${x.by.segment.map(([n, c, v]) => `${esc(n)} ${c} (${srMoney(v)})`).join(" · ")}</p></section>`;
		if (x.kind === "scorecard") return `<section class="sk-srt" ${open("team")}>${head("team")}${x.people.map((p) => `<div class="sk-srp ${p.pct >= 100 ? "ok" : p.pct >= 60 ? "mid" : "bad"}"><div>${srOwner(p.owner)}<b>${p.pct}%</b> · ${srMoney(p.month)} / ${srMoney(p.target)}</div>
			<small>${t("sr_win")} ${p.win ?? "–"}% (${p.won} ${t("sr_won")} · ${p.lost} ${t("sr_lost_n")})</small></div>`).join("")}</section>`;
		if (x.kind === "waiting") return `<section class="sk-srt" ${open("waiting")}>${head("waiting", x.value)}<div class="sk-srboxes">${x.buckets.map(([n, c, v]) => `<div class="sk-srbox ${n === 30 && c ? "bad" : ""}"><span>&gt; ${n} ${t("sr_days")}</span><b>${c}</b><small>${srMoney(v)}</small></div>`).join("")}</div>
			<p class="sk-note">${x.people.map(([o, a, b, c]) => `${srOwner(o)}&gt;30: ${a} · &gt;15: ${b} · &gt;7: ${c}`).join("<br>") || t("nothing")}</p></section>`;
		if (x.kind === "customers") return `<section class="sk-srt" ${open("customers")}>${head("customers")}<p class="sk-note">${x.top.slice(0, 5).map((r) => `${srOwner(r.owner)}${esc(r.title)} <b>${srMoney(r.value)}</b>`).join("<br>")}</p>
			<h4 style="color:#c62828">🔕 ${t("sr_silent")} (${x.silent.length})</h4><p class="sk-note">${x.silent.slice(0, 5).map((r) => `${srOwner(r.owner)}${esc(r.title)} · ${esc(r.meta)}`).join("<br>") || t("nothing")}</p></section>`;
		if (x.kind === "suggest") return `<section class="sk-srt wide">${head("suggest")}<ol class="sk-sr-sug">${x.items.map((s) => `<li>${srOwner(s.owner)}${esc(state.lang === "Marathi" ? s.mr : s.text)}</li>`).join("") || `<li>${t("nothing")}</li>`}</ol></section>`;
		return "";
	}
	async function renderSalesReview() {
		const d = srData = await call("sales_review", srSeg == null ? {} : { segment: srSeg });
		if (state.view !== "sales_review") return;
		if (srSeg == null) srSeg = d.segment || "";
		const chips = [["", t("seg_all")], ["Cabin", t("seg_cabin")], ["Non-Cabin", t("seg_noncabin")]]
			.map(([k, label]) => `<button class="sk-chip ${srSeg === k ? "on" : ""}" data-srseg="${k}">${label}</button>`).join("");
		const who = { all: t("sr_all"), team: t("sr_team"), own: t("sr_own") }[d.scope] || "";
		root.innerHTML = header(t("sales_review")) + `<main class="sk-sr">
			<div class="sk-row sk-wrap">${chips}</div>
			<p class="sk-note">${esc(who)} · ${t("sr_rules")}</p>
			<div class="sk-sr-grid">${[...d.tiles.filter((x) => x.kind === "suggest"), ...d.tiles.filter((x) => x.kind !== "suggest")].map(srTile).join("")}</div></main>`;  // decision first
	}
	function srRows(key) {
		const d = srData, [k, sub] = key.split(":");
		const tile = d.tiles.find((x) => x.key === k);
		if (!tile) return [];
		if (k === "funnel") return tile.rows[sub] || [];
		return tile.rows || [];
	}
	function renderSrList() {
		const rows = srRows(srKey);
		const [k, sub] = srKey.split(":");
		const title = k === "funnel" ? t("sr_f_" + sub) : t("sr_t_" + k);
		root.innerHTML = header(title) + `<main><button class="sk-btn wide" data-go="sales_review">‹ ${t("sales_review")}</button>
			<ul class="sk-list">${rows.map((r, j) => `<li class="sk-item ${r.c ? "k-" + r.c : ""}"><button class="sk-fu-main" data-srrow="${j}">
				<div class="sk-item-title">${srOwner(r.owner)}${esc(r.title)}</div><div class="sk-item-meta">${esc(r.meta || "")}</div></button>
				${r.value ? `<b>${typeof r.value === "number" && r.doctype !== "User" ? srMoney(r.value) : esc(r.value)}</b>` : ""}</li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}
	// a row opens inside SK App: lead / deal screen, or the PDF of a quote / order (SK 8-Dec: never /crm or /app)
	function openSkRow(r) {
		if (!r || !r.doctype || !r.name) return;
		if (r.doctype === "CRM Lead" || r.doctype === "CRM Deal") { current = { doctype: r.doctype, name: r.name }; return go("detail"); }
		if (["Quotation", "Sales Order", "Sales Invoice", "Delivery Note"].includes(r.doctype))
			window.open(`/api/method/frappe.utils.print_format.download_pdf?doctype=${encodeURIComponent(r.doctype)}&name=${encodeURIComponent(r.name)}`, "_blank");
	}
	// swipe left / right on a dashboard page: the next / previous function
	let touchX = null;
	root.addEventListener("touchstart", (ev) => { touchX = state.view.startsWith("dash_") && ev.touches.length === 1 ? ev.touches[0].clientX : null; }, { passive: true });
	root.addEventListener("touchend", (ev) => {
		if (touchX == null || !dashData || !state.view.startsWith("dash_")) return;
		const dx = ev.changedTouches[0].clientX - touchX;
		touchX = null;
		if (Math.abs(dx) < 80) return;
		const pages = dashData.pages, at = pages.indexOf(state.view.slice(5));
		const next = pages[(at + (dx < 0 ? 1 : -1) + pages.length) % pages.length];
		go("dash_" + next);
	}, { passive: true });

	// Customer complaints (point 5): register with photo / voice; the concerned person accepts, fixes, the customer confirms
	// SK 29-Oct: Problem / Suggestion desk. Every request is an ERPNext Issue sent to the owner of its area; small ones the
	// owner solves, changes wait for the CEO; the reply reaches the person by itself and joins the FAQ of their role.
	let dkTab = "mine";
	const DK_COL = { sent: "k-amber", solving: "k-amber", ceo: "k-lead_new", solved: "k-green", closed: "" };
	const DK_ICON = { sent: "🔵", solving: "🟡", ceo: "🟣", solved: "🟢", closed: "⚪" };
	async function renderDesk() {
		const d = S.dk = await call("desk_list", { tab: dkTab });
		const rq = S.rq = dkTab === "mine" ? await call("desk_ready", {}).catch(() => null) : null;
		const ready = rq && rq.items.length ? `<h3 class="sk-h">${t("rdq_title")}</h3><div class="sk-chips">${rq.items.map((x, i) =>
			`<button class="sk-chip" data-act="dk-rq" data-i="${i}">${x.icon} ${esc(x.question.length > 60 ? x.question.slice(0, 58) + "…" : x.question)}</button>`).join("")}</div>` : "";
		const tab = (k, label, n) => `<button class="${dkTab === k ? "on" : ""}" data-dktab="${k}">${label}${n ? ` (${n})` : ""}</button>`;
		const row = (r) => `<li class="sk-item ${r.late ? "k-red" : DK_COL[r.state] || ""}"><button class="sk-fu-main" data-dk="${esc(r.name)}">
			<div class="sk-item-title">${DK_ICON[r.state] || ""} ${esc(r.subject)}</div>
			<div class="sk-item-meta">${esc(r.name)} · ${t("dk_st_" + r.state)} · ${esc(r.sk_area || "")}${dkTab === "mine" ? ` · ${t("dk_with")} ${esc(r.owner_name)}` : ` · ${t("dk_from")} ${esc(r.by)}`} · ${t("dk_by")} ${esc(r.sk_fix_by)}</div></button></li>`;
		const list = `<ul class="sk-list sk-gap">${d.rows.map(row).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>`;
		const form = dkTab !== "mine" ? "" : `${ready}<section class="sk-form">
			<h3 class="sk-h">${t("dk_what")}</h3><div class="sk-chips" id="dk-kind">${d.kinds.map((k) => `<button class="sk-chip" data-ptype="${k}">${t("dk_" + k)}</button>`).join("")}</div>
			<h3 class="sk-h">${t("dk_area")}</h3><div class="sk-chips" id="dk-area">${d.areas.map((a) => `<button class="sk-chip" data-ptype="${esc(a)}">${esc(a)}</button>`).join("")}</div>
			${formField("dk-text", t("dk_text"), true)}<div id="dk-similar"></div>${photoField("dk-photo", "📸 " + t("hp_shot"), false, true)}
			<button class="sk-btn bad wide" data-act="dk-send">✓ ${t("dk_send")}</button></section><h3 class="sk-h">${t("dk_my")}</h3>`;
		root.innerHTML = header(t("problem")) + `<main>
			<div class="cal-tabs">${tab("mine", t("dk_mine"))}${d.staff || d.counts.solve ? tab("solve", t("dk_solve"), d.counts.solve) : ""}${d.ceo ? tab("ceo", t("dk_ceo"), d.counts.ceo) : ""}</div>
			${form}${list}${d.staff && dkTab === "solve" ? `<button class="sk-btn wide" data-act="dk-move-old">${t("dk_move_old")}</button>` : ""}</main>`;
		if (dkTab === "mine") similarFaq(root.querySelector("main"), "dk-text", "dk-similar");
	}
	async function deskSheet(name) {
		const d = await call("desk_detail", { name });
		const open = ["Open", "Replied", "On Hold"].includes(d.status);
		const waiting = ["Pending", "Hold"].includes(d.sk_ceo_approval);
		const major = (S.dk && S.dk.major) || [];
		const ai = d.ai && d.ai.answer ? d.ai : null;
		sheet(`<h3 class="sk-h">${DK_ICON[d.state] || ""} ${esc(d.subject)}</h3>
			<p class="sk-item-meta">${esc(d.name)} · ${t("dk_st_" + d.state)} · ${esc(d.sk_area || "")}${d.sk_screen ? ` · ${t("hp_screen_l")}: ${esc(d.sk_screen)}` : ""}</p>
			<p class="sk-item-meta">${t("dk_from")} ${esc(d.by)} · ${t("dk_with")} ${esc(d.owner_name)} · ${t("dk_by")} ${esc(d.sk_fix_by)}${d.sk_solution ? ` · ${esc(d.sk_solution)}` : ""}${d.sk_ceo_approval ? ` · CEO: ${esc(d.sk_ceo_approval)}` : ""}</p>
			${deskThread(d)}
			${d.files.map((f) => `<a class="sk-chip" href="${esc(f.file_url)}" target="_blank">📎 ${esc(f.file_name)}</a>`).join("")}
			${d.steps.length ? `<details><summary>${t("dk_steps")} (${d.steps.length})</summary><ul class="sk-list">${d.steps.map((x) => `<li class="sk-item"><div><div class="sk-item-meta">${esc(x.when)}</div><div>${esc(x.text)}</div></div></li>`).join("")}</ul></details>` : ""}
			${d.is_mine && d.status === "Resolved" ? `<div class="sk-contact sk-two"><button class="sk-btn ok" data-act="dk-ok" data-ok="1" data-name="${esc(d.name)}">${t("dk_solved")}</button>
				<button class="sk-btn bad" data-act="dk-ok" data-ok="0" data-name="${esc(d.name)}">${t("dk_not_solved")}</button></div>` : ""}
			${d.is_mine && d.status !== "Closed" ? `${formField("dk-follow", t("dk_follow_q"), true)}
				<button class="sk-btn go wide" data-act="dk-follow" data-name="${esc(d.name)}">➤ ${t("dk_follow_send")}</button>` : ""}
			${d.is_ceo && waiting ? `${formField("dk-cnote", t("dk_note"), true)}<div class="sk-contact">
				<button class="sk-btn ok" data-act="dk-decide" data-dec="Approved" data-name="${esc(d.name)}">${t("dk_approve")}</button>
				<button class="sk-btn bad" data-act="dk-decide" data-dec="Rejected" data-name="${esc(d.name)}">${t("dk_reject")}</button>
				${d.sk_ceo_approval !== "Hold" ? `<button class="sk-btn" data-act="dk-decide" data-dec="Hold" data-name="${esc(d.name)}">${t("dk_hold")}</button>` : ""}</div>` : ""}
			${d.is_solver && open ? `${ai ? `<details><summary>🤖 ${t("hp_ai")}${ai.action ? ` · ${t("hp_" + ai.action)}` : ""}</summary><div class="sk-note" style="white-space:pre-wrap">${esc(ai.answer)}</div>
					<button type="button" class="sk-chip" data-act="dk-ai">🤖 ${t("dk_ai_use")}</button></details>` : ""}
				<h3 class="sk-h">${t("dk_type")}</h3><div class="sk-chips" id="dk-sol">${(S.dk ? S.dk.solutions : []).map((x) => `<button class="sk-chip ${d.sk_solution === x ? "on" : ""}" data-ptype="${esc(x)}">${esc(x)}${major.includes(x) ? " 🟣" : ""}</button>`).join("")}</div>
				<p class="sk-note">🟣 = ${t("dk_major")}</p>${formField("dk-snote", t("dk_note"))}
				<button class="sk-btn wide" data-act="dk-sort" data-name="${esc(d.name)}">${t("dk_save_type")}</button>
				${waiting ? `<p class="sk-note">🟣 ${t("dk_wait_ceo")}</p>` : `${formField("dk-reply", t("dk_reply_q"), true)}
				<label class="sk-row"><input type="checkbox" id="dk-faq" ${["Not needed", "Data correction"].includes(d.sk_solution) || d.sk_kind === "Suggestion" ? "" : "checked"}> ${t("dk_faq")}</label>
				<button class="sk-btn ok wide" data-act="dk-solve" data-name="${esc(d.name)}">${t("dk_solve_btn")}</button>`}` : ""}
			${d.is_solver || d.is_ceo ? `<a class="sk-btn wide" href="${esc(d.erp_url)}" target="_blank">${t("dk_open_erp")}</a>` : ""}
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		S.dkAi = ai;
	}
	// SK 9-Dec: the request as a chat, oldest first: question → reply → follow-up → reply; the last reply is the current one
	function deskThread(d) {
		const th = d.thread && d.thread.length ? d.thread : [{ who: "me", name: d.by, when: d.opening_date, text: d.description }];
		const last = th[th.length - 1];
		const wait = ["Open", "Replied", "On Hold"].includes(d.status) && last.who === "me";
		return `<div class="sk-dkchat">${th.map((x) => `<div class="sk-dkmsg ${x.who === "me" ? "me" : "cl"} ${x.current ? "cur" : ""}">
			<small>${x.who === "me" ? "🙋 " + esc(x.name || "") : "🤖 Claude"} · ${esc(x.when || "")}${x.current ? ` · ${t("dk_current")}` : ""}</small>
			<div>${esc(x.text)}</div></div>`).join("")}
			${wait ? `<div class="sk-dkmsg cl wait"><small>🤖 Claude</small><div>⏳ ${t("dk_wait_hour")}</div></div>` : ""}</div>`;
	}
	// SK 8-Dec "instant only": the answer shows big the moment the request is saved, with Solved / Not solved
	function deskAnswer(r) {
		const a = (r && r.answer) || {};
		const done = ["answered", "personal", "outside"].includes(a.state);
		const head = a.state === "outside" ? `⛔ ${t("dk_ans_outside")}` : done ? `💬 ${t("dk_ans_title")}` : `⏳ ${t("dk_ans_wait")}`;
		const both = [a.answer_en, a.answer_mr].filter((x) => x && x.trim());
		if (state.lang === "Marathi") both.reverse();
		sheet(`<h3 class="sk-h">${head}</h3><p class="sk-item-meta">${esc(r.issue || "")} · Claude</p>
			${both.map((x) => `<div class="sk-libtext" style="font-size:1.25em;line-height:1.5;white-space:pre-wrap">${esc(x)}</div>`).join("")}
			${done && a.state !== "outside" ? `<div class="sk-contact sk-two"><button class="sk-btn ok" data-act="dk-ok" data-ok="1" data-name="${esc(r.issue)}">${t("dk_solved")}</button>
				<button class="sk-btn bad" data-act="dk-ok" data-ok="0" data-name="${esc(r.issue)}">${t("dk_not_solved")}</button></div>`
				: `<button class="sk-btn ok wide" data-act="close-sheet">${t("dk_ans_ok")}</button>`}`);
	}
	async function deskAct(act, el) {
		const name = el.dataset.name;
		const on = (id) => { const c = document.querySelector(`#${id} .sk-chip.on`); return c ? c.dataset.ptype : null; };
		if (act === "dk-rq") {
			const x = S.rq.items[+el.dataset.i];
			return sheet(`<h3 class="sk-h">${x.icon} ${esc(x.question)}</h3><p class="sk-item-meta">${x.asked} ${t("rdq_asked")}</p>
				<h3 class="sk-h">💬 ${t("dk_reply")}</h3><div class="sk-libtext">${esc(x.answer)}</div>
				<div class="sk-contact sk-two"><button class="sk-btn ok" data-act="close-sheet">${t("dk_solved")}</button>
				<button class="sk-btn bad" data-act="dk-rq-no" data-key="${esc(x.key)}">${t("dk_not_solved")}</button></div>
				${S.rq.can_remove ? `<button class="sk-btn wide" data-act="dk-rq-rm" data-key="${esc(x.key)}">🗑 ${t("rdq_remove")}</button>` : ""}
				<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		}
		if (act === "dk-ai") {
			const box = document.getElementById("dk-reply");
			if (box && S.dkAi) box.value = (state.lang === "Marathi" && S.dkAi.answer_marathi) || S.dkAi.answer;
			return;
		}
		el.disabled = true;
		try {
			if (act === "dk-send") {
				const kind = on("dk-kind");
				if (!kind) { toast(t("dk_pick_kind"), true); return; }
				if (!val("dk-text").trim()) { toast(t("dk_text"), true); return; }
				const r = await call("desk_send", { kind, area: on("dk-area") || "Other", text: val("dk-text"), photos: JSON.stringify(await photoUrls("dk-photo")) }, true);
				clearDraft();
				await renderDesk();
				return deskAnswer(r);
			}
			if (act === "dk-rq-no" || act === "dk-rq-rm") {
				const r = await call(act === "dk-rq-no" ? "desk_ready_not_solved" : "desk_ready_remove", { key: el.dataset.key }, true);
				closeSheet();
				toast(act === "dk-rq-no" ? `✓ ${t("rdq_sent")}: ${r.issue}` : t("rdq_removed"));
				return renderDesk();
			}
			if (act === "dk-follow") {  // SK 9-Dec: a follow-up on the same request, answered like a new question
				if (!val("dk-follow").trim()) { toast(t("dk_follow_q"), true); return; }
				const r = await call("desk_follow_up", { name, text: val("dk-follow") }, true);
				clearDraft();
				if (state.view === "problem") await renderDesk();
				return deskSheet(r.issue);
			}
			if (act === "dk-ok") {
				await call("desk_feedback", { name, ok: el.dataset.ok }, true);
				if (state.view !== "problem") { closeSheet(); toast(t("saved")); return; }  // asked from ❓ / Training: stay on that screen
			}
			if (act === "dk-decide") await call("desk_decide", { name, decision: el.dataset.dec, note: val("dk-cnote") }, true);
			if (act === "dk-sort") {
				const solution = on("dk-sol");
				if (!solution) { toast(t("dk_type"), true); return; }
				await call("desk_sort", { name, solution, note: val("dk-snote") }, true);
				toast(t("saved"));
				return deskSheet(name);
			}
			if (act === "dk-solve") {
				if (!val("dk-reply").trim()) { toast(t("dk_reply_q"), true); return; }
				const faq = document.getElementById("dk-faq");
				await call("desk_solve", { name, reply: val("dk-reply"), add_to_faq: faq && faq.checked ? 1 : 0 }, true);
			}
			if (act === "dk-move-old") {
				const r = await call("desk_move_old", {}, true);
				toast(`${t("dk_moved")}: ${r.moved}`);
				return renderDesk();
			}
			closeSheet();
			toast(t("saved"));
			return renderDesk();
		} finally { el.disabled = false; }
	}

	let cpTab = "mine";
	const cpChip = (r) => `<span class="chip2 ${r.late ? "red" : r.sk_stage === "Closed" ? "green" : r.sk_stage === "Fixed" ? "navy" : "yel"}">${t("st_" + r.sk_stage)}${r.late ? " · " + t("cp_late") : ""}</span>`;
	async function renderComplaints() {
		const d = await call("complaints_list", { tab: cpTab });
		S.cp = d.rows;
		const fns = state.home.functions || [];
		const tab = (k, label) => `<button class="${cpTab === k ? "on" : ""}" data-cptab="${k}">${label}</button>`;
		root.innerHTML = header(t("complaints")) + `<main>
			<div class="cal-tabs">${tab("mine", t("cp_mine"))}${tab("to_fix", `${t("cp_to_fix")}${d.to_fix ? ` (${d.to_fix})` : ""}`)}${fns.includes("Management") ? tab("all", t("cp_all")) : ""}</div>
			<button class="sk-btn ok wide" data-act="cp-new">${t("new_complaint")}</button>
			<ul class="sk-list sk-gap">${d.rows.map((r, i) => `<li class="sk-item ${r.late ? "k-red" : ""}"><button class="sk-fu-main" data-cp="${esc(r.name)}">
				<div class="sk-item-title">${esc(r.customer_name || r.customer || "")}: ${esc(r.issue_type || "")}</div>
				<div class="sk-item-meta">${cpChip(r)} · ${esc(r.concerned_name || r.sk_concerned_function || "")} · ${t("cp_fix_by")} ${esc(r.sk_fix_by)}</div>
				<div class="sk-item-meta">${esc(String(r.description || "").replace(/<[^>]*>/g, "").slice(0, 120))}</div></button></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}
	async function renderNewComplaint() {
		const types = (await call("complaints_list", { tab: "mine" })).types;
		state.view = "complaints";
		root.innerHTML = header(t("new_complaint")) + `<main class="sk-form">
			<label class="sk-field"><span>${t("cp_customer")}</span><div class="sk-input-row"><input id="cp-cust" list="cp-cust-dl" autocomplete="off">${micBox("cp-cust")}</div><datalist id="cp-cust-dl"></datalist></label>
			<label class="sk-field"><span>${t("cp_order")}</span><select id="cp-order" class="sk-select"><option value=""></option></select></label>
			${pick("cp-type", t("cp_type"), types)}
			${formField("cp-text", t("cp_what"), true)}
			${photoField("cp-f1", "📷 " + t("cp_files"), true)}${photoField("cp-f2", "📷 " + t("cp_files"), true)}
			<button class="sk-btn ok wide" data-act="cp-save">${t("save")}</button></main>`;
	}
	async function complaintSheet(name) {
		const d = await call("complaint_detail", { name });
		const wa = d.mobile ? `https://wa.me/${waNumber(d.mobile)}?text=${encodeURIComponent(`${d.customer_name}: your complaint ${d.name} is now "${d.sk_stage}"${d.sk_fix_by ? `, fix by ${d.sk_fix_by}` : ""}. SK Ind Tech Solutions`)}` : "";
		const open = ["Registered", "Accepted", "Not OK"].includes(d.sk_stage);
		sheet(`<h3 class="sk-h">🛠️ ${esc(d.customer_name || d.customer)}</h3>
			<p class="sk-item-meta">${cpChip(d)} · ${esc(d.issue_type || "")} · ${esc(d.sk_sales_order || "")}</p>
			<div class="sk-libtext">${esc(String(d.description || "").replace(/<[^>]*>/g, ""))}</div>
			<p class="sk-item-meta">${t("cp_sent")} ${esc(d.concerned_name || "")} · ${t("cp_fix_by")} ${esc(d.sk_fix_by)}</p>
			${d.files.map((f) => `<a class="sk-chip" href="${esc(f.file_url)}" target="_blank">📎 ${esc(f.file_name)}</a>`).join("")}
			<ul class="sk-list">${d.steps.map((x) => `<li class="sk-item"><div><div class="sk-item-meta">${esc(x.when)}</div><div>${esc(x.text)}</div></div></li>`).join("")}</ul>
			${d.is_fixer && open ? `<label class="sk-field"><span>${t("cp_fix_by")}</span><input id="cp-date" type="date" value="${esc(d.sk_fix_by)}"></label>
				<button class="sk-btn go wide" data-act="cp-accept" data-name="${esc(d.name)}">✋ ${t("cp_accept")}</button>
				${formField("cp-done", t("cp_done_what"), true)}${photoField("cp-after", "📷 " + t("cp_after"))}
				<button class="sk-btn ok wide" data-act="cp-fixed" data-name="${esc(d.name)}">✅ ${t("cp_fixed")}</button>` : ""}
			${d.sk_stage === "Fixed" && !d.is_fixer ? `${formField("cp-note", t("cp_note"), true)}${photoField("cp-proof", "📷 WhatsApp / voice")}
				<button class="sk-btn ok wide" data-act="cp-ok" data-ok="1" data-name="${esc(d.name)}">👍 ${t("cp_ok")}</button>
				<button class="sk-btn wide" data-act="cp-ok" data-ok="0" data-name="${esc(d.name)}">👎 ${t("cp_not_ok")}</button>` : ""}
			${wa ? `<a class="sk-btn wide" href="${wa}" target="_blank">💬 ${t("cp_wa")}</a>` : ""}
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	// Point 16: my Optick / thumb check-in on top of My Day; tap it for my month, selfie backup and "ask HR to fix"
	function attLine(a) {
		if (!a) return "";
		let text = "", c = a.state || "";
		if (a.in) text = `✓ ${t("att_in")} ${esc(a.in)} (${esc(a.source)})${a.out ? ` · ${t("att_out")} ${esc(a.out)}` : ""}${a.state === "amber" ? ` · ${t("att_late")}` : ""}`;
		else if (a.leave) text = `🌴 ${t("att_leave")} (${esc(a.leave)})`;
		else if (a.off) text = `🏖 ${t("att_off")}`;
		else if (a.state === "red") text = `✗ ${t("att_no_in")}`;
		else if (a.waiting_file) text = `⏳ ${t("att_wait_file")}`;
		else text = `🕘 ${t("att_late_after")} ${esc(a.late_after)}`;
		return `<button class="sk-attline ${c}" data-act="att-me">${text} ›</button>`;
	}
	function attSheet() {
		const a = S.att;
		if (!a) { toast(t("no_employee"), true); return; }
		const m = a.month || {};
		const days = (xs) => (xs || []).length ? ` · ${xs.join(", ")}` : "";
		sheet(`<h3 class="sk-h">🕘 ${t("att_my_month")}</h3>
			<ul class="sk-list">${li(t("att_present"), "", `<b>${m.present || 0}</b>`)}${li(t("att_late"), days(m.late_days).slice(3), `<b>${m.late || 0}</b>`)}
			${m.half_day ? li(t("att_half"), "", `<b>${m.half_day}</b>`) : ""}${li(t("att_leave"), days(m.leave_days).slice(3), `<b>${m.leave || 0}</b>`)}
			${li(t("att_absent"), days(m.absent_days).slice(3), `<b>${m.absent || 0}</b>`, m.absent ? "k-red" : "")}</ul>
			<h3 class="sk-h">${t("att_missed")}</h3>
			${photoField("att-selfie", "🤳 " + t("photo"))}
			<button class="sk-btn go wide" data-act="att-selfie">${t("att_selfie")} · ${esc(a.next || "IN")}</button>
			<label class="sk-field"><span>${t("ex_date")}</span><input id="att-day" type="date" value="${new Date().toISOString().slice(0, 10)}"></label>
			${formField("att-fix", t("att_fix_what"), true)}
			<button class="sk-btn wide" data-act="att-ask">${t("att_ask_fix")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	function where() {
		return new Promise((ok) => {
			if (!navigator.geolocation) return ok({});
			navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude }), () => ok({}), { timeout: 8000, maximumAge: 60000 });
		});
	}

	// HR (Aarti): Today · Month · Upload the Optick / thumb machine file
	let attTab = "today", attMonth = "", attPreview = null;
	async function renderAttendance() {
		const tab = (k) => `<button class="${attTab === k ? "on" : ""}" data-atttab="${k}">${t("att_" + k)}</button>`;
		let body = "";
		if (attTab === "today") {
			const d = await call("hr_today");
			S.attFix = d.fix_requests;
			const g = d.groups;
			const person = (r, extra) => li(esc(r.name), extra, r.mobile && !r.in ? `<a class="sk-chip" href="tel:${esc(r.mobile)}">📞</a>` : "");
			const sec = (k, label, rows, fn, cls) => `<h3 class="sk-h ${cls || ""}">${label} · ${rows.length}</h3><ul class="sk-list">${rows.map(fn).join("") || `<li class="sk-empty">—</li>`}</ul>`;
			body = `<p class="sk-note">${esc(d.day)} · ${t("att_late_after")} ${esc(d.late_after)} · ${Object.entries(d.by_source).map(([k, v]) => `${esc(k)} ${v}`).join(" · ") || "—"}</p>
				${d.fix_requests.length ? sec("fix", "✋ " + t("att_fix_req"), d.fix_requests, (r, i) => li(esc(r.text), esc(r.date || ""), `<button class="sk-chip" data-act="att-fixsheet" data-i="${i}">${t("att_fix")}</button>`, "k-lead_new")) : ""}
				${sec("present", "✓ " + t("att_present"), g.present, (r) => person(r, `${esc(r.in)}${r.out ? " – " + esc(r.out) : ""} · ${esc(r.source || "")}`))}
				${sec("late", "⏰ " + t("att_late"), g.late, (r) => person(r, `${esc(r.in || "")} · ${esc(r.source || "")}`), "k-amber")}
				${sec("no_checkin", "✗ " + t("att_no_checkin"), g.no_checkin, (r) => person(r, d.uploaded_today ? "" : t("att_wait_file")))}
				${sec("on_leave", "🌴 " + t("att_leave"), g.on_leave, (r) => person(r, esc(r.leave_type || "")))}
				${g.off.length ? sec("off", "🏖 " + t("att_off"), g.off, (r) => person(r, "")) : ""}`;
		} else if (attTab === "month") {
			const d = await call("hr_month", attMonth ? { month: attMonth } : {});
			body = `<div class="sk-row"><button class="sk-chip" data-attmonth="-1">‹</button><b>${esc(d.month)}</b><button class="sk-chip" data-attmonth="1">›</button></div>
				<table class="sk-atttable"><tr><th></th><th>${t("att_present")}</th><th>${t("att_late")}</th><th>½</th><th>${t("att_leave")}</th><th>${t("att_absent")}</th></tr>
				${d.rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.present}</td><td>${r.late}</td><td>${r.half_day}</td><td>${r.leave}</td><td class="${r.absent ? "bad" : ""}">${r.absent}</td></tr>`).join("")}</table>`;
		} else {
			const p = attPreview;
			body = `<div class="sk-form">${pick("att-device", t("att_device"), ["Optick", "Office thumb"])}
				${photoField("att-file", "📄 " + t("att_file"), true)}
				<button class="sk-btn go wide" data-act="att-preview">🔍 ${t("att_check_file")}</button></div>
				${p ? `<section class="sk-card"><div class="sk-card-text">${p.rows} ${t("att_rows")} (${esc(p.from)} – ${esc(p.to)}) · ${p.matched.length} ${t("att_matched")} ✓ · ${p.late} ${t("att_late")} · ${p.already} ${t("att_already")}</div></section>
				${p.not_found.length ? `<h3 class="sk-h k-amber">⚠ ${p.not_found.length} ${t("att_not_found")}</h3>${p.not_found.map((r, i) => `<label class="sk-field"><span>${esc(r.name)} · ID ${esc(r.id)} · ${esc(r.mobile)}</span>
					<select class="sk-select" id="att-m-${i}"><option value="">${t("att_skip")}</option>${p.employees.map((e) => `<option value="${esc(e.name)}" ${r.options[0] === e.name ? "selected" : ""}>${esc(e.employee_name)}</option>`).join("")}</select></label>`).join("")}` : ""}
				<ul class="sk-list">${p.matched.map((r) => li(`✓ ${esc(r.employee_name)}`, `${esc(r.name)} · ${esc(r.how)} · ${r.rows} ${t("att_rows")}`)).join("")}</ul>
				${p.missed_out.length ? `<h3 class="sk-h">⚠ ${p.missed_out.length} ${t("att_missed_out")}</h3><ul class="sk-list">${Object.entries(p.missed_out.reduce((a, r) => { (a[r.name] = a[r.name] || []).push(r.date.slice(8)); return a; }, {}))
					.map(([n, ds]) => li(`${esc(n)} · ${ds.length}`, ds.map(esc).join(", "))).join("")}</ul>` : ""}
				<button class="sk-btn ok wide" data-act="att-save">${t("att_save")}</button><div id="att-result"></div>` : ""}`;
		}
		root.innerHTML = header(t("attendance")) + `<main><div class="cal-tabs">${tab("today")}${tab("month")}${tab("upload")}</div>${body}</main>`;
		if (attTab === "upload" && attPreview) { const s = document.getElementById("att-device"); if (s) s.value = attPreview.device; }
	}
	function attFixSheet(r) {
		sheet(`<h3 class="sk-h">✋ ${esc(r.text)}</h3>
			<label class="sk-field"><span>${t("ex_date")}</span><input id="fx-day" type="date" value="${esc(r.date || "")}"></label>
			${pick("fx-status", t("att_status"), [{ value: "Present", label: t("att_present") }, { value: "Half Day", label: t("att_half") }, { value: "Absent", label: t("att_absent") }, { value: "Work From Home", label: "Work From Home" }])}
			${formField("fx-reason", t("att_reason"), true)}
			<button class="sk-btn ok wide" data-act="att-fix" data-employee="${esc(r.employee)}" data-todo="${esc(r.todo)}">${t("att_fix")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	// Everyone: Leave & Expense; managers approve their team's here (HR / CEO see all waiting)
	let lvTab = "leave";
	const EX_STAGE = { "Waiting CEO": ["yel", "ex_st_wait"], Approved: ["navy", "ex_st_ok"], Paid: ["green", "ex_st_paid"], Rejected: ["red", "ex_st_no"] };
	async function renderLeaveExpense() {
		const d = await call("leave_expense");
		S.lv = d;
		const chip = (st) => `<span class="chip2 ${/Approved|Paid/.test(st) ? "green" : /Rejected|Cancelled/.test(st) ? "red" : "yel"}">${esc(st)}</span>`;
		const tab = (k, label) => `<button class="${lvTab === k ? "on" : ""}" data-lvtab="${k}">${label}</button>`;
		let body = "";
		if (!d.employee && lvTab !== "approve") body = `<p class="sk-note">${t("no_employee")}</p>`;
		else if (lvTab === "leave") {
			body = `<div class="sk-row sk-wrap">${d.leave_types.filter((x) => x.balance !== null).map((x) => `<span class="chip2 navy">${esc(x.name)}: ${x.balance} ${t("lv_left")}</span>`).join("")}</div>
				<div class="sk-form">${pick("lv-type", t("lv_type"), d.leave_types.map((x) => ({ value: x.name, label: x.balance !== null ? `${x.name} (${x.balance} ${t("lv_left")})` : x.name })))}
				<label class="sk-field"><span>${t("lv_from")}</span><input id="lv-from" type="date"></label>
				<label class="sk-field"><span>${t("lv_to")}</span><input id="lv-to" type="date"></label>
				<label class="sk-check"><input id="lv-half" type="checkbox"> ${t("lv_half")}</label>
				${formField("lv-reason", t("lv_reason"), true)}
				<button class="sk-btn ok wide" data-act="lv-apply">${t("lv_apply")}</button></div>
				<h3 class="sk-h">${t("lv_mine")}</h3><ul class="sk-list">${d.my_leave.map((l) => li(`${esc(l.leave_type)} · ${esc(l.from_date)}${l.to_date !== l.from_date ? " – " + esc(l.to_date) : ""}`,
					`${l.total_leave_days || ""} · ${esc(l.description || "")}`, chip(l.status))).join("") || `<li class="sk-empty">—</li>`}</ul>`;
		} else if (lvTab === "expense") {
			body = `<p class="sk-note">${t("ex_help")}</p><div class="sk-form">${photoField("ex-photo", "📷 " + t("ex_bill"))}${pick("ex-type", t("ex_type"), d.expense_types)}
				<label class="sk-field"><span>${t("ex_amount")}</span><input id="ex-amt" type="number" autocomplete="off" inputmode="decimal" min="0"></label>
				<label class="sk-field"><span>${t("ex_date")}</span><input id="ex-date" type="date" value="${new Date().toISOString().slice(0, 10)}"></label>
				${formField("ex-paid", t("ex_paid_to"))}
				<label class="sk-field"><span>🏗️ ${t("ex_cabin")}</span><input id="ex-cabin" list="ex-cabin-dl" autocomplete="off">
					<datalist id="ex-cabin-dl">${(d.cabins || []).map((c) => `<option value="${esc(c.code)}">${esc(c.label)}</option>`).join("")}</datalist></label>
				${formField("ex-note", t("ex_note"), true)}${formField("ex-nobill", t("ex_no_bill"))}
				<button class="sk-btn ok wide" data-act="ex-claim">${t("ex_claim")}</button></div>
				<h3 class="sk-h">${t("ex_mine")}</h3><ul class="sk-list">${d.my_claims.map((c) => li(`${money(c.total_claimed_amount)} · ${esc(c.type || "")}`, `${esc(c.posting_date)} · ${esc(c.remark || "")}${c.sk_cabin ? " · 🏗️ " + esc(c.sk_cabin) : ""}`,
					`<span class="chip2 ${EX_STAGE[c.stage] ? EX_STAGE[c.stage][0] : "yel"}">${EX_STAGE[c.stage] ? t(EX_STAGE[c.stage][1]) : esc(c.stage || "")}</span>`)).join("") || `<li class="sk-empty">—</li>`}</ul>`;
		} else {
			const btns = (kind, name) => `<div class="sk-row"><button class="sk-chip ok" data-act="lv-decide" data-kind="${kind}" data-name="${esc(name)}" data-ok="1">${t("lv_approve")}</button>
				<button class="sk-chip bad" data-act="lv-decide" data-kind="${kind}" data-name="${esc(name)}" data-ok="0">${t("lv_reject")}</button></div>`;
			body = `<h3 class="sk-h">🌴 ${t("lv_leave")}</h3><ul class="sk-list">${d.leave_to_approve.map((l) => `<li class="sk-item"><div style="flex:1"><div class="sk-item-title">${esc(l.employee_name)}: ${esc(l.leave_type)}</div>
					<div class="sk-item-meta">${esc(l.from_date)}${l.to_date !== l.from_date ? " – " + esc(l.to_date) : ""} · ${l.total_leave_days || ""} · ${esc(l.description || "")}</div>${btns("leave", l.name)}</div></li>`).join("") || `<li class="sk-empty">—</li>`}</ul>
				${d.is_ceo ? `<h3 class="sk-h">💸 ${t("lv_expense")}</h3><ul class="sk-list">${d.claims_to_approve.map((c) => `<li class="sk-item"><div style="flex:1"><div class="sk-item-title">${esc(c.employee_name)}: ${money(c.total_claimed_amount)}</div>
					<div class="sk-item-meta">${esc(c.type || "")} · ${esc(c.posting_date)}${c.sk_paid_to ? ` · ${t("ex_paid_to")}: ${esc(c.sk_paid_to)}` : ""}${c.sk_cabin ? ` · 🏗️ ${esc(c.sk_cabin)}` : ""}</div>
					<div class="sk-item-meta">📝 ${esc(c.remark || "")}${c.sk_no_bill ? `<br><span class="sk-due">⚠ ${t("ex_no_bill_tag")}: ${esc(c.sk_no_bill)}</span>` : ""}</div>
					<div class="sk-row">${(c.photos || []).map((u) => `<a class="sk-chip" target="_blank" href="${esc(u)}">📷</a>`).join("")}<a class="sk-chip" href="/app/expense-claim/${encodeURIComponent(c.name)}">ERP</a></div>${btns("expense", c.name)}</div></li>`).join("") || `<li class="sk-empty">—</li>`}</ul>` : ""}`;
		}
		root.innerHTML = header(t("leave_expense")) + `<main><div class="cal-tabs">${tab("leave", "🌴 " + t("lv_leave"))}${tab("expense", "💸 " + t("lv_expense"))}${tab("approve", `✅ ${t("lv_to_approve")}${d.to_approve ? ` (${d.to_approve})` : ""}`)}</div>${body}</main>`;
	}

	// View Member App (point 3): all members by function, last active; tap one to open their app as they see it
	let vmQuery = "";
	async function renderViewMember() {
		const d = await call("view_members");
		const q = vmQuery.toLowerCase();
		root.innerHTML = header(t("view_member")) + `<main><p class="sk-note">${t("view_hint")}</p>
			<div class="sk-input-row sk-gap"><input id="vm-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(vmQuery)}">${micBox("vm-q")}</div>
			<div class="sk-vm">${d.groups.map((g) => {
				const people = g.people.filter((p) => !q || p.full_name.toLowerCase().includes(q));
				return people.length ? `<div class="sk-vm-grp"><h3 class="sk-h">${esc((g.label && (g.label[state.lang] || g.label.English)) || g.function)}</h3><ul class="sk-list">${people.map((p) => `<li class="sk-item"><button class="sk-fu-main" data-act="view-enter" data-user="${esc(p.user)}" data-uname="${esc(p.full_name)}">
					<div class="sk-item-title">👤 ${esc(p.full_name)}</div><div class="sk-item-meta">${p.functions.map(esc).join(", ")} · ${t("last_active")}: ${esc(p.last_active || t("never"))}</div></button></li>`).join("")}</ul></div>` : "";
			}).join("")}</div></main>`;
	}
	// ISS-35/26 (8-Dec): a person picked on one app (team chip, KPI member) never goes to another member's app
	function resetPicks() { teamPerson = ""; teamList = false; kaMember = null; kaData = null; }
	async function enterView(user, name) {
		state.own = { home: state.home, lang: state.lang };
		state.viewAs = { user, name };
		crmOpts = null; contacts = null;
		resetPicks();
		try {
			state.view = "home";
			state.home = await call("home");
		} catch (e) { state.viewAs = null; state.home = state.own.home; throw e; }
		state.lang = state.home.language || "English";
		document.body.classList.add("sk-viewing");
		return go("home");
	}
	function exitView() {
		if (!state.viewAs) return go("home");
		state.viewAs = null;
		document.body.classList.remove("sk-working");
		state.home = state.own.home; state.lang = state.own.lang;
		crmOpts = null; contacts = null;
		resetPicks();
		document.body.classList.remove("sk-viewing");
		return go("view_member");
	}

	// Customers by segment (point 2): the cabin team sees Cabin customers, Aditya Non-Cabin, Management both.
	// "Segment not set": Management, Rushi and Aditya tag old customers with one tap.
	let custTab = "mine", custSeg = "", custQuery = "";
	// SK 27-Oct point 10: HR adds a new joiner from photos of the joining form, PAN and Aadhaar; every box is checked
	// before saving (point 12). Bank details are not asked or read (confidential).
	const toIso = (v) => { const m = String(v || "").match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})$/); if (!m) return ""; const y = m[3].length === 2 ? (+m[3] < 50 ? "20" : "19") + m[3] : m[3]; return `${y}-${pad2(+m[2])}-${pad2(+m[1])}`; };
	function joinerFill(d) {
		const p = d.person || {};
		return { "nj-name": p.name || d.first_name, "nj-mobile": d.mobile_no, "nj-email": d.email, "nj-dob": toIso(p.dob), "nj-join": toIso(p.joining),
			"nj-gender": p.gender, "nj-pan": p.pan, "nj-aadhaar": p.aadhaar, "nj-address": p.address, "nj-emname": p.emergency_name, "nj-emmob": p.emergency_mobile };
	}
	// ---------- SK hiring (17-Nov-2026): HR tiles, tablet Round 1, SK's Round 2, bot console ----------
	let HR = { data: null, iv: null, cand: null };
	const ivLangCode = (l) => ({ Marathi: "mr-IN", Hindi: "hi-IN", English: "en-IN" }[l] || "mr-IN");
	const ivText = (q, l) => (l === "Marathi" ? q.mr : l === "Hindi" ? q.hi : q.en) || q.en;
	const candRow = (c, extra) => `<li class="sk-item"><button class="sk-fu-main" data-act="hr-open" data-name="${esc(c.name)}"><div class="sk-item-title">${esc(c.applicant_name)}${c.fit ? ` · <small>${esc(c.fit)}</small>` : ""}</div>
		<div class="sk-item-meta">${esc(c.job || t("hr_no_job"))} · ${esc(c.status)} · ${esc(c.source || "")} · ${c.days} ${t("fl_days")}${c.handed ? " · ✋ " + t("hr_handed") : ""}${c.rating ? ` · ${c.rating.toFixed(1)}/5` : ""}</div></button>${extra || ""}</li>`;
	async function renderHiring() {
		const d = HR.data = await call("hiring_home");
		const jobs = `<option value=""></option>${d.jobs.map((j) => `<option value="${esc(j.name)}">${esc(j.job_title)}</option>`).join("")}`;
		root.innerHTML = header(t("hiring")) + `<main>
			<p class="sk-note">${t("hr_why")}${d.bot_on ? ` · 🤖 ${t("hr_bot_on")} · ${d.free_replies.sent} / ${d.free_replies.cap} ${t("hr_free_replies")}${d.free_replies.sent >= d.free_replies.cap ? " · ⚠️ " + t("hr_reply_by_hand") : ""}` : ` · ${t("hr_bot_off")}`}</p>
			<details class="sk-gap" open><summary class="sk-h">🆕 ${t("hr_new")} (${d.new.length})</summary><ul class="sk-list">${d.new.map((c) => candRow(c)).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></details>
			<details class="sk-gap" open><summary class="sk-h">📅 ${t("hr_today")} (${d.today.length})</summary><ul class="sk-list">${d.today.map((i) => `<li class="sk-item"><button class="sk-fu-main" data-act="hr-open" data-name="${esc(i.applicant)}"><div class="sk-item-title">${esc(i.time)} ${esc(i.applicant_name)}</div><div class="sk-item-meta">${esc(i.job || "")} · ${esc(i.round)} · ${esc(i.status)}${i.mode ? " · " + esc(i.mode) : ""}</div></button>
				${i.round.startsWith("Round 1") ? `<button class="sk-chip" data-act="hr-interview" data-name="${esc(i.applicant)}">▶ ${t("hr_start")}</button>` : ""}</li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></details>
			<details class="sk-gap"><summary class="sk-h">⏳ ${t("hr_waiting")} (${d.waiting.length})</summary><ul class="sk-list">${d.waiting.map((c) => candRow(c)).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></details>
			${d.handed.length ? `<details class="sk-gap" open><summary class="sk-h">✋ ${t("hr_handed_list")} (${d.handed.length})</summary><ul class="sk-list">${d.handed.map((c) => candRow(c)).join("")}</ul></details>` : ""}
			<details class="sk-gap"><summary class="sk-h">🔗 ${t("hr_apply_links")} (${d.jobs.length})</summary><ul class="sk-list">${d.jobs.map((j) => `<li class="sk-item"><div><div class="sk-item-title">${esc(j.job_title)}</div><div class="sk-item-meta">${esc(location.origin + j.apply_link)}</div></div><a class="sk-chip" href="${esc(j.apply_link)}" target="_blank">↗</a></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></details>
			<details class="sk-gap"><summary class="sk-h">➕ ${t("hr_add")}</summary><div class="sk-form">
				${formField("hr-name", t("cust_name") + " *")}<label class="sk-field"><span>${t("mobile")} *</span><div class="sk-input-row"><input id="hr-mobile" type="tel"></div></label>
				<label class="sk-field"><span>${t("hr_job")}</span><select id="hr-job" class="sk-select">${jobs}</select></label>${formField("hr-city", t("mk_city"))}
				<label class="sk-field"><span>${t("hr_lang")}</span><select id="hr-lang" class="sk-select"><option>Marathi</option><option>Hindi</option><option>English</option></select></label>
				${photoField("hr-resume", "📷 " + t("hr_resume"), true)}${formField("hr-note", t("hr_note"), true)}
				<button class="sk-btn ok wide" data-act="hr-add">${t("save")}</button></div></details>
			<details class="sk-gap"><summary class="sk-h">📄 ${t("hr_workindia")}</summary><div class="sk-form"><p class="sk-note">${t("hr_workindia_why")}</p>
				<label class="sk-field"><span>${t("hr_job")}</span><select id="wi-job" class="sk-select">${jobs}</select></label>${photoField("wi-file", "📄 " + t("hr_workindia_file"), true)}
				<button class="sk-btn go wide" data-act="wi-upload">${t("hr_workindia_go")}</button><div id="wi-out"></div></div></details>
			<details class="sk-gap"><summary class="sk-h">🤖 ${t("hr_console")}</summary><div class="sk-form"><p class="sk-note">${t("hr_console_why")}</p>
				<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="bc-mobile" type="tel" value="9000000001"></div></label>${formField("bc-text", t("hr_console_msg"))}
				<div class="sk-row sk-wrap"><button class="sk-chip" data-act="bc-send">📨 ${t("send")}</button><button class="sk-chip" data-act="bc-send" data-media="image">📷 ${t("hr_console_photo")}</button><button class="sk-chip" data-act="bc-send" data-media="audio">🎤 ${t("hr_console_voice")}</button></div>
				<pre id="bc-out" class="sk-note" style="white-space:pre-wrap"></pre></div></details></main>`;
	}
	async function renderCandidate() {
		const d = HR.cand = await call("hiring_candidate", { name: HR.candName });
		const stars = d.scores ? d.scores.traits.map((x) => `<div class="sk-row"><span style="flex:1">${esc(t("tr_" + x.skill) || x.skill)}</span><b>${esc(d.stars[x.skill] || "—")}</b></div>`).join("") : "";
		const msgBtn = (key, label) => `<button class="sk-chip" data-act="hr-msg" data-key="${key}" data-name="${esc(d.name)}">💬 ${label}</button>`;
		const slots = (HR.data && HR.data.slots) || [];
		root.innerHTML = header((d.is_ceo && d.rank ? `#${d.rank}/${d.of} ` : "") + d.applicant_name) + `<main>
			<section class="sk-card"><div class="sk-item-title">${esc(d.job || t("hr_no_job"))} · ${esc(d.status)} · ${esc(d.source || "")}</div>
			<div class="sk-item-meta">📱 ${esc(d.mobile || "")} · ${esc(d.city || "")} · ${d.experience ? d.experience + " " + t("hr_years") : ""} · ${esc(d.last_employer || "")} · ${t("hr_applied")} ${esc(d.applied)}</div>
			${d.fit ? `<p>📄 ${t("hr_fit")}: <b>${esc(d.fit)}</b> — ${esc(d.fit_reason || "")}</p>` : `<p class="sk-note">📄 ${t("hr_fit_wait")}</p>`}
			${d.claims.length ? `<p class="sk-note">${t("hr_claims")}: ${d.claims.map(esc).join(" · ")}</p>` : ""}
			<div class="sk-row sk-wrap">${d.files.map((f) => `<a class="sk-chip" href="${esc(f.file_url)}" target="_blank">📎 ${esc(f.file_name)}</a>`).join("")}<a class="sk-chip" href="${esc(d.link)}" target="_blank">🖥️ ERPNext</a></div></section>
			${d.scores ? `<section class="sk-card"><h3 class="sk-h">📊 ${t("hr_result")}: <b>${d.scores.overall != null ? d.scores.overall + " / 5" : "—"}</b> · ${esc(d.scores.band)}${d.rank ? ` · ${t("hr_rank")} ${d.rank} ${t("of")} ${d.of}` : ""}</h3>${stars}
				<pre class="sk-note" style="white-space:pre-wrap">${esc(d.scores.feedback || "")}</pre></section>` : d.waiting_claude ? `<p class="sk-note">🧠 ${t("hr_scoring_wait")}</p>` : ""}
			${d.claude_notes && d.claude_notes.length ? `<section class="sk-card"><h3 class="sk-h">🧠 ${t("hr_claude_notes")}</h3>${d.claude_notes.map((n) => `<p>${esc(n.text)}<br><small class="sk-item-meta">${esc(n.on)}</small></p>`).join("")}</section>` : ""}
			${d.answers.length ? `<details class="sk-gap"><summary class="sk-h">🎧 ${t("hr_answers")} (${d.answers.length})</summary>${d.answers.map((a) => `<div class="sk-item"><div><div class="sk-item-meta">${esc(a.code)} · ${esc(a.language || "")}</div><div>${esc(a.text || "")}</div>${a.voice ? `<audio controls src="${esc(a.voice)}"></audio>` : ""}${a.photo ? `<a href="${esc(a.photo)}" target="_blank">📷 ${t("photo")}</a>` : ""}</div></div>`).join("")}</details>` : ""}
			<section class="sk-card"><h3 class="sk-h">${t("hr_actions")}</h3><div class="sk-row sk-wrap">
				${!d.round1 || d.round1.status === "Pending" ? `<button class="sk-btn go" data-act="hr-interview" data-name="${esc(d.name)}">▶ ${t("hr_start")}</button>` : ""}
				${["Open", "Replied", "Hold"].includes(d.status) && d.scores ? `<button class="sk-btn ok" data-act="hr-decide" data-action="send_to_sk" data-name="${esc(d.name)}">📤 ${t("hr_send_sk")}</button>` : ""}
				${["Open", "Replied", "Shortlisted"].includes(d.status) ? `<button class="sk-btn" data-act="hr-decide" data-action="hold" data-name="${esc(d.name)}">⏸ ${t("hr_hold")}</button>` : ""}
				${d.is_ceo && ["Shortlisted", "Hold"].includes(d.status) ? `<button class="sk-btn go" data-act="hr-r2" data-name="${esc(d.name)}">🎙️ ${t("r2_screen")}</button>` : ""}
				${d.is_ceo && ["Shortlisted", "Hold"].includes(d.status) ? `<button class="sk-btn ok" data-act="hr-decide" data-action="selected" data-name="${esc(d.name)}">✅ ${t("hr_selected")}</button><button class="sk-btn bad" data-act="hr-decide" data-action="not_selected" data-name="${esc(d.name)}">✖ ${t("hr_not_selected")}</button>` : ""}
			</div><div class="sk-row sk-wrap sk-gap">${msgBtn("W2", t("hr_w2"))}${msgBtn("W6", t("hr_w6"))}${d.is_ceo ? msgBtn("W7", t("hr_w7")) : ""}</div>
			<div class="sk-row sk-wrap sk-gap"><select id="hr-slot" class="sk-select">${slots.slice(0, 12).map((s) => `<option value="${s.date}|${s.time}">${s.date} ${s.time}</option>`).join("")}</select>
				<button class="sk-chip" data-act="hr-book" data-round="Round 1 - Tablet" data-name="${esc(d.name)}">📅 ${t("hr_book_r1")}</button>${d.status === "Shortlisted" || d.is_ceo ? `<button class="sk-chip" data-act="hr-book" data-round="Round 2 - CEO" data-name="${esc(d.name)}">📅 ${t("hr_book_r2")}</button>` : ""}</div>
			<div id="hr-msg-out"></div></section></main>`;
	}
	async function renderInterview() {
		const d = HR.cand || await call("hiring_candidate", { name: HR.candName });
		HR.cand = d;
		if (!HR.iv) {
			// R10 self-service: the illustrated "SK HR Sahayak", the automated-interviewer disclosure, language, consent read aloud, two ticks and a spoken "I agree"
			HR.ivLang = HR.ivLang || d.language || "Marathi";
			const L = HR.ivLang, C = KIOSK_TEXT;
			document.body.classList.add("sk-kiosk");
			root.innerHTML = kioskHeader(d) + `<main class="sk-iv">
				<div class="sk-row sk-wrap">${["Marathi", "Hindi", "English"].map((l) => `<button class="sk-btn sk-iv-huge ${l === L ? "ok" : ""}" data-act="iv-lang" data-lang="${l}">${l === "Marathi" ? "मराठी" : l === "Hindi" ? "हिंदी" : "English"}</button>`).join("")}</div>
				<p class="sk-note">🤖 ${esc(C.disclosure[L])}</p>
				<p class="sk-iv-big" id="iv-consent-text">${esc(C.consent[L])}</p>
				<button class="sk-btn sk-iv-huge" data-act="iv-hear-consent">🔊 ${esc(C.hear[L])}</button>
				<label class="sk-check sk-iv-big"><input id="iv-adult" type="checkbox"> ${esc(C.adult[L])}</label>
				<label class="sk-check sk-iv-big"><input id="iv-agree-tick" type="checkbox"> ${esc(C.agree[L])}</label>
				<button class="sk-btn ok wide sk-iv-huge" data-act="iv-agree">🎤 ${esc(C.say_agree[L])}</button>
				<p class="sk-note" id="iv-agree-status"></p>
				${kioskCallOffice(d)}</main>`;
			return;
		}
		const iv = HR.iv, q = iv.questions[iv.i];
		if (!q) {
			root.innerHTML = kioskHeader(d) + `<main class="sk-iv"><p class="sk-iv-big">🙏 ${t("iv_end")}<br>संपले, धन्यवाद</p><button class="sk-btn ok wide sk-iv-huge" data-act="iv-finish">${t("iv_finish")}</button></main>`;
			return;
		}
		const isTeach = q.code === "C5", tb = d.teach_back || {};
		const text = isTeach ? (iv.lang === "Marathi" ? tb.mr : iv.lang === "Hindi" ? tb.hi : tb.en) : ivText(q, iv.lang);
		root.innerHTML = kioskHeader(d) + `<main class="sk-iv">
			<div class="sk-item-meta">${esc(d.applicant_name)} · ${esc(d.job || "")} · ${t("iv_q")} ${iv.i + 1} / ${iv.questions.length} · ${esc(iv.lang)}</div>
			<p class="sk-iv-big" id="iv-qtext">${esc(text)}</p>${isTeach ? `<p class="sk-note">${t("iv_teach_hint")}</p>` : ""}
			<div class="sk-row sk-wrap"><button class="sk-btn sk-iv-huge" data-act="iv-hear">🔊 ${t("iv_hear")} · प्रश्न ऐका</button>
			<button class="sk-btn ok sk-iv-huge" id="iv-mic" data-act="iv-mic">🎤 ${t("iv_speak")} · ${KIOSK_TEXT.answer_now[iv.lang]}</button><span id="iv-timer" class="sk-iv-timer"></span></div>
			<video id="iv-cam" class="sk-iv-cam" autoplay muted playsinline hidden></video>
			<textarea id="iv-ans" rows="4" placeholder="${t("iv_typed")}">${esc(iv.answers[q.code] || "")}</textarea>
			${q.is_test ? photoField("iv-photo", "📷 " + t("iv_photo") + " · उत्तराचा फोटो घ्या") : ""}
			${isTeach ? `<div class="sk-row sk-wrap"><span>${t("iv_steps")}:</span>${[0, 1, 2, 3, 4].map((n) => `<button class="sk-chip ${iv.steps === n ? "on" : ""}" data-act="iv-steps" data-n="${n}">${n}</button>`).join("")}</div>` : ""}
			<div class="sk-row sk-wrap"><button class="sk-btn sk-iv-huge" data-act="iv-repeat">🔁 ${t("iv_repeat")}</button><button class="sk-btn sk-iv-huge" data-act="iv-skip">⏭ ${t("iv_skip")}</button><button class="sk-btn ok sk-iv-huge" data-act="iv-next">➡️ ${t("iv_next")} · पुढे</button></div>
			${kioskCallOffice(d)}</main>`;
	}
	// ---- R10 self-service pieces: illustrated interviewer, kiosk header, Call office, consent texts (from the server after Start) ----
	const KIOSK_TEXT = {
		disclosure: { English: "This is an automated interviewer of SK Ind Tech Solutions, not a live person.", Marathi: "हा SK Ind Tech Solutions चा स्वयंचलित मुलाखतकार आहे, खरी व्यक्ती नाही.", Hindi: "यह SK Ind Tech Solutions का स्वचालित इंटरव्यूअर है, कोई वास्तविक व्यक्ति नहीं." },
		consent: { English: "Your video and voice will be recorded only for this job. The CEO may view it. Your spoken answers are turned into text and analysed by AI (Claude) and outside speech services. The video is deleted automatically after 7 days, and backup copies are removed within the backup period (up to 30 days). The written answers and scores are kept for 6 months. You may refuse; then you will be interviewed in person with no penalty. To withdraw or ask for deletion at any time, message HR WhatsApp.",
			Marathi: "तुमचा व्हिडिओ आणि आवाज फक्त या नोकरीसाठी रेकॉर्ड केला जाईल. CEO तो पाहू शकतात. तुमची बोललेली उत्तरे मजकुरात बदलून AI (Claude) आणि बाहेरील स्पीच सेवांकडून तपासली जातात. व्हिडिओ ७ दिवसांनी आपोआप हटवला जातो, आणि बॅकअप प्रती बॅकअप कालावधीत (जास्तीत जास्त ३० दिवस) काढल्या जातात. लिखित उत्तरे आणि गुण ६ महिने ठेवले जातात. तुम्ही नकार देऊ शकता; मग तुमची मुलाखत प्रत्यक्ष होईल, कोणताही तोटा नाही. केव्हाही माघार घेण्यासाठी किंवा हटवण्यासाठी HR WhatsApp वर संदेश पाठवा.",
			Hindi: "आपका वीडियो और आवाज़ सिर्फ इस नौकरी के लिए रिकॉर्ड होगी. CEO इसे देख सकते हैं. आपके बोले गए जवाब टेक्स्ट में बदलकर AI (Claude) और बाहरी स्पीच सेवाओं से जाँचे जाते हैं. वीडियो 7 दिन बाद अपने आप हट जाता है, और बैकअप प्रतियाँ बैकअप अवधि (अधिकतम 30 दिन) में हटा दी जाती हैं. लिखित जवाब और अंक 6 महीने रखे जाते हैं. आप मना कर सकते हैं; तब आपका इंटरव्यू आमने-सामने होगा, कोई नुकसान नहीं. कभी भी वापस लेने या हटाने के लिए HR WhatsApp पर संदेश भेजिए." },
		hear: { English: "Hear this", Marathi: "हे ऐका", Hindi: "यह सुनिए" }, adult: { English: "I am 18 or older", Marathi: "मी १८ वर्षांचा/ची किंवा मोठा/मोठी आहे", Hindi: "मैं 18 साल या उससे बड़ा/बड़ी हूँ" },
		agree: { English: "I agree", Marathi: "मला मान्य आहे", Hindi: "मैं सहमत हूँ" }, say_agree: { English: "Tap, then say \"I agree\"", Marathi: "दाबा, मग \"मला मान्य आहे\" म्हणा", Hindi: "दबाइए, फिर \"मैं सहमत हूँ\" कहिए" },
		answer_now: { English: "Answer now", Marathi: "आता उत्तर द्या", Hindi: "अब जवाब दीजिए" }, call: { English: "Call office", Marathi: "ऑफिसला फोन करा", Hindi: "ऑफिस को फोन करें" },
		thanks: { English: "Finished. Thank you! Please hand the tablet back at the office.", Marathi: "संपले. धन्यवाद! कृपया टॅबलेट ऑफिसमध्ये परत द्या.", Hindi: "पूरा हुआ. धन्यवाद! कृपया टैबलेट ऑफिस में वापस दीजिए." },
		locked: { English: "Locked. Office: enter the PIN to continue.", Marathi: "लॉक. ऑफिस: पुढे जाण्यासाठी PIN टाका.", Hindi: "लॉक. ऑफिस: आगे बढ़ने के लिए PIN डालिए." },
	};
	const SAHAYAK = `<svg class="sk-sahayak" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="#e8f1fb"/><circle cx="60" cy="46" r="22" fill="#f1c9a5"/><path d="M38 44c0-16 10-24 22-24s22 8 22 24c-4-6-10-9-22-9s-18 3-22 9z" fill="#3b2a1e"/><circle cx="52" cy="47" r="2.5" fill="#222"/><circle cx="68" cy="47" r="2.5" fill="#222"/><path d="M52 57q8 6 16 0" stroke="#a0522d" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M28 112c2-22 14-34 32-34s30 12 32 34z" fill="#2f6fbf"/><rect x="54" y="78" width="12" height="14" rx="3" fill="#fff"/></svg>`;
	const kioskHeader = (d) => `<div class="sk-kiosk-head">${SAHAYAK}<div><b>SK HR Sahayak</b><br><small>${esc(KIOSK_TEXT.disclosure[HR.ivLang || (HR.iv && HR.iv.lang) || "Marathi"])}</small></div></div>`;
	const kioskCallOffice = (d) => { const ph = (HR.iv && HR.iv.office_phone) || (HR.data && HR.data.office_phone) || ""; return ph ? `<a class="sk-btn wide sk-iv-huge sk-call-office" href="tel:${esc(ph)}">📞 ${esc(KIOSK_TEXT.call[HR.ivLang || (HR.iv && HR.iv.lang) || "Marathi"])}</a>` : ""; };
	function kioskEnd() {
		const L = (HR.iv && HR.iv.lang) || HR.ivLang || "Marathi";
		root.innerHTML = kioskHeader() + `<main class="sk-iv"><p class="sk-iv-big">🙏 ${esc(KIOSK_TEXT.thanks[L])}</p><p class="sk-note">${esc(KIOSK_TEXT.locked[L])}</p>
			<div class="sk-row"><input id="iv-pin" type="password" inputmode="numeric" maxlength="6" placeholder="PIN"><button class="sk-btn ok sk-iv-huge" data-act="iv-unlock">🔓</button></div>${kioskCallOffice()}</main>`;
		if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(KIOSK_TEXT.thanks[L]); u.lang = ivLangCode(L); speechSynthesis.speak(u); }
	}
	// R9.4 / R10: each answer is recorded as video (360p, about 2 MB a minute, up to 2 minutes) with live speech-to-text;
	// the speech measures (start delay, length, pace, long pauses) are information only, never a score
	let ivRec = null, ivAudio = null, ivChunks = [], ivMeta = null, ivTimerId = null, ivVideo = false;
	function ivListen(btn, opts) {
		const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
		const box = document.getElementById("iv-ans");
		if (ivRec || (ivAudio && ivAudio.state === "recording")) return ivStop(btn);
		if (!SR) toast(t("mic_unsupported"), true);
		ivMeta = { t0: Date.now(), first: null, last: null, pauses: 0, words: 0 };
		if (SR) {
			const rec = new SR(); rec.lang = ivLangCode(HR.iv ? HR.iv.lang : HR.ivLang); rec.interimResults = true; rec.continuous = true;
			const base = box && box.value ? box.value.trim() + " " : "";
			rec.onresult = (ev) => { let s = ""; for (let i = 0; i < ev.results.length; i++) s += ev.results[i][0].transcript + " "; const now = Date.now();
				if (!ivMeta.first) ivMeta.first = now; else if (ivMeta.last && now - ivMeta.last > 3000) ivMeta.pauses += 1; ivMeta.last = now;
				if (box) box.value = base + s.trim(); ivMeta.words = s.trim().split(/\s+/).filter(Boolean).length; if (opts && opts.onText) opts.onText(s); };
			rec.onerror = () => { ivRec = null; };
			rec.onend = () => { ivRec = null; if (btn) btn.classList.remove("on"); };
			rec.start(); ivRec = rec;
		}
		if (btn) btn.classList.add("on");
		if (navigator.mediaDevices && window.MediaRecorder) {
			const want = (opts && opts.video === false) ? { audio: true } : { audio: true, video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: "user" } };
			navigator.mediaDevices.getUserMedia(want).catch(() => navigator.mediaDevices.getUserMedia({ audio: true })).then((stream) => {
				ivVideo = stream.getVideoTracks().length > 0;
				const cam = document.getElementById("iv-cam"); if (cam && ivVideo) { cam.srcObject = stream; cam.hidden = false; }
				ivChunks = []; ivAudio = new MediaRecorder(stream, ivVideo ? { videoBitsPerSecond: 250000, audioBitsPerSecond: 32000 } : {});
				ivAudio.ondataavailable = (e) => ivChunks.push(e.data); ivAudio.onstop = () => { stream.getTracks().forEach((tr) => tr.stop()); if (cam) cam.hidden = true; };
				ivAudio.start(1000);
				const limit = (opts && opts.maxSec) || 120, el = document.getElementById("iv-timer");
				ivTimerId = setInterval(() => { const s = Math.round((Date.now() - ivMeta.t0) / 1000); if (el) el.textContent = `⏺ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} / ${Math.floor(limit / 60)}:${String(limit % 60).padStart(2, "0")}`; if (s >= limit) ivStop(btn); }, 500);
			}).catch(() => null);
		}
	}
	function ivStop(btn) {
		if (ivRec) { try { ivRec.stop(); } catch (e) { /* stopped */ } ivRec = null; }
		if (ivAudio && ivAudio.state !== "inactive") ivAudio.stop();
		if (ivTimerId) { clearInterval(ivTimerId); ivTimerId = null; }
		if (btn) btn.classList.remove("on");
		const el = document.getElementById("iv-timer"); if (el) el.textContent = "";
	}
	function ivMeasures() {
		if (!ivMeta) return null;
		const end = Date.now();
		return { start_delay_s: ivMeta.first ? (ivMeta.first - ivMeta.t0) / 1000 : 0, duration_s: (end - ivMeta.t0) / 1000, long_pauses: ivMeta.pauses, words: ivMeta.words };
	}
	async function ivVoiceUrl() {
		if (!ivAudio || !ivChunks.length) return null;
		try { const blob = new Blob(ivChunks, { type: ivAudio.mimeType || (ivVideo ? "video/webm" : "audio/webm") }); ivChunks = []; const f = new File([blob], `${ivVideo ? "video" : "voice"}_${Date.now()}.webm`, { type: blob.type }); return await uploadRetry(f); } catch (e) { return null; }
	}
	async function renderRound2() {
		const d = await call("hiring_round2");
		root.innerHTML = header(t("round2")) + `<main>
			<details class="sk-gap" open><summary class="sk-h">📅 ${t("r2_today")} (${d.today.length})</summary><ul class="sk-list">${d.today.map((c) => candRow(c)).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></details>
			<details class="sk-gap" open><summary class="sk-h">⏳ ${t("r2_waiting")} (${d.waiting.length})</summary><ul class="sk-list">${d.waiting.map((c) => candRow(c)).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></details>
			${d.jobs.map((j) => `<details class="sk-gap"><summary class="sk-h">🏆 ${esc(j.title)} (${j.rows.length})</summary><ul class="sk-list">${j.rows.map((c) => `<li class="sk-item"><button class="sk-fu-main" data-act="hr-open" data-name="${esc(c.name)}"><div class="sk-item-title">#${c.rank} ${esc(c.applicant_name)} · <b>${c.overall != null ? c.overall + "/5" : "—"}</b> · ${esc(c.band || t("hr_scoring_wait"))}</div><div class="sk-item-meta">${esc(c.one_line || "")} · ${esc(c.status)}</div></button></li>`).join("")}</ul></details>`).join("")}</main>`;
	}

	// SK's Round 2 on the tablet (R8, 17-Nov): one question at a time, Round 1 evidence beside it, SK's taps on the right
	async function renderRound2Interview() {
		if (!HR.r2) {
			const r = await call("hiring_r2_start", { applicant: HR.candName }, true);
			HR.r2 = { ...r, i: 0, entries: Object.fromEntries((r.answers || []).map((x) => [x.q, x])) };
			if (!HR.r2.questions.length) HR.r2.questions = [];
		}
		const r = HR.r2, q = r.questions[r.i];
		const r1 = r.round1, lang = state.lang === "Marathi";
		if (!q) {
			root.innerHTML = header(t("r2_screen")) + `<main class="sk-iv"><h2>${esc(r.applicant_name)} · ${esc(r.job || "")}</h2>
				<p class="sk-iv-big">${t("r2_feel")} · एकूण भावना</p><div class="sk-row sk-wrap" id="r2-feel">${[1, 2, 3, 4, 5].map((n) => `<button class="sk-btn sk-iv-huge" data-act="r2-feel" data-n="${n}">${"★".repeat(n)}</button>`).join("")}</div>
				${formField("r2-final-note", t("r2_note"), true)}
				<div class="sk-row sk-wrap"><button class="sk-btn ok sk-iv-huge" data-act="r2-finish" data-d="selected">✅ ${t("hr_selected")} · निवड</button><button class="sk-btn sk-iv-huge" data-act="r2-finish" data-d="hold">⏸ ${t("hr_hold")} · थांबवा</button><button class="sk-btn bad sk-iv-huge" data-act="r2-finish" data-d="not_selected">✖ ${t("hr_not_selected")} · निवड नाही</button></div>
				<p class="sk-note">${t("r2_final_note")}</p></main>`;
			return;
		}
		const e = r.entries[q.q] || { tags: [] };
		const trait = (q.why || "").toLowerCase();
		const ev = r1 ? r1.traits.map((x) => `${esc(t("tr_" + x.skill) || x.skill)} ${esc("★".repeat(x.score || 0) + "☆".repeat(5 - (x.score || 0)))}`).join(" · ") : t("hr_scoring_wait");
		const star = (k, label) => `<div class="sk-row"><span style="flex:1">${label}</span>${[1, 2, 3, 4, 5].map((n) => `<button class="sk-chip ${e[k] === n ? "on" : ""}" data-act="r2-rate" data-k="${k}" data-n="${n}">${n}</button>`).join("")}</div>`;
		root.innerHTML = header(t("r2_screen")) + `<main class="sk-iv sk-r2"><div class="sk-item-meta">${esc(r.applicant_name)} · ${esc(r.job || "")} · ${t("iv_q")} ${r.i + 1} / ${r.questions.length}${q.kind === "claude" ? " · 🧠 " + t("r2_claude_q") : q.kind === "own" ? " · ✍️ " + t("r2_own") : ""}</div>
			<div class="sk-r2-grid"><section class="sk-card">
				<p class="sk-iv-big" id="iv-qtext">${esc(lang && q.mr ? q.mr : q.q)}</p>${q.mr && !lang ? `<p class="sk-note">${esc(q.mr)}</p>` : ""}
				${q.why ? `<p class="sk-note">💡 ${t("r2_why")}: ${esc(q.why)}</p>` : ""}
				<p class="sk-note">📊 ${t("r2_evidence")}: ${ev}</p>${r1 && r1.feedback ? `<details><summary>${t("hr_result")}</summary><pre class="sk-note" style="white-space:pre-wrap">${esc(r1.feedback)}</pre></details>` : ""}
				${(r.round1_answers || []).length ? `<details><summary>▶ ${t("hr_answers")} (${r.round1_answers.length})</summary>${r.round1_answers.map((a) => `<div class="sk-item"><div><div class="sk-item-meta">${esc(a.code)}${a.duration_s ? ` · ${Math.round(a.duration_s)} s` : ""}${a.wpm ? ` · ${a.wpm} wpm` : ""}</div><div>${esc(a.text || "")}</div>${a.video ? `<video controls preload="none" src="${esc(a.video)}" style="max-width:100%"></video>` : a.voice ? `<audio controls src="${esc(a.voice)}"></audio>` : ""}</div></div>`).join("")}</details>` : ""}
				<div class="sk-row sk-wrap"><button class="sk-btn" data-act="iv-hear">🔊 ${t("iv_hear")}</button><button class="sk-btn" data-act="r2-back">◀ ${t("nav_back")}</button><button class="sk-btn" data-act="r2-skip">⏭ ${t("iv_skip")}</button><button class="sk-btn ok" data-act="r2-next">${t("iv_next")} ▶</button></div>
				<div class="sk-row"><input id="r2-ownq" placeholder="${t("r2_add_own")}"><button class="sk-chip" data-act="r2-own">➕</button></div>
			</section><section class="sk-card">
				${star("quality", t("r2_quality"))}${star("confidence", t("r2_confidence"))}${star("attitude", t("r2_attitude"))}${star("flexibility", t("r2_flex"))}
				<p><b>${t("r2_see")}</b></p><div class="sk-row sk-wrap">${r.tags.map((tag) => `<button class="sk-chip ${(e.tags || []).includes(tag) ? "on" : ""}" data-act="r2-tag" data-tag="${esc(tag)}">${esc(lang ? (r.tags_mr[tag] || tag) : tag)}</button>`).join("")}</div>
				<label class="sk-field"><span>🎤 ${t("r2_my_note")}</span><div class="sk-input-row"><textarea id="r2-note" rows="3">${esc(e.note || "")}</textarea>${micBox("r2-note")}</div></label>
			</section></div></main>`;
	}
	function r2Entry() {
		const q = HR.r2.questions[HR.r2.i];
		const e = HR.r2.entries[q.q] || (HR.r2.entries[q.q] = { q: q.q, tags: [] });
		e.note = val("r2-note");
		return e;
	}

	function renderNewJoiner() {
		root.innerHTML = header(t("new_joiner")) + `<main class="sk-form"><p class="sk-note">${t("nj_why")}</p>
			${photoField("nj-photo1", "📷 " + t("nj_form_photo"))}${photoField("nj-photo2", "📷 " + t("nj_id_photo"))}
			${formField("nj-name", t("nj_name"))}
			<label class="sk-field"><span>${t("nj_gender")}</span><select id="nj-gender" class="sk-select"><option value=""></option><option>Male</option><option>Female</option></select></label>
			<label class="sk-field"><span>${t("nj_dob")}</span><input id="nj-dob" type="date"></label>
			<label class="sk-field"><span>${t("nj_join")}</span><input id="nj-join" type="date"></label>
			<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="nj-mobile" type="tel"></div></label>
			<label class="sk-field"><span>${t("email")}</span><div class="sk-input-row"><input id="nj-email" type="email"></div></label>
			${formField("nj-pan", "PAN")}${formField("nj-aadhaar", "Aadhaar")}${formField("nj-address", t("nj_address"), true)}
			${formField("nj-emname", t("nj_emname"))}<label class="sk-field"><span>${t("nj_emmob")}</span><div class="sk-input-row"><input id="nj-emmob" type="tel"></div></label>
			<p class="sk-note">🔒 ${t("nj_no_bank")}</p>
			<button class="sk-btn ok wide" data-act="nj-save">${t("save")}</button></main>`;
	}
	// SK 27-Oct point 5: who sells to each customer, so the Tally sale shows on each salesperson's graph
	let soQ = "", soShown = 60, soData = null;
	async function renderSalesOwner(again) {
		if (!again || !soData) soData = await call("sales_assign_list");
		const d = soData, q = soQ.toLowerCase();
		const all = d.rows.filter((r) => hitQ(q, [r.title, r.meta, r.name]));
		const rows = all.slice(0, soShown);
		const opts = (r) => `<option value=""></option>${d.persons.map((p) => `<option ${r.persons.includes(p) ? "selected" : ""}>${esc(p)}</option>`).join("")}`;
		root.innerHTML = header(t("sales_owner")) + `<main><p class="sk-note">${t("so_why")}</p>
			<p class="sk-note"><b>${d.done} / ${d.total}</b> ${t("so_done")}</p>
			<div class="sk-input-row sk-gap"><input id="so-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(soQ)}"></div>
			<ul class="sk-list">${rows.map((r) => `<li class="sk-item ${r.persons.length ? "" : "k-amber"}"><div class="sk-grow">
				<div class="sk-item-title">${esc(r.title)}</div><div class="sk-item-meta">₹${kAmt(r.sale)} ${t("so_this_year")}${r.customer ? "" : ` · <span class="sk-due">${t("so_no_customer")}</span>`}</div>
				${r.customer ? `<select class="sk-select" data-so="${esc(r.customer)}">${opts(r)}</select>` : ""}</div></li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>
			${moreBtn(all.length, rows.length, "so")}</main>`;
		const inp = root.querySelector("#so-q");
		inp.addEventListener("input", debounceSearch(() => { soQ = inp.value; soShown = 60; return renderSalesOwner(true); }, "#so-q"));
	}
	root.addEventListener("change", async (ev) => {
		const el = ev.target.closest("[data-so]");
		if (!el) return;
		const r = await call("sales_assign", { customer: el.dataset.so, sales_person: el.value }, true);
		const row = soData && soData.rows.find((x) => x.customer === r.customer);
		if (row) { if (!row.persons.length && r.persons.length) soData.done += 1; if (row.persons.length && !r.persons.length) soData.done -= 1; row.persons = r.persons; }
		el.closest(".sk-item").classList.toggle("k-amber", !r.persons.length);
		toast(t("saved"));
	});
	async function renderCustomers() {
		const d = await call("customers", { tab: custTab, q: custQuery, segment: custSeg });
		S.cust = d.rows;
		const tab = (k, label) => `<button class="${custTab === k ? "on" : ""}" data-custtab="${k}">${label}</button>`;
		const segChips = d.main === "Both" && custTab === "mine" ? `<div class="sk-row sk-wrap">${[["", t("seg_all")], ["Cabin", t("seg_cabin")], ["Non-Cabin", t("seg_noncabin")]]
			.map(([k, label]) => `<button class="sk-chip ${custSeg === k ? "on" : ""}" data-custseg="${k}">${label}</button>`).join("")}</div>` : "";
		const tagRow = (r, i) => Object.entries(d.tree).map(([main, subs]) => `<div class="sk-row sk-wrap"><span class="chip2 ${main === "Cabin" ? "navy" : "yel"}">${esc(t(main))}</span>${subs.map((x) =>
			`<button class="sk-chip" data-act="cust-tag" data-i="${i}" data-seg="${esc(x)}">${esc(x)}</button>`).join("")}</div>`).join("");
		root.innerHTML = header(t("customers")) + `<main>
			${d.can_tag ? `<div class="cal-tabs">${tab("mine", "🏠 " + (d.main === "Both" ? t("customers") : t(d.main)))}${tab("not_set", `❓ ${t("seg_not_set")}${d.not_set ? ` (${d.not_set})` : ""}`)}</div>` : ""}
			${segChips}
			<div class="sk-input-row sk-gap"><input id="cust-q" type="search" placeholder="🔎 ${t("search")}" value="${esc(custQuery)}">${micBox("cust-q")}</div>
			${custTab === "not_set" ? `<p class="sk-note">${t("tag_hint")} ${t("seen_by_mgmt")}</p>` : ""}
			${custTab === "not_set" && d.from_tally ? `<button class="sk-btn go wide" data-act="cust-tally">📒 ${t("tag_tally")} (${d.from_tally})</button>` : ""}
			<ul class="sk-list">${d.rows.map((r, i) => `<li class="sk-item"><div style="flex:1">
				<div class="sk-item-title">${esc(r.customer_name || r.name)}</div>
				<div class="sk-item-meta">${[r.segment ? `<span class="chip2 ${r.main === "Cabin" ? "navy" : "yel"}">${esc(r.segment)}</span>` : esc(r.customer_group || ""),
					r.mobile_no ? esc(r.mobile_no) : "", r.orders ? `${money(r.orders)} ${t("orders_word")}` : ""].filter(Boolean).join(" · ")}</div>
				${custTab === "not_set" ? tagRow(r, i) : ""}</div>
				${r.deal ? contactButtons({ doctype: "CRM Deal", name: r.deal, mobile: r.mobile_no, email: r.email_id }) : r.mobile_no ? `<a class="sk-chip" href="tel:${esc(r.mobile_no)}">📞</a>` : ""}</li>`).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul></main>`;
	}

	// Lead Sources (Samir / SK): IndiaMART, JustDial and GeM from mails (free), the Excel upload, mailboxes set up or not
	// SK 8-Dec approve (D): My Quotes - own quotations, newest first, status, amount (before GST) and the PDF
	async function renderMyQuotes() {
		const rows = await call("my_quotes");
		root.innerHTML = header(t("my_quotes")) + `<main><p class="sk-note">${t("mq_why")}</p>
			${rows.length ? `<ul class="sk-list">${rows.map((q) => li(`${esc(q.name)} · ${esc(q.customer_name || q.party_name || "")}`,
				`${esc(q.status || "")} · ${esc(q.transaction_date || "")}${q.net_total ? " · ₹" + Number(q.net_total).toLocaleString("en-IN") + " + GST" : ""}`,
				`<a class="sk-chip" href="${esc(q.pdf)}" target="_blank">📄 ${t("pdf")}</a>`)).join("")}</ul>` : `<p class="sk-muted">${t("mq_none")}</p>`}</main>`;
	}
	async function renderLeadSources() {
		const d = await call("lead_sources_status");
		root.innerHTML = header(t("lead_sources")) + `<main>
			<p class="sk-note">${t("last_check")}: ${esc(d.last_scan ? d.last_scan.slice(0, 16) : "—")}</p>
			<button class="sk-btn go wide" data-act="ls-check">↻ ${t("check_now")}</button>
			<ul class="sk-list sk-gap">${d.sources.map((x) => li(`${x.on ? "🟢" : "⚪"} ${esc(x.source)}`,
				`${x.today} ${t("today")} · ${x.month} ${t("this_month2")}${x.last ? " · " + esc(x.last.slice(0, 16)) : ""}`,
				`<button class="sk-chip ${x.on ? "on" : ""}" data-act="ls-switch" data-setting="${esc(x.setting)}" data-on="${x.on ? 0 : 1}">${x.on ? t("on_word") : t("off_word")}</button>`)).join("")}
				${li(`<span class="sk-muted">🔒 ${t("pull_api")}</span>`, "", "", "sk-off")}</ul>
			${uploadBox()}
			<h3 class="sk-h">${t("mailboxes")}</h3><ul class="sk-list">${d.mailboxes.map((b) => li(esc(b.email), esc(b.who.join(", ")),
				b.set_up ? `<span class="chip2 green">✓ ${t("set_up")}</span>` : `<span class="chip2 red">${t("not_set_up")}</span>`, b.set_up ? "" : "k-lead_new")).join("")}</ul></main>`;
	}
	function uploadBox() {
		return `<div class="sk-form sk-gap">${photoField("ls-file", "📄 " + t("upload_list"), true)}
			<label class="sk-field"><span>${t("source_word")}</span><select id="ls-src" class="sk-select"><option>IndiaMART</option><option>JustDial</option><option>GeM</option><option>Cold calling</option><option>Other</option></select></label>
			<button class="sk-btn ok wide" data-act="ls-upload">⬆ ${t("upload_list")}</button><div id="ls-result"></div></div>`;
	}

	async function mailSheet(doctype, name, email) {
		const ready = (await call("my_mail")).ready;
		if (!ready) { window.location.href = "mailto:" + (email || ""); return; }
		const d = await call("crm_detail", { doctype, name });
		const files = [...d.quotations.map((q) => ({ id: "Quotation:" + q.name, label: "📄 " + q.name })),
			...d.sales_orders.map((q) => ({ id: "Sales Order:" + q.name, label: "📄 " + q.name })),
			...d.files.filter((f) => f.for_customer).map((f) => ({ id: f.name, label: "📎 " + f.file_name }))];
		sheet(`<h3 class="sk-h">✉️ ${t("email")}</h3>
			<label class="sk-field"><span>${t("to")}</span><div class="sk-input-row"><input id="f-mto" type="email" value="${esc(email || "")}"></div></label>
			${formField("f-msub", t("subject"))}${formField("f-mbody", t("message"), true)}
			${files.length ? `<h3 class="sk-h">${t("attach_files")}</h3><div class="sk-chips">${files.map((f) => `<button class="sk-chip" data-mfile="${esc(f.id)}">${esc(f.label)}</button>`).join("")}</div>` : ""}
			<button class="sk-btn ok wide" data-act="mail-send" data-doctype="${esc(doctype)}" data-name="${esc(name)}">✉️ ${t("send_mail")}</button>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	// ---------- Company & Products library, FAQ, messages, Sales Manual ----------
	let libCat = "Company", libItems = [];
	const absUrl = (u) => (u && u.startsWith("/") ? location.origin + u : u || "");
	function libraryList(rows) {
		libItems = libItems.concat(rows.filter((r) => !libItems.some((x) => x.name === r.name)));
		const mr = state.lang === "Marathi";
		return `<ul class="sk-list">${rows.map((r) => {
			const text = (mr && r.text_marathi) || r.text || "";
			const open = r.open_url ? `<a class="sk-chip" href="${esc(r.open_url)}" target="_blank">${r.kind === "link" ? "🔗" : "📄"} ${t("open")}</a>` : "";
			const send = r.sendable ? `<button class="sk-chip" data-act="lib-wa" data-item="${esc(r.name)}">💬 ${t("send")}</button>` : "";
			const share = r.sendable && r.kind === "file" ? `<button class="sk-chip" data-act="share-pdf" data-pdf="${esc(r.open_url)}" data-file="${esc(r.title)}">↗ ${t("share_pdf")}</button>` : "";
			const copy = text ? `<button class="sk-chip" data-act="lib-copy" data-item="${esc(r.name)}">⧉ ${t("copy")}</button>` : "";
			return `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${esc((mr && r.title_marathi) || r.title)}</div>
				${r.product && r.product !== "All" ? `<div class="sk-item-meta">${esc(r.product)}</div>` : ""}
				${text ? `<div class="sk-libtext">${esc(text)}</div>` : ""}<div class="sk-row">${open}${send}${share}${copy}</div></div></li>`;
		}).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>`;
	}
	// point 8: one card per product, used everywhere; the internal part is never put in a customer message
	function productMessage(c) {
		const mr = state.lang === "Marathi";
		return [(mr && c.title_marathi) || c.title, (mr && c.text_marathi) || c.text, c.sizes, c.file ? absUrl(c.file) : "", c.video_link, c.link]
			.filter(Boolean).join("\n");
	}
	function productStrip(cards) {
		S.pcards = cards;
		return `<div class="sk-pstrip">${cards.map((c, i) => `<div class="sk-pcard">${c.photos && c.photos[0] ? `<img src="${esc(c.photos[0])}" alt="">` : `<div class="sk-pph">📷</div>`}
			<b>${esc((state.lang === "Marathi" && c.title_marathi) || c.title)}</b>
			<button class="sk-chip on" data-act="p-send" data-i="${i}">💬 ${t("send")}</button></div>`).join("")}</div>`;
	}
	async function renderProducts() {
		const cat = await call("product_catalogue");
		const mr = state.lang === "Marathi";
		const all = [].concat(...Object.values(cat));
		S.pcards = all;
		return Object.entries(cat).map(([main, rows]) => `<h3 class="sk-h">${esc(t(main))}</h3><ul class="sk-list">${rows.map((c) => {
			const i = all.indexOf(c);
			if (!c.ready) return `<li class="sk-item sk-off"><div><div class="sk-item-title">${esc(c.title)}</div><div class="sk-item-meta">${t("card_missing")}</div></div></li>`;
			return `<li class="sk-item"><div class="sk-grow">${c.photos.length ? `<div class="sk-pstrip">${c.photos.slice(0, 5).map((p) => `<a href="${esc(p)}" target="_blank"><img class="sk-pthumb" src="${esc(p)}" alt=""></a>`).join("")}</div>` : ""}
				<div class="sk-item-title">${esc((mr && c.title_marathi) || c.title)}</div>
				${(mr && c.text_marathi) || c.text ? `<div class="sk-libtext">${esc((mr && c.text_marathi) || c.text)}</div>` : ""}
				${c.sizes ? `<div class="sk-libtext">📐 ${esc(c.sizes)}</div>` : ""}
				${c.internal_notes ? `<div class="sk-item-meta">🔒 ${esc(c.internal_notes)}</div>` : ""}
				<div class="sk-row sk-wrap">${c.file ? `<a class="sk-chip" href="${esc(c.file)}" target="_blank">📄 ${t("brochure")}</a>` : ""}${c.video_link ? `<a class="sk-chip" href="${esc(c.video_link)}" target="_blank">▶ Video</a>` : ""}
				<button class="sk-chip on" data-act="p-send" data-i="${i}">💬 ${t("send")}</button></div></div></li>`;
		}).join("") || `<li class="sk-empty">${t("nothing")}</li>`}</ul>`).join("");
	}
	async function renderLibrary() {
		const cats = ["Company", "Product", "Customer FAQ", "Message Template", "Sales Manual"];
		if (libCat === "Product") {
			const body = await renderProducts();
			root.innerHTML = header(t("library")) + `<main><div class="cal-tabs sk-wrap">${cats.map((c) => `<button class="${libCat === c ? "on" : ""}" data-libcat="${esc(c)}">${t("cat_" + c)}</button>`).join("")}</div>${body}</main>`;
			return;
		}
		const rows = await call("library", { category: libCat });
		root.innerHTML = header(t("library")) + `<main><div class="cal-tabs sk-wrap">${cats.map((c) => `<button class="${libCat === c ? "on" : ""}" data-libcat="${esc(c)}">${t("cat_" + c)}</button>`).join("")}</div>
			${libraryList(rows)}</main>`;
	}
	function libMessage(item) {
		const mr = state.lang === "Marathi";
		return [(mr && item.title_marathi) || item.title, (mr && item.text_marathi) || item.text, absUrl(item.open_url)].filter(Boolean).join("\n");
	}
	// send any text on WhatsApp: 1) Self 2) Customer (current lead) or pick one of my leads, or type a number
	async function waTextSheet(text) {
		await myContacts();
		const self = (state.home && state.home.mobile) || "";
		const mobile = (current && current.mobile) || "";
		sheet(`<h3 class="sk-h">${t("send_to")}</h3>
			<div class="sk-contact sk-two"><button class="sk-chip" data-wa-pick="${esc(self)}">👤 1) ${t("self")}</button>
				<button class="sk-chip ${mobile ? "on" : ""}" data-wa-pick="${esc(mobile)}">🧑‍💼 2) ${t("customer")}</button></div>
			${contactSelect("f-wawho")}
			<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="f-wa" type="tel" value="${esc(mobile)}"></div></label>
			<label class="sk-field"><span>${t("message")}</span><textarea id="f-watext" enterkeyhint="enter" rows="4">${esc(text)}</textarea></label>
			<button class="sk-btn ok wide" data-act="wa-text">💬 ${t("send")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		const sel = document.getElementById("f-wawho");
		sel.addEventListener("change", () => { const o = sel.selectedOptions[0]; if (o && o.dataset.mobile) document.getElementById("f-wa").value = o.dataset.mobile; });
	}

	// ---------- Store and Purchase (SK drafts F01 / F02, 26-Oct-2026) ----------
	// Store and Purchase people mostly tap and take photos; numbers can be spoken with the 🎤. Every save makes the
	// ERPNext document under their own login (drafts where Accounts / the owner must check first).
	const S = {}; // screen state: lists from the server, the picked PO / job / order, the items picked for rates
	const num = (x) => Number(x || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
	// point 8 (SK 26-Oct): no "Rs 0" anywhere; an amount that is zero or not known is simply not shown
	const money = (x) => (Number(x || 0) ? "Rs " + Number(x).toLocaleString("en-IN", { maximumFractionDigits: 0 }) : "");
	const qtyBox = (id, value, label) => `<input id="${id}" name="sk-n-${id}" class="sk-qty" type="number" autocomplete="off" inputmode="decimal" step="any" value="${value == null ? "" : esc(value)}" aria-label="${esc(label || "")}">`;
	const empty = () => `<li class="sk-empty">${t("nothing")}</li>`;
	const li = (title, meta, right, extra) => `<li class="sk-item ${extra || ""}"><div><div class="sk-item-title">${title}</div><div class="sk-item-meta">${meta || ""}</div></div>${right || ""}</li>`;
	function pick(id, label, list, attr) {
		return `<label class="sk-field"><span>${esc(label)}</span><select id="${id}" class="sk-select" ${attr || ""}><option value=""></option>${(list || []).map((x) => typeof x === "string" ? `<option>${esc(x)}</option>` : `<option value="${esc(x.value)}">${esc(x.label)}</option>`).join("")}</select></label>`;
	}
	// type or speak a few letters, then pick from the list (suppliers / items from ERPNext)
	// SK 28-Oct (Rev 1 point 13): suggestions show under the box as you type (name, code, stock); tap one to pick it.
	// Item boxes also find the item from a photo (point 19).
	function finder(id, label, kind) {
		return `<div class="sk-field"><span>${esc(label)}</span><div class="sk-input-row"><input id="${id}" data-find="${kind}" autocomplete="off">
			${micBox(id)}</div>${kind === "item" ? `<button type="button" class="sk-chip sk-gap" data-pmatch="${id}">📷 ${t("pm_find")}</button>` : ""}
			<div class="sk-sugg" id="${id}-sg"></div></div>`;
	}
	// search boxes: Follow-up list and the customer list in Add call
	let fuTimer = null;
	root.addEventListener("input", (ev) => {
		const el = ev.target;
		if (el.id === "cp-cust") {
			clearTimeout(fuTimer);
			fuTimer = setTimeout(async () => {
				const dl = document.getElementById("cp-cust-dl");
				const hit = dl && [...dl.options].find((x) => x.value === el.value);
				if (hit) {
					const o = await call("complaint_orders", { customer: el.value });
					const sel = document.getElementById("cp-order");
					if (sel) sel.innerHTML = o.orders.map((r) => `<option value="${esc(r.name)}">${esc(r.name)} · ${esc(r.items)} · ${esc(r.transaction_date)}</option>`).join("") + `<option value=""></option>`;
					return;
				}
				const d = await call("customers", { tab: "pick", q: el.value });
				if (dl) dl.innerHTML = d.rows.map((r) => `<option value="${esc(r.name)}">${esc(r.customer_name)}${r.segment ? " · " + esc(r.segment) : ""}</option>`).join("");
			}, 300);
			return;
		}
		if (el.id === "f-org" || el.id === "f-first" || el.id === "f-mobile") {
			// SK 14-Nov: an existing customer's old data appears while typing; one tap fills the form (nothing typed twice)
			clearTimeout(fuTimer);
			fuTimer = setTimeout(async () => {
				const sg = document.getElementById("f-org-sg");
				if (!sg) return;
				const q = el.value.trim();
				if (q.length < 3 || (el.id === "f-mobile" && q.replace(/\D/g, "").length < 6)) { sg.innerHTML = ""; return; }
				const rows = await call("lead_lookup", { q }).catch(() => []);
				if (val(el.id).trim() !== q) return;
				S.leadPicks = rows;
				const kind = (r) => r.type === "Customer" ? "🏢 " + t("ex_customer") : r.type === "Lead" ? "📇 " + t("ex_old_lead") + (r.status ? " · " + r.status : "") + (r.owner ? " · " + r.owner : "") : r.type === "Deal" ? "🤝 " + t("ex_old_deal") + (r.status ? " · " + r.status : "") + (r.owner ? " · " + r.owner : "") : "🏷 " + t("ex_org");
				sg.innerHTML = rows.map((r, i) => `<button type="button" class="sk-sg" data-leadpick="${i}"><span><b>${esc(r.customer_name)}</b><small>${esc([kind(r), r.contact, r.mobile, r.segment, r.gstin ? "GSTIN " + r.gstin : (r.customer ? t("no_gstin") : ""), r.salesperson ? t("ex_sales") + " " + r.salesperson : "", r.last_order ? t("ex_last_order") + " " + r.last_order : r.last_activity ? t("ex_last_activity") + " " + r.last_activity : ""].filter(Boolean).join(" · "))}</small></span></button>`).join("");
			}, 300);
			return;
		}
		if (el.id === "faq-q") { clearTimeout(fuTimer); fuTimer = setTimeout(() => { faqQuery = el.value; renderTraining().then(() => { const i = document.getElementById("faq-q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 400); return; }
		if (el.id === "vm-q") { clearTimeout(fuTimer); fuTimer = setTimeout(() => { vmQuery = el.value; renderViewMember().then(() => { const i = document.getElementById("vm-q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 300); return; }
		if (el.id === "cust-q") { clearTimeout(fuTimer); fuTimer = setTimeout(() => { custQuery = el.value; renderCustomers().then(() => { const i = document.getElementById("cust-q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 400); return; }
		// SK 20-Nov: letters typed while the list was loading were lost (the new box showed the old text): carry them over
		if (el.id === "fu-q") { clearTimeout(fuTimer); fuTimer = setTimeout(() => { fuQuery = el.value; renderFollowUp().then(() => { const i = document.getElementById("fu-q"); if (i) { if (el !== i && el.value !== fuQuery) { i.value = el.value; i.dispatchEvent(new Event("input", { bubbles: true })); } i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 400); return; }
		if (el.dataset && el.dataset.filter) {
			const q = el.value.toLowerCase();
			const sel = document.getElementById(el.dataset.filter);
			if (!sel) return;
			let first = null;
			[...sel.options].forEach((o) => { const hit = !o.value || o.text.toLowerCase().includes(q) || (o.dataset.mobile || "").includes(q); o.hidden = !hit; if (hit && o.value && !first) first = o; });
			if (q && first) sel.value = first.value;
		}
	});
	let findTimer = null;
	root.addEventListener("input", (ev) => {
		const el = ev.target;
		if (!el.dataset || !el.dataset.find) return;
		clearTimeout(findTimer);
		findTimer = setTimeout(async () => {
			const sg = document.getElementById(el.id + "-sg");
			if (!el.value.trim()) { if (sg) sg.innerHTML = ""; return; }
			if (el.dataset.find === "customer") { // SK 21-Nov photo entry: customer picked the same way as the supplier
				const d = await call("customers", { tab: "pick", q: el.value });
				if (sg) sg.innerHTML = d.rows.slice(0, 8).map((r) => `<button type="button" class="sk-sg" data-sgfor="${esc(el.id)}" data-sgval="${esc(r.name)}"><span><b>${esc(r.customer_name)}</b><small>${esc(r.name)}</small></span></button>`).join("") || `<p class="sk-note">${t("nothing")}</p>`;
				return;
			}
			const rows = el.dataset.find === "supplier" ? await call("buy_suppliers", { q: el.value }) : await call("store_search", { q: el.value });
			if (rows.some((r) => (r.item_code || r.name) === el.value)) { if (sg) sg.innerHTML = ""; return; } // already picked
			if (sg) sg.innerHTML = rows.slice(0, 8).map((r) => el.dataset.find === "supplier"
				? `<button type="button" class="sk-sg" data-sgfor="${esc(el.id)}" data-sgval="${esc(r.name)}"><span><b>${esc(r.supplier_name)}</b><small>${esc(r.name)}</small></span></button>`
				: suggRow(el.id, r)).join("") || `<p class="sk-note">${t("nothing")}</p>`;
		}, 300);
	});

	async function renderStockCheck() {
		root.innerHTML = header(t("stock_check")) + `<main class="sk-form">${formField("s-q", t("search_item"))}
			<button class="sk-btn go wide" data-act="st-search">🔎 ${t("search")}</button><ul class="sk-list sk-gap" id="s-res"></ul></main>`;
		return stockResults("");
	}
	async function stockResults(q) {
		S.items = await call("store_search", { q });
		document.getElementById("s-res").innerHTML = S.items.map((r, i) => li(`${esc(r.item_name)} ${r.low ? `<span class="sk-due">${t("low")}</span>` : ""}`,
			`${esc(r.item_code)} · ${esc(r.group || "")}<br>${r.warehouses.map((w) => `${esc(w.warehouse)}: ${num(w.qty)}`).join(" · ")}`,
			`<button class="sk-open" data-act="st-item" data-i="${i}"><b>${num(r.qty)}</b> ${esc(r.uom || "")}<br><small>${money(r.value)}</small></button>`)).join("") || empty();
	}
	async function itemSheet(code) {
		const d = await call("store_item", { item_code: code });
		const mv = (rows) => rows.map((r) => `<li>${esc(r.posting_date)} · ${num(r.actual_qty)} · ${esc(r.voucher_type)} ${esc(r.voucher_no)}</li>`).join("") || `<li>${t("none")}</li>`;
		sheet(`<h3 class="sk-h">📦 ${esc(d.item_name)}</h3><p class="sk-note">${esc(d.item_code)} · ${esc(d.item_group || "")}</p>
			<b>${t("received")}</b><ul class="sk-mini">${mv(d.received)}</ul><b>${t("issued")}</b><ul class="sk-mini">${mv(d.issued)}</ul>
			<b>${t("used_in_jobs")}</b><ul class="sk-mini">${d.jobs.map((j) => `<li>${esc(j.work_order)} · ${num(j.qty)}</li>`).join("") || `<li>${t("none")}</li>`}</ul>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	async function renderReceive() {
		[S.pos, S.prs] = await Promise.all([call("store_open_pos"), call("store_receipts_to_post").catch(() => [])]);
		// SK 27-Oct: a saved receipt is a draft until Store checks the material and posts it; only then stock goes up
		const toPost = S.prs.length ? `<h3 class="sk-h">✅ ${t("to_post")} (${S.prs.length})</h3><p class="sk-note">${t("to_post_help")}</p>
			<ul class="sk-list">${S.prs.map((r, i) => li(esc(r.supplier_name || r.supplier), `${esc(r.name)} · ${esc(r.posting_date)} · ${esc(r.by || "")}<br>${r.items.map((x) =>
				`${esc(x.item_name || x.item_code)} ${num(x.qty)} ${esc(x.uom || "")}${x.rate ? " @ " + money(x.rate) : ` · <span class="sk-due">${t("rate_missing")}</span>`}`).join("<br>")}${r.reason ? `<br><span class="sk-due">${esc(r.reason)}</span>` : ""}`,
				`<div class="sk-col"><button class="sk-chip on" data-act="st-pr-post" data-i="${i}">✓ ${t("post")}</button><button class="sk-chip" data-act="st-pr-drop" data-i="${i}">🗑 ${t("remove_dup")}</button></div>`)).join("")}</ul>` : "";
		root.innerHTML = header(t("receive")) + `<main><p class="sk-note">${t("receive_help")}</p><ul class="sk-list">${S.pos.map((p, i) => li(esc(p.supplier_name),
			`${esc(p.name)} · ${t("due")} ${esc(p.schedule_date || "")} · ${p.items.length} ${t("open_items")}`,
			`<button class="sk-chip on" data-act="st-po" data-i="${i}">${t("receive")}</button>`, p.late ? "k-lead_new" : "")).join("") || empty()}</ul>
			<button class="sk-btn wide sk-gap" data-act="st-nopo">📝 ${t("rq_came_no_po")}</button>${toPost}</main>`;
	}
	function receiveForm(i) {
		const p = S.pos[i];
		S.po = p;
		root._ocrText = "";
		root.innerHTML = header(t("receive")) + `<main class="sk-form"><h3 class="sk-h">${esc(p.supplier_name)} · ${esc(p.name)}</h3>
			${photoField("r-challan", "📷 " + t("challan_photo"))}${formField("r-billno", t("bill_no_q"))}
			<ul class="sk-list">${p.items.map((r, k) => li(esc(r.item_name), `${t("ordered")} ${num(r.qty)} · ${t("pending")} ${num(r.pending)} ${esc(r.uom || "")}`,
				`<div class="sk-input-row sk-countbox">${qtyBox("r-q" + k, r.pending, r.item_name)}${countBtn("r-q" + k)}${pcBtn("r-q" + k, r.item_code, "receive")}</div>`)).join("")}</ul>
			${photoField("r-goods", "📷 " + t("goods_photo") + " *")}${formField("r-note", t("note_q"))}
			<button class="sk-btn go wide" data-act="st-receive">${t("save_receipt")}</button></main>`;
	}
	// SK 27-Oct: material that came without a PO is not received; Store raises an urgent requisition with the challan
	function receiveNoPo() {
		RQ = { items: [], priority: "Urgent", noPo: true, tab: "new" };
		return renderRequisition(true);
	}

	async function renderIssue() {
		S.wos = await call("store_work_orders");
		root.innerHTML = header(t("issue")) + `<main><p class="sk-note">${t("issue_help")}</p><ul class="sk-list">${S.wos.map((w, i) => li(`${w.customer ? `${esc(w.customer)} · ` : ""}${esc(w.item_name || w.production_item)}`,
			`${esc(w.name)} · ${num(w.qty)} · ${(w.job_cards || []).map((j) => esc(j.operation || "")).filter(Boolean).join(", ")}`,
			`<button class="sk-chip on" data-act="st-wo" data-i="${i}">${t("issue")}</button>`)).join("") || empty()}</ul></main>`;
	}
	function issueForm(i) {
		const w = S.wos[i];
		S.wo = w;
		root.innerHTML = header(t("issue")) + `<main class="sk-form"><h3 class="sk-h">${w.customer ? esc(w.customer) + " · " : ""}${esc(w.size || w.item_name || w.production_item)} · ${esc(w.name)}</h3>
			${pick("i-jc", t("job_card"), (w.job_cards || []).map((j) => ({ value: j.name, label: `${w.customer ? w.customer + " · " : ""}${w.size || w.item_name || ""} · ${j.operation || ""} · ${j.name}` })))}
			<ul class="sk-list">${w.items.map((r, k) => li(esc(r.item_name || r.item_code), `${t("needed")} ${num(r.required_qty)} · ${t("given")} ${num(r.transferred_qty)} · ${esc(r.source_warehouse || "")}`,
				`<div class="sk-input-row sk-countbox">${qtyBox("i-q" + k, "", r.item_name)}${countBtn("i-q" + k)}${pcBtn("i-q" + k, r.item_code, "issue")}</div>`)).join("")}</ul>
			${finder("i-extra", t("other_item"), "item")}<label class="sk-field"><span>${t("qty")}</span><div class="sk-input-row sk-countbox">${qtyBox("i-extra-q")}${countBtn("i-extra-q")}${pcBtn("i-extra-q", "#i-extra", "issue")}</div></label>
			${formField("i-who", t("taken_by"))}${photoField("i-photo", "📷 " + t("taker_photo"))}
			<button class="sk-btn ok wide" data-act="st-issue">✓ ${t("issue")}</button></main>`;
	}

	async function renderStoreRequests() {
		S.reqs = await call("store_requests", { kind: "store" });
		root.innerHTML = header(t("store_requests")) + `<main><ul class="sk-list">${S.reqs.map((r, i) => li(`${esc(r.item_name)} · ${num(r.qty)} ${esc(r.uom || "")}`,
			`${esc(r.by)} · ${esc(r.request)}${r.work_order ? " · " + esc(r.work_order) : ""} · ${t("needed_by")} ${esc(r.needed_by)}${r.age_hours > 2 ? ` <span class="sk-due">${num(r.age_hours)} h</span>` : ""}`,
			`<div class="sk-col">${r.short ? `<span class="sk-due">${t("short")} ${num(r.short)}</span><button class="sk-chip" data-act="st-req-buy" data-i="${i}">→ ${t("to_purchase")}</button>`
				: `<button class="sk-chip on" data-act="st-req-issue" data-i="${i}">${t("issue")}</button>`}</div>`, r.short ? "k-lead_new" : "")).join("") || empty()}</ul></main>`;
	}

	async function renderDispatch() {
		S.sos = await call("store_dispatch_orders");
		root.innerHTML = header(t("dispatch")) + `<main><ul class="sk-list">${S.sos.map((o, i) => li(esc(o.customer_name), `${esc(o.name)} · ${money(o.grand_total)} · ${t("due")} ${esc(o.delivery_date || "")}`,
			`<button class="sk-chip on" data-act="st-so" data-i="${i}">${t("dispatch")}</button>`)).join("") || empty()}</ul></main>`;
	}
	function dispatchForm(i) {
		const o = S.sos[i];
		S.so = o;
		root.innerHTML = header(t("dispatch")) + `<main class="sk-form"><h3 class="sk-h">${esc(o.customer_name)} · ${esc(o.name)}</h3>
			${photoField("d-cabin", "📷 " + t("loaded_photo"))}${photoField("d-plate", "📷 " + t("plate_photo"))}
			${formField("d-vehicle", t("vehicle_no"))}<label class="sk-field"><span>${t("driver_mobile")}</span><div class="sk-input-row"><input id="d-driver" type="tel"></div></label>
			${formField("d-note", t("note_q"))}<button class="sk-btn ok wide" data-act="st-dispatch">✓ ${t("dispatch_tell")}</button></main>`;
	}

	async function renderLowStock() {
		S.low = await call("store_low_stock");
		root.innerHTML = header(t("low_stock")) + `<main><ul class="sk-list">${S.low.map((r) => li(esc(r.item_name), `${esc(r.warehouse)} · ${t("have")} ${num(r.qty)} · ${t("reorder_at")} ${num(r.level)}`,
			`<span class="sk-chip">${t("order")} ${num(r.order)}</span>`, "k-lead_new")).join("") || `<li class="sk-empty">${t("no_low")}</li>`}</ul>
			${S.low.length ? `<button class="sk-btn go wide" data-act="st-order-low">${t("send_all_purchase")} (${S.low.length})</button>` : ""}</main>`;
	}

	// SK 29-Oct: Check & Submit — every draft the person's function submits, big numbers, one Submit with a confirm
	async function renderToSubmit() {
		S.drafts = await call("drafts_mine");
		root.innerHTML = header(t("to_submit")) + `<main><p class="sk-note">${t("ds_why")}</p><ul class="sk-list">${S.drafts.map((r, k) => li(
			`${esc(t(r.doctype) || r.doctype)} · ${esc(r.name)}`, `${esc(r.party)} · ${esc(r.by)} · ${esc(r.modified)}`,
			`${r.amount !== null ? `<b class="sk-big">${num(r.amount)}</b>` : ""}<button class="sk-btn go" data-ds-open="${k}">${t("ds_check")}</button>`)).join("")
			|| `<li class="sk-empty">${t("ds_none")}</li>`}</ul></main>`;
	}
	async function draftSheet(k) {
		const r = S.drafts[k];
		const d = await call("drafts_lines", { doctype: r.doctype, name: r.name });
		const sr = r.doctype === "Stock Reconciliation";
		const rows = d.lines.map((x) => `<tr><td>${esc(x.item)}</td>${sr ? `<td class="sk-big">${num(x.old)}</td><td class="sk-big">${num(x.new)}</td>
			<td class="sk-big ${x.diff < 0 ? "bad" : "ok"}">${x.diff > 0 ? "+" : ""}${num(x.diff)}</td>` : `<td class="sk-big">${num(x.qty)} ${esc(x.uom)}</td><td class="sk-big">${num(x.amount)}</td>`}</tr>`).join("");
		sheet(`<h3 class="sk-h">✅ ${esc(t(r.doctype) || r.doctype)} ${esc(r.name)}</h3><p class="sk-note">${esc(d.party)}</p>
			<div class="sk-table-wrap"><table class="sk-table"><tr><th>${t("ds_item")}</th>${sr ? `<th>${t("ds_old")}</th><th>${t("ds_new")}</th><th>${t("ds_diff")}</th>` : `<th>${t("ds_qty")}</th><th>₹</th>`}</tr>${rows}</table></div>
			${d.total ? `<p class="sk-big">${t("ds_total")}: ${num(d.total)}</p>` : ""}
			<button class="sk-btn go wide" data-ds-submit="${k}">✅ ${t("ds_submit")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	document.addEventListener("click", async (ev) => {
		const o = ev.target.closest("[data-ds-open], [data-ds-submit]");
		if (!o) return;
		try {
			if (o.dataset.dsOpen !== undefined) return await draftSheet(Number(o.dataset.dsOpen));
			const r = S.drafts[Number(o.dataset.dsSubmit)];
			if (!window.confirm(`${r.name}: ${t("ds_sure")}`)) return;
			o.disabled = true;
			await call("drafts_submit", { doctype: r.doctype, name: r.name }, true);
			closeSheet();
			toast(`✓ ${r.name} ${t("ds_done")}`);
			return renderToSubmit();
		} catch (e) { o.disabled = false; toast(e.message, true); }
	});

	async function renderStockCount() {
		const whs = await call("store_warehouses");
		root.innerHTML = header(t("stock_count")) + `<main class="sk-form">${pick("c-wh", t("store_name"), whs, 'data-act-change="st-count-wh"')}<div id="c-list"></div></main>`;
		document.getElementById("c-wh").addEventListener("change", countList);
	}
	async function countList() {
		const wh = val("c-wh");
		S.count = wh ? await call("store_count_list", { warehouse: wh }) : [];
		document.getElementById("c-list").innerHTML = `<p class="sk-note">${t("count_help")}</p><ul class="sk-list">${S.count.map((r, k) => li(esc(r.item_name),
			`${esc(r.item_code)} · ERPNext ${num(r.qty)}`, `<div class="sk-input-row sk-countbox">${qtyBox("c-q" + k, "", r.item_name)}${countBtn("c-q" + k)}${pcBtn("c-q" + k, r.item_code, "stock_count")}${micBox("c-q" + k)}</div>`)).join("") || empty()}</ul>
			${photoField("c-photo", "📷 " + t("rack_photo"))}<button class="sk-btn go wide" data-act="st-count">${t("send_differences")}</button>`;
	}

	async function renderNewItem() {
		const o = await call("store_item_options");
		root.innerHTML = header(t("new_item")) + `<main class="sk-form">${photoField("n-photo", "📷 " + t("item_photo"))}${formField("n-name", t("item_name"))}
			<div id="n-similar"></div>${pick("n-group", `${t("group")} (${t("auto_blank")})`, o.groups)}${pick("n-uom", `${t("unit")} (${t("auto_blank")})`, o.uoms)}${pick("n-wh", t("store_name"), o.warehouses)}
			<button class="sk-btn go wide" data-act="st-new-item">${t("send_approval")}</button></main>`;
		document.getElementById("n-name").addEventListener("change", async () => {
			const rows = await call("store_similar", { name: val("n-name") });
			document.getElementById("n-similar").innerHTML = rows.length ? `<p class="sk-note">⚠ ${t("similar")}: ${rows.map((r) => `${esc(r.item_name)} (${esc(r.item_code)})`).join(", ")}</p>` : "";
		});
	}

	// ---------- Purchase ----------
	async function renderBuyRequests() {
		S.breqs = await call("buy_requests");
		root.innerHTML = header(t("buy_requests")) + `<main><ul class="sk-list">${S.breqs.map((r, i) => li(`<label class="sk-check"><input type="checkbox" data-breq="${i}"> ${esc(r.item_name)} · ${num(r.qty)} ${esc(r.uom || "")}</label>`,
			`${esc(r.by)} · ${esc(r.request)} · ${t("needed_by")} ${esc(r.needed_by)}${r.last_rate ? ` · ${t("last")} ${money(r.last_rate)} (${esc(r.last_supplier)})` : ""}`,
			`<div class="sk-col">${r.urgent ? `<span class="sk-due">${t("urgent")}</span>` : ""}<button class="sk-chip on" data-act="pu-rq-po" data-i="${i}">📄 PO</button></div>`, r.urgent ? "k-lead_new" : "")).join("") || empty()}</ul>
			${S.breqs.length ? `<button class="sk-btn go wide" data-act="pu-rates-selected">💬 ${t("get_rates_selected")}</button>` : ""}</main>`;
	}

	async function renderGetRates() {
		S.rateItems = S.rateItems || [];
		const first = S.rateItems[0];
		const sugg = first ? await call("buy_suggest", { item_code: first.item_code }) : [];
		S.sugg = sugg;
		const d = new Date(); d.setDate(d.getDate() + 3);
		root.innerHTML = header(t("get_rates")) + `<main class="sk-form">
			<h3 class="sk-h">${t("items")}</h3><ul class="sk-list">${S.rateItems.map((r, k) => li(esc(r.item_name || r.item_code), "", qtyBox("g-q" + k, r.qty))).join("") || `<li class="sk-empty">${t("add_item_first")}</li>`}</ul>
			${finder("g-item", t("add_item"), "item")}<label class="sk-field"><span>${t("qty")}</span>${qtyBox("g-qty")}</label>
			<button class="sk-btn wide" data-act="pu-add-item">+ ${t("add_item")}</button>
			<h3 class="sk-h">${t("suppliers")}</h3><ul class="sk-list">${sugg.map((s, k) => li(`<label class="sk-check"><input type="checkbox" data-sup="${esc(s.name)}" ${k < 3 ? "checked" : ""}> ${esc(s.supplier_name)}</label>`,
				[s.gstin, s.supplier_group, s.last_bill && t("last") + " " + s.last_bill].filter(Boolean).map(esc).join(" · "))).join("") || `<li class="sk-empty">${t("no_suggestion")}</li>`}</ul>
			${finder("g-sup", t("add_supplier"), "supplier")}
			<label class="sk-field"><span>${t("need_by")}</span><input id="g-date" type="date" class="sk-select" value="${d.toISOString().slice(0, 10)}"></label>
			<button class="sk-btn go wide" data-act="pu-rfq">💬 ${t("send_rate_request")}</button></main>`;
	}
	function rfqSent(r) {
		S.rfq = r;
		sheet(`<h3 class="sk-h">✅ ${esc(r.name)}</h3><p class="sk-note">${esc(r.text)}</p>
			${r.suppliers.map((s, k) => `<div class="sk-row sk-wrap sk-gap"><b>${esc(s.supplier_name)}</b>
				<button class="sk-chip on" data-act="pu-wa" data-k="${k}">💬 WhatsApp</button>
				${s.email_id ? `<a class="sk-chip" href="mailto:${esc(s.email_id)}?subject=${encodeURIComponent("Rate request " + r.name)}&body=${encodeURIComponent(r.text)}">✉️ ${t("email")}</a>` : ""}</div>`).join("")}
			<button class="sk-btn wide" data-act="close-sheet">${t("done")}</button>`);
	}

	async function renderCompare() {
		S.quoted = await call("buy_quoted_items");
		root.innerHTML = header(t("compare")) + `<main><button class="sk-btn go wide" data-act="pu-quote-new">📷 + ${t("add_quote")}</button>
			<ul class="sk-list sk-gap">${S.quoted.map((r, i) => li(esc(r.item_name), `${r.quotes} ${t("quotes")}`, `<button class="sk-open" data-act="pu-cmp" data-i="${i}">›</button>`)).join("") || empty()}</ul></main>`;
	}
	async function compareItem(code) {
		const c = await call("buy_compare", { item_code: code });
		S.cmp = c;
		root.innerHTML = header(t("compare")) + `<main><h3 class="sk-h">${esc(c.item_name)}</h3><ul class="sk-list">${c.quotes.map((q, k) => li(`${esc(q.supplier)} ${k === 0 ? `<span class="sk-chip on">${t("best")}</span>` : ""}`,
			`${money(q.rate)} × ${num(q.qty)} · ${q.lead_time_days || "-"} ${t("days")} · ${esc(q.name)}`,
			`<button class="sk-chip" data-act="pu-po" data-sq="${esc(q.name)}" data-total="${q.rate * q.qty}">${t("make_po")}</button>`)).join("") || empty()}
			${c.last ? li(t("last_purchase"), `${esc(c.last.supplier)} · ${esc(c.last.date)}`, `<b>${money(c.last.rate)}</b>`) : ""}</ul>
			${c.saving != null ? `<p class="sk-note">${t("saving_vs_last")}: <b>${money(c.saving)}</b></p>` : ""}
			<p class="sk-note">${t("approval_rule")} ${money(c.limit)}</p></main>`;
	}
	function quoteSheet() {
		sheet(`<h3 class="sk-h">📷 ${t("add_quote")}</h3>${photoField("q-photo", "📷 " + t("quote_photo"))}${finder("q-sup", t("supplier"), "supplier")}${finder("q-item", t("item"), "item")}
			<label class="sk-field"><span>${t("qty")}</span>${qtyBox("q-qty", S.rateItems && S.rateItems[0] ? S.rateItems[0].qty : "")}</label>
			<label class="sk-field"><span>${t("rate")}</span><div class="sk-input-row">${qtyBox("q-rate")}${micBox("q-rate")}</div></label>
			<label class="sk-field"><span>${t("delivery_days")}</span>${qtyBox("q-days")}</label>
			<button class="sk-btn ok wide" data-act="pu-quote-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}

	async function renderFollowUpPo() {
		S.late = await call("buy_follow_up");
		root.innerHTML = header(t("po_follow_up")) + `<main><ul class="sk-list">${S.late.map((p, i) => li(esc(p.supplier_name),
			`${esc(p.name)} · ${esc(p.items)} · ${p.days_late > 0 ? `<span class="sk-due">${p.days_late} ${t("days_late")}</span>` : t("due_today")}`,
			`<div class="sk-col">${p.mobile ? `<a class="sk-chip" href="tel:${esc(p.mobile)}">📞</a><a class="sk-chip" target="_blank" href="https://wa.me/${waNumber(p.mobile)}">💬</a>` : ""}
			<button class="sk-chip" data-act="pu-note" data-i="${i}">🎤 ${t("note")}</button></div>`, p.days_late > 0 ? "k-lead_new" : "")).join("") || empty()}</ul></main>`;
	}

	async function renderSuppliers() {
		root.innerHTML = header(t("suppliers")) + `<main class="sk-form"><button class="sk-btn go wide" data-act="pu-sup-new">+ ${t("new_supplier")}</button>
			${formField("p-q", t("search"))}<button class="sk-btn wide" data-act="pu-sup-search">🔎 ${t("search")}</button><ul class="sk-list sk-gap" id="p-res"></ul></main>`;
		return supplierResults("");
	}
	async function supplierResults(q) {
		const rows = await call("buy_suppliers", { q });
		document.getElementById("p-res").innerHTML = rows.map((s) => li(esc(s.supplier_name), [s.gstin, s.supplier_group].filter(Boolean).map(esc).join(" · "),
			s.mobile_no ? `<a class="sk-chip" href="tel:${esc(s.mobile_no)}">📞</a>` : "")).join("") || empty();
	}
	async function newSupplierForm() {
		const groups = await call("buy_supplier_groups");
		root.innerHTML = header(t("new_supplier")) + `<main class="sk-form">${photoField("ns-photo", "📷 " + t("gst_photo"))}${formField("ns-name", t("supplier_name"))}
			${formField("ns-gstin", "GSTIN")}<label class="sk-field"><span>${t("mobile")}</span><div class="sk-input-row"><input id="ns-mobile" type="tel"></div></label>
			${pick("ns-group", t("group"), groups)}${photoField("ns-cheque", "📷 " + t("cheque_photo"))}
			<button class="sk-btn go wide" data-act="pu-sup-save">${t("save")}</button></main>`;
	}

	function renderBills() {
		root.innerHTML = header(t("bills")) + `<main class="sk-form">${photoField("b-photo", "📷 " + t("bill_photo"))}${finder("b-sup", t("supplier"), "supplier")}
			${formField("b-no", t("bill_no"))}<label class="sk-field"><span>${t("amount")}</span>${qtyBox("b-amt")}</label>${formField("b-for", t("bill_for"))}
			<button class="sk-btn go wide" data-act="pu-bill">${t("send_accounts")}</button></main>`;
	}

	async function renderLastRates() {
		root.innerHTML = header(t("last_rates")) + `<main class="sk-form">${formField("lr-q", t("search_item"))}<button class="sk-btn go wide" data-act="pu-lr">🔎 ${t("search")}</button><ul class="sk-list sk-gap" id="lr-res"></ul></main>`;
	}

	async function renderApprovals() {
		[S.reqs, S.appr, S.cmAppr] = await Promise.all([call("req_to_approve").catch(() => []), call("buy_approvals"), call("comm_approvals").catch(() => ({ promises: [], claims: [] }))]);
		const itemLine = (x, urgent) => `${esc(x.item_name || x.item_code)} · <b>${num(x.qty)} ${esc(x.uom || "")}</b> · ${t("rq_stock")} ${num(x.stock)}${x.min_order_qty ? ` · ${t("rq_moq")} ${num(x.min_order_qty)}` : ""}
			${x.rate ? ` · ≈ ${money(x.amount)}` : ""}${x.last_rate ? `<br>${t("rq_last_rate")}: ${money(x.last_rate)}${x.last_supplier ? ` (${esc(x.last_supplier)})` : ""}` : urgent ? `<br>${t("rq_no_last")}` : ""}
			${urgent ? (x.quotes || []).map((q, k) => `<br>${t("rq_quote")} ${k + 1}: ${money(q.rate)} · ${esc(q.supplier)}`).join("") || `<br>${t("rq_no_quote")}` : ""}`;
		const reqs = S.reqs.map((r, i) => `<li class="sk-item ${r.sk_priority === "Urgent" ? "k-lead_new" : ""}"><div style="flex:1">
			<div class="sk-item-title">${r.sk_priority === "Urgent" ? `<span class="chip2 red">🔴 ${t("rq_urgent")}</span>` : `<span class="chip2 green">🟢 ${t("rq_planned")}</span>`} ${esc(r.name)} · ${esc(r.by)}</div>
			<div class="sk-item-meta">${r.sk_cabin ? `🏗️ ${esc(r.sk_cabin)} · ` : ""}${t("needed_by")} ${esc(r.schedule_date)}${r.age_days ? ` · ${r.age_days} ${t("fl_days")}` : ""}${r.sk_without_po ? `<br>⚠ ${t("rq_came_no_po")}: ${esc(r.supplier_name || "")}` : ""}</div>
			${r.items.map((x) => `<div class="sk-item-meta">${itemLine(x, r.sk_priority === "Urgent")}</div>`).join("")}
			${r.note ? `<div class="sk-item-meta">📝 ${esc(String(r.note).replace(/<[^>]*>/g, " "))}</div>` : ""}
			${(r.photos || []).map((u) => `<a class="sk-chip" target="_blank" href="${esc(u)}">📷</a>`).join("")}
			<div class="sk-row sk-gap"><b>${r.value ? "≈ " + money(r.value) : ""}</b>
				<button class="sk-chip on" data-act="pu-rq-ok" data-i="${i}">✓ ${t("approve")}</button><button class="sk-chip bad" data-act="pu-rq-no" data-i="${i}">✗ ${t("reject")}</button></div></div></li>`).join("");
		// SK 26-Nov "only one approval": one list. A purchase is approved once, on its requisition; a PO shows here only when
		// it had no approved requisition or came more than 10% above the approved value (marked red, with the reason)
		const pos = S.appr.map((p, i) => li(`<span class="chip2 red">📄 PO</span> ${esc(p.supplier_name)}`, `${esc(p.name)} · ${t("due")} ${esc(p.schedule_date || "")}<br>⚠ ${esc(p.why || t("rq_pos_help"))}`,
			`<div class="sk-col"><b>${money(p.grand_total)}</b><a class="sk-chip" href="/app/purchase-order/${encodeURIComponent(p.name)}">PDF</a>
			<button class="sk-chip on" data-act="pu-approve" data-i="${i}">✓ ${t("approve")}</button><button class="sk-chip bad" data-act="pu-reject" data-i="${i}">✗ ${t("reject")}</button></div>`)).join("");
		const cm = S.cmAppr || { promises: [], claims: [] };
		root.innerHTML = header(t("po_approvals")) + `<main><p class="sk-note">${t("rq_one_list")}</p>
			<h3 class="sk-h">✅ ${t("rq_to_approve")} (${S.reqs.length + S.appr.length})</h3><ul class="sk-list">${(reqs + pos) || empty()}</ul>
			${cm.promises.length ? `<h3 class="sk-h">🤝 ${t("cm_promises")} (${cm.promises.length})</h3><ul class="sk-list">${cm.promises.map(commPromiseLi).join("")}</ul>` : ""}
			${cm.claims.length ? `<h3 class="sk-h">🤝 ${t("cm_claims_wait")} (${cm.claims.length})</h3><ul class="sk-list">${cm.claims.map(commClaimLi).join("")}</ul>` : ""}</main>`;
	}

	// ---------- SK 23-Dec: agent commission (promise on the order, SK approval, claim card, order P&L) ----------
	const cmRs = (x) => "Rs " + Math.round(Number(x) || 0).toLocaleString("en-IN");
	const RES_CLASS = { OK: "green", HOLD: "yel", RED_APPROVED: "red", RED_MAX: "red" };
	function commBlock(p) {
		const agents = (S.cmAgents || []).map((a) => `<option value="${esc(a.name)}">${esc(a.partner_name || a.name)}${a.sk_mobile ? " · " + esc(a.sk_mobile) : ""}</option>`).join("");
		return `<div class="sk-card sk-gate" id="${p}-cm"><div class="sk-item-title">🤝 ${t("cm_any")} *</div>
			<div class="sk-row sk-gap"><button type="button" class="sk-chip" data-act="pu-cm-any" data-p="${p}" data-v="No">${t("cm_no")}</button>
			<button type="button" class="sk-chip" data-act="pu-cm-any" data-p="${p}" data-v="Yes">${t("cm_yes")}</button></div>
			<input type="hidden" id="${p}-cm-any" value="">
			<div id="${p}-cm-yes" style="display:none">
				<label class="sk-field"><span>${t("cm_agent")} *</span><select id="${p}-cm-agent" class="sk-select"><option value=""></option>${agents}</select></label>
				${agents ? "" : `<p class="sk-note">⚠ ${t("cm_no_agent")}</p>`}
				<label class="sk-field"><span>${t("cm_value")} *</span><div class="sk-input-row"><select id="${p}-cm-basis" class="sk-select" style="max-width:9em"><option value="Fixed">${t("cm_fixed")}</option><option value="Percent">${t("cm_pct")}</option></select>${qtyBox(p + "-cm-value")}</div></label>
				<label class="sk-field"><span>${t("cm_condition")} *</span><input id="${p}-cm-cond" value="${esc(t("cm_cond_default"))}"></label>
				${photoField(p + "-cm-proof", "🎤📷 " + t("cm_proof") + " *", true)}
				<button type="button" class="sk-btn wide" data-act="pu-cm-check" data-p="${p}">🧮 ${t("cm_check")}</button><div id="${p}-cm-res"></div>
			</div></div>`;
	}
	function commCheckHtml(c) {
		return `<p class="sk-note ${c.red ? "k-lead_new" : ""}">${t("cm_sale")} ${cmRs(c.sale)} · ${t("cm_cost")} ${cmRs(c.cost)}${c.cost_source ? ` <small>(${t("cm_cost_src")} ${esc(c.cost_source)})</small>` : ""}
			· ${t("cm_overhead")} ${cmRs(c.overhead)} (${c.overhead_pct || ""}%) · 🤝 ${cmRs(c.commission)}<br><b>${t("cm_net")} ${cmRs(c.net)} (${c.net_pct}%)</b>
			· ${t("cm_max")} ${cmRs(c.max)}<br>${c.red ? `<span class="chip2 red">🔴 ${t("cm_red")}</span>` : `<span class="chip2 green">🟢 ${t("cm_ok_profit")}</span>`}</p>`;
	}
	async function commRead(p) {
		const any = val(p + "-cm-any");
		if (!any) { toast(t("cm_need_any"), true); const b = document.getElementById(p + "-cm"); if (b) b.scrollIntoView({ block: "center" }); return null; }
		if (any === "No") return { any: "No" };
		const proofEl = document.getElementById(p + "-cm-proof");
		if (!mustFill([[p + "-cm-agent", t("cm_agent")], [p + "-cm-value", t("cm_value"), Number(val(p + "-cm-value")) > 0], [p + "-cm-cond", t("cm_condition")],
			[p + "-cm-proof", t("cm_proof"), !!(proofEl && proofEl.files[0])]])) return null;
		return { any: "Yes", agent: val(p + "-cm-agent"), basis: val(p + "-cm-basis"), value: Number(val(p + "-cm-value")), condition: val(p + "-cm-cond"),
			proof: await photoUrl(p + "-cm-proof") };
	}
	function commPromiseLi(r, i) {
		return li(`${r.sk_comm_red ? `<span class="chip2 red">🔴 RED</span>` : `<span class="chip2 green">🟢</span>`} 🤝 ${esc(r.name)} · ${esc(r.customer_name || "")}`,
			`${esc(r.sk_comm_agent || "")} · ${r.sk_comm_basis === "Percent" ? num(r.sk_comm_value) + "%" : t("cm_fixed")} = <b>${cmRs(r.sk_comm_amount)}</b> · ${esc(r.sk_comm_condition || "")}<br>
			${t("cm_sale")} ${cmRs(r.base_net_total)} · ${t("cm_cost")} ${cmRs(r.cost)} <small>(${esc(r.cost_source || "")})</small> · ${t("cm_overhead")} ${cmRs(r.overhead)}<br>
			<b>${t("cm_net")} ${cmRs(r.net_profit)} (${r.sk_comm_net_pct}%)</b> · ${t("cm_max")} ${cmRs(r.max_allowed)} · ${esc(r.by || "")}
			${r.sk_comm_proof ? `<br><a class="sk-chip" target="_blank" href="${esc(r.sk_comm_proof)}">📎 ${t("cm_proof")}</a>` : ""}`,
			`<div class="sk-col"><button class="sk-chip on" data-act="pu-cm-pok" data-i="${i}">✓ ${t("approve")}</button><button class="sk-chip bad" data-act="pu-cm-pno" data-i="${i}">✗ ${t("reject")}</button></div>`,
			r.sk_comm_red ? "k-lead_new" : "");
	}
	function commCardHtml(c) {
		const [en, mr] = c.result_text || ["", ""];
		return `${t("cm_approved")} <b>${cmRs(c.approved)}</b> · ${t("cm_paid")} ${cmRs(c.paid)}${c.pending ? ` (+${cmRs(c.pending)} ${t("cm_pending_je")})` : ""}
			· ${t("cm_received")} ${num(c.received_pct)}% · <b>${t("cm_due")} ${cmRs(c.due_now)}</b><br>
			${t("cm_claim")} ${cmRs(c.claim)} · ${t("cm_tds")} ${c.tds_pct}% ${cmRs(c.tds)} · <b>${t("cm_net_pay")} ${cmRs(c.net_pay)}</b><br>
			${t("cm_sale")} ${cmRs(c.sale)} · ${t("cm_cost")} ${cmRs(c.cost)} <small>(${esc(c.cost_source || "")})</small> · ${t("cm_overhead")} ${cmRs(c.overhead)} · <b>${t("cm_net")} ${cmRs(c.net_profit)} (${c.net_pct}%)</b>
			<br><span class="chip2 ${RES_CLASS[c.result] || "navy"}">${esc(state.lang === "Marathi" ? mr : en)}</span>`;
	}
	function commClaimLi(r, i) {
		const c = r.card;
		return li(`🤝 ${esc(r.name)} · ${esc(r.sales_order)} · ${esc(c.customer || "")}`, `${esc(r.agent || "")} · ${esc(r.by || "")} · ${esc(r.creation)}${r.note ? ` · 📝 ${esc(r.note)}` : ""}<br>${commCardHtml(c)}`,
			`<div class="sk-col"><button class="sk-chip on" data-act="pu-cm-cok" data-i="${i}">✓ ${t("approve")}</button><button class="sk-chip bad" data-act="pu-cm-cno" data-i="${i}">✗ ${t("reject")}</button></div>`,
			c.result === "OK" ? "" : "k-lead_new");
	}
	const CM_ST = { "Waiting SK": ["yel", "cm_waiting"], Approved: ["green", "cm_approved_lock"], Rejected: ["red", "cm_rejected"] };
	async function renderCommission() {
		const d = S.cmData = await call("comm_orders");
		if (!S.cmAgents) S.cmAgents = await call("comm_agents").catch(() => []);
		const rows = d.orders.map((c, i) => {
			const [cls, key] = CM_ST[c.status] || ["navy", "cm_waiting"];
			return li(`🤝 ${esc(c.sales_order)} · ${esc(c.customer || "")} <span class="chip2 ${cls}">${t(key)}</span>`,
				`${esc(c.agent || "")} · ${t("cm_promised")} ${cmRs(c.promised)} · ${esc(c.condition || "")}<br>${commCardHtml(c)}
				${(c.claims || []).length ? `<br>${t("cm_claims")}: ${c.claims.map((x) => `${esc(x.name)} ${cmRs(x.claim_amount)} ${esc(x.status)}${x.journal_entry ? " · " + esc(x.journal_entry) : ""}`).join(", ")}` : ""}`,
				c.status === "Approved" ? `<button class="sk-chip on" data-act="pu-cm-claim" data-i="${i}">💰 ${t("cm_claim")}</button>` : "", c.red || /^RED/.test(c.result) && c.status === "Approved" ? "k-lead_new" : "");
		}).join("");
		const old = d.open.length ? `<details class="sk-gap"><summary>➕ ${t("cm_add_old")} (${d.open.length})</summary><ul class="sk-list">${d.open.map((o, i) =>
			li(`${esc(o.name)} · ${esc(o.customer_name || "")}`, `${cmRs(o.base_net_total)} · ${esc(o.transaction_date)}`, `<button class="sk-chip" data-act="pu-cm-old" data-i="${i}">🤝 ${t("commission")}</button>`)).join("")}</ul></details>` : "";
		root.innerHTML = header(t("commission")) + `<main><p class="sk-note">${t("cm_help")}</p><ul class="sk-list">${rows || `<li class="sk-empty">${t("cm_none")}</li>`}</ul>${old}</main>`;
	}
	async function renderOrderPnl() {
		const rows = await call("comm_ceo_list");
		root.innerHTML = header(t("order_pnl")) + `<main><p class="sk-note">${t("cm_pnl_help")}</p><ul class="sk-list">${rows.map((r) => li(
			`${r.red ? `<span class="chip2 red">🔴</span>` : r.due_now > 0 ? `<span class="chip2 yel">💰</span>` : `<span class="chip2 green">🟢</span>`} ${esc(r.sales_order)} · ${esc(r.customer || "")}`,
			`${t("cm_sale")} ${cmRs(r.sale)} · ${t("cm_cost")} ${cmRs(r.cost)} <small>(${esc(r.cost_source)})</small> · ${t("cm_overhead")} ${cmRs(r.overhead)}<br>
			🤝 ${esc(r.agent || "")}: ${t("cm_promised")} ${cmRs(r.promised)} · ${t("cm_approved")} ${cmRs(r.approved)} · ${t("cm_paid")} ${cmRs(r.paid)} · ${t("cm_due")} ${cmRs(r.due_now)} · ${t("cm_received")} ${num(r.received_pct)}%<br>
			<b>${t("cm_net")} ${cmRs(r.net_profit)} (${r.net_pct}%)</b> · ${t("cm_max")} ${cmRs(r.max_allowed)}`,
			`<a class="sk-chip" href="/app/sales-order/${encodeURIComponent(r.sales_order)}">ERP</a>`, r.red ? "k-lead_new" : "")).join("") || empty()}</ul></main>`;
	}
	async function commissionAct(act, el) {
		const i = Number(el.dataset.i);
		switch (act) {
			case "pu-cm-any": {
				const p = el.dataset.p, yes = el.dataset.v === "Yes";
				document.getElementById(p + "-cm-any").value = el.dataset.v;
				el.parentElement.querySelectorAll(".sk-chip").forEach((b) => b.classList.toggle("on", b === el));
				document.getElementById(p + "-cm-yes").style.display = yes ? "" : "none";
				return;
			}
			case "pu-cm-check": {
				const p = el.dataset.p, out = document.getElementById(p + "-cm-res");
				const args = { basis: val(p + "-cm-basis"), value: val(p + "-cm-value") || 0 };
				const c = S.cmOrder ? await call("comm_card", { sales_order: S.cmOrder }).then((x) => ({ sale: x.sale, cost: x.cost, cost_source: x.cost_source, overhead: x.overhead,
					commission: args.basis === "Percent" ? x.sale * Number(args.value) / 100 : Number(args.value), min_pct: x.min_pct }))
					.then((x) => ({ ...x, net: x.sale - x.cost - x.overhead - x.commission })).then((x) => ({ ...x, net_pct: x.sale ? Math.round(x.net * 10000 / x.sale) / 100 : 0, red: x.sale ? x.net * 100 / x.sale < x.min_pct : false, max: x.sale - x.cost - x.overhead - x.sale * x.min_pct / 100 }))
					: await call("comm_check_quote", { quotation: S.cmQuote, ...args });
				if (out) out.innerHTML = commCheckHtml(c);
				return;
			}
			case "pu-cm-old": {
				const o = S.cmData.open[i];
				S.cmOrder = o.name;
				return sheet(`<h3 class="sk-h">🤝 ${esc(o.name)} · ${esc(o.customer_name || "")}</h3>${commBlock("co")}
					<button class="sk-btn ok wide" data-act="pu-cm-old-save">${t("cm_save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "pu-cm-old-save": {
				const comm = await commRead("co");
				if (!comm) return;
				el.disabled = true;
				try { await call("comm_set", { sales_order: S.cmOrder, promise: JSON.stringify(comm) }, true); } finally { el.disabled = false; }
				S.cmOrder = null; closeSheet(); toast(comm.any === "Yes" ? t("cm_saved") : t("saved"));
				return go("commission");
			}
			case "pu-cm-claim": {
				const c = S.cmData.orders[i];
				S.cmClaim = c;
				return sheet(`<h3 class="sk-h">💰 ${t("cm_claim")} · ${esc(c.sales_order)}</h3><p class="sk-note">${commCardHtml(c)}</p>
					<label class="sk-field"><span>${t("cm_claim_amt")} *</span>${qtyBox("cmc-amt", c.due_now > 0 ? Math.round(c.due_now) : "")}</label>
					${formField("cmc-note", t("g_reason") + ` (${t("optional")})`, true)}
					<button class="sk-btn ok wide" data-act="pu-cm-claim-send">📤 ${t("cm_claim")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "pu-cm-claim-send": {
				if (!mustFill([["cmc-amt", t("cm_claim_amt"), Number(val("cmc-amt")) > 0]])) return;
				el.disabled = true;
				try { await call("comm_claim", { sales_order: S.cmClaim.sales_order, amount: val("cmc-amt"), note: val("cmc-note") || null }, true); } finally { el.disabled = false; }
				closeSheet(); toast(`✓ ${t("cm_claim_sent")}`);
				return go("commission");
			}
			case "pu-cm-pok": {
				const r = S.cmAppr.promises[i];
				const amt = window.prompt(t("cm_change_amt"), "");
				if (amt === null) return;
				el.disabled = true;
				await call("comm_decide_promise", { sales_order: r.name, approve: 1, amount: amt || null }, true);
				toast(`✓ ${t("approved")}`); return go("po_approvals");
			}
			case "pu-cm-pno": {
				const why = window.prompt(t("reject_why"));
				if (!why) return;
				await call("comm_decide_promise", { sales_order: S.cmAppr.promises[i].name, approve: 0, note: why }, true);
				toast(t("rejected")); return go("po_approvals");
			}
			case "pu-cm-cok": {
				el.disabled = true;
				const r = await call("comm_decide_claim", { claim: S.cmAppr.claims[i].name, approve: 1 }, true);
				toast(`✓ ${t("approved")} · ${t("cm_je")}: ${r.journal_entry || ""}`); return go("po_approvals");
			}
			case "pu-cm-cno": {
				const why = window.prompt(t("reject_why"));
				if (!why) return;
				await call("comm_decide_claim", { claim: S.cmAppr.claims[i].name, approve: 0, note: why }, true);
				toast(t("rejected")); return go("po_approvals");
			}
		}
	}

	// ---------- Purchase requisition (SK 27-Oct): one form, Planned / Urgent, project / cabin; CEO approves; PO; receipt ----------
	let RQ = { items: [], priority: "Planned", noPo: false, tab: "new" };
	const RQ_STAGE = { waiting_ceo: ["yel", "rq_st_waiting"], approved: ["navy", "rq_st_approved"], po_draft: ["navy", "rq_st_po_draft"],
		po_waiting_ceo: ["yel", "rq_st_po_ceo"], po_made: ["navy", "rq_st_po_made"], material_in: ["green", "rq_st_in"], rejected: ["red", "rq_st_rejected"] };
	async function renderRequisition(keep) {
		if (!keep && !RQ.noPo) RQ = { ...RQ, items: RQ.items || [] };
		const tabs = RQ.noPo ? "" : `<div class="cal-tabs"><button class="${RQ.tab === "new" ? "on" : ""}" data-act="pu-rq-tab" data-tab="new">➕ ${t("rq_new")}</button>
			<button class="${RQ.tab === "track" ? "on" : ""}" data-act="pu-rq-tab" data-tab="track">📍 ${t("rq_track")}</button></div>`;
		if (RQ.tab === "track" && !RQ.noPo) {
			const rows = await call("req_track");
			root.innerHTML = header(t("requisition")) + `<main>${tabs}<p class="sk-note">${t("rq_track_help")}</p><ul class="sk-list">${rows.map((r) => {
				const [c, k] = RQ_STAGE[r.stage] || ["navy", r.stage];
				return li(`${r.priority === "Urgent" ? "🔴" : "🟢"} ${esc(r.name)} <span class="chip2 ${c}">${t(k)}</span>`,
					`${r.items.map((x) => `${esc(x.item_name)} ${num(x.qty)} ${esc(x.uom || "")}`).join(", ")}<br>${r.cabin ? `🏗️ ${esc(r.cabin)} · ` : ""}${esc(r.by)} · ${r.days} ${t("fl_days")}${r.without_po ? ` · ${t("rq_came_no_po")}` : ""}
					${r.pos.length ? `<br>PO: ${r.pos.map((p) => `${esc(p.name)} (${esc(p.supplier || "")})`).join(", ")}` : ""}`,
					`<a class="sk-chip" href="/app/material-request/${encodeURIComponent(r.name)}">ERP</a>`, r.stage === "rejected" || (r.days > 3 && r.stage !== "material_in") ? "k-lead_new" : "");
			}).join("") || empty()}</ul></main>`;
			return;
		}
		if (!RQ.cabins) RQ.cabins = await call("req_cabins").catch(() => []);
		const today = new Date(); today.setDate(today.getDate() + (RQ.priority === "Urgent" ? 0 : 7));
		// SK 28-Oct (Rev 1 point 12): up to 20 rows on one screen, each quantity editable; rows made from a spoken or
		// photographed list show what was said and let the person change the matched item
		const items = RQ.items.map((x, k) => `<li class="sk-item ${x.item_code ? "" : "k-lead_new"}"><div class="sk-grow">
			${x.choices && x.choices.length > 1 ? `<select class="sk-select" data-rqpick="${k}">${x.choices.map((c) => `<option value="${esc(c.item_code)}" ${c.item_code === x.item_code ? "selected" : ""}>${esc(c.item_name)} · ${num(c.stock)} ${esc(c.uom || "")}</option>`).join("")}</select>`
				: `<div class="sk-item-title">${esc(x.item_name || x.said || x.item_code)}</div>`}
			<div class="sk-item-meta">${x.said ? `“${esc(x.text || x.said)}” · ` : ""}${x.item_code ? `${t("rq_stock")} ${num(x.stock)} ${esc(x.uom || "")}` : `<button type="button" class="sk-chip bad" data-act="pu-rq-find" data-i="${k}">🔎 ${t("rq_check")}</button>`}${x.min_order_qty ? ` · ${t("rq_moq")} ${num(x.min_order_qty)}` : ""}${x.last_rate ? ` · ${t("rq_last_rate")} ${money(x.last_rate)}` : ""}</div></div>
			<div class="sk-input-row sk-countbox">${qtyBox("rq-q" + k, x.qty, x.item_name)}${pcBtn("rq-q" + k, x.item_code, "requisition")}</div>
			<button class="sk-chip" data-act="pu-rq-del" data-i="${k}">✕</button></li>`).join("");
		root.innerHTML = header(RQ.noPo ? t("rq_came_no_po") : t("requisition")) + `<main class="sk-form">${tabs}
			${RQ.noPo ? `<p class="sk-note">${t("rq_no_po_help")}</p>${finder("rq-sup", t("supplier"), "supplier")}${photoField("rq-challan", "📷 " + t("challan_photo"))}${formField("rq-billno", t("bill_no_q"))}`
				: `<div class="sk-contact sk-two"><button class="sk-chip ${RQ.priority === "Planned" ? "on" : ""}" data-act="pu-rq-prio" data-p="Planned">🟢 ${t("rq_planned")}</button>
				<button class="sk-chip ${RQ.priority === "Urgent" ? "on bad" : ""}" data-act="pu-rq-prio" data-p="Urgent">🔴 ${t("rq_urgent")}</button></div>`}
			<h3 class="sk-h">${t("items")} (${RQ.items.length}/20)</h3><ul class="sk-list">${items || `<li class="sk-empty">${t("add_item_first")}</li>`}</ul>
			${RQ.items.length < 20 ? `${finder("rq-item", t("item") + " (ERP)", "item")}<div id="rq-info"></div>
			<label class="sk-field"><span>${t("qty")}</span><div class="sk-input-row sk-countbox">${qtyBox("rq-qty")}${countBtn("rq-qty")}${pcBtn("rq-qty", "#rq-item", "requisition")}${micBox("rq-qty")}</div></label>
			<button class="sk-btn wide" data-act="pu-rq-add">+ ${t("add_item")}</button>
			<details class="sk-gap"><summary>📋 ${t("rq_list")}</summary>${formField("rq-list", t("rq_list"), true)}
				<button class="sk-btn wide" data-act="pu-rq-rows">📋 ${t("rq_make_rows")}</button></details>` : `<p class="sk-note">${t("rq_max")}</p>`}
			${RQ.noPo ? "" : photoField("rq-photo", "📷 " + t("rq_photo"))}
			<label class="sk-field"><span>🏗️ ${t("rq_cabin")}</span><input id="rq-cabin" list="rq-cabin-dl" autocomplete="off" value="${esc(RQ.cabin || "")}">
				<datalist id="rq-cabin-dl">${RQ.cabins.map((c) => `<option value="${esc(c.code)}">${esc(c.label)}</option>`).join("")}</datalist></label>
			${RQ.noPo ? photoField("rq-goods", "📷 " + t("goods_photo")) : `<label class="sk-field"><span>${t("need_by")}</span><input id="rq-date" type="date" class="sk-select" value="${today.toISOString().slice(0, 10)}"></label>`}
			${formField("rq-note", RQ.noPo ? t("why_no_po") : t("rq_why"), true)}
			<button class="sk-btn go wide" data-act="pu-rq-send">📤 ${t("rq_send")}</button></main>`;
		const note = document.getElementById("rq-note");
		if (note && RQ.note) note.value = RQ.note;
		root.querySelectorAll("[data-rqpick]").forEach((sel) => sel.addEventListener("change", () => {
			const x = RQ.items[Number(sel.dataset.rqpick)], c = x.choices.find((o) => o.item_code === sel.value);
			if (c) Object.assign(x, { item_code: c.item_code, item_name: c.item_name, uom: c.uom, stock: c.stock });
		}));
		const inp = document.getElementById("rq-item");
		if (!inp) return;
		inp.addEventListener("change", async () => {
			const code = inp.value.trim();
			if (!code) return;
			try {
				const d = await call("req_item", { item_code: code });
				RQ.info = d;
				document.getElementById("rq-info").innerHTML = `<p class="sk-note">📦 ${esc(d.item_name)}: ${t("rq_stock")} <b>${num(d.stock)} ${esc(d.uom || "")}</b>
					· ${t("rq_moq")} <b>${num(d.min_order_qty)}</b> · ${t("rq_reorder")} ${num(d.reorder_level)}${d.already_asked ? ` · ${t("rq_asked")} ${num(d.already_asked)}` : ""}
					${d.last_rate ? `<br>${t("rq_last_rate")}: ${money(d.last_rate)} (${esc(d.last_supplier || "")}, ${esc(d.last_date || "")})` : ""}</p>`;
				const q = document.getElementById("rq-qty");
				if (q && !q.value && d.min_order_qty) q.value = d.min_order_qty;
			} catch (e) { RQ.info = null; }
		});
	}
	// keep what was typed on the form when it is drawn again (rows added / removed)
	function rqSync() {
		RQ.items.forEach((x, k) => { const q = document.getElementById("rq-q" + k); if (q && q.value !== "") x.qty = Number(q.value); });
		if (document.getElementById("rq-cabin")) RQ.cabin = val("rq-cabin");
		if (document.getElementById("rq-note")) RQ.note = val("rq-note");
	}
	async function requisitionAct(act, el) {
		const i = Number(el.dataset.i);
		switch (act) {
			case "pu-rq-tab": RQ.tab = el.dataset.tab; RQ.noPo = false; return renderRequisition(true);
			case "pu-rq-prio": rqSync(); RQ.priority = el.dataset.p; return renderRequisition(true);
			case "pu-rq-del": rqSync(); RQ.items.splice(i, 1); return renderRequisition(true);
			case "pu-rq-find": {
				// a spoken / photographed line with no ERP item found: search it in the item box to pick the item
				rqSync();
				const [x] = RQ.items.splice(i, 1);
				await renderRequisition(true);
				const box = document.getElementById("rq-item"), q = document.getElementById("rq-qty");
				if (q) q.value = x.qty || "";
				if (box) { box.value = x.said || x.text || ""; box.focus(); box.dispatchEvent(new Event("input", { bubbles: true })); }
				return;
			}
			case "pu-rq-rows": {
				const text = val("rq-list");
				if (!text) return toast(t("rq_list"), true);
				rqSync();
				el.disabled = true;
				const r = await call("item_parse", { text }, true).finally(() => { el.disabled = false; });
				const room = 20 - RQ.items.length;
				RQ.items.push(...r.rows.slice(0, room));
				const left = r.more + Math.max(0, r.rows.length - room);
				toast(`✓ ${Math.min(room, r.rows.length)} ${t("rq_rows_made")}${left ? ` · ${left} ${t("rq_more_lines")}` : ""}`, !!left);
				return renderRequisition(true);
			}
			case "pu-rq-add": {
				const code = val("rq-item"), qty = Number(val("rq-qty"));
				if (!code || !(qty > 0)) return toast(t("rq_need_item"), true);
				const d = RQ.info && RQ.info.item_code === code ? RQ.info : await call("req_item", { item_code: code });
				if (d.min_order_qty && qty < d.min_order_qty) toast(`${t("rq_moq")} ${num(d.min_order_qty)}`, true);
				rqSync();
				RQ.items.push({ ...d, qty });
				RQ.info = null;
				return renderRequisition(true);
			}
			case "pu-rq-send": {
				rqSync();
				const code = val("rq-item"), qty = Number(val("rq-qty"));
				if (code && qty > 0) RQ.items.push({ item_code: code, qty });  // typed but not added yet
				if (!RQ.items.length) return toast(t("rq_need_item"), true);
				if (RQ.items.some((x) => !x.item_code)) return toast(t("rq_check") + ": " + t("rq_need_item"), true);
				if (RQ.items.length > 20) return toast(t("rq_max"), true);
				if (RQ.noPo && !val("rq-sup")) return toast(t("rq_need_sup"), true);
				// SK 28-Oct mandatory gate: required-by date and the reason (without PO: the reason or the bill / challan no)
				if (!mustFill(RQ.noPo ? [["rq-note", t("why_no_po"), !!val("rq-note") || !!val("rq-billno")]] : [["rq-date", t("need_by")], ["rq-note", t("g_reason")]])) return;
				el.disabled = true;
				const args = { items: JSON.stringify(RQ.items.map((x) => ({ item_code: x.item_code, qty: x.qty }))), priority: RQ.priority,
					cabin: val("rq-cabin") || null, note: val("rq-note") || null };
				if (RQ.noPo) Object.assign(args, { without_po: 1, supplier: val("rq-sup"), bill_no: val("rq-billno") || null,
					photo: await photoUrl("rq-challan"), goods_photo: await photoUrl("rq-goods") });
				else Object.assign(args, { need_by: val("rq-date") || null, photo: await photoUrl("rq-photo") });
				try {
					const r = await call("req_raise", args, true);
					toast(`✓ ${r.name}: ${t("rq_sent")}`);
					RQ = { items: [], priority: "Planned", noPo: false, tab: "track", cabins: RQ.cabins };
					return go("requisition");
				} catch (e) { el.disabled = false; throw e; }
			}
			case "pu-rq-ok": {
				el.disabled = true;
				await call("req_decide", { name: S.reqs[i].name, approve: 1 }, true);
				toast(`✓ ${t("approved")}`); return go("po_approvals");
			}
			case "pu-rq-no": {
				const why = window.prompt(t("reject_why"));
				if (!why) return;
				await call("req_decide", { name: S.reqs[i].name, approve: 0, note: why }, true);
				toast(t("rejected")); return go("po_approvals");
			}
			case "pu-rq-po": {
				const r = S.breqs[i];
				S.rqPo = r;
				sheet(`<h3 class="sk-h">📄 PO · ${esc(r.request)}</h3><p class="sk-note">${esc(r.item_name)} · ${num(r.qty)} ${esc(r.uom || "")}${r.last_rate ? ` · ${t("rq_last_rate")} ${money(r.last_rate)}` : ""}</p>
					${finder("rqp-sup", t("supplier"), "supplier")}<label class="sk-field"><span>${t("rate")}</span>${qtyBox("rqp-rate", r.last_rate || "")}</label>
					<button class="sk-btn ok wide" data-act="pu-rq-po-save">📄 ${t("rq_make_po")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				if (r.supplier) document.getElementById("rqp-sup").value = r.supplier;  // material came without PO: that supplier
				return;
			}
			case "pu-rq-po-save": {
				const r = S.rqPo;
				el.disabled = true;
				const res = await call("req_make_po", { request: r.request, supplier: val("rqp-sup") || null, rates: JSON.stringify({ [r.item_code]: val("rqp-rate") }) }, true);
				closeSheet();
				toast(res.needs_approval ? `${res.name}: ${t("rq_po_to_ceo")}` : `✓ ${res.name}`, res.needs_approval);
				return go("buy_requests");
			}
		}
		return false;
	}

	// taps on the Store / Purchase screens; returns true when handled
	async function storeAct(act, el) {
		if (act.startsWith("pu-rq-")) return requisitionAct(act, el);
		if (act.startsWith("pu-cm-")) return commissionAct(act, el);
		const i = Number(el.dataset.i);
		const saved = (msg) => toast(msg || t("saved"));
		switch (act) {
			case "st-search": return stockResults(val("s-q"));
			case "st-item": return itemSheet(S.items[i].item_code);
			case "st-po": return receiveForm(i);
			case "st-nopo": return receiveNoPo();
			case "fl-lead-send": { // SK 21-Nov: Qualified lead -> design (cabin) or quote (Non-Cabin), by the salesperson's tap only
				el.disabled = true;
				const r = await call("lead_to_design", { name: el.dataset.name }, true);
				toast(r.sent ? `✓ ${t("design_sent")}: ${r.deal || ""}` : `${t("design_not_sent")} ${r.reason || ""}`, !r.sent);
				if (r.deal) current = { doctype: "CRM Deal", name: r.deal };
				return go("detail");
			}
			case "fl-deal-send": { // SK 12-Dec: "Make drawing" on a cabin deal that never went to design
				el.disabled = true;
				const r = await call("deal_to_design", { name: el.dataset.name }, true);
				toast(r.sent ? `✓ ${t("design_sent")}: ${r.deal || ""}` : `${t("design_not_sent")} ${r.reason || ""}`, !r.sent);
				return go("detail");
			}
			case "fl-quote": return quotationSheet(el.dataset.dt === "CRM Lead" ? null : el.dataset.name, el.dataset.dt === "CRM Lead" ? el.dataset.name : null);
			case "fl-cabinq": return cabinQuoteSheet(el.dataset.dt, el.dataset.name);
			case "fl-cabinq-save": {
				const req = cabinReq();
				if (!req.type) return toast(t("cq_type"), true);
				if (req.corrected > 0 && priceTooBig(req.corrected, S.cqTotal || 0)) { mustFill([["cq-corr", t("price_too_big"), false]]); return; }
				el.disabled = true;
				try {
					const args = { req: JSON.stringify(req), discount_pct: val("cq-disc") || 0, revise: val("cq-rev") || "" };
					args[S.cq.doctype === "CRM Lead" ? "lead" : "deal"] = S.cq.name;
					const r = await call("cabin_quote_make", args, true);
					// SK 26-Nov: never open a PDF for a quotation that is not in ERPNext; say so instead
					if (!r || !r.name || !r.pdf) { toast(t("cq_not_saved"), true); return; }
					closeSheet(); saved(`${t("cq_saved")}: ${r.name} · ${r.ref} R${r.rev}`);
					if (r.discount_waiting) toast(t("cq_waiting"));
					else if (r.submitted) toast(`✓ ${t("df_submitted")}`);
					else if (r.submit_missing && r.submit_missing.length) toast(`${t("g_fill")}: ${r.submit_missing.join(", ")}`, true);
				} finally { el.disabled = false; }
				await go("detail");
				return quoteDoneSheet(r);
			}
			case "fl-bq-save": {
				const req = buildingReq();
				if (!req.blocks.length) return toast(t("bq_l"), true);
				el.disabled = true;
				try {
					const args = { req: JSON.stringify(req), revise: val("bq-rev") || "" };
					args[S.bq.doctype === "CRM Lead" ? "lead" : "deal"] = S.bq.name;
					const r = await call("building_quote_make", args, true);
					closeSheet(); saved(`${t("cq_saved")}: ${r.ref} R${r.rev}`);
					if (r.discount_waiting) toast(`${t("bq_need")}: ${r.approval.join("; ")}`);
					window.open(r.pdf, "_blank");
				} finally { el.disabled = false; }
				return go("detail");
			}
			case "np-read": {
				if (!val("np-line")) return toast(t("np_line"), true);
				el.disabled = true;
				try { newProductForm(await call("product_read", { line: val("np-line") })); } finally { el.disabled = false; }
				return;
			}
			case "np-save": {
				el.disabled = true;
				try {
					const r = await call("product_make", { template: val("np-tpl"), length: val("np-l"), width: val("np-w"), height: val("np-h"), vendor: val("np-vendor"),
						new_vendor: val("np-newv"), item_name: val("np-name"), subcontracted: document.getElementById("np-sub").checked ? 1 : 0 }, true);
					saved(`${t("np_added")}: ${r.item_code}${r.vendor ? " · " + r.vendor : ""}`);
				} finally { el.disabled = false; }
				return go("new_product");
			}
			case "fl-cqdisc": {
				el.disabled = true;
				await call("cabin_discount_decide", { quotation: el.dataset.name, ok: el.dataset.ok }, true);
				return renderCabinDiscounts();
			}
			case "fl-addline": { document.getElementById("ql-box").insertAdjacentHTML("beforeend", quoteLine(S.qLines)); S.qLines += 1; return; }
			case "fl-quote-save": {
				el.disabled = true;
				const items = [...Array(S.qLines).keys()].map((k) => ({ item_code: val("ql-item" + k), qty: val("ql-qty" + k), rate: val("ql-rate" + k), description: val("ql-desc" + k) })).filter((x) => x.item_code);
				try {
					const r = await call("flow_make_quotation", { deal: S.qDeal, lead: S.qLead, items: JSON.stringify(items), valid_days: val("ql-valid"), note: val("ql-note") }, true);
					closeSheet();
					if (r.submitted) saved(`${t("fl_quote_saved")}: ${r.name} · ${t("g_qsubmitted")}`);
					else toast(`${t("fl_quote_saved")}: ${r.name}. ${t("g_fill")}: ${(r.missing || []).join(", ")}`, true);
					await go("detail");
					return quoteDoneSheet(r);
				} finally { el.disabled = false; }
			}
			case "fl-order": {
				S.flQuote = el.dataset.name;
				const cn = S.foCust = await call("order_customer_needs", { quotation: el.dataset.name }).catch(() => ({ keys: [] }));
				const want = (k) => (cn.keys || []).includes(k);
				// SK 3-Dec "approve": the customer's GSTIN (or No GSTIN), billing address and PIN come here, with the order
				const cust = !(cn.keys || []).length ? "" : `<div class="sk-card sk-gate"><div class="sk-item-title">🧾 ${t("g_cust")}</div>
					<p class="sk-note">${(cn.missing || []).map(esc).join(" · ")}</p>
					<div ${want("gstin") ? "" : "hidden"}>${formField("fo-gstin", t("g_gstin"))}<label class="sk-check"><input id="fo-unreg" type="checkbox"> ${t("g_unreg")}</label></div>
					<div ${want("address") ? "" : "hidden"}>${formField("fo-addr", t("g_addr"), true)}
					<label class="sk-field"><span>${t("g_pin")}</span><div class="sk-input-row"><input id="fo-pin" type="tel" maxlength="6"></div></label>
					<label class="sk-field"><span>${t("g_state")} <small>(${t("auto_gstin")})</small></span><select id="fo-state" class="sk-select"><option value=""></option>${opts("gst_states", GST_STATES).map((x) => `<option>${esc(x)}</option>`).join("")}</select></label></div></div>`;
				// SK 28-Oct mandatory gate: Deal Won needs order date, promised delivery date and the PO number or PO copy
				S.cmQuote = el.dataset.name;
				if (!S.cmAgents) S.cmAgents = await call("comm_agents").catch(() => []);
				return sheet(`<h3 class="sk-h">✅ ${t("fl_order_received")}</h3><p class="sk-note">${esc(el.dataset.name)} · ${t("fl_order_why")}</p>${cust}
					<label class="sk-field"><span>${t("g_order_date")} *</span><input id="fo-odate" type="date" value="${new Date().toISOString().slice(0, 10)}"></label>
					<label class="sk-field"><span>${t("fl_delivery")} *</span><input id="fo-date" type="date"></label>
					${formField("fo-po", t("fl_po_no") + " *")}<label class="sk-field"><span>${t("g_po_date")} *</span><input id="fo-podate" type="date"></label>
					${photoField("fo-pophoto", "📷 " + t("g_po_photo"))}
					${commBlock("fo")}
					<button class="sk-btn ok wide" data-act="fl-order-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "fl-order-save": {
				const poFile = document.getElementById("fo-pophoto");
				const cw = (k) => ((S.foCust && S.foCust.keys) || []).includes(k), unreg = !!(document.getElementById("fo-unreg") || {}).checked;
				const gst = (val("fo-gstin") || "").toUpperCase(), gstOk = /^[0-9]{2}[A-Z0-9]{10}[0-9A-Z]{3}$/.test(gst);
				if (!mustFill([["fo-gstin", t("g_gstin"), !cw("gstin") || unreg || gstOk], ["fo-addr", t("g_addr"), !cw("address") || !!val("fo-addr")],
					["fo-pin", t("g_pin"), !cw("address") || /^\d{6}$/.test(val("fo-pin"))],
					["fo-state", t("g_state"), !cw("address") || !!val("fo-state") || gstOk || !(unreg || cw("gstin"))]])) return;
				const comm = await commRead("fo");
				if (!comm) return;
				if (!mustFill([["fo-odate", t("g_order_date")], ["fo-date", t("fl_delivery")],
					["fo-po", t("g_po_or_photo"), !!val("fo-po") || !!(poFile && poFile.files[0])],
					["fo-podate", t("g_po_date"), !val("fo-po") || !!val("fo-podate") || !!(poFile && poFile.files[0])]])) return;
				el.disabled = true;
				try {
					const r = await call("flow_order_received", { quotation: S.flQuote, delivery_date: val("fo-date"), po_no: val("fo-po"),
						order_date: val("fo-odate"), po_date: val("fo-podate") || null, po_photo: await photoUrl("fo-pophoto"),
						gstin: cw("gstin") && !unreg ? gst : null, unregistered: cw("gstin") && unreg ? 1 : 0,
						address: cw("address") ? val("fo-addr") : null, pincode: cw("address") ? val("fo-pin") : null, state: cw("address") ? val("fo-state") || null : null,
						commission: JSON.stringify(comm) }, true);
					closeSheet(); saved(r.submitted ? `${t("g_won")}: ${r.name}` : `${t("fl_so_saved")}: ${r.name}. ${t("g_wait_confirm")}`);
				} finally { el.disabled = false; }
				return go("detail");
			}
			case "fl-qsubmit": {
				el.disabled = true;
				try { await call("flow_submit_quotation", { quotation: el.dataset.name }, true); saved(t("g_qsubmitted")); }
				finally { el.disabled = false; }
				await go("detail");
				return el.dataset.pdf ? quoteDoneSheet({ name: el.dataset.name, pdf: el.dataset.pdf }) : undefined; // SK 3-Dec: send at once
			}
			case "fl-msq": // SK 3-Dec (approve): machine shifting quote from what the customer sent + our price
				S.msqDeal = el.dataset.name;
				return sheet(`<h3 class="sk-h">🚚 ${t("msq_btn")}</h3><p class="sk-note">${t("msq_why")}</p>
					${photoField("msq-rfq", "📎 " + t("msq_rfq"), true)}${photoField("msq-vendor", "📎 " + t("msq_vendor"), true)}
					<label class="sk-field"><span>${t("msq_price")} *</span>${qtyBox("msq-price", "")}</label>
					${formField("msq-note", t("msq_note") + ` (${t("optional")})`, true)}
					<button class="sk-btn ok wide" data-act="fl-msq-send">📤 ${t("msq_send")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			case "fl-msq-send": {
				if (!mustFill([["msq-price", t("msq_price"), Number(val("msq-price")) > 0]])) return;
				el.disabled = true;
				try {
					const files = [await photoUrl("msq-rfq"), await photoUrl("msq-vendor")].filter(Boolean);
					await call("ms_quote_send", { deal: S.msqDeal, price: val("msq-price"), files: JSON.stringify(files), note: val("msq-note") }, true);
					closeSheet(); saved(t("msq_sent"));
				} finally { el.disabled = false; }
				return go("detail");
			}
			case "fl-confirm": { el.disabled = true; const r = await call("flow_confirm_order", { sales_order: el.dataset.name }, true); saved(`✔ ${r.name} · ${r.status}`); return go("detail"); }
			case "fl-wo": {
				el.disabled = true;
				const x = S.toPlan[i];
				const r = await call("flow_make_work_order", { sales_order: x.sales_order, so_item: x.so_item }, true);
				saved(`${t("fl_wo_saved")}: ${r.name}`);
				return go("to_plan");
			}
			case "st-receive": {
				// SK 28-Oct (Rev 1 point 19): a quality photo of the material with every receipt
				if (!document.getElementById("r-goods") || !document.getElementById("r-goods").files[0]) return toast(t("goods_photo_need"), true);
				el.disabled = true;
				const args = { challan_photo: await photoUrl("r-challan"), goods_photo: await photoUrl("r-goods"), note: val("r-note"), bill_no: val("r-billno") };
				if (S.po) {
					args.purchase_order = S.po.name;
					args.items = JSON.stringify(S.po.items.map((r, k) => ({ po_detail: r.name, qty: val("r-q" + k) })));
				} else {
					Object.assign(args, { supplier: val("r-sup"), reason: val("r-reason"), items: JSON.stringify([{ item_code: val("r-item"), qty: val("r-qty"), rate: val("r-rate") }]) });
				}
				const r = await call("store_receive", args, true);
				saved(`${t("receipt_saved")}: ${r.name}`);
				return go("receive");
			}
			case "st-pr-post": {
				const r = S.prs[i];
				const missing = r.items.filter((x) => !x.rate);
				if (missing.length && !el.dataset.sheet) {
					S.prPost = r;
					return sheet(`<h3 class="sk-h">✓ ${esc(r.supplier_name || "")} · ${esc(r.name)}</h3><p class="sk-note">${t("rate_need")}</p>
						${missing.map((x, k) => `<label class="sk-field"><span>${esc(x.item_name || x.item_code)} (${num(x.qty)} ${esc(x.uom || "")})</span>${qtyBox("pr-rate" + k)}</label>`).join("")}
						<button class="sk-btn ok wide" data-act="st-pr-post2">✓ ${t("post")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				}
				S.prPost = r;
			}
			// falls through
			case "st-pr-post2": {
				const r = S.prPost;
				const rates = {};
				r.items.filter((x) => !x.rate).forEach((x, k) => { const v = val("pr-rate" + k); if (v) rates[x.item_code] = v; });
				el.disabled = true;
				const res = await call("store_post_receipt", { name: r.name, rates: JSON.stringify(rates) }, true);
				closeSheet();
				toast(res.posted ? `✓ ${res.name} ${t("posted")}` : `${res.name}: ${res.reason || t("kept_draft")}`, !res.posted);
				return go("receive");
			}
			case "st-pr-drop": {
				if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.textContent = "🗑 " + t("tap_again"); return; }
				await call("store_drop_receipt", { name: S.prs[i].name }, true);
				toast("🗑 " + S.prs[i].name);
				return go("receive");
			}
			case "st-wo": return issueForm(i);
			case "st-issue": {
				el.disabled = true;
				const items = S.wo.items.map((r, k) => ({ item_code: r.item_code, qty: val("i-q" + k) })).filter((x) => Number(x.qty) > 0);
				if (val("i-extra") && Number(val("i-extra-q")) > 0) items.push({ item_code: val("i-extra"), qty: val("i-extra-q") });
				const r = await call("store_issue", { work_order: S.wo.name, items: JSON.stringify(items), taken_by: val("i-who"), job_card: val("i-jc") || null, photo: await photoUrl("i-photo") }, true);
				saved(r.posted ? `${t("issued_ok")}: ${r.name}` : `${r.reason || t("kept_draft")}: ${r.name}`);
				return go("issue");
			}
			case "st-req-issue": { const r = await call("store_request_issue", { request: S.reqs[i].request }, true); saved(r.posted ? `${t("issued_ok")}: ${r.name}` : `${r.reason || t("kept_draft")}: ${r.name}`); return go("store_requests"); }
			case "st-req-buy": { const r = await call("store_request_to_purchase", { request: S.reqs[i].request }, true); saved(`${t("sent_purchase")}: ${r.name}`); return go("store_requests"); }
			case "st-so": return dispatchForm(i);
			case "st-dispatch": {
				el.disabled = true;
				const r = await call("store_dispatch", { sales_order: S.so.name, vehicle_no: val("d-vehicle"), driver_mobile: val("d-driver"), note: val("d-note"),
					cabin_photo: await photoUrl("d-cabin"), plate_photo: await photoUrl("d-plate") }, true);
				saved(`${t("dispatched")}: ${r.name}`);
				return go("dispatch");
			}
			case "st-order-low": { el.disabled = true; const r = await call("store_order_low", {}, true); saved(`${t("sent_purchase")}: ${r.name}`); return go("low_stock"); }
			case "st-count": {
				// SK 28-Oct mandatory gate: every line is counted (0 if none), not only the differences
				if (!mustFill(S.count.map((r, k) => ["c-q" + k, r.item_name || r.item_code]))) { toast(t("g_count_all"), true); return; }
				el.disabled = true;
				const counts = S.count.map((r, k) => ({ item_code: r.item_code, qty: val("c-q" + k) }));
				const r = await call("store_count", { warehouse: val("c-wh"), counts: JSON.stringify(counts), photo: await photoUrl("c-photo") }, true);
				saved(r.name ? `${r.differences} ${t("differences_sent")}: ${r.name}` : t("no_differences"));
				el.disabled = false;
				return;
			}
			case "st-new-item": {
				el.disabled = true;
				const r = await call("store_new_item", { item_name: val("n-name"), item_group: val("n-group"), uom: val("n-uom"), warehouse: val("n-wh") || null, photo: await photoUrl("n-photo") }, true);
				saved(`${t("sent_approval")}: ${r.name}`);
				return go("home");
			}
			case "pu-rates-selected": {
				S.rateItems = [...root.querySelectorAll("[data-breq]:checked")].map((c) => S.breqs[Number(c.dataset.breq)])
					.map((r) => ({ item_code: r.item_code, item_name: r.item_name, qty: r.qty, uom: r.uom, request: r.request, row: r.row }));
				if (!S.rateItems.length) return toast(t("tick_items"), true);
				return go("get_rates");
			}
			case "pu-add-item": {
				if (!val("g-item")) return toast(t("add_item_first"), true);
				S.rateItems = S.rateItems || [];
				S.rateItems.forEach((r, k) => { r.qty = val("g-q" + k) || r.qty; });
				S.rateItems.push({ item_code: val("g-item"), qty: val("g-qty") || 1 });
				return go("get_rates");
			}
			case "pu-rfq": {
				el.disabled = true;
				const items = (S.rateItems || []).map((r, k) => ({ ...r, qty: val("g-q" + k) || r.qty }));
				const sups = [...root.querySelectorAll("[data-sup]:checked")].map((c) => c.dataset.sup);
				if (val("g-sup")) sups.push(val("g-sup"));
				const r = await call("buy_rfq", { items: JSON.stringify(items), suppliers: JSON.stringify(sups), need_by: val("g-date") }, true);
				el.disabled = false;
				return rfqSent(r);
			}
			case "pu-wa": { const s = S.rfq.suppliers[Number(el.dataset.k)]; return window.open("https://wa.me/" + (s.mobile_no ? waNumber(s.mobile_no) : "") + "?text=" + encodeURIComponent(S.rfq.text), "_blank"); }
			case "pu-cmp": return compareItem(S.quoted[i].item_code);
			case "pu-quote-new": return quoteSheet();
			case "pu-quote-save": {
				el.disabled = true;
				await call("buy_quote", { supplier: val("q-sup"), item_code: val("q-item"), qty: val("q-qty"), rate: val("q-rate"), days: val("q-days"),
					photo: await photoUrl("q-photo"), rfq: S.rfq ? S.rfq.name : null }, true);
				closeSheet();
				saved();
				return compareItem(val("q-item") || (S.cmp && S.cmp.item_code));
			}
			case "pu-po": {
				el.disabled = true;
				const r = await call("buy_make_po", { supplier_quotation: el.dataset.sq }, true);
				saved(r.needs_approval ? `${r.name}: ${t("sent_sk")}` : r.posted ? `${t("po_placed")}: ${r.name}` : `${r.reason || t("kept_draft")}: ${r.name}`);
				return;
			}
			case "pu-note": {
				const p = S.late[i];
				S.notePo = p.name;
				return sheet(`<h3 class="sk-h">${esc(p.supplier_name)} · ${esc(p.name)}</h3>${formField("fn-text", t("supplier_said"), true)}
					<label class="sk-field"><span>${t("promised_date")}</span><input id="fn-date" type="date" class="sk-select"></label>
					<button class="sk-btn ok wide" data-act="pu-note-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "pu-note-save": { await call("buy_follow_up_note", { purchase_order: S.notePo, text: val("fn-text"), promised: val("fn-date") || null }, true); closeSheet(); return saved(); }
			case "pu-sup-search": return supplierResults(val("p-q"));
			case "pu-sup-new": return newSupplierForm();
			case "pu-sup-save": {
				el.disabled = true;
				const r = await call("buy_new_supplier", { supplier_name: val("ns-name"), gstin: val("ns-gstin"), mobile: val("ns-mobile"), group: val("ns-group") || null,
					photo: await photoUrl("ns-photo"), cheque_photo: await photoUrl("ns-cheque") }, true);
				saved(`${t("saved")}: ${r.name}`);
				return go("suppliers");
			}
			case "pu-bill": {
				el.disabled = true;
				const r = await call("buy_send_bill", { supplier: val("b-sup"), photo: await photoUrl("b-photo"), amount: val("b-amt"), bill_no: val("b-no"), against: val("b-for") }, true);
				saved(`${t("sent_accounts")} (${r.sent_to})`);
				return go("bills");
			}
			case "pu-lr": {
				const rows = await call("buy_last_rates", { q: val("lr-q") });
				document.getElementById("lr-res").innerHTML = rows.map((r) => li(esc(r.item_name), `${esc(r.supplier)} · ${esc(r.date)}`, `<b>${money(r.rate)}</b> / ${esc(r.uom || "")}`)).join("") || empty();
				return;
			}
			case "pu-approve": {
				const r = await call("buy_decide", { purchase_order: S.appr[i].name, approve: 1 }, true);
				// SK 3-Dec: say plainly when the PO is approved but cannot be placed yet, and what is missing
				if (r && r.posted === false) toast(`✓ ${t("approved")} · ${t("po_not_placed")}: ${String(r.reason || "").replace(/\n/g, " ")}`, true);
				else saved(t("approved"));
				return go("po_approvals");
			}
			case "pu-reject": {
				const why = window.prompt(t("reject_why"));
				if (why === null) return;
				await call("buy_decide", { purchase_order: S.appr[i].name, approve: 0, reason: why }, true);
				saved(t("rejected"));
				return go("po_approvals");
			}
		}
		return false;
	}

	// ---------- Production, subcontractors and Quality (SK drafts F03 / F04, 26-Oct-2026) ----------
	const stageChip = (s) => `<span class="sk-stage ${s.state}">${esc(s.operation || "")}</span>`;
	async function renderOrderBoard() {
		S.board = await call("prod_board");
		root.innerHTML = header(t("order_board")) + `<main><p class="sk-note">${t("board_help")}</p><ul class="sk-list">${S.board.map((w) => `<li class="sk-item sk-person ${w.late ? "k-lead_new" : ""}">
			<div><div class="sk-item-title">${w.cabin_no ? esc(w.cabin_no) + " · " : ""}${esc(w.item_name || w.production_item)}</div>
			<div class="sk-item-meta">${esc(w.name)}${w.customer ? " · " + esc(w.customer) : ""} · ${t("delivery")}: ${esc(w.expected_delivery_date || t("not_set"))}${w.late ? ` <span class="sk-due">${t("late")}</span>` : ""}</div>
			${w.no_order ? `<div class="sk-item-meta sk-due">⚠ ${t("no_order_link")}</div>` : ""}</div>
			<div class="sk-stages">${w.stages.map(stageChip).join("") || t("no_job_cards")}</div></li>`).join("") || empty()}</ul></main>`;
	}

	// one big card per job: Start / Photo / Done / Need material / Problem (subcontractor and manager)
	async function renderJobs(view) {
		S.jobs = await call("prod_job_cards");
		const sub = view === "my_jobs";
		const card = (j, i) => `<section class="sk-card ${j.status === "Work In Progress" ? "sk-working" : ""}">
			<div class="sk-card-label">${esc(j.operation || "")} · ${esc(j.workstation || "")} <button class="sk-icon" data-act="pr-read" data-i="${i}">🔊</button></div>
			<div class="sk-card-text">${j.cabin_no ? `${esc(j.cabin_no)} · ` : ""}${j.customer ? `${esc(j.customer)} · ` : ""}${esc(j.item_name || j.production_item)}</div>
			<div class="sk-card-meta">${esc(j.name)} · ${esc(j.work_order || "")}${j.started ? ` · ${t("started")} ${esc(j.started.slice(11, 16))}` : ""} · 📷 ${j.photos}</div>
			<div class="sk-card-actions">
				${j.started ? "" : `<button class="sk-btn go" data-act="pr-start" data-i="${i}">▶ ${t("start")}</button>`}
				<button class="sk-btn" data-act="pr-photo" data-i="${i}">📸 ${t("photo")}</button>
				<button class="sk-btn ok" data-act="pr-done" data-i="${i}">✅ ${t("done")}</button>
				<button class="sk-btn" data-act="pr-need" data-i="${i}">📦 ${t("need_material")}</button>
				<button class="sk-btn bad" data-go="problem">⚠ ${t("trouble")}</button>
			</div>${j.drawing ? `<a class="sk-link" href="${esc(j.drawing.file_url)}" target="_blank">📄 ${t("see_drawing")}</a>` : ""}</section>`;
		root.innerHTML = header(t(view)) + `<main>${sub ? `<p class="sk-note">🔊 ${S.jobs.length} ${t("jobs_today")}</p>` : ""}${S.jobs.map(card).join("") || `<p class="sk-empty">${t("nothing")}</p>`}</main>`;
		if (sub && S.jobs.length) readAloud(`${S.jobs.length} ${t("jobs_today")}`);
	}
	async function doneSheet(i) {
		const j = S.jobs[i];
		S.job = j;
		const sh = await call("prod_self_sheet", { job_card: j.name });
		S.points = sh.points;
		sheet(`<h3 class="sk-h">✅ ${esc(j.operation || "")} · ${esc(j.item_name || "")}</h3>
			<h3 class="sk-h">📝 ${t("self_check")}</h3><p class="sk-note">${t("self_check_help")}</p>${pointsHtml(S.points)}
			${photoField("pd-1", "📷 " + t("photo_full"))}${photoField("pd-2", "📷 " + t("photo_detail"))}
			<label class="sk-field"><span>${t("workers_used")}</span>${qtyBox("pd-workers")}</label>${formField("pd-remark", t("anything_tell"), true)}
			<button class="sk-btn ok wide" data-act="pr-done-save">✅ ${t("job_done_qc")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	function needSheet(j) {
		S.job = j || null;
		sheet(`<h3 class="sk-h">📦 ${t("need_material")}${j ? " · " + esc(j.operation || "") : ""}</h3>
			${j ? "" : pick("pn-job", t("job_card"), (S.jobs || []).map((x) => ({ value: x.name, label: `${x.name} · ${x.operation || ""} · ${x.item_name || ""}` })))}
			${formField("pn-spoken", t("say_material"), true)}${finder("pn-item", t("item"), "item")}<label class="sk-field"><span>${t("qty")}</span><div class="sk-input-row sk-countbox">${qtyBox("pn-qty")}${countBtn("pn-qty")}${pcBtn("pn-qty", "#pn-item", "need_material")}</div></label>
			<label class="sk-field"><span>${t("needed_by")}</span><input id="pn-date" type="date" class="sk-select" value="${new Date().toISOString().slice(0, 10)}"></label>
			<button class="sk-btn go wide" data-act="pr-need-save">${t("send_store")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	async function renderNeedMaterial() {
		S.jobs = await call("prod_job_cards");
		root.innerHTML = header(t("need_material")) + `<main></main>`;
		needSheet(null);
	}
	async function renderProgressPhotos() {
		S.board = S.board || await call("prod_board");
		root.innerHTML = header(t("progress_photos")) + `<main class="sk-form">${pick("pp-wo", t("cabin"), S.board.map((w) => ({ value: w.name, label: `${w.item_name || w.production_item} · ${w.name}` })))}
			${photoField("pp-photo", "📷 " + t("photo"))}${formField("pp-note", t("note_q"))}<button class="sk-btn go wide" data-act="pr-progress">${t("save")}</button></main>`;
	}
	async function renderReadyDispatch() {
		const rows = await call("prod_ready");
		root.innerHTML = header(t("ready_dispatch")) + `<main><ul class="sk-list">${rows.map((w) => li(esc(w.item_name || w.production_item),
			`${esc(w.name)}${w.customer ? " · " + esc(w.customer) : ""}${w.sales_order ? " · " + esc(w.sales_order) : ` · <span class="sk-due">${t("no_order_link")}</span>`}`,
			w.qc === "Accepted" ? `<span class="sk-chip on">QC ✓</span>` : `<span class="sk-chip">${w.qc === "Rejected" ? "QC ✗" : t("qc_pending")}</span>`)).join("") || empty()}</ul></main>`;
	}

	// SK 29-Oct: PO received → invoice, days per 100 sq ft of cabin; open cabins against the average
	async function renderLeadTime() {
		const d = await call("prod_lead_time");
		const name = (r) => `${esc(r.cabin)}${r.customer ? " · " + esc(r.customer) : ""}`;
		const po = (r) => `PO ${esc(r.po_date || t("not_set"))}${r.approx ? ` (${t("lt_approx")})` : ""}`;
		root.innerHTML = header(t("lead_time")) + `<main><p class="sk-note">${t("lt_help")}</p>
			${d.average ? `<section class="sk-card"><div class="sk-card-text" style="font-size:2em"><b>${num(d.average)}</b></div>
				<div class="sk-card-meta">${t("lt_avg")} · ${d.count} ${t("lt_cabins")} · ${t("lt_all")}</div></section>` : `<p class="sk-note">${t("lt_none")}</p>`}
			${(d.months || []).length ? `<h3 class="sk-h">${t("lt_months")}</h3><ul class="sk-list">${d.months.map((m) => li(esc(m.month),
				`${m.count} ${t("lt_cabins")}`, `<span class="sk-chip on">${num(m.value)} / 100</span>`)).join("")}</ul>` : ""}
			${d.open.length ? `<h3 class="sk-h">${t("lt_open")}</h3><ul class="sk-list">${d.open.map((r) => li(name(r),
				`${esc(r.size)} · ${num(r.sqft)} sq ft · ${po(r)}`, r.due ? `<span class="sk-chip ${r.late ? "" : "on"}">${r.late ? "⚠ " : ""}${esc(r.due)}</span>` : "")).join("")}</ul>` : ""}
			${d.done.length ? `<h3 class="sk-h">${t("lt_done")}</h3><ul class="sk-list">${d.done.map((r) => li(name(r),
				`${esc(r.size)} · ${num(r.sqft)} sq ft · ${po(r)} → ${esc(r.invoice_date)} · ${r.days} d`, `<span class="sk-chip on">${num(r.per_100)} / 100</span>`)).join("")}</ul>` : ""}</main>`;
	}

	// ---------- Subcontractor bills (SK 28-Oct): rate sheet → bill → Rushi → CEO → payable ----------
	const SB_STAGE = { "Waiting Rushi": ["yel", "sb_st_rushi"], "Waiting CEO": ["yel", "sb_st_ceo"], Approved: ["green", "sb_st_ok"], Rejected: ["red", "sb_st_no"] };
	const sbCard = (b, i, mode) => {
		const [c, k] = SB_STAGE[b.stage] || ["navy", b.stage];
		const l = b.line || {};
		return `<li class="sk-item ${b.question ? "k-lead_new" : ""}"><div style="flex:1">
			<div class="sk-item-title">${esc(b.supplier)} · ${esc(b.job.operation || "")} <span class="chip2 ${c}">${t(k)}</span></div>
			<div class="sk-item-meta">🏗️ ${esc(b.job.sk_cabin || "")} · ${esc(b.job.name || "")} · ${esc(b.date)}</div>
			<div class="sk-item-meta">${num(l.qty)} ${esc(l.uom || "")} × ${money(l.rate)} = <b>${money(b.total)}</b>${!l.rate ? ` · <span class="sk-due">⚠ ${t("sb_rate")} 0</span>` : ""}</div>
			${b.no_size ? `<div class="sk-item-meta sk-due">⚠ ${t("sb_no_size")}</div>` : ""}
			<div class="sk-item-meta">${t("sb_qc")}: ${b.qc ? `${b.qc.status === "Accepted" ? "✓" : "✗"} ${esc(b.qc.name)}` : "—"} · ${t("sb_grn")}: ${b.grn ? "✓ " + esc(b.grn) : "—"} · ${t("sb_bill")}: ${b.bill ? `${esc(b.bill.name)} ${b.bill.docstatus === 1 ? (b.bill.outstanding_amount > 0 ? t("sb_due") : t("sb_paid")) : ""}` : "—"}</div>
			${(b.photos || []).slice(0, 4).map((u) => `<a class="sk-chip" target="_blank" href="${esc(u)}">📷</a>`).join("")}
			${b.talk.map((m) => `<div class="sk-item-meta">💬 ${esc(m.text)}</div>`).join("")}
			${b.question ? `<div class="sk-item-meta sk-due">❓ ${esc(b.question)}</div>` : ""}
			${mode === "check" && b.mine ? `${b.stage === "Waiting Rushi" ? `<label class="sk-field"><span>${t("sb_qty")}</span>${qtyBox("sb-qty-" + i, l.qty)}</label><label class="sk-field"><span>${t("sb_rate")}</span>${qtyBox("sb-rate-" + i, l.rate)}</label>` : ""}
				<div class="sk-row sk-gap"><button class="sk-chip on" data-act="sb-ok" data-i="${i}">✓ ${t("approve")}</button>
				<button class="sk-chip" data-act="sb-ask" data-i="${i}">💬 ${t("sb_discuss")}</button>
				<button class="sk-chip bad" data-act="sb-no" data-i="${i}">✗ ${t("reject")}</button></div>`
			: mode === "check" ? `<div class="sk-item-meta">${t("sb_waiting_other")}</div>` : ""}
			${mode === "mine" && b.question ? `<button class="sk-chip on" data-act="sb-reply" data-i="${i}">💬 ${t("sb_answer")}</button>` : ""}
			</div></li>`;
	};
	// SK 28-Oct (Rev 1 point 6): questions from Training → CEO, grouped with a short summary → answer → FAQ, or
	// → development (AI & ERP inbox) → deployed in the app / ERPNext → the person is told
	async function renderQuestions() {
		const d = S.q = await call("ceo_questions");
		const row = (r) => `<li class="sk-item k-amber"><div class="sk-grow"><div class="sk-item-title">${esc(r.question)}</div>
			<div class="sk-item-meta">${esc(r.by)} · ${esc(r.date)}${r.screen ? ` · ${t("hp_screen_l")}: ${esc(r.screen)}` : ""}</div>
			${r.ai ? `<div class="sk-pc-conf ${r.ai.action === "how_to" ? "high" : r.ai.action === "need_info" ? "medium" : "low"}">🤖 ${t("hp_" + r.ai.action)}${r.ai.action_note ? " · " + esc(r.ai.action_note) : ""}</div>
				<details><summary>🤖 ${t("hp_ai")}</summary><div class="sk-note" style="white-space:pre-wrap">${esc(r.ai.answer)}</div></details>`
				: `<p class="sk-note">⏳ ${t("hp_ai_wait")} <button class="sk-chip" data-act="q-redraft" data-todo="${esc(r.todo)}">🤖 ${t("hp_ai_again")}</button></p>`}
			${r.photos.length ? `<div class="sk-row sk-wrap">${r.photos.map((u) => `<a href="${esc(u)}" target="_blank"><img class="sk-thumb" src="${esc(u)}" alt=""></a>`).join("")}</div>` : ""}
			<div class="sk-row sk-wrap sk-gap"><button class="sk-chip on" data-act="q-answer" data-todo="${esc(r.todo)}">✍ ${t("q_answer")}</button>
			<button class="sk-chip" data-act="q-dev" data-todo="${esc(r.todo)}">🛠 ${t("q_dev")}</button></div></div></li>`;
		root.innerHTML = header(t("questions")) + `<main><p class="sk-note">${t("q_help")}</p>
			${d.groups.map((g) => `<h3 class="sk-h">${esc(g.function)} · ${esc(g.summary)}</h3><ul class="sk-list">${g.rows.map(row).join("")}</ul>`).join("") || `<p class="sk-empty">${t("q_none")}</p>`}
			${d.dev.length ? `<h3 class="sk-h">🛠 ${t("q_in_dev")} (${d.dev.length})</h3><ul class="sk-list">${d.dev.map((w) => li(esc(w.question), `${esc(w.by)} · ${esc(w.date)} · ${esc(w.status)}`,
				`<div class="sk-col"><button class="sk-chip on" data-act="q-dep" data-w="${esc(w.name)}" data-where="App">📱 ${t("q_dep_app")}</button>
				<button class="sk-chip on" data-act="q-dep" data-w="${esc(w.name)}" data-where="ERPNext">🖥 ${t("q_dep_erp")}</button></div>`)).join("")}</ul>` : ""}</main>`;
	}
	async function questionAct(act, el) {
		const find = (todo) => S.q.groups.flatMap((g) => g.rows).find((r) => r.todo === todo) || {};
		if (act === "q-answer") {
			const r = find(el.dataset.todo);
			sheet(`<h3 class="sk-h">❓ ${esc(r.question)}</h3><p class="sk-item-meta">${esc(r.by)}${r.screen ? " · " + esc(r.screen) : ""}</p>${formField("q-ans", t("faq_answer"), true)}
				${r.ai && r.ai.answer_marathi ? `<div class="sk-row sk-wrap"><button type="button" class="sk-chip" data-aitext="en">🇬🇧 ${t("hp_use_en")}</button><button type="button" class="sk-chip" data-aitext="mr">मराठी ${t("hp_use_mr")}</button></div>` : ""}
				<label class="sk-row"><input type="checkbox" id="q-faq" checked> ${t("faq_add")}</label>
				<button class="sk-btn ok wide" data-act="q-answer-send" data-todo="${esc(el.dataset.todo)}">${t("send")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			const box = document.getElementById("q-ans");
			if (box && r.ai) box.value = r.ai.answer || "";
			root.querySelectorAll("[data-aitext]").forEach((b) => b.addEventListener("click", () => { box.value = b.dataset.aitext === "mr" ? r.ai.answer_marathi : r.ai.answer; }));
			return;
		}
		if (act === "q-redraft") {
			el.disabled = true;
			await call("ceo_question_redraft", { todo: el.dataset.todo }, true).catch((e) => toast(e.message, true));
			return renderQuestions();
		}
		if (act === "q-answer-send") {
			el.disabled = true;
			await call("training_answer", { todo: el.dataset.todo, text: val("q-ans"), add_to_faq: document.getElementById("q-faq").checked ? 1 : 0 }, true);
			closeSheet(); toast(t("saved")); return renderQuestions();
		}
		if (act === "q-dev") {
			const r = find(el.dataset.todo);
			sheet(`<h3 class="sk-h">🛠 ${esc(r.question)}</h3>${formField("q-note", t("q_dev_note"), true)}
				<button class="sk-btn ok wide" data-act="q-dev-send" data-todo="${esc(el.dataset.todo)}">${t("q_dev")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			const note = document.getElementById("q-note");
			if (note && r.ai && r.ai.action_note) note.value = r.ai.action_note;
			return;
		}
		if (act === "q-dev-send") {
			el.disabled = true;
			await call("ceo_question_dev", { todo: el.dataset.todo, note: val("q-note") || null }, true);
			closeSheet(); toast(`✓ ${t("q_dev_sent")}`); return renderQuestions();
		}
		if (act === "q-dep") {
			el.disabled = true;
			await call("ceo_question_deployed", { work_log: el.dataset.w, where: el.dataset.where }, true);
			toast(`✓ ${t("saved")}`); return renderQuestions();
		}
	}

	async function renderSubBills(view) {
		const mine = view === "my_bills";
		S.sbills = await call(mine ? "sb_mine" : "sb_to_approve");
		S.sbView = view;
		root.innerHTML = header(t(view)) + `<main><p class="sk-note">${t(mine ? "sb_my_help" : "sb_help")}</p>
			<ul class="sk-list">${S.sbills.map((b, i) => sbCard(b, i, mine ? "mine" : "check")).join("") || empty()}</ul></main>`;
	}
	async function subBillAct(act, el) {
		const i = Number(el.dataset.i);
		const b = S.sbills && S.sbills[i];
		const ask = (id, label, action) => sheet(`<h3 class="sk-h">${esc(b.supplier)} · ${esc(b.job.operation || "")}</h3>${formField(id, label, true)}
			<button class="sk-btn go wide" data-act="${action}" data-i="${i}">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		switch (act) {
			case "sb-ok": {
				el.disabled = true;
				const r = await call("sb_decide", { name: b.name, approve: 1, qty: val("sb-qty-" + i) || null, rate: val("sb-rate-" + i) || null }, true).catch((e) => { el.disabled = false; throw e; });
				toast(t(SB_STAGE[r.stage] ? SB_STAGE[r.stage][1] : "saved"));
				return renderSubBills(S.sbView);
			}
			case "sb-no": return ask("sb-text", t("reject_why"), "sb-no-save");
			case "sb-ask": return ask("sb-text", t("sb_question"), "sb-ask-save");
			case "sb-reply": return ask("sb-text", t("sb_answer"), "sb-reply-save");
			case "sb-no-save": case "sb-ask-save": case "sb-reply-save": {
				el.disabled = true;
				const text = val("sb-text");
				if (act === "sb-no-save") await call("sb_decide", { name: b.name, approve: 0, note: text }, true);
				else await call(act === "sb-ask-save" ? "sb_discuss" : "sb_reply", { name: b.name, text }, true);
				closeSheet();
				toast(t("saved"));
				return renderSubBills(S.sbView);
			}
		}
	}

	// ---------- Site jobs (Flow sheet 6-Nov): service PO → daily photo → signed report → bill → approval ----------
	const SJ_STAGE = { ordered: "yel", advance_paid: "yel", billed: "yel", approved: "green", paid: "green", draft: "" };
	async function renderServiceJobs() {
		S.sj = await call("service_jobs");
		const chip = (j) => { const st = j.docstatus === 1 ? j.stage : "draft"; return `<span class="sk-chip ${SJ_STAGE[st] || ""}">${t("sj_st_" + st)}</span>`; };
		const btn = (act, i, label, cls) => `<button class="sk-chip ${cls || ""}" data-act="${act}" data-i="${i}">${label}</button>`;
		const card = (j, i) => {
			const site = j.docstatus === 1 && j.stage !== "paid";
			const acts = [];
			if (site && (S.sj.mine || S.sj.can_order)) acts.push(btn("sj-daily", i, "📷 " + t("sj_daily")));
			if (site && !j.signed_report && (S.sj.mine || S.sj.can_order)) acts.push(btn("sj-report", i, "📄 " + t("sj_report")));
			if (site && !j.bills.length && S.sj.mine) acts.push(btn("sj-bill", i, "🧾 " + t("sj_bill"), j.signed_report ? "on" : ""));
			if (j.stage === "billed" && j.draft_bill && S.sj.can_approve) acts.push(btn("sj-approve", i, "✓ " + t("sj_approve"), "on"));
			const meta = [esc(j.customer || ""), esc(j.work || ""), money(j.grand_total), j.signed_report ? "📄" : (site ? `⚠ ${t("sj_no_report")}` : ""), esc(j.payment_terms_template || "")].filter(Boolean).join(" · ");
			return li(`${esc(j.supplier_name)} · ${esc(j.name)}`, `${meta}<br>${chip(j)}`, `<div class="sk-chips">${acts.join("")}</div>`);
		};
		root.innerHTML = header(t("service_jobs")) + `<main><p class="sk-note">${t("sj_help")}</p>
			${S.sj.can_order ? `<button class="sk-btn go wide" data-act="sj-new">+ ${t("sj_new")}</button>` : ""}
			<ul class="sk-list sk-gap">${S.sj.jobs.map(card).join("") || empty()}</ul></main>`;
	}
	async function serviceJobAct(act, el) {
		const i = Number(el.dataset.i);
		const j = S.sj && S.sj.jobs[i];
		const head = j ? `<h3 class="sk-h">${esc(j.supplier_name)} · ${esc(j.customer || "")}</h3><p class="sk-note">${esc(j.name)} · ${esc(j.work || "")}</p>` : "";
		const back = `<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`;
		const done = async (msg) => { closeSheet(); toast(`✓ ${msg || t("saved")}`); return renderServiceJobs(); };
		switch (act) {
			case "sj-new": {
				const o = S.sj.options || {};
				S.sjItems = o.items || [];
				sheet(`<h3 class="sk-h">${t("sj_new")}</h3>${pick("sj-so", t("sj_order"), o.orders)}${pick("sj-sup", t("sj_supplier"), o.suppliers)}${pick("sj-term", t("sj_term"), o.terms)}
					<span class="sk-field"><span>${t("sj_work")}</span></span>
					${S.sjItems.map((x, k) => `<div class="sk-row"><label class="sk-field" style="flex:1"><span>${esc(x.item_name)} · ${money(x.rate)}/${esc(x.uom)}</span>${qtyBox("sj-q-" + k, "", t("sj_qty"))}</label></div>`).join("")}
					${formField("sj-note", t("note_q"))}<button class="sk-btn go wide" data-act="sj-new-save">${t("save")}</button>${back}`);
				return;
			}
			case "sj-new-save": {
				const items = S.sjItems.map((x, k) => ({ item_code: x.item_code, qty: Number(val("sj-q-" + k) || 0), rate: x.rate })).filter((r) => r.qty > 0);
				el.disabled = true;
				const r = await call("service_order", { sales_order: val("sj-so"), supplier: val("sj-sup"), payment_term: val("sj-term"), items: JSON.stringify(items), note: val("sj-note") }, true).catch((e) => { el.disabled = false; throw e; });
				return done(r && r.name);
			}
			case "sj-daily": return sheet(`${head}${photoField("sj-photo", "📷 " + t("sj_daily"))}${formField("sj-text", t("sj_daily_note"), true)}
				<button class="sk-btn go wide" data-act="sj-daily-save" data-i="${i}">${t("save")}</button>${back}`);
			case "sj-daily-save": {
				el.disabled = true;
				await call("service_daily", { purchase_order: j.name, photo: await photoUrl("sj-photo"), note: val("sj-text") }, true).catch((e) => { el.disabled = false; throw e; });
				return done();
			}
			case "sj-report": return sheet(`${head}${photoField("sj-photo", "📄 " + t("sj_report"), true)}${formField("sj-text", t("sj_report_note"))}
				<button class="sk-btn go wide" data-act="sj-report-save" data-i="${i}">${t("save")}</button>${back}`);
			case "sj-report-save": {
				el.disabled = true;
				await call("service_report", { purchase_order: j.name, photo: await photoUrl("sj-photo"), note: val("sj-text") }, true).catch((e) => { el.disabled = false; throw e; });
				return done();
			}
			case "sj-bill": return sheet(`${head}${j.signed_report ? "" : `<p class="sk-note">⚠ ${t("sj_no_report")}</p>`}${formField("sj-bno", t("sj_bill_no"))}
				<label class="sk-field"><span>${t("sj_bill_date")}</span><input id="sj-bdate" type="date" value="${new Date().toISOString().slice(0, 10)}"></label>
				${photoField("sj-photo", "📷 " + t("sj_bill_photo"), true)}${formField("sj-text", t("note_q"))}
				<button class="sk-btn go wide" data-act="sj-bill-save" data-i="${i}">${t("save")}</button>${back}`);
			case "sj-bill-save": {
				el.disabled = true;
				const r = await call("service_bill", { purchase_order: j.name, bill_no: val("sj-bno"), bill_date: val("sj-bdate"), photo: await photoUrl("sj-photo"), note: val("sj-text") }, true).catch((e) => { el.disabled = false; throw e; });
				return done(r && r.name);
			}
			case "sj-approve": {
				el.disabled = true;
				const r = await call("service_approve", { purchase_invoice: j.draft_bill }, true).catch((e) => { el.disabled = false; throw e; });
				toast(`✓ ${(r && r.name) || t("saved")}`);
				return renderServiceJobs();
			}
		}
	}

	async function renderNcs(view) {
		S.ncs = await call("qc_open_ncs");
		const canNew = view === "non_conformance" && (state.home.functions || []).includes("Quality");
		root.innerHTML = header(t(view)) + `<main>${canNew ? `<button class="sk-btn bad wide" data-act="qc-nc-new">📷 + ${t("new_nc")}</button>` : ""}
			<ul class="sk-list sk-gap">${S.ncs.map((n, i) => li(esc(n.subject), esc(n.details || "").replace(/\n/g, "<br>"),
				`<button class="sk-chip on" data-act="qc-nc-fix" data-i="${i}">✓ ${t("fixed")}</button>`, "k-lead_new")).join("") || empty()}</ul></main>`;
	}

	async function renderInspect(view) {
		const p = await call("qc_pending");
		const groups = view === "final_check" ? [["final", t("final")]] : [["incoming", t("incoming")], ["stage", t("stage")], ["final", t("final")]];
		S.checks = [];
		const rows = (key) => p[key].map((c) => { S.checks.push(c); const i = S.checks.length - 1;
			const sc = c.reference_type !== "Job Card" ? "" : !c.self_check ? ` · ⚠ ${t("no_self")}`
				: ` · 📝 ${c.self_check.status === "Accepted" ? t("self_ok") : t("self_bad") + ": " + c.self_check.points.filter((p) => p.status !== "Accepted").length}`;
			return li(`${c.customer ? `${esc(c.customer)} · ` : ""}${esc(c.item_name || c.item_code)}${c.operation ? " · " + esc(c.operation) : ""}`, `${esc(c.reference_name)} · ${esc(c.from || "")} · ${num(c.qty)} · ${when(c.since)}${sc}`,
				`<button class="sk-chip on" data-act="qc-open" data-i="${i}">${t("check_now")}</button>`); }).join("");
		root.innerHTML = header(t(view)) + `<main>${groups.map(([k, label]) => `<h3 class="sk-h">${label} (${p[k].length})</h3><ul class="sk-list">${rows(k) || empty()}</ul>`).join("")}</main>`;
	}
	async function inspectForm(i) {
		const c = S.checks[i];
		S.check = c;
		const o = await call("qc_templates", { reference_type: c.reference_type, operation: c.operation || "", item_code: c.item_code });
		root.innerHTML = header(t("inspect")) + `<main class="sk-form"><h3 class="sk-h">${esc(c.item_name || c.item_code)}${c.operation ? " · " + esc(c.operation) : ""}</h3>
			<p class="sk-note">${esc(c.reference_type)} ${esc(c.reference_name)} · ${esc(c.from || "")}</p>
			${c.reference_type === "Job Card" ? selfHtml(c.self_check) : ""}
			${pick("q-tpl", t("checklist"), o.templates)}<div id="q-points"></div>
			${c.reference_type === "Purchase Receipt" ? `<label class="sk-field"><span>${t("accepted_qty")}</span><div class="sk-input-row sk-countbox">${qtyBox("q-acc", c.qty)}${countBtn("q-acc")}${pcBtn("q-acc", c.item_code, "quality")}</div></label><label class="sk-field"><span>${t("rejected_qty")}</span><div class="sk-input-row sk-countbox">${qtyBox("q-rej", 0)}${countBtn("q-rej")}${pcBtn("q-rej", c.item_code, "quality")}</div></label>` : ""}
			<label class="sk-field"><span>${t("sample")}</span>${qtyBox("q-sample", 1)}</label>
			${photoField("q-p1", "📷 " + t("photo"))}${photoField("q-p2", "📷 " + t("photo"))}${formField("q-remark", t("note_q"))}
			<div class="sk-row"><button class="sk-btn ok wide" data-act="qc-save">${t("save_check")}</button></div></main>`;
		const sel = document.getElementById("q-tpl");
		sel.addEventListener("change", () => loadPoints(sel.value));
		if (o.guess) sel.value = o.guess;
		loadPoints(o.guess || "");
	}
	// no template in ERPNext yet: a short standard list so a check is never blocked
	const DEFAULT_POINTS = { "Purchase Receipt": ["qty_matches", "no_damage_rust", "size_as_ordered"], "Job Card": ["size_as_drawing", "weld_finish", "clean_safe"] };
	const pointsHtml = (points) => points.map((p, k) => `<div class="sk-point"><div class="sk-item-title">${esc(p.specification)}${p.value ? ` <small>(${esc(p.value)})</small>` : ""}</div>
			<div class="sk-row"><button class="sk-chip on" data-qok="${k}" data-v="1">✓ OK</button><button class="sk-chip" data-qok="${k}" data-v="0">✗ ${t("not_ok")}</button></div>
			<div class="sk-qnote" id="q-note-wrap-${k}" hidden>${formField("q-note-" + k, t("what_wrong"))}</div></div>`).join("");
	const pointsTicked = (points) => points.map((p, k) => {
		const on = root.querySelector(`[data-qok="${k}"].on`);
		return { specification: p.specification, value: p.value, ok: on ? Number(on.dataset.v) : 1, note: val("q-note-" + k) };
	});
	async function loadPoints(tpl) {
		S.points = tpl ? await call("qc_checklist", { template: tpl })
			: (DEFAULT_POINTS[S.check.reference_type] || DEFAULT_POINTS["Job Card"]).map((k) => ({ specification: t(k) }));
		document.getElementById("q-points").innerHTML = pointsHtml(S.points) || `<p class="sk-note">${t("pick_checklist")}</p>`;
	}
	// SK 28-Oct: the worker's own check sheet shown to Quality (Aditya) above his check
	const selfHtml = (s) => !s ? `<p class="sk-note sk-due">⚠ ${t("no_self")}</p>` : `<section class="sk-card"><div class="sk-card-label">📝 ${t("self_by")} · ${esc(s.by || "")} · ${when(s.when)}</div>
		<ul class="sk-list">${s.points.map((p) => li(`${p.status === "Accepted" ? "✓" : "✗"} ${esc(p.specification)}`, p.status === "Accepted" ? "" : esc(p.note || ""), "", p.status === "Accepted" ? "" : "k-lead_new")).join("")}</ul>
		${(s.photos || []).map((u) => `<a class="sk-link" href="${esc(u)}" target="_blank">📷 ${t("photo")}</a>`).join(" ")}</section>`;

	async function prodAct(act, el) {
		const i = Number(el.dataset.i);
		switch (act) {
			case "pr-read": { const j = S.jobs[i]; return readAloud(`${j.operation || ""}. ${j.item_name || ""}`); }
			case "pr-start": { await call("prod_start", { job_card: S.jobs[i].name }, true); toast(t("saved")); return go(state.view); }
			case "pr-photo": {
				const inp = document.createElement("input");
				inp.type = "file"; inp.accept = "image/*"; inp.capture = "environment";
				inp.onchange = async () => { if (!inp.files[0]) return; const url = await upload(inp.files[0]); await call("prod_photo", { job_card: S.jobs[i].name, photo: url }, true); toast(t("saved")); go(state.view); };
				return inp.click();
			}
			case "pr-done": return doneSheet(i);
			case "pr-done-save": {
				el.disabled = true;
				const photos = [await photoUrl("pd-1"), await photoUrl("pd-2")].filter(Boolean);
				const checks = pointsTicked(S.points);
				const r = await call("prod_done", { job_card: S.job.name, photos: JSON.stringify(photos), workers: val("pd-workers"), remark: val("pd-remark"),
					checks: JSON.stringify(checks) }, true).catch((e) => { el.disabled = false; throw e; });
				closeSheet();
				toast(r.posted ? t("job_done_ok") : t("job_done_draft"));
				return go(state.view);
			}
			case "pr-need": return needSheet(S.jobs[i]);
			case "pr-need-save": {
				el.disabled = true;
				const items = val("pn-item") && Number(val("pn-qty")) > 0 ? [{ item_code: val("pn-item"), qty: val("pn-qty") }] : [];
				const jc = S.job ? S.job.name : val("pn-job");
				const r = await call("prod_need_material", { items: JSON.stringify(items), job_card: jc || null, needed_by: val("pn-date"), spoken: val("pn-spoken") }, true);
				closeSheet();
				toast(r.request ? `${t("sent_store")}: ${r.request}` : t("sent_store"));
				return state.view === "need_material" ? go("home") : undefined;
			}
			case "pr-progress": {
				el.disabled = true;
				await call("prod_progress_photo", { work_order: val("pp-wo"), photo: await photoUrl("pp-photo"), note: val("pp-note") }, true);
				toast(t("saved"));
				return go("progress_photos");
			}
			case "qc-open": return inspectForm(i);
			case "qc-save": {
				const points = pointsTicked(S.points);
				el.disabled = true;
				const photos = [await photoUrl("q-p1"), await photoUrl("q-p2")].filter(Boolean);
				const c = S.check;
				const r = await call("qc_save", { reference_type: c.reference_type, reference_name: c.reference_name, item_code: c.item_code, points: JSON.stringify(points),
					template: val("q-tpl") || null, sample_size: val("q-sample") || 1, accepted_qty: val("q-acc") || null, rejected_qty: val("q-rej") || null,
					photos: JSON.stringify(photos), remark: val("q-remark"), inspection_type: c.inspection_type }, true);
				toast(r.status === "Accepted" ? `✓ ${t("passed")}: ${r.name}` : `✗ ${t("rework_sent")}${r.non_conformance ? ": " + r.non_conformance : ""}`, r.status !== "Accepted");
				return go(c.inspection_type === "Outgoing" ? "final_check" : "inspect");
			}
			case "qc-nc-new": {
				S.jobs = S.jobs || await call("prod_job_cards").catch(() => []);
				return sheet(`<h3 class="sk-h">❗ ${t("new_nc")}</h3>${photoField("nc-photo", "📷 " + t("defect_photo"))}${formField("nc-subject", t("what_wrong"), true)}
					${pick("nc-job", t("job_card"), (S.jobs || []).map((x) => ({ value: x.name, label: `${x.name} · ${x.operation || ""} · ${x.workstation || ""}` })))}
					<label class="sk-field"><span>${t("by_when")}</span><input id="nc-date" type="date" class="sk-select"></label>
					<button class="sk-btn bad wide" data-act="qc-nc-save">${t("send_fixer")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "qc-nc-save": {
				el.disabled = true;
				const photos = [await photoUrl("nc-photo")].filter(Boolean);
				await call("qc_raise_nc", { subject: val("nc-subject"), details: val("nc-subject"), job_card: val("nc-job") || null, by_when: val("nc-date") || null, photos: JSON.stringify(photos) }, true);
				closeSheet();
				toast(t("saved"));
				return go("non_conformance");
			}
			case "qc-nc-fix": {
				S.nc = S.ncs[i];
				return sheet(`<h3 class="sk-h">✓ ${esc(S.nc.subject)}</h3>${formField("nf-action", t("what_done"), true)}${photoField("nf-photo", "📷 " + t("after_photo"))}
					<button class="sk-btn ok wide" data-act="qc-nc-close">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "qc-nc-close": {
				el.disabled = true;
				await call("qc_close_nc", { name: S.nc.name, action: val("nf-action"), photo: await photoUrl("nf-photo") }, true);
				closeSheet();
				toast(t("saved"));
				return go(state.view);
			}
		}
		return false;
	}

	// ---------- Finance (SK draft F06, 26-Oct-2026) ----------
	// SK 4-Nov: Net Banking was missing here (Shraddha). Blank = Net Banking; Cash goes to the Cash account with its reason
	const MODES = ["Net Banking", "Cash", "Cheque", "Wire Transfer", "Bank Draft"];
	let payModes = null; // the enabled modes in ERPNext, read once (MODES only if that fails)
	async function loadPayModes() {
		if (!payModes) payModes = await call("fin_modes").catch(() => null);
		return payModes && payModes.length ? payModes : MODES;
	}
	const payFields = (pre, amount, modes) => `<label class="sk-field"><span>${t("amount")}</span>${qtyBox(pre + "-amt", amount)}</label>
		${pick(pre + "-mode", t("pay_mode"), modes || payModes || MODES).replace("<option>Net Banking</option>", "<option selected>Net Banking</option>")}${formField(pre + "-ref", t("utr_no"))}
		<label class="sk-field"><span>${t("pay_date")}</span><input id="${pre}-date" type="date" class="sk-select" value="${new Date().toISOString().slice(0, 10)}"></label>
		${photoField(pre + "-photo", "📷 " + t("pay_proof"))}`;
	async function renderCash() {
		const c = await call("fin_cash");
		root.innerHTML = header(t("cash_today")) + `<main><section class="sk-card"><div class="sk-card-label">${t("bank_cash_now")}</div>
			<div class="sk-card-text">${money(c.total)}</div><div class="sk-card-meta">⬇ ${t("in_today")} ${money(c.in)} · ⬆ ${t("out_today")} ${money(c.out)}</div></section>
			<ul class="sk-list">${c.accounts.map((a) => li(esc(a.account_name), esc(a.account_type), `<b>${money(a.balance)}</b>`)).join("") || empty()}</ul>
			<h3 class="sk-h">${t("today_payments")}</h3><ul class="sk-list">${c.today.map((p) => li(esc(p.party_name || ""), `${esc(p.name)} · ${esc(p.mode_of_payment || "")} ${esc(p.reference_no || "")}`,
				`<b>${p.payment_type === "Pay" ? "⬆" : "⬇"} ${money(p.paid_amount)}</b>`)).join("") || empty()}</ul>
			${c.accounts.length ? "" : `<p class="sk-note">⚠ ${t("no_bank_yet")}</p>`}
			<h3 class="sk-h">🏦 ${t("bs_title")}</h3><p class="sk-note">${t("bs_help")}</p>
			<div class="sk-form">${photoField("bs-file", "📄 " + t("bs_file"), true)}<button class="sk-btn ok wide" data-act="bs-go">${t("bs_go")}</button></div></main>`;
	}
	// SK 4-Nov: the SBI statement PDF fills ERPNext (bank lines, reconciliation, UTRs) and shows what does not match
	document.addEventListener("click", async (ev) => {
		const b = ev.target.closest("[data-act='bs-go']");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		const file = await photoUrl("bs-file");
		if (!file) return toast(t("bs_file"), true);
		try {
			const r = await call("fin_bank_statement", { file }, true);
			const row = (x, extra) => `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${x.out === false ? "⬇" : "⬆"} ${money(x.amount)} · ${esc(x.date)}</div>
				<div class="sk-item-meta">${x.link ? `<a class="sk-link" target="_blank" rel="noopener" href="${esc(x.link)}">${esc(x.name || x.bank_transaction)}</a> · ` : ""}${esc(x.party || x.bank_name || "")} ${x.utr ? "· " + esc(x.utr) : ""}${extra ? " · " + esc(extra) : ""}</div></div></li>`;
			sheet(`<h3 class="sk-h">🏦 ${esc(r.from)} – ${esc(r.to)} · ${r.lines} ${t("bs_lines")}</h3>
				<p class="sk-note">✓ ${r.matched.length} ${t("bs_matched")}${r.already ? ` · ${r.already} ${t("bs_already")}` : ""}</p>
				<h3 class="sk-h">⚠ ${t("bs_not_erp")} (${r.not_in_erp.length})</h3><ul class="sk-list">${r.not_in_erp.map((x) => row(x, x.why)).join("") || empty()}</ul>
				${r.not_in_erp.length ? `<a class="sk-btn wide" target="_blank" rel="noopener" href="${esc(r.reco_tool)}">${t("bs_reco")}</a>` : ""}
				<h3 class="sk-h">⚠ ${t("bs_not_bank")} (${r.not_in_bank.length})</h3><ul class="sk-list">${r.not_in_bank.map((x) => row(x, x.why)).join("") || empty()}</ul>
				<h3 class="sk-h">✓ ${t("bs_matched")} (${r.matched.length})</h3><ul class="sk-list">${r.matched.map((x) => row(x, x.why)).join("") || empty()}</ul>
				<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
		} catch (e) { toast(e.message, true); }
	}, true);
	async function renderCollect() {
		S.dues = await call("fin_collect");
		const groups = [["d60_plus", t("over_60")], ["d31_60", t("d31_60")], ["d0_30", t("d0_30")], ["not_due", t("not_due")]];
		const row = (r) => { const i = S.dues.indexOf(r);
			return li(esc(r.customer_name), `${esc(r.name)} · ${t("due")} ${esc(r.due_date)}${r.days_late > 0 ? ` · <span class="sk-due">${r.days_late} ${t("days_late")}</span>` : ""}${r.promise ? `<br>🤝 ${esc(r.promise)}` : ""}`,
				`<div class="sk-col"><b>${money(r.outstanding_amount)}</b>${r.mobile ? `<a class="sk-chip" href="tel:${esc(r.mobile)}">📞</a><button class="sk-chip" data-act="fin-wa" data-i="${i}">💬</button>` : ""}
				<button class="sk-chip" data-act="fin-promise" data-i="${i}">🤝 ${t("promise")}</button><a class="sk-chip on" target="_blank" href="/app/sales-invoice/${encodeURIComponent(r.name)}">₹ ${t("in_erp")}</a></div>`); };
		const total = S.dues.reduce((s, r) => s + r.outstanding_amount, 0);
		root.innerHTML = header(t("to_collect")) + `<main><button class="sk-btn go wide" data-go="photo_entry">📷 ${t("photo_entry")}</button><p class="sk-note">${t("total_due")}: <b>${money(total)}</b> · ${S.dues.length} ${t("inv_n")}</p>
			${groups.map(([k, label]) => { const rows = S.dues.filter((r) => r.bucket === k); return rows.length ? `<h3 class="sk-h">${label} (${money(rows.reduce((s, r) => s + r.outstanding_amount, 0))})</h3><ul class="sk-list">${rows.map(row).join("")}</ul>` : ""; }).join("") || `<p class="sk-empty">${t("nothing")}</p>`}</main>`;
	}
	async function renderToPay(view) {
		const boss = view === "pay_approvals";
		S.bills = await call(boss ? "fin_pay_approvals" : "fin_to_pay");
		root.innerHTML = header(t(view)) + `<main>${boss ? "" : `<button class="sk-btn go wide" data-go="photo_entry">📷 ${t("photo_entry")}</button><p class="sk-note">${t("pay_rule")}</p>`}<ul class="sk-list">${S.bills.map((b, i) => li(esc(b.supplier_name),
			`${esc(b.name)}${b.bill_no ? " · " + t("bill") + " " + esc(b.bill_no) : ""} · ${t("due")} ${esc(b.due_date)}${b.days_late > 0 ? ` · <span class="sk-due">${b.days_late} ${t("days_late")}</span>` : ""}`,
			`<div class="sk-col"><b>${money(b.outstanding_amount)}</b>${boss ? `<button class="sk-chip on" data-act="fin-approve" data-i="${i}">✓ ${t("approve")}</button>`
				: b.needs_ok && !b.approved ? `<button class="sk-chip" data-act="fin-ask" data-i="${i}">🙋 ${t("ask_sk")}</button>`
				: `<a class="sk-chip on" target="_blank" href="/app/purchase-invoice/${encodeURIComponent(b.name)}">₹ ${t("pay_in_erp")}</a>`}${b.approved ? `<span class="sk-chip on">SK ✓</span>` : ""}</div>`)).join("") || empty()}</ul></main>`;
	}
	async function renderBillsToPost() {
		S.fb = await call("fin_bills");
		root.innerHTML = header(t("bills_to_post")) + `<main><button class="sk-btn go wide" data-go="photo_entry">📷 ${t("photo_entry")}</button><h3 class="sk-h">📷 ${t("bill_photos")} (${S.fb.photos.length})</h3>
			<ul class="sk-list">${S.fb.photos.map((p, i) => li(esc(p.supplier_name || p.reference_name), `${esc(p.description)}${p.photo ? ` · <a href="${esc(p.photo)}" target="_blank">📷 ${t("see_photo")}</a>` : ""}`,
				`<div class="sk-col"><button class="sk-chip on" data-act="fin-bill" data-i="${i}">${t("make_bill")}</button><button class="sk-chip" data-act="fin-bill-done" data-i="${i}">✓ ${t("already_done")}</button></div>`)).join("") || empty()}</ul>
			<h3 class="sk-h">📝 ${t("drafts_check")} (${S.fb.drafts.length})</h3>
			<ul class="sk-list">${S.fb.drafts.map((d, i) => li(esc(d.supplier_name), `${esc(d.name)}${d.bill_no ? " · " + esc(d.bill_no) : ""} · ${esc(d.posting_date)}`,
				`<div class="sk-col"><b>${money(d.grand_total)}</b><a class="sk-chip" href="/app/purchase-invoice/${encodeURIComponent(d.name)}">${t("check")}</a>
				<button class="sk-chip on" data-act="fin-post-pi" data-i="${i}">✓ ${t("post")}</button></div>`)).join("") || empty()}</ul></main>`;
	}
	// SK 27-Oct: Shraddha takes a photo of every bill / e-invoice / voucher / payment proof and submits; the rest follows the earlier way
	// SK 21-Nov (Shraddha list D): the photo becomes an ERPNext DRAFT. The phone reads it (bundled tesseract, nothing leaves
	// the phone), the server matches the party by GSTIN, she checks every field and taps Make draft, then Post.
	const PE_KINDS = ["supplier_bill", "sales_invoice", "money_in", "money_out", "expense", "other"];
	const PE_ERR = "sk_pe_err";
	const peErrs = () => { try { return JSON.parse(localStorage.getItem(PE_ERR) || "{}"); } catch (e) { return {}; } };
	const peErr = (url, msg) => { try { const m = peErrs(); if (msg) m[url] = msg; else delete m[url]; localStorage.setItem(PE_ERR, JSON.stringify(m)); } catch (e) { /* private mode */ } };
	const PE_IDS = ["pe-sup", "pe-cus", "pe-billno", "pe-date", "pe-src", "pe-sodn", "pe-head", "pe-cc", "pe-money", "pe-taxable", "pe-cgst", "pe-sgst", "pe-igst", "pe-total", "pe-what", "pe-amt", "pe-utr", "pe-note"];
	function peCollect() { const o = {}; PE_IDS.forEach((id) => { const v = val(id); if (v) o[id] = v; }); return o; }
	function peApply(values) { Object.entries(values || {}).forEach(([id, v]) => { const el = document.getElementById(id); if (el && v !== "" && v != null) el.value = v; }); }
	function peForm() {
		const kind = S.peKind || "supplier_bill";
		const r = S.peR || {}, f = r.facts || {};
		const num = (id, label) => `<label class="sk-field"><span>${label}</span><input id="${id}" type="number" autocomplete="off" step="0.01" inputmode="decimal"></label>`;
		const date = `<label class="sk-field"><span>${t("pe_bill_date")}</span><input id="pe-date" type="date"></label>`;
		const found = f.party ? `<p class="sk-note">✓ ${esc(f.party)} · ${t("pe_found_by")} ${esc(f.party_found_by)}</p>` : "";
		const dup = r.duplicate ? `<p class="sk-due">⚠ ${t("pe_dup")}: <a href="/app/${kind === "supplier_bill" ? "purchase-invoice" : "payment-entry"}/${encodeURIComponent(r.duplicate)}" target="_blank">${esc(r.duplicate)}</a></p>` : "";
		const findBtn = `<button type="button" class="sk-chip" data-act="fin-pe-party">🔎 ${t("pe_find_docs")}</button>`;
		let html = "";
		if (kind === "supplier_bill") {
			const src = [...(r.orders || []).map((o) => ({ value: "PO|" + o.name, label: `${o.name} · ${money(o.grand_total)}` })), ...(r.receipts || []).map((o) => ({ value: "PR|" + o.name, label: `${o.name} · ${money(o.grand_total)}` }))];
			html = `${finder("pe-sup", t("supplier") + " *", "supplier")}${findBtn}${found}${formField("pe-billno", t("pe_billno_req"))}${date}
				${pick("pe-src", t("pe_source"), [{ value: "", label: t("pe_without_po") }, ...src])}
				${pick("pe-head", t("pe_head") + " * " + t("pe_head_need"), r.expense_heads || [])}${r.suggested_head ? `<p class="sk-note">💡 ${t("pe_head_last")}: ${esc(r.suggested_head)}</p>` : ""}${formField("pe-what", t("pe_bought"))}
				${num("pe-taxable", t("pe_taxable"))}${num("pe-cgst", "CGST")}${num("pe-sgst", "SGST")}${num("pe-igst", "IGST")}${num("pe-total", t("pe_total"))}`;
		} else if (kind === "sales_invoice") {
			const src = [...(r.orders || []).map((o) => ({ value: "SO|" + o.name, label: `${o.name} · ${money(o.grand_total)}` })), ...(r.deliveries || []).map((o) => ({ value: "DN|" + o.name, label: `${o.name} · ${money(o.grand_total)}` }))];
			html = `${finder("pe-cus", t("customer"), "customer")}${findBtn}${found}${pick("pe-sodn", t("pe_sodn"), src)}`;
		} else if (kind === "money_in" || kind === "money_out") {
			const bills = (r.bills || []).map((b) => `${esc(b.name)}${b.bill_no ? " (" + esc(b.bill_no) + ")" : ""} ${money(b.outstanding)}`).join(" · ");
			html = `${kind === "money_in" ? finder("pe-cus", t("customer"), "customer") : finder("pe-sup", t("supplier"), "supplier")}${findBtn}${found}
				${num("pe-amt", t("amount"))}${formField("pe-utr", t("pe_utr"))}${date}${formField("pe-billno", t("pe_ref"))}
				${bills ? `<p class="sk-note">${t("pe_open_bills")}: ${bills}</p>` : ""}`;
		} else if (kind === "expense") {
			html = `${num("pe-amt", t("amount"))}${pick("pe-head", t("pe_head"), r.expense_heads || [])}${pick("pe-cc", t("pe_cc"), r.cost_centers || [])}
				${pick("pe-money", t("pe_money"), r.money_accounts || [])}${formField("pe-note", t("note"))}`;
		} else {
			html = formField("pe-note", t("note"));
		}
		const box = document.getElementById("pe-form");
		if (!box) return;
		box.innerHTML = `${S.peR ? `<p class="sk-note">${t("pe_read_note")}</p>` : ""}${dup}${html}`;
		peApply({ "pe-sup": f.supplier, "pe-cus": f.customer, "pe-billno": f.bill_no, "pe-date": f.bill_date, "pe-taxable": f.taxable || "", "pe-cgst": f.cgst || "",
			"pe-sgst": f.sgst || "", "pe-igst": f.igst || "", "pe-total": f.total || "", "pe-amt": f.amount || "", "pe-utr": f.utr,
			"pe-head": r.suggested_head || ((r.expense_heads || [])[0] && kind === "supplier_bill" && f.party ? r.expense_heads[0] : "") });
	}
	async function peRead(withText) {
		const kind = S.peKind || "supplier_bill";
		const typed = peCollect();
		let text = S.peText || "";
		if (withText) {
			const inp = document.getElementById("b-photo");
			const file = inp && inp.files[0];
			if (!file) { toast(t("pe_photo"), true); return; }
			if (!/^image\//.test(file.type)) { toast(t("pe_pdf_type"), true); text = ""; }
			else {
				toast(t("pe_reading"));
				try { text = (await readOnPhone(file, () => {})).text || ""; } catch (e) { text = ""; }
				if (!text.trim()) toast(t("ocr_nothing"), true);
			}
			S.peText = text;
		}
		const party = typed["pe-sup"] || typed["pe-cus"] || "";
		S.peR = await call("fin_pe_read", { kind, text, ...(withText ? {} : { party }) });
		peForm();
		if (!withText) peApply(typed);
	}
	async function renderPhotoEntry() {
		const [todos, lists] = await Promise.all([call("fin_photo_entries"), call("fin_pe_lists")]);
		S.pe = todos; S.peL = lists;
		const kind = S.peKind || "supplier_bill";
		const errs = peErrs();
		const retry = S.peRetry ? `<p class="sk-note">📷 ${t("pe_retry")}: <a href="${esc(S.peRetry)}" target="_blank">${esc(S.peRetry.split("/").pop())}</a></p>` : "";
		root.innerHTML = header(t("photo_entry")) + `<main class="sk-form"><p class="sk-note">${t("pe_help")}</p>
			<div class="sk-field"><span>${t("pe_what")}</span><div class="sk-chips">${PE_KINDS.map((k) => `<button class="sk-chip ${k === kind ? "on" : ""}" data-act="fin-pe-kind" data-k="${k}">${t("pe_" + k)}</button>`).join("")}</div></div>
			${retry}${photoField("b-photo", "📷 " + t("pe_photo"))}
			<button class="sk-btn go wide" data-act="fin-pe-read">🔍 ${t("pe_read")}</button>
			<div id="pe-form"></div>
			<button class="sk-btn ok wide" data-act="fin-pe-save">✓ ${t("pe_submit")}</button>
			${lists.not_saved.length ? `<h3 class="sk-h">⚠ ${t("pe_not_saved")} (${lists.not_saved.length})</h3><ul class="sk-list">${lists.not_saved.map((p, i) => li(esc(p.file_name || p.name),
				`${esc(String(p.creation).slice(0, 16))}${errs[p.file_url] ? `<br><span class="sk-due">${esc(errs[p.file_url])}</span>` : ""} · <a href="${esc(p.file_url)}" target="_blank">📷 ${t("see_photo")}</a>`,
				`<div class="sk-col"><button class="sk-chip on" data-act="fin-pe-retry" data-i="${i}">↻ ${t("pe_retry")}</button><button class="sk-chip" data-act="fin-pe-drop" data-i="${i}">✕ ${t("pe_remove")}</button></div>`)).join("")}</ul>` : ""}
			<h3 class="sk-h">📝 ${t("pe_drafts")} (${lists.drafts.length})</h3>
			<ul class="sk-list">${lists.drafts.map((d, i) => li(esc(d.title || d.name), `${esc(d.doctype)} · ${esc(d.name)}${d.no_po ? ` · <span class="sk-due">${t("pe_no_po_flag")}</span>` : ""}`,
				`<div class="sk-col"><b>${money(d.amount)}</b><a class="sk-chip" href="${esc(d.url)}" target="_blank">${t("check")}</a><button class="sk-chip on" data-act="fin-pe-post" data-i="${i}">✓ ${t("post")}</button></div>`)).join("") || empty()}</ul>
			${todos.length ? `<h3 class="sk-h">📷 ${t("pe_pending")} (${todos.length})</h3>
			<ul class="sk-list">${todos.map((p, i) => li(esc(t("pe_" + p.kind)), `${esc(p.text)}${p.photo ? ` · <a href="${esc(p.photo)}" target="_blank">📷 ${t("see_photo")}</a>` : ""}`,
				`<div class="sk-col"><a class="sk-chip on" target="_blank" href="${esc(p.erp_url)}">₹ ${t("pe_open")}</a><button class="sk-chip" data-act="fin-pe-done" data-i="${i}">✓ ${t("already_done")}</button></div>`)).join("")}</ul>` : ""}</main>`;
		peForm();
	}
	async function renderInvoices() {
		S.fi = await call("fin_invoices");
		root.innerHTML = header(t("invoices")) + `<main><h3 class="sk-h">🚛 ${t("dispatched_no_invoice")} (${S.fi.to_bill.length})</h3>
			<ul class="sk-list">${S.fi.to_bill.map((d, i) => li(esc(d.customer_name), `${esc(d.name)} · ${esc(d.posting_date)}${d.vehicle_no ? " · " + esc(d.vehicle_no) : ""}${d.days > 0 ? ` · <span class="sk-due">${d.days} ${t("days_late")}</span>` : ""}`,
				`<div class="sk-col"><b>${money(d.grand_total)}</b><button class="sk-chip on" data-act="fin-make-inv" data-i="${i}">${t("make_invoice")}</button></div>`)).join("") || empty()}</ul>
			<h3 class="sk-h">📝 ${t("drafts_check")} (${S.fi.drafts.length})</h3>
			<ul class="sk-list">${S.fi.drafts.map((d, i) => li(esc(d.customer_name), `${esc(d.name)} · ${esc(d.posting_date)}`,
				`<div class="sk-col"><b>${money(d.grand_total)}</b><a class="sk-chip" href="/app/sales-invoice/${encodeURIComponent(d.name)}">${t("check")}</a>
				<button class="sk-chip on" data-act="fin-post-si" data-i="${i}">✓ ${t("post")}</button></div>`)).join("") || empty()}</ul></main>`;
	}
	async function renderExpenses() {
		S.claims = await call("fin_expenses");
		root.innerHTML = header(t("expenses")) + `<main><button class="sk-btn go wide" data-go="photo_entry">📷 ${t("photo_entry")}</button><p class="sk-note">${t("money_in_erp")}</p><a class="sk-btn go wide" target="_blank" href="/app/journal-entry/new?voucher_type=Cash%20Entry">+ ${t("petty_cash")} (ERPNext)</a>
			<h3 class="sk-h">${t("claims_to_pay")}</h3><ul class="sk-list">${S.claims.map((c, i) => li(esc(c.employee_name), `${esc(c.name)} · ${esc(c.posting_date)}`,
				`<div class="sk-col"><b>${money(c.total_sanctioned_amount || c.grand_total)}</b><a class="sk-chip on" target="_blank" href="/app/expense-claim/${encodeURIComponent(c.name)}">₹ ${t("pay_in_erp")}</a></div>`)).join("") || empty()}</ul></main>`;
	}
	async function renderSegmentPnl() {
		const p = await call("fin_segment_pnl");
		const pct = (r) => r.margin_pct == null ? "" : ` · ${r.margin_pct}%`;
		root.innerHTML = header(t("segment_pnl")) + `<main><p class="sk-note">${esc(p.from)} → ${esc(p.to)}</p>
			<section class="sk-card"><div class="sk-card-label">${t("this_month")}</div><div class="sk-card-text">${money(p.total.margin)}</div>
			<div class="sk-card-meta">${t("income")} ${money(p.total.income)} · ${t("cost")} ${money(p.total.cost)}</div></section>
			<ul class="sk-list">${p.rows.map((r) => li(esc(r.cost_center), `${t("income")} ${money(r.income)} · ${t("cost")} ${money(r.cost)}`,
				`<b class="${r.margin < 0 ? "sk-due" : ""}">${money(r.margin)}${pct(r)}</b>`)).join("") || empty()}</ul>
			<p class="sk-note">${t("pnl_note")}</p></main>`;
	}
	// ---------- Ledger-wise Accounts screens (SK / Shraddha, 26-Oct) ----------
	const FIN_LEDGER = { cash_today: "bank", to_collect: "receivable", to_pay: "payable", bills_to_post: "purchase", invoices: "sales",
		expenses: "journal", dir_expenses: "expenses" };
	const finTab = {};
	let finMonth = null; // "YYYY-MM-01"; empty = this month
	let finSettled = false; // SK 21-Nov: paid parties are hidden; this chip shows them again
	let finQ = ""; // SK 21-Nov: one search box on every register, filters the loaded rows as you type
	function finFilter() {
		const q = finQ.trim().toLowerCase();
		let shown = 0;
		root.querySelectorAll("main .sk-list > li").forEach((el) => {
			const hit = !q || (el.dataset.k || el.textContent.toLowerCase()).includes(q);
			el.style.display = hit ? "" : "none";
			if (hit) shown += 1;
		});
		const n = root.querySelector("#fin-q-n");
		if (n) n.textContent = q ? `${shown}` : "";
	}
	const short = (x) => String(x || "").replace(/ - [A-Z]+$/, "");
	function monthNav() {
		const d = finMonth ? new Date(finMonth) : new Date();
		const label = d.toLocaleDateString(state.lang === "Marathi" ? "mr-IN" : "en-IN", { month: "long", year: "numeric" });
		return `<div class="sk-score sk-cal-head"><button class="sk-nav" data-finmonth="-1">‹</button><div>${esc(label)}</div><button class="sk-nav" data-finmonth="1">›</button></div>`;
	}
	async function finScreen(view, work) {
		const kind = FIN_LEDGER[view];
		const tab = work ? finTab[view] || "ledger" : "ledger";
		const tabs = work ? `<div class="cal-tabs"><button class="${tab === "ledger" ? "on" : ""}" data-fintab="ledger" data-view="${view}">${t("ledger_wise")}</button>
			<button class="${tab === "work" ? "on" : ""}" data-fintab="work" data-view="${view}">${t("work_tab")}</button></div>` : "";
		if (tab === "work") {
			await work();
			const main = root.querySelector("main");
			if (main) main.insertAdjacentHTML("afterbegin", tabs);
			return;
		}
		const d = await call("fin_ledgers", { kind, ...(finMonth ? { month: finMonth } : {}), ...(finSettled ? { show_settled: 1 } : {}) });
		if (!S.ledger || S.ledger.view !== view) finQ = ""; // a new register starts with an empty search
		S.ledger = { kind, rows: d.rows, view };
		let body;
		if (kind === "purchase" || kind === "sales") {
			body = d.rows.map((r, i) => li(esc(r.title || r.ledger), `${r.count} ${t("bills_n")}${r.returns ? ` · ${t("returns_n")} ${money(r.returns)}` : ""}${r.drafts ? ` · <span class="sk-due">${r.drafts} ${t("drafts_n")}</span>` : ""}`,
				`<div class="sk-col"><b>${money(r.net)}</b><button class="sk-chip" data-ledger="${i}">›</button></div>`)).join("");
			body = `<p class="sk-note">${t("bills_n")} ${money(d.total.bills)} · ${t("returns_n")} ${money(d.total.returns)} · <b>${t("net")} ${money(d.total.net)}</b></p><ul class="sk-list">${body || empty()}</ul>`;
		} else if (kind === "expenses") {
			const part = (g) => { const rows = d.rows.map((r, i) => [r, i]).filter(([r]) => r.group === g);
				return `<h3 class="sk-h">${t(g.toLowerCase())} (${money(rows.reduce((a, [r]) => a + r.amount, 0))})</h3><ul class="sk-list">${rows.map(([r, i]) => li(esc(short(r.ledger)),
					`<span class="chip2 ${r.segment === "Cabin" ? "navy" : r.segment === "Non-Cabin" ? "yel" : ""}">${esc(r.segment)}</span>`, `<div class="sk-col"><b>${money(r.amount)}</b><button class="sk-chip" data-ledger="${i}">›</button></div>`)).join("") || empty()}</ul>`; };
			body = `<p class="sk-note"><b>${money(d.total.amount)}</b></p>${part("Direct")}${part("Indirect")}`;
		} else {
			body = `<p class="sk-note">${t("opening")} ${money(d.total.opening * (kind === "payable" ? 1 : 1))} · ${t("dr")} ${money(d.total.debit)} · ${t("cr")} ${money(d.total.credit)} · <b>${t("closing")} ${money(d.total.closing)}</b></p>
				<ul class="sk-list">${d.rows.map((r, i) => li(esc(short(r.ledger)), `${t("opening")} ${money(r.opening)} · ${t("dr")} ${money(r.debit)} · ${t("cr")} ${money(r.credit)}`,
					`<div class="sk-col"><b class="${r.closing < 0 ? "sk-due" : ""}">${money(r.closing)}</b><button class="sk-chip" data-ledger="${i}">›</button></div>`)).join("") || empty()}</ul>`;
		}
		const settled = kind === "receivable" || kind === "payable" ? `<button class="sk-chip${finSettled ? " on" : ""}" data-finsettled="1">${finSettled ? "✓ " : ""}${t("show_settled")}</button>` : "";
		const search = `<label class="sk-field"><span>🔍 ${t("search")} <b id="fin-q-n"></b></span><input id="fin-q" value="${esc(finQ)}"></label>`;
		// ISS-13 (8-Dec, acc): "Add Sales Invoice" on the register. The app way follows the ERPNext flow (dispatch → invoice);
		// a bill with no dispatch (service, machine shifting) opens the ERPNext form. Same on the purchase register.
		const add = kind === "sales" ? `<div class="sk-row sk-wrap sk-gap"><button class="sk-btn go" data-fintab="work" data-view="${view}">🚛 + ${t("add_si_dn")}</button>
				<a class="sk-btn" target="_blank" rel="noopener" href="/app/sales-invoice/new">+ ${t("add_si")} (ERPNext)</a></div>`
			: kind === "purchase" ? `<div class="sk-row sk-wrap sk-gap"><button class="sk-btn go" data-go="photo_entry">📷 + ${t("add_pi")}</button>
				<a class="sk-btn" target="_blank" rel="noopener" href="/app/purchase-invoice/new">+ ${t("add_pi")} (ERPNext)</a></div>` : "";
		root.innerHTML = header(t(view)) + `<main>${tabs}${add}${monthNav()}${search}${settled}${body}</main>`;
		root.querySelectorAll("main .sk-list > li").forEach((el) => {
			const b = el.querySelector("[data-ledger]");
			const r = b ? d.rows[Number(b.dataset.ledger)] : null;
			el.dataset.k = `${el.textContent} ${r ? `${r.ledger} ${r.title || ""} ${r.keys || ""}` : ""}`.toLowerCase();
		});
		finFilter();
		const inp = root.querySelector("#fin-q");
		if (inp) inp.addEventListener("input", () => { finQ = inp.value; finFilter(); });
	}
	async function renderLedgerEntries(i) {
		const r = S.ledger.rows[i];
		const kind = S.ledger.kind;
		const d = await call("fin_ledger_entries", { kind, ledger_name: r.ledger, ...(finMonth ? { month: finMonth } : {}) });
		const slug = (dt) => String(dt || "").toLowerCase().replace(/ /g, "-");
		const rows = (kind === "purchase" || kind === "sales")
			? d.rows.map((x) => li(`${x.is_return ? "↩ " : ""}${esc(x.name)}`, `${esc(x.posting_date)} · ${esc(x.status || "")}${x.docstatus === 0 ? ` · <span class="sk-due">${t("drafts_n")}</span>` : ""}`,
				`<div class="sk-col"><b>${money(x.grand_total)}</b><a class="sk-chip" href="/app/${slug(x.doctype)}/${encodeURIComponent(x.name)}">›</a></div>`)).join("")
			: d.rows.map((x) => li(`${esc(x.posting_date)} · ${esc(x.voucher_type)}`, `${esc(x.voucher_no)}${x.party ? ` · ${(x.party_type === "Customer" || x.party_type === "Supplier") ? `<a class="sk-link" data-party="${esc(x.party)}" data-ptype="${esc(x.party_type)}">${esc(x.party)}</a>` : esc(x.party)}` : ""}${x.remarks ? "<br>" + esc(x.remarks) : x.against ? "<br>" + esc(short(x.against)) : ""}`,
				`<div class="sk-col"><b>${x.debit ? t("dr") + " " + money(x.debit) : t("cr") + " " + money(x.credit)}</b><small>${money(x.balance * (d.sign || 1))}</small><a class="sk-chip" href="/app/${slug(x.voucher_type)}/${encodeURIComponent(x.voucher_no)}">›</a></div>`)).join("");
		state.view = "ledger_entries";
		root.innerHTML = header(short(r.title || r.ledger)) + `<main>${d.opening !== undefined ? `<p class="sk-note">${t("opening")} ${money(d.opening)} → <b>${t("closing")} ${money(d.closing)}</b></p>` : ""}
			<ul class="sk-list">${rows || empty()}</ul><button class="sk-btn wide" data-go="${esc(S.ledger.view)}">‹ ${t("back")}</button></main>`;
	}
	// SK 21-Nov (Shraddha): one Party Ledger for a customer / supplier, opened from Payables, Receivables, the Sales and
	// Purchase registers and journal lines: open bills with age on top, then every voucher with a running balance
	let plMonth = false, plLast = null;
	async function renderPartyLedger(ptype, party) {
		plLast = { ptype, party };
		const args = { party_type: ptype, party };
		if (plMonth) {
			const m = finMonth ? new Date(finMonth) : new Date();
			const first = new Date(m.getFullYear(), m.getMonth(), 1), last = new Date(m.getFullYear(), m.getMonth() + 1, 0);
			const iso = (x) => `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
			args.from_date = iso(first); args.to_date = iso(last);
		}
		const d = await call("fin_party_ledger", args);
		const slug = (dt) => String(dt || "").toLowerCase().replace(/ /g, "-");
		const bills = d.open_bills.map((b) => li(`${esc(b.name)}${b.bill_no ? ` · ${t("bill_no_s")} ${esc(b.bill_no)}` : ""}`, `${esc(b.posting_date)} · <span class="${b.age > 45 ? "sk-due" : ""}">${b.age} ${t("days_old")}</span>`,
			`<div class="sk-col"><b>${money(b.outstanding)}</b><a class="sk-chip" href="/app/${slug(b.doctype)}/${encodeURIComponent(b.name)}">›</a></div>`)).join("");
		const rows = d.rows.map((x) => li(`${esc(x.posting_date)} · ${esc(x.voucher_type)}`, `${esc(x.voucher_no)}${x.bill_no ? ` · ${t("bill_no_s")} ${esc(x.bill_no)}` : ""}${x.remarks ? "<br>" + esc(x.remarks) : ""}`,
			`<div class="sk-col"><b>${x.debit ? t("dr") + " " + money(x.debit) : t("cr") + " " + money(x.credit)}</b><small>${money(x.balance * (d.sign || 1))}</small><a class="sk-chip" href="/app/${slug(x.voucher_type)}/${encodeURIComponent(x.voucher_no)}">›</a></div>`)).join("");
		state.view = "party_ledger";
		root.innerHTML = header(`${t("party_ledger")}: ${esc(d.title)}`) + `<main><p class="sk-note">${esc(d.from)} → ${esc(d.to)}</p>
			<button class="sk-chip${plMonth ? " on" : ""}" data-plmonth="1">${plMonth ? "✓ " : ""}${t("this_month_only")}</button>
			${d.open_bills.length ? `<h3 class="sk-h">${t("open_bills")} (${d.open_bills.length})</h3><ul class="sk-list">${bills}</ul>` : ""}
			<p class="sk-note">${t("opening")} ${money(d.opening) || "Rs 0"} → <b>${t("closing")} ${money(d.closing) || "Rs 0"}</b></p>
			<ul class="sk-list">${rows || empty()}</ul><button class="sk-btn wide" data-go="${esc(S.ledger ? S.ledger.view : "gateway")}">‹ ${t("back")}</button></main>`;
	}
	// SK 27-Oct: the team knows Tally, so Accounts opens like Gateway of Tally: Masters, Transactions, Utilities, Reports
	const fyLabel = () => { const d = new Date(), y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; return `FY ${y}-${String(y + 1).slice(2)}`; };
	async function renderGateway() {
		// ISS-34 (8-Dec, acc): an empty reply drew "reading 'fy'"; the page now draws with what came, FY worked out here
		const g = Object.assign({ sections: [], more: [], fy: fyLabel() }, (await call("tally_gateway")) || {});
		const mr = state.lang === "Marathi";
		const item = (it) => {
			const label = `${esc(mr ? it.label_mr : it.label)}${it.keys ? `<em class="sk-gw-key">${esc(it.keys)}</em>` : ""}`;
			if (it.app) return `<button class="sk-tile" data-go="${esc(it.app)}"><span class="sk-tile-icon">${it.icon}</span><span>${label}</span></button>`;
			return `<a class="sk-tile sk-gw-desk" href="${esc(it.url)}" target="_blank" rel="noopener" title="${esc(t("gw_desk"))}"><span class="sk-tile-icon">${it.icon}</span><span>${label}</span><b class="sk-gw-ext">↗</b></a>`;
		};
		const sec = (x) => `<h3 class="sk-h sk-fn-row">${t("gw_" + x.section.toLowerCase())}</h3><div class="sk-tiles small">${x.items.map(item).join("")}</div>`;
		root.innerHTML = header(t("gateway")) + `<main><button class="sk-btn go wide" data-go="photo_entry">📷 ${t("photo_entry")}</button><p class="sk-note">${esc(g.fy)}</p>
			<div class="sk-gw-strip"><button data-go="cash_today"><small>${t("gw_cash")}</small><b>${money(g.cash) || "Rs 0"}</b></button>
			<button data-go="to_collect"><small>${t("gw_recv")}</small><b>${money(g.receivable) || "Rs 0"}</b></button>
			<button data-go="to_pay"><small>${t("gw_pay")}</small><b>${money(g.payable) || "Rs 0"}</b></button></div>
			${g.sections.map(sec).join("")}
			<h3 class="sk-h sk-fn-row">${t("gw_more")}</h3><div class="sk-tiles small">${g.more.map((m) => `<a class="sk-tile sk-gw-desk" href="${esc(m.url)}" target="_blank" rel="noopener"><span class="sk-tile-icon">📄</span><span>${esc(m.label)}</span><b class="sk-gw-ext">↗</b></a>`).join("")}</div></main>`;
	}
	let dayBookDate = null, dayBook = null, dbShown = PAGE, dbQ = "";
	async function renderDayBook(again) {
		if (!again || !dayBook) { dayBook = await call("tally_day_book", dayBookDate ? { date: dayBookDate } : {}); dbShown = PAGE; }
		const d = dayBook;
		dayBookDate = d.date;
		const q = dbQ.toLowerCase();
		const all = d.rows.filter((r) => !q || `${r.particulars} ${r.vch_type} ${r.vch_no} ${r.narration}`.toLowerCase().includes(q));
		const label = new Date(d.date).toLocaleDateString(state.lang === "Marathi" ? "mr-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
		const dr = d.rows.reduce((n, r) => n + r.debit, 0), cr = d.rows.reduce((n, r) => n + r.credit, 0);
		root.innerHTML = header(t("day_book")) + `<main><div class="sk-score sk-cal-head"><button class="sk-nav" data-dbday="-1">‹</button><div>${esc(label)}</div><button class="sk-nav" data-dbday="1">›</button></div>
			${d.rows.length > 10 ? `<label class="sk-field"><span>🔍 ${t("search")}</span><input id="db-q" value="${esc(dbQ)}"></label>` : ""}
			<ul class="sk-list">${all.slice(0, dbShown).map((r) => li(esc(r.particulars), `${esc(r.vch_type)} · ${esc(r.vch_no)}${r.narration ? "<br>" + esc(r.narration) : ""}`,
				`<div class="sk-col"><b>${r.debit ? t("dr") + " " + money(r.debit) : t("cr") + " " + money(r.credit)}</b><a class="sk-chip" href="/app/${String(r.voucher_type).toLowerCase().replace(/ /g, "-")}/${encodeURIComponent(r.vch_no)}" target="_blank">›</a></div>`)).join("") || `<li class="sk-empty">${t("db_none")}</li>`}</ul>
			${moreBtn(all.length, Math.min(dbShown, all.length), "daybook")}
			${d.rows.length ? `<p class="sk-note"><b>${d.rows.length}</b> · ${t("dr")} ${money(dr) || 0} · ${t("cr")} ${money(cr) || 0}</p>` : ""}</main>`;
		const inp = root.querySelector("#db-q");
		if (inp) inp.addEventListener("input", debounceSearch(() => { dbQ = inp.value; dbShown = PAGE; return renderDayBook(true); }, "#db-q"));
	}
	async function renderSegmentWise() {
		const p = await call("fin_segment_wise", finMonth ? { month: finMonth } : {});
		const name = (s) => (s === "Common" ? t("common_cost") : s);
		root.innerHTML = header(t("segment_pnl")) + `<main>${monthNav()}${p.rows.map((r) => `<section class="sk-card ${r.net < 0 ? "" : "sk-saved"}">
			<div class="sk-card-label">${esc(name(r.segment))} · ${t("net_pl")}</div><div class="sk-card-text ${r.net < 0 ? "sk-due" : ""}">${money(r.net)}${r.net_pct == null ? "" : ` · ${r.net_pct}%`}</div>
			<div class="sk-card-meta">${t("income")} ${money(r.income)} · ${t("direct")} ${money(r.direct)} · ${t("gross")} ${money(r.gross)} · ${t("indirect")} ${money(r.indirect)}</div></section>`).join("")}
			<p class="sk-note"><b>${t("net_pl")} ${money(p.total.net)}</b> · ${t("pnl_note")}</p></main>`;
	}
	async function renderMonthWise() {
		const tab = finTab.month_close || "ledger";
		let tabs = `<div class="cal-tabs"><button class="${tab === "ledger" ? "on" : ""}" data-fintab="ledger" data-view="month_close">${t("month_pl")}</button>
			<button class="${tab === "work" ? "on" : ""}" data-fintab="work" data-view="month_close">${t("closing_list")}</button></div>`;
		if (tab === "work") { await renderMonthClose(); root.querySelector("main").insertAdjacentHTML("afterbegin", tabs); return; }
		const p = await call("fin_month_wise");
		if (p.only) finTab.month_seg = p.only;
		const mon = (m) => new Date(m + "-01").toLocaleDateString(state.lang === "Marathi" ? "mr-IN" : "en-IN", { month: "short", year: "2-digit" });
		// segment P&L per month, like Tally (SK 28-Oct): All / Cabin / Non-Cabin / Common
		const seg = finTab.month_seg || "All";
		const segName = (s) => (s === "All" ? t("all") : s === "Common" ? t("common_cost") : s);
		if (p.only) tabs = "";
		const segTabs = p.only ? `<p class="sk-note"><b>${esc(p.only)}</b></p>` : `<div class="cal-tabs">${["All", "Cabin", "Non-Cabin", "Common"].map((s) => `<button class="${seg === s ? "on" : ""}" data-segtab="${s}">${esc(segName(s))}</button>`).join("")}</div>`;
		// Non-Cabin sub-groups (SK 28-Oct): Machine Shifting / Job Work / Maintenance; older entries show as combined
		const sub = seg === "Non-Cabin" ? finTab.month_sub || "" : "";
		const subTabs = seg === "Non-Cabin" && p.subs ? `<div class="cal-tabs">${["", ...p.subs].map((s) => `<button class="${sub === s ? "on" : ""}" data-subtab="${esc(s)}">${esc(s || t("all"))}</button>`).join("")}</div>` : "";
		const pick = (r) => (sub ? (r.subs || {})[sub] || {} : seg === "All" ? r : (r.segments || {})[seg] || {});
		const tot = sub ? (p.sub_total || {})[sub] || {} : seg === "All" ? p.total : (p.segment_total || {})[seg] || {};
		root.innerHTML = header(t("month_close")) + `<main>${tabs}${segTabs}${subTabs}<div class="sk-table-wrap"><table class="sk-table"><tr><th></th><th>${t("income")}</th><th>${t("direct")}</th><th>${t("gross")}</th><th>${t("indirect")}</th><th>${t("net")}</th></tr>
			${p.rows.map((row) => { const r = pick(row); return `<tr><td>${esc(mon(row.month))}</td><td>${lakh(r.income)}</td><td>${lakh(r.direct)}</td><td>${lakh(r.gross)}</td><td>${lakh(r.indirect)}</td><td class="${r.net < 0 ? "sk-due" : ""}"><b>${lakh(r.net)}</b></td></tr>`; }).join("")}
			<tr><th>Σ</th><th>${lakh(tot.income)}</th><th>${lakh(tot.direct)}</th><th>${lakh(tot.gross)}</th><th>${lakh(tot.indirect)}</th><th>${lakh(tot.net)}</th></tr></table></div>
			<p class="sk-note">${t("pnl_note")}</p></main>`;
		root.querySelectorAll("[data-segtab]").forEach((b) => b.addEventListener("click", () => { finTab.month_seg = b.dataset.segtab; finTab.month_sub = ""; renderMonthWise(); }));
		root.querySelectorAll("[data-subtab]").forEach((b) => b.addEventListener("click", () => { finTab.month_sub = b.dataset.subtab; renderMonthWise(); }));
	}

	async function renderMonthClose() {
		S.close = await call("fin_month_close");
		root.innerHTML = header(t("month_close")) + `<main><ul class="sk-list">${S.close.map((c, i) => li(`${c.done ? "✅" : c.late ? "🔴" : "⬜"} ${t("mc_" + c.key)}`,
			`${t("by_date")} ${esc(c.due)}${c.done ? ` · ${esc(c.by || "")} ${esc(c.on || "")}` : ""}`,
			`<button class="sk-chip ${c.done ? "" : "on"}" data-act="fin-tick" data-i="${i}">${c.done ? "↺" : "✓ " + t("done")}</button>`)).join("")}</ul></main>`;
	}

	async function finAct(act, el) {
		const i = Number(el.dataset.i);
		switch (act) {
			case "fin-wa": {
				const r = S.dues[i];
				const msg = `${t("wa_due_1")} ${r.customer_name},\n${t("wa_due_2")} ${r.name} ${t("wa_due_3")} ${money(r.outstanding_amount)} (${t("due")} ${r.due_date}).\n${t("wa_due_4")}\n- SK Ind Tech Solutions`;
				return window.open("https://wa.me/" + waNumber(r.mobile) + "?text=" + encodeURIComponent(msg), "_blank");
			}
			case "fin-promise": S.inv = S.dues[i];
				return sheet(`<h3 class="sk-h">🤝 ${esc(S.inv.customer_name)} · ${money(S.inv.outstanding_amount)}</h3>${formField("fp-text", t("what_customer_said"), true)}
					<label class="sk-field"><span>${t("promised_on")}</span><input id="fp-date" type="date" class="sk-select"></label>
					<button class="sk-btn ok wide" data-act="fin-promise-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			case "fin-promise-save": el.disabled = true;
				await call("fin_promise", { sales_invoice: S.inv.name, text: val("fp-text"), promised_on: val("fp-date") || null }, true);
				closeSheet(); toast(t("saved")); return go("to_collect");
			case "fin-recv": S.inv = S.dues[i];
				return sheet(`<h3 class="sk-h">₹ ${esc(S.inv.customer_name)} · ${esc(S.inv.name)}</h3>${payFields("fr", S.inv.outstanding_amount, await loadPayModes())}
					<button class="sk-btn ok wide" data-act="fin-recv-save">${t("save_payment")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			case "fin-recv-save": {
				el.disabled = true;
				const r = await call("fin_receive", { reference_doctype: "Sales Invoice", reference_name: S.inv.name, amount: val("fr-amt"), mode: val("fr-mode") || null,
					reference_no: val("fr-ref") || null, reference_date: val("fr-date"), photo: await photoUrl("fr-photo") }, true);
				closeSheet(); toast(r.posted ? `✓ ${r.name}` : `${r.name}: ${r.reason || t("kept_draft")}`, !r.posted); return go("to_collect");
			}
			case "fin-ask": await call("fin_ask_approval", { purchase_invoice: S.bills[i].name }, true); return toast(t("asked_sk"));
			case "fin-approve": await call("fin_approve_payment", { purchase_invoice: S.bills[i].name }, true); toast(t("approved")); return go("pay_approvals");
			case "fin-pay": S.bill = S.bills[i];
				return sheet(`<h3 class="sk-h">₹ ${esc(S.bill.supplier_name)} · ${esc(S.bill.name)}</h3>${payFields("fy", S.bill.outstanding_amount, await loadPayModes())}
					<button class="sk-btn ok wide" data-act="fin-pay-save">${t("save_payment")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			case "fin-pay-save": {
				el.disabled = true;
				const r = await call("fin_pay", { purchase_invoice: S.bill.name, amount: val("fy-amt"), mode: val("fy-mode") || null, reference_no: val("fy-ref") || null,
					reference_date: val("fy-date"), photo: await photoUrl("fy-photo") }, true);
				closeSheet(); toast(r.posted ? `✓ ${r.name}` : `${r.name}: ${r.reason || t("kept_draft")}`, !r.posted); return go("to_pay");
			}
			case "fin-bill": S.photo = S.fb.photos[i];
				return sheet(`<h3 class="sk-h">🧾 ${esc(S.photo.supplier_name || "")}</h3><p class="sk-note">${esc(S.photo.description)}</p>
					${pick("fb-po", t("bill_from"), [...S.photo.orders.map((o) => ({ value: "po:" + o.name, label: `PO ${o.name} · ${money(o.grand_total)} · ${o.transaction_date}` })),
						...(S.photo.receipts || []).map((o) => ({ value: "pr:" + o.name, label: `${t("received")} ${o.name}${o.supplier_delivery_note ? " · " + o.supplier_delivery_note : ""} · ${money(o.grand_total)} · ${o.posting_date}` }))])}
					${formField("fb-no", t("supplier_bill_no"))}<label class="sk-field"><span>${t("bill_date")}</span><input id="fb-date" type="date" class="sk-select" value="${new Date().toISOString().slice(0, 10)}"></label>
					<button class="sk-btn ok wide" data-act="fin-bill-save">${t("make_bill")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>
					`);
			case "fin-bill-save": {
				const src = val("fb-po");
				if (!src) return toast(t("pick_po"), true);
				const args = { bill_no: val("fb-no"), bill_date: val("fb-date"), todo: S.photo.name };
				if (src.startsWith("po:")) args.purchase_order = src.slice(3);
				else if (src.startsWith("pr:")) args.purchase_receipt = src.slice(3);
				el.disabled = true;
				const r = await call("fin_make_bill", args, true);
				closeSheet(); toast(`${r.name}: ${t("draft_made")}`); return go("bills_to_post");
			}
			case "fin-bill-done": await call("fin_bill_photo_done", { todo: S.fb.photos[i].name }, true); return go("bills_to_post");
			case "fin-pe-kind": {
				S.peKind = el.dataset.k;
				root.querySelectorAll('[data-act="fin-pe-kind"]').forEach((b) => b.classList.toggle("on", b === el));
				S.peR = null;
				if (S.peText) return peRead(false); // the photo was read already: the same text, read for this kind
				return peForm();
			}
			case "fin-pe-read": return peRead(true);
			case "fin-pe-party": return peRead(false);
			case "fin-pe-save": {
				const kind = S.peKind || "supplier_bill";
				// SK 26-Nov (Shraddha: "not submitting after filling all data"): what is missing is marked red and shown first
				const noPo = kind === "supplier_bill" && !val("pe-src");
				if (kind === "supplier_bill" && !mustFill([["pe-sup", t("supplier")], ["pe-billno", t("pe_billno_req")],
					["pe-head", t("pe_head"), !noPo || !!val("pe-head")], ["pe-taxable", t("pe_taxable"), !noPo || Number(val("pe-taxable")) > 0]])) {
					const m = root.querySelector(".sk-missing"); if (m) m.scrollIntoView({ block: "center", behavior: "smooth" });
					return;
				}
				el.disabled = true;
				let photo = null;
				try {
					photo = S.peRetry || await photoUrl("b-photo"); // uploaded first: a failed save never loses the photo
					if (!photo) { toast(t("pe_photo"), true); return; }
					const c = peCollect(), f = (S.peR && S.peR.facts) || {};
					const [srcT, srcN] = (c["pe-src"] || "").split("|"), [soT, soN] = (c["pe-sodn"] || "").split("|");
					const party = c["pe-sup"] || c["pe-cus"] || "";
					const values = { supplier: c["pe-sup"], customer: c["pe-cus"], bill_no: c["pe-billno"], bill_date: c["pe-date"],
						purchase_order: srcT === "PO" ? srcN : null, purchase_receipt: srcT === "PR" ? srcN : null,
						sales_order: soT === "SO" ? soN : null, delivery_note: soT === "DN" ? soN : null,
						expense_account: c["pe-head"], cost_center: c["pe-cc"], money_account: c["pe-money"], taxable: c["pe-taxable"], cgst: c["pe-cgst"],
						sgst: c["pe-sgst"], igst: c["pe-igst"], total: c["pe-total"], what: c["pe-what"], amount: c["pe-amt"] || c["pe-total"], utr: c["pe-utr"], note: c["pe-note"],
						text: (S.peText || "").slice(0, 2000), ...(f.gstin && party && party !== f.party ? { read_party_text: f.gstin, party_chosen: party } : {}) };
					const r = await call("fin_pe_save", { kind, photo, values: JSON.stringify(values) }, true);
					peErr(photo, null);
					toast(`✓ ${t("pe_made")}: ${r.name}${r.no_po ? " · " + t("pe_no_po_flag") : ""}`);
					S.peR = null; S.peText = ""; S.peRetry = null;
					return go("photo_entry");
				} catch (e) {
					if (photo) peErr(photo, String((e && e.message) || e).replace(/<[^>]+>/g, " ").slice(0, 200));
					throw e;
				} finally { el.disabled = false; }
			}
			case "fin-pe-retry": { S.peRetry = S.peL.not_saved[i].file_url; S.peR = null; S.peText = ""; await go("photo_entry"); return toast(t("pe_read_note")); }
			case "fin-pe-drop": { await call("fin_pe_drop", { file: S.peL.not_saved[i].name }, true); peErr(S.peL.not_saved[i].file_url, null); return go("photo_entry"); }
			case "fin-pe-post": {
				el.disabled = true;
				const d = S.peL.drafts[i];
				const r = await call("fin_post", { doctype: d.doctype, name: d.name }, true);
				toast(r.posted ? `✓ ${r.name} ${t("posted")}` : `${r.name}: ${r.reason || t("kept_draft")}`, !r.posted);
				return go("photo_entry");
			}
			case "fin-pe-done": await call("fin_bill_photo_done", { todo: S.pe[i].name }, true); return go("photo_entry");
			case "fin-post-pi": case "fin-post-si": {
				el.disabled = true;
				const d = act === "fin-post-pi" ? S.fb.drafts[i] : S.fi.drafts[i];
				const r = await call("fin_post", { doctype: act === "fin-post-pi" ? "Purchase Invoice" : "Sales Invoice", name: d.name }, true);
				toast(r.posted ? `✓ ${r.name} ${t("posted")}` : `${r.name}: ${r.reason || t("kept_draft")}`, !r.posted);
				return go(act === "fin-post-pi" ? "bills_to_post" : "invoices");
			}
			case "fin-make-inv": { el.disabled = true; const r = await call("fin_make_invoice", { delivery_note: S.fi.to_bill[i].name }, true); toast(`${r.name}: ${t("draft_made")}`); return go("invoices"); }
			case "fin-pay-claim": { el.disabled = true; const r = await call("fin_pay_expense", { expense_claim: S.claims[i].name }, true); toast(r.posted ? `✓ ${r.name}` : `${r.name}: ${r.reason || t("kept_draft")}`, !r.posted); return go("expenses"); }
			case "fin-voucher": {
				const o = await call("fin_voucher_options");
				return sheet(`<h3 class="sk-h">📷 ${t("petty_cash")}</h3>${photoField("pv-photo", "📷 " + t("voucher_photo"))}${formField("pv-text", t("spent_on"), true)}
					<label class="sk-field"><span>${t("amount")}</span>${qtyBox("pv-amt")}</label>${pick("pv-exp", t("expense_head"), o.expense_accounts)}
					${pick("pv-cash", t("paid_from"), o.cash_accounts)}${pick("pv-cc", t("segment"), o.cost_centers)}
					<button class="sk-btn ok wide" data-act="fin-voucher-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			case "fin-voucher-save": {
				el.disabled = true;
				const r = await call("fin_petty_cash", { expense_account: val("pv-exp"), amount: val("pv-amt"), cash_account: val("pv-cash"), cost_center: val("pv-cc") || null,
					narration: val("pv-text"), photo: await photoUrl("pv-photo") }, true);
				closeSheet(); toast(r.posted ? `✓ ${r.name}` : `${r.name}: ${r.reason || t("kept_draft")}`, !r.posted); return go("expenses");
			}
			case "fin-tick": { const c = S.close[i]; await call("fin_tick_close", { key: c.key, done: c.done ? 0 : 1 }, true); return go("month_close"); }
		}
		return false;
	}

	// Sales manager: the whole team's leads and deals with his own (SK, 26-Oct-2026)
	let teamPerson = "", teamScroll = false;
	// SK 27-Oct point 7: the team screen in the standard format: team graph, team arrows, Decide now, one card per
	// person with their own arrows ("in arrow way"); the long list of leads only after a tap
	let teamList = false;
	async function renderTeamLeads() {
		const [d, kd, fd] = await Promise.all([call("team_follow_up", teamPerson ? { person: teamPerson, period: flowPeriod } : { period: flowPeriod }),
			state.viewAs ? Promise.resolve(null) : call("my_home_kpi", {}, false, true).catch(() => null), call("my_flow", { period: flowPeriod }).catch(() => null)]);
		if (kd) { kpiData = kd; kpiAt = Date.now(); kpiWho = whoKey(); }
		if (fd) { flowData = fd; flowAt = Date.now(); flowWho = whoKey(); }
		if (d.person !== undefined) teamPerson = d.person || ""; // ISS-35/26: a person not in this team is dropped by the server
		const dec = d.decide || {};
		const cells = [
			`<button class="sk-dec ${dec.not_called ? "bad" : "ok"}" data-tlist="1"><b>${dec.not_called || "✓"}</b><span>${t("tm_not_called")}</span></button>`,
			`<button class="sk-dec ${dec.quotes_waiting ? "bad" : "ok"}" data-tlist="1"><b>${dec.quotes_waiting || "✓"}</b><span>${t("tm_quotes_wait")}</span></button>`,
			dec.behind ? `<button class="sk-dec bad" data-teamp="${esc(dec.behind.user)}"><b>${dec.behind.pct}%</b><span>${esc(dec.behind.full_name)}</span><small>${t("tm_behind")}</small></button>` : ""];
		const col = (c) => ({ red: "r", amber: "a", green: "g" }[c] || "b");
		const people = Object.fromEntries(d.people.map((p) => [p.user, p]));
		const cards = (d.members || []).map((m) => {
			const p = people[m.user] || {};
			const bar = m.target ? `<div class="sk-tbar"><i style="width:${Math.min(100, m.due ? m.actual * 100 / m.due : 0)}%" class="${m.pct != null && m.pct < 80 ? "bad" : "ok"}"></i></div>
				<div class="sk-item-meta">₹${kAmt(m.actual)} / ₹${kAmt(m.due)} ${t("tm_due_today")} · ${t("k_target")} ₹${kAmt(m.target)}</div>` : `<div class="sk-item-meta">${t("k_no_target")}</div>`;
			// SK 20-Nov (Rushi's phone: "this screen was not functional"): each person's arrow opens that person's leads at that stage
			const arrows = m.steps.map((st) => `<button class="sk-mini3 ${col(st.c)}" title="${esc(st.label)}" data-teamp="${esc(m.user)}" data-tname="${esc(m.full_name)}" data-tstage="${esc(st.key)}"><b>${st.count}</b><small>${esc(st.label.replace(" (month)", ""))}</small></button>`).join("");
			return `<li class="sk-tcard"><div class="sk-row"><button class="sk-fu-main sk-grow" data-teamp="${esc(m.user)}"><div class="sk-item-title">${esc(m.full_name)}${m.pct != null ? ` · <b class="${m.pct < 80 ? "sk-due" : "sk-ok"}">${m.pct}%</b>` : ""}</div></button>
				${state.viewAs ? "" : `<button class="sk-chip" data-act="view-enter" data-user="${esc(m.user)}" data-uname="${esc(m.full_name)}" title="${t("view_member")}">👀</button>`}</div>
				${bar}<div class="sk-mini3row">${arrows}</div>
				<div class="sk-item-meta">📞 ${m.calls_today} ${t("today")}${m.acts ? ` · 🎯 ${m.acts.hit}/${m.acts.total}` : ""} · <span class="${p.overdue ? "sk-due" : ""}">${p.overdue || 0} ${t("overdue")}</span> · ${p.open || 0} ${t("open_items")}</div></li>`;
		}).join("");
		const rows = d.rows.map((r) => `<li class="sk-fu ${r.overdue ? "late" : r.new ? "new" : ""}"><button class="sk-fu-main" data-open="${esc(r.doctype)}" data-name="${esc(r.name)}">
			<div class="sk-item-title">${esc(r.title)} ${r.new ? `<span class="sk-badge">${t("new_badge")}</span>` : ""}${r.overdue ? `<span class="sk-badge bad">${t("overdue")}</span>` : ""}</div>
			${r.product ? `<div class="sk-item-meta sk-req">🧾 ${esc(r.product)}</div>` : ""}
			<div class="sk-item-meta">👤 ${esc(r.owner_name)} · ${esc(r.status || "")} · ${r.doctype === "CRM Deal" ? t("deals") : t("leads")}</div>
			${r.next || r.due ? `<div class="sk-item-meta">${t("next")}: ${esc(r.next || "")} ${r.due ? "· " + when(r.due) : ""}</div>` : ""}
			${r.last ? `<div class="sk-item-meta">${t("last")}: ${esc(r.last.text)} · ${when(r.last.on)}</div>` : ""}</button>${contactButtons(r)}</li>`).join("");
		const chip = (u, label) => `<button class="sk-chip ${teamPerson === u ? "on" : ""}" data-teamp="${esc(u)}">${esc(label)}</button>`;
		const list = teamList || teamPerson ? `<div class="sk-row sk-wrap sk-gap" id="team-rows">${chip("", t("all"))}${d.people.map((p) => chip(p.user, p.full_name)).join("")}</div>
			<ul class="sk-list sk-gap">${rows || `<li class="sk-empty">${t("nothing")}</li>`}</ul>`
			: `<button class="sk-btn wide sk-gap" data-tlist="1">📋 ${t("tm_all_leads")} (${d.rows.length})</button>`;
		root.innerHTML = header(t("team_leads")) + `<main>
			${kd && kd.chart ? `<div class="sk-kpibox">${kpiHtml()}</div>` : ""}
			${fd ? `<div class="sk-flowbox">${flow3dHtml("Sales")}</div>` : ""}
			<div class="sk-h sk-dech">⚡ ${t("d_title")}</div><div class="sk-decs">${cells.join("")}</div>
			<ul class="sk-list sk-gap">${cards}</ul>${list}</main>`;
		if (teamScroll) {
			teamScroll = false;
			const l = root.querySelector("#team-rows");
			if (l) l.scrollIntoView({ block: "start" });
		}
	}
	document.addEventListener("click", (ev) => {
		const b = ev.target.closest("[data-tlist]");
		if (!b || !root.contains(b)) return;
		ev.stopPropagation();
		teamList = true;
		renderTeamLeads().then(() => { const l = root.querySelector(".sk-list.sk-gap:last-of-type"); if (l) l.scrollIntoView(); });
	}, true);

	// ---------- AI & ERP desk (Samir, points 9a / 9d / 9e) ----------
	async function renderInbox() {
		const d = await call("ai_inbox");
		S.inbox = d;
		const row = (x, i, working) => li(`${x.kind === "dsi" ? "💡" : "🚩"} ${esc(x.title)}`,
			`${esc(x.by)} · ${esc(x.date)} · ${esc(working ? x.category : x.type || "")}${working && x.due ? ` · ${t("due")} ${esc(x.due)}` : ""}`,
			working ? `<button class="sk-chip ok" data-aiclose="${esc(x.todo)}">✓</button>` : `<button class="sk-chip on" data-aisort="${i}">${t("sort_as")}</button>`,
			x.kind === "dsi" ? "" : "k-lead_new");
		root.innerHTML = header(t("improvement_inbox")) + `<main>
			<h3 class="sk-h">${t("inbox_new")} (${d.new.length})</h3><ul class="sk-list">${d.new.map((x, i) => row(x, i, false)).join("") || empty()}</ul>
			<h3 class="sk-h">${t("inbox_working")} (${d.working.length})</h3><ul class="sk-list">${d.working.map((x, i) => row(x, i, true)).join("") || empty()}</ul></main>`;
	}
	function aiSortSheet(i) {
		const x = S.inbox.new[i];
		sheet(`<h3 class="sk-h">${t("sort_as")}</h3><p class="sk-note">${esc(x.title)}<br><small>${esc(x.by)} · ${esc(x.date)}</small></p>
			${formField("ai-note", t("comment"))}
			<div class="sk-row sk-wrap">${S.inbox.categories.map((c) => `<button class="sk-chip ${c === "Not needed" ? "" : "on"}" data-aicat="${esc(c)}" data-i="${i}">${esc(c)}</button>`).join("")}</div>
			<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
	}
	async function renderVisit() {
		const d = await call("ai_visit");
		root.innerHTML = header(t("dept_visits")) + `<main>
			<div class="sk-score"><div>${esc(d.department)}</div><small>${d.people.length} ${t("people_n2")} · ${d.not_today} ${t("not_today")}</small></div>
			<ul class="sk-list">${d.people.map((p) => li(esc(p.full_name), `${esc(p.function || "")} · ${p.today ? "✅ " + t("logged_today") : "⚠ " + t("not_today")} · DSI ${p.dsi_week}`, "", p.today ? "" : "k-lead_new")).join("") || empty()}</ul>
			<h3 class="sk-h">${t("problems_open")} (${d.problems.length})</h3>
			<ul class="sk-list">${d.problems.map((r) => li(esc(r.description), `${esc(r.problem_type || "")} · ${esc(r.date)}`)).join("") || empty()}</ul>
			${formField("ai-vnote", t("visit_note"), true)}<button class="sk-btn ok wide" data-act="ai-visit-note" data-dept="${esc(d.department)}">${t("save")}</button>
			<h3 class="sk-h">${t("last_notes")}</h3><ul class="sk-list">${d.notes.map((n) => li(esc(n.description), esc(n.date))).join("") || empty()}</ul>
			<h3 class="sk-h">${t("visit_plan")}</h3><ul class="sk-list">${d.plan.map((p) => li(t("d_" + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][p.day]), esc(p.department))).join("")}</ul></main>`;
	}
	async function renderGaps() {
		const rows = await call("ai_gaps");
		root.innerHTML = header(t("erp_gaps")) + `<main><ul class="sk-list">${rows.map((r) => li(esc(r.label),
			r.kind === "gap" ? `<b class="${r.count ? "sk-due" : ""}">${num(r.count)}</b> ${t("of_word")} ${num(r.of)}` : `${num(r.count)} ${t("made_word")}`,
			`<a class="sk-open" href="${esc(r.link)}">›</a>`, r.kind === "gap" && r.count ? "k-lead_new" : "")).join("") || empty()}</ul></main>`;
	}
	async function renderAppUsers() {
		const d = await call("ai_app_users");
		const lab = { today: "✅ " + t("logged_today"), earlier: "⚠ " + t("earlier"), never: "⛔ " + t("never") };
		root.innerHTML = header(t("app_users")) + `<main><div class="sk-score"><div>${d.today} / ${d.total}</div><small>${t("logged_today")}</small></div>
			<ul class="sk-list">${d.rows.map((r) => li(esc(r.full_name || r.user), `${esc(r.function || "")} · ${lab[r.state]}${r.last_login ? " · " + esc(r.last_login.slice(0, 16)) : ""}${r.first_pin ? " · " + t("first_pin_left") : ""}${r.problems ? ` · 🚩 ${r.problems}` : ""}`,
				"", r.state === "today" ? "" : "k-lead_new")).join("") || empty()}</ul></main>`;
	}
	async function renderChangeList() {
		const rows = await call("ai_change_list");
		const states = ["SK OK", "Building", "Testing", "Live"];
		root.innerHTML = header(t("change_list")) + `<main><ul class="sk-list">${rows.map((r) => `<li class="sk-item"><div class="sk-grow"><div class="sk-item-title">${r.no}. ${esc(r.title)}</div>
			<div class="sk-row sk-wrap">${states.map((s) => `<button class="sk-chip ${r.status === s ? "on" : ""}" data-chg="${r.no}" data-st="${esc(s)}">${esc(s)}</button>`).join("")}</div></div></li>`).join("")}</ul></main>`;
	}
	async function renderProjects() {
		const rows = await call("ai_projects");
		root.innerHTML = header(t("projects")) + `<main><ul class="sk-list">${rows.map((p) => li(esc(p.title || p.name),
			`${p.percent}% · ${p.open} ${t("open_tasks")}${p.late ? ` · <span class="sk-due">${p.late} ${t("late_tasks")}</span>` : ""}${p.end ? " · " + esc(p.end) : ""}`,
			`<a class="sk-open" href="/app/project/${encodeURIComponent(p.name)}">›</a>`)).join("") || empty()}</ul>
			<a class="sk-btn wide" href="/app/project/new">＋ ${t("projects")}</a></main>`;
	}
	async function renderTrainingProgress() {
		const rows = await call("ai_training");
		root.innerHTML = header(t("training_progress")) + `<main><ul class="sk-list">${rows.map((r) => `<li class="sk-kpi c-${r.done_pct >= 80 ? "green" : r.done_pct >= 50 ? "yellow" : "red"}">
			<div class="sk-kpi-top"><span>${esc(r.function)}</span><span>${r.done_pct}%</span></div><div class="sk-bar"><div style="width:${r.done_pct}%"></div></div>
			<div class="sk-kpi-num">${r.people} ${t("people_n2")} · ${r.lessons} ${t("lessons_n")} · ${r.finished} ${t("finished_n")}</div></li>`).join("") || empty()}</ul></main>`;
	}

	// opened from a link inside WhatsApp / Facebook: their small browsers often have no voice typing (point 4)
	function inAppBrowserBanner() {
		if (!/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|; wv\)/i.test(navigator.userAgent) || document.querySelector(".sk-chrome")) return;
		const a = document.createElement("a");
		a.className = "sk-banner sk-chrome";
		a.href = `intent://${location.host}/sk#Intent;scheme=https;package=com.android.chrome;end`;
		a.textContent = "🌐 " + t("open_chrome");
		document.body.prepend(a);
	}

	const LIVE_VIEWS = { hiring: renderHiring, hiring_cand: renderCandidate, interview: renderInterview, round2: renderRound2, r2_interview: renderRound2Interview, data_missing: renderDataMissing, fnpage: () => renderFnPage(), more: renderMore, leadership: renderLeadership, to_plan: renderToPlan, my_day: renderMyDay, my_leads: () => renderLeads("my_leads"), cold_calls: renderColdCalls, marketing_list: () => renderMarketing(), my_deals: () => renderLeads("my_deals"), site_checklist: renderSiteChecklist,
		my_kpi: renderKpi, dsi: renderDsi, el_points: renderElPoints, kpi_actions: renderKpiActions, work_book: () => renderWork("work_book"), problem: renderDesk,
		follow_up: renderFollowUp, new_lead: renderNewLead, training: renderTraining, day_report: renderDayReport,
		team_reports: renderTeamReports, calendar: renderCalendar, detail: () => renderDetail(current.doctype, current.name),
		reminders: renderReminders, calls: renderCalls, whatsapp: renderWhatsApp, mail: renderMail, library: renderLibrary,
		logins: renderLogins, team_leads: renderTeamLeads, sales_review: renderSalesReview, sales_review_list: renderSrList, stock_check: renderStockCheck, receive: renderReceive, issue: renderIssue, store_requests: renderStoreRequests,
		dispatch: renderDispatch, low_stock: renderLowStock, stock_count: renderStockCount, to_submit: renderToSubmit, new_item: renderNewItem,
		buy_requests: renderBuyRequests, get_rates: renderGetRates, compare: renderCompare, po_follow_up: renderFollowUpPo,
		suppliers: renderSuppliers, bills: renderBills, last_rates: renderLastRates, po_approvals: renderApprovals, commission: renderCommission, order_pnl: renderOrderPnl, questions: renderQuestions, sub_bills: () => renderSubBills("sub_bills"), my_bills: () => renderSubBills("my_bills"), service_jobs: renderServiceJobs, requisition: () => renderRequisition(),
		order_board: renderOrderBoard, job_cards: () => renderJobs("job_cards"), my_jobs: () => renderJobs("my_jobs"), need_material: renderNeedMaterial,
		progress_photos: renderProgressPhotos, ready_dispatch: renderReadyDispatch, lead_time: renderLeadTime, non_conformance: () => renderNcs("non_conformance"),
		my_fixes: () => renderNcs("my_fixes"), inspect: () => renderInspect("inspect"), final_check: () => renderInspect("final_check"),
		cash_today: () => finScreen("cash_today", renderCash), to_collect: () => finScreen("to_collect", renderCollect),
		to_pay: () => finScreen("to_pay", () => renderToPay("to_pay")), pay_approvals: () => renderToPay("pay_approvals"),
		bills_to_post: () => finScreen("bills_to_post", renderBillsToPost), invoices: () => finScreen("invoices", renderInvoices),
		expenses: () => finScreen("expenses", renderExpenses), dir_expenses: () => finScreen("dir_expenses"),
		segment_pnl: renderSegmentWise, month_close: renderMonthWise, advances: renderAdvances, gateway: renderGateway, day_book: renderDayBook, photo_entry: renderPhotoEntry, cabin_discounts: renderCabinDiscounts, new_product: renderNewProduct,
		improvement_inbox: renderInbox, dept_visits: renderVisit, erp_gaps: renderGaps, app_users: renderAppUsers, change_list: renderChangeList,
		projects: renderProjects, training_progress: renderTrainingProgress, lead_sources: renderLeadSources, customers: renderCustomers, my_quotes: renderMyQuotes, view_member: renderViewMember, complaints: renderComplaints,
		attendance: renderAttendance, leave_expense: renderLeaveExpense, sales_owner: renderSalesOwner, new_joiner: renderNewJoiner, activities: renderActivities };
	["overview", "daily_review", "sales", "marketing", "machine_shifting", "job_work", "cr100", "finance", "manufacturing", "purchase",
		"store", "quality", "hr", "ai"].forEach((k) => { LIVE_VIEWS["dash_" + k] = () => renderDash(k); });

	const reported = new Set();
	function reportError(view, msg) {
		const key = view + msg;
		if (reported.has(key)) return;
		reported.add(key);
		call("report_screen_error", { view, message: String(msg).slice(0, 300) }, true).catch(() => {});
	}

	// SK 29-Oct: Back and Forward on every page, and the phone / browser back button moves between app screens too.
	// Each screen opened is a browser history entry; nav.idx is where we are, nav.max the furthest forward.
	const nav = { idx: 0, max: 0, popping: false, key: "home|" };
	const navKey = (view) => view + "|" + (view === "fnpage" ? fnPage : view === "detail" && current ? current.doctype + "/" + current.name : "");
	function navPush(view, extra) {
		const onSheet = history.state && history.state.sheet;
		nav.dropSheet = false;
		if (nav.popping) return;
		if (!extra && navKey(view) === nav.key) { nav.dropSheet = !!onSheet; return; } // the same screen refreshed is not a new step
		nav.key = extra && extra.lesson ? "lesson|" + extra.lesson : navKey(view);
		// a pop-up still open when the screen changes: its history step is reused for the new screen
		const idx = onSheet && !(extra && extra.sheet) ? nav.idx : nav.idx + 1;
		const entry = { sk: view, fnPage, current, idx, ...(extra || {}) };
		try {
			if (idx === nav.idx) history.replaceState(entry, "", "#" + view); else history.pushState(entry, "", "#" + view);
			nav.idx = nav.max = idx;
		} catch (e) { /* old browser */ }
	}
	function navBack() {
		if (nav.idx > 0) return history.back();
		// first screen after opening: up one level, as the old back button did
		return go(state.view === "fnpage" || state.view === "more" ? "home" : state.parent || "home");
	}
	window.addEventListener("popstate", (ev) => {
		const e = ev.state;
		if (nav.silent) { nav.silent = false; if (e) nav.idx = e.idx || 0; return; }
		if (!e || !e.sk) return;
		// SK 29-Oct: the phone's back button closes an open pop-up first, then goes back a screen
		const open = root.querySelector(".sk-sheet-wrap");
		if (open) {
			open.remove();
			nav.idx = e.idx || 0;
			if (e.sk === state.view && !e.lesson) return;
		}
		nav.idx = e.idx || 0;
		if (e.lesson) { nav.popping = true; Promise.resolve(renderLesson(e.lesson)).finally(() => { nav.popping = false; }); return; }
		if (e.fnPage !== undefined) fnPage = e.fnPage;
		if (e.current !== undefined) current = e.current;
		nav.key = navKey(e.sk);
		nav.popping = true;
		Promise.resolve(go(e.sk)).finally(() => { nav.popping = false; });
	});
	try { history.replaceState({ sk: "home", idx: 0 }, "", location.pathname + location.search); } catch (e) { /* old browser */ }

	const OWN_ONLY = new Set(["logins", "view_member"]);
	async function go(view) {
		navPush(view);
		stopListening(); // a mic left on keeps listening into the old screen (point 4)
		nav.leaving = true;
		closeSheet();
		nav.leaving = false;
		if (view === "erpnext_desk") { window.location.href = "/app"; return; }
		if (view !== state.view) clearDraftIfOther(view);
		// back from an icon opened on a function page or More goes back there (levels 2 and 3, SK 26-Oct)
		if (view === "home" || view === "fnpage" || view === "more") state.parent = null;
		else if (state.view === "fnpage" || state.view === "more") state.parent = state.view;
		state.view = view;
		if (view === "home") contacts = null;
		try {
			if (view === "home") {
				renderHome();
				// red counts change as jobs are done and checks are saved: refresh them quietly
				return call("home").then((h) => { if (!h || reloadIfNew(h)) return; state.home = h; if (state.view === "home" && !document.querySelector(".sk-sheet")) renderHome(); }).catch(() => {});
			}
			// ISS-32 (8-Dec, SK): the CEO's own screens (Logins, View Member) are not part of a member's app; the back button
			// can reach them while viewing: say so plainly instead of the member's "Only the CEO" error
			if (state.viewAs && OWN_ONLY.has(view)) {
				root.innerHTML = header(t(view)) + `<main><p class="sk-note">${esc(t("own_only_view"))} (${esc(state.viewAs.name)})</p>
					<button class="sk-btn wide" data-act="view-exit">✕ ${t("exit_view")}</button><button class="sk-btn wide" data-go="home">${t("back")}</button></main>`;
				return;
			}
			const fn = LIVE_VIEWS[view];
			return fn ? await fn() : renderSoon(view);
		} catch (e) {
			if (view !== "home" && state.view === view) {
				root.innerHTML = header(t(view)) + `<main><p class="sk-note bad">⚠ ${esc(e.message)}</p>
					<button class="sk-btn wide" data-go="${esc(view)}">↻ ${t("refresh")}</button><button class="sk-btn wide" data-go="home">${t("back")}</button></main>`;
				reportError(view, e.message);
			} else toast(e.message, true);
		}
	}

	// SK 8-Dec view-only login: an action button that is still on a screen does nothing (it is also hidden by sk-readonly)
	document.addEventListener("click", (ev) => {
		if (!RO()) return;
		const a = ev.target.closest('a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"], a[href^="whatsapp:"], a[href^="sms:"], [data-contact], [data-kaadd], [data-kadone], [data-kafinish], [data-kaprio], [data-elsave], [data-ptype], [data-act]');
		if (a && !(a.dataset.act && RO_ACTS.has(a.dataset.act))) { ev.preventDefault(); ev.stopPropagation(); toast(t("view_only_login")); }
	}, true);
	// view only: no call, WhatsApp or mail goes out in the member's name
	document.addEventListener("click", (ev) => {
		if (!state.viewAs) return;
		const a = ev.target.closest('a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"], a[href^="whatsapp:"], a[href^="sms:"]');
		if (a) { ev.preventDefault(); ev.stopPropagation(); toast(t("view_only")); }
	}, true);

	root.addEventListener("click", async (ev) => {
		const el = ev.target.closest("button, [data-go]");
		if (!el) return;
		try {
			if (el.dataset.fnpage) { fnPage = el.dataset.fnpage; return go("fnpage"); }
			if (el.dataset.go) { if (el.dataset.go === "follow_up") fuCalls = false; return go(el.dataset.go); }
			if (el.dataset.open) { current = { doctype: el.dataset.open, name: el.dataset.name }; return go("detail"); }
			if (el.dataset.lesson && !el.dataset.act) return renderLesson(el.dataset.lesson);
			if (el.dataset.train) { trainTab = el.dataset.train; return go("training"); }
			if (el.dataset.q !== undefined) {
				el.parentElement.querySelectorAll(".sk-chip").forEach((c) => c.classList.remove("on"));
				el.classList.add("on");
				return;
			}
			if (el.dataset.contact) {
				const ch = el.dataset.contact;
				setPending({ channel: ch, doctype: el.dataset.doctype, name: el.dataset.name, at: Date.now() });
				options().catch(() => null);
				// SK 20-Nov (Swati: the dial pad opened without the number): a clean number (first one only, digits and +) through
				// a real tel: link tap, which every phone browser and installed app hands to the dialer with the number in it
				if (ch === "Call") {
					const num = (String(el.dataset.mobile || "").match(/\+?\d[\d\s\-]{8,}\d/) || [""])[0].replace(/[\s\-]/g, "");
					if (!num) { setPending(null); toast(t("no_number"), true); return; }
					const a = document.createElement("a");
					a.href = "tel:" + num; a.style.display = "none";
					document.body.appendChild(a); a.click(); a.remove();
				}
				else if (ch === "WhatsApp") window.open("https://wa.me/" + waNumber(el.dataset.mobile), "_blank");
				else { setPending(null); return mailSheet(el.dataset.doctype, el.dataset.name, el.dataset.email); }
				return;
			}
			if (el.dataset.waPick !== undefined) {
				el.parentElement.querySelectorAll(".sk-chip").forEach((c) => c.classList.remove("on"));
				el.classList.add("on");
				document.getElementById("f-wa").value = el.dataset.waPick;
				if (!el.dataset.waPick) toast(t("no_number"), true);
				return;
			}
			if (el.dataset.libcat) { libCat = el.dataset.libcat; return go("library"); }
			if (el.dataset.dir || el.dataset.mfile) {
				if (el.dataset.dir) el.parentElement.querySelectorAll(".sk-chip").forEach((c) => c.classList.remove("on"));
				el.classList.toggle("on", el.dataset.dir ? true : !el.classList.contains("on"));
				return;
			}
			if (el.dataset.tpl) {
				const x = (root._tpl || []).find((r) => r.name === el.dataset.tpl);
				if (x) document.getElementById("f-wamsg").value = (state.lang === "Marathi" && x.text_marathi) || x.text || x.title;
				return;
			}
			if (el.dataset.cal) { calTab = el.dataset.cal; if (calTab === "today") { calDay = null; return go("my_day"); } return go("calendar"); }
			if (el.dataset.week) { const d = new Date(el.dataset.week); d.setDate(d.getDate() + Number(el.dataset.step)); calDay = d.toISOString().slice(0, 10); return go("calendar"); }
			if (el.dataset.month) {
				let [y, m] = el.dataset.month.split("-").map(Number);
				m += Number(el.dataset.step);
				if (m < 1) { m = 12; y -= 1; } else if (m > 12) { m = 1; y += 1; }
				calMonth = { year: y, month: m };
				return go("calendar");
			}
			if (el.dataset.calday) { calDay = el.dataset.calday; calTab = "week"; return go("calendar"); }
			if (el.dataset.miclang) {
				const cur = micLang[el.dataset.miclang] || (state.lang === "Marathi" ? "mr" : "en");
				micLang[el.dataset.miclang] = cur === "en" ? "mr" : "en";
				el.textContent = micLang[el.dataset.miclang] === "en" ? "EN" : "मर";
				return;
			}
			if (el.dataset.rate) {
				root.querySelectorAll(`[data-rate="${el.dataset.rate}"]`).forEach((c) => c.classList.remove("on"));
				el.classList.add("on");
				return;
			}
			if (el.dataset.mic) return speakInto(document.getElementById(el.dataset.mic), el);
			if (el.dataset.ocr) return ocrInto(document.getElementById(el.dataset.ocr));
			if (el.dataset.pmatch) return photoMatch(el.dataset.pmatch);
			if (el.dataset.sgfor) return pickSugg(el.dataset.sgfor, el.dataset.sgval);
			if (el.dataset.tcount) return tapCount(el.dataset.tcount);
			if (el.dataset.pcount) return photoCount(el.dataset.pcount, el.dataset.pcitem, el.dataset.pcscreen);
			if (el.dataset.pick) return pickFile(el.dataset.pick, el.dataset.how);
			if (el.dataset.mailtab) { mailTab = el.dataset.mailtab; return go("mail"); }
			if (el.dataset.srseg !== undefined) { srSeg = el.dataset.srseg; return renderSalesReview(); }
			if (el.dataset.srlist !== undefined) { srKey = el.dataset.srlist; return go("sales_review_list"); }
			if (el.dataset.srrow !== undefined) return openSkRow(srRows(srKey)[Number(el.dataset.srrow)]);
			if (el.dataset.dcard !== undefined) return renderDashList(Number(el.dataset.dcard));
			if (el.dataset.drow !== undefined) return openDashRow(Number(el.dataset.dcardi), Number(el.dataset.drow));
			if (el.dataset.dashseg !== undefined) { dashSeg = el.dataset.dashseg; return go(state.view); }
			if (el.dataset.dashco !== undefined) { dashCo = el.dataset.dashco; return go(state.view); }
			if (el.dataset.dashmonth) {
				const d = dashMonth ? new Date(dashMonth) : new Date();
				d.setDate(1); d.setMonth(d.getMonth() + Number(el.dataset.dashmonth));
				dashMonth = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-01`;
				return go(state.view);
			}
			if (el.dataset.apply !== undefined) {
				const inp = document.getElementById(el.dataset.apply);
				if (inp) {
					const before = inp.value;
					inp.value = el.dataset.val;
					if (el.dataset.learn) call("photo_learn", { kind: el.dataset.learn, read_text: before, chosen: el.dataset.val }, true).catch(() => {});
					runCheck();
				}
				return;
			}
			if (el.dataset.cptab) { cpTab = el.dataset.cptab; return go("complaints"); }
			if (el.dataset.dktab) { dkTab = el.dataset.dktab; return go("problem"); }
			if (el.dataset.dk) return deskSheet(el.dataset.dk);
			if (el.dataset.atttab) { attTab = el.dataset.atttab; return go("attendance"); }
			if (el.dataset.attmonth) {
				const d = new Date((attMonth || new Date().toISOString().slice(0, 7) + "-01") + "T00:00:00");
				d.setMonth(d.getMonth() + Number(el.dataset.attmonth));
				attMonth = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-01`;
				return go("attendance");
			}
			if (el.dataset.lvtab) { lvTab = el.dataset.lvtab; return go("leave_expense"); }
			if (el.dataset.cp) return complaintSheet(el.dataset.cp);
			if (el.dataset.custtab) { custTab = el.dataset.custtab; return go("customers"); }
			if (el.dataset.custseg !== undefined) { custSeg = el.dataset.custseg; return go("customers"); }
			if (el.dataset.tmail !== undefined) return teamMailSheet(Number(el.dataset.tmail));
			if (el.dataset.fintab) { finTab[el.dataset.view] = el.dataset.fintab; return go(el.dataset.view); }
			if (el.dataset.ledger !== undefined) {
				const pt = { receivable: "Customer", sales: "Customer", payable: "Supplier", purchase: "Supplier" }[S.ledger && S.ledger.kind];
				if (pt) { plMonth = false; return renderPartyLedger(pt, S.ledger.rows[Number(el.dataset.ledger)].ledger); }
				return renderLedgerEntries(Number(el.dataset.ledger));
			}
			if (el.dataset.party) { plMonth = false; return renderPartyLedger(el.dataset.ptype, el.dataset.party); }
			if (el.dataset.plmonth && plLast) { plMonth = !plMonth; return renderPartyLedger(plLast.ptype, plLast.party); }
			if (el.dataset.dbday) {
				const d = new Date(dayBookDate || new Date());
				d.setDate(d.getDate() + Number(el.dataset.dbday));
				dayBookDate = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
				dbQ = "";
				return renderDayBook();
			}
			if (el.dataset.finsettled) { finSettled = !finSettled; return go(state.view); }
			if (el.dataset.finmonth) {
				const d = finMonth ? new Date(finMonth) : new Date();
				d.setDate(1); d.setMonth(d.getMonth() + Number(el.dataset.finmonth));
				finMonth = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-01`;
				return go(state.view);
			}
			if (el.dataset.unmulti) { const inp = document.getElementById(el.dataset.unmulti); inp._list = (inp._list || []).filter((x) => x.id !== el.dataset.mid); return drawMulti(inp); }
			if (el.dataset.unpick) { const inp = document.getElementById(el.dataset.unpick); inp.value = ""; return photoPicked(inp); }
			if (el.dataset.ltab) { leadTab = el.dataset.ltab; leadShown = 60; return renderLeads("my_leads", true); }
			if (el.dataset.move) return moveSheet(el.dataset.move, el.dataset.title);
			if (el.dataset.moveday !== undefined) {
				await call("cal_move", { key: el.dataset.key, day: el.dataset.moveday || null }, true);
				closeSheet();
				toast(t("saved"));
				return go("calendar");
			}
			if (el.dataset.aisort) return aiSortSheet(Number(el.dataset.aisort));
			if (el.dataset.aicat) {
				const x = S.inbox.new[Number(el.dataset.i)];
				await call("ai_sort", { doctype: x.doctype, name: x.name, category: el.dataset.aicat, note: val("ai-note") || null }, true);
				closeSheet();
				toast(t("saved"));
				return go("improvement_inbox");
			}
			if (el.dataset.aiclose) {
				sheet(`<h3 class="sk-h">✅ ${t("works_close")}</h3>${formField("ai-fix", t("fix_note"), true)}
					<button class="sk-btn ok wide" data-act="ai-close" data-todo="${esc(el.dataset.aiclose)}">${t("save")}</button>
					<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				return;
			}
			if (el.dataset.chg) {
				await call("ai_set_change", { no: el.dataset.chg, status: el.dataset.st }, true);
				return go("change_list");
			}
			if (el.dataset.ptype) {
				(el.parentElement || root).querySelectorAll(".sk-chip").forEach((c) => c.classList.remove("on"));
				el.classList.add("on");
				return;
			}
			if (el.dataset.resp && state.card) {
				state.card = await call("respond_card", { card: state.card.name, response: el.dataset.resp }, true);
				toast(t("saved"));
				return el.dataset.resp === "Problem" ? go("problem") : go(state.view);
			}
			// SK 20-Nov (Rushi's phone: "his leads not seen after click"): the leads were drawn below the charts and cards,
			// out of sight on a phone; after a name is tapped the screen now scrolls to that person's leads
			// a person's arrow: the same stage list as the team arrows at the top, for that person only (all stages, Won / Lost too)
			if (el.dataset.tstage && flowData) {
				// the person cards count Won / Junk / Lost since 1-Apr: open the list for the same period, so the numbers match
				if (/won|junk|loss|lost/.test(el.dataset.tstage) && flowPeriod !== "cumulative") {
					flowPeriod = "cumulative";
					flowData = await call("my_flow", { period: flowPeriod }).catch(() => flowData);
				}
				const fi = flowData.flows.findIndex((f) => f.function === "Sales");
				const si = fi >= 0 ? flowData.flows[fi].stages.findIndex((x) => x.key === el.dataset.tstage) : -1;
				if (si >= 0) { flowKey = `${fi}:${si}`; flowShown = PAGE; flowQ = el.dataset.tname || ""; return renderFlowStage(fi, si); }
			}
			if (el.dataset.teamp !== undefined) { teamPerson = el.dataset.teamp; teamScroll = true; return go("team_leads"); }
			if (el.dataset.fnpick) { el.classList.toggle("on"); return showWorkstation(); }
			const act = el.dataset.act;
			if (act && (act.startsWith("st-") || act.startsWith("pu-") || act.startsWith("fl-") || act.startsWith("np-"))) return await storeAct(act, el);
			if (act && (act.startsWith("pr-") || act.startsWith("qc-"))) return await prodAct(act, el);
			if (act && act.startsWith("sb-")) return await subBillAct(act, el);
			if (act && act.startsWith("sj-")) return await serviceJobAct(act, el);
			if (act && act.startsWith("q-")) return await questionAct(act, el);
			if (act && act.startsWith("fin-")) return await finAct(act, el);
			if (el.dataset.qok !== undefined) {
				const k = el.dataset.qok;
				root.querySelectorAll(`[data-qok="${k}"]`).forEach((c) => c.classList.remove("on"));
				el.classList.add("on");
				document.getElementById("q-note-wrap-" + k).hidden = el.dataset.v === "1";
				return;
			}
			if (act === "face-skip") {
				try { localStorage.setItem("sk_face_skip", String(Date.now())); } catch (e) { /* private mode: asks again next time */ }
				return closeSheet();
			}
			if (act === "face-setup") {
				try {
					lockInfo = await faceSetup();
					closeSheet();
					toast("✓ " + t("lk_setup_done"));
				} catch (e) { toast(e.name === "NotAllowedError" ? t("lk_cancelled") : e.message, true); }
				return;
			}
			if (act === "login-face") {
				const p = root._people && root._people[Number(el.dataset.i)];
				if (!p || !confirm(`${p.name}: ${t("lk_reset_q")}`)) return;
				const r = await call("reset_face", { user: p.user }, true);
				toast(`✓ ${t("lk_reset_done")} (${r.reset})`);
				return;
			}
			if (act === "pin-save") {
				if (val("p-new") !== val("p-new2")) return toast(t("pin_mismatch"), true);
				el.disabled = true;
				await call("set_pin", { old_pin: document.getElementById("p-old") ? val("p-old") : "", new_pin: val("p-new") }, true);
				state.home.must_set_pin = state.home.pin_free = false;
				toast(t("pin_saved"));
				return go("home");
			}
			if (act === "login-bulk-open") return bulkSheet();
			if (act === "login-bulk") {
				el.disabled = true;
				const rows = await call("hr_bulk_logins", { text: val("g-bulk") }, true);
				closeSheet();
				return bulkResult(rows);
			}
			if (act === "login-bulk-wa") {
				const r = root._bulk[Number(el.dataset.i)];
				const msg = `${t("login_link")}: ${location.origin}/sk\n${t("mobile")}: ${r.mobile}\n${t("first_pin")}: ${r.pin}`;
				return window.open("https://wa.me/" + waNumber(r.mobile) + "?text=" + encodeURIComponent(msg), "_blank");
			}
			if (act === "login-new") return loginSheet(el.dataset.i !== undefined ? root._people[Number(el.dataset.i)] : null);
			if (act === "login-make") {
				el.disabled = true;
				const functions = [...root.querySelectorAll("[data-fnpick].on")].map((c) => c.dataset.fnpick);
				const r = await call("hr_make_login", { mobile: val("g-mobile"), functions: JSON.stringify(functions), employee: el.dataset.emp || null,
					full_name: val("g-name"), manager: val("g-mgr") || null, language: val("g-lang"), workstation: functions.includes("Subcontractor") ? val("g-ws") || null : null,
					company: document.getElementById("g-co") ? val("g-co") || null : null }, true);
				await renderLogins();
				return pinSheet(r);
			}
			if (act === "pin-req-ok" || act === "pin-req-no") {
				const r = root._pinReqs[Number(el.dataset.i)];
				if (act === "pin-req-no" && !window.confirm(`${r.name}: ${t("fp_no_q")}`)) return;
				el.disabled = true;
				const res = await call("pin_request_done", { todo: r.todo, approve: act === "pin-req-ok" ? 1 : 0 }, true);
				await renderLogins();
				if (act === "pin-req-ok") return pinSheet(res);
				toast(t("saved"));
				return;
			}
			if (act === "login-reset") {
				const r = await call("hr_reset_pin", { user: root._people[Number(el.dataset.i)].user }, true);
				return pinSheet(r);
			}
			if (act === "login-close") {
				const p = root._people[Number(el.dataset.i)];
				if (!window.confirm(`${p.name}: ${t("close_q")}`)) return;
				await call("hr_close_login", { user: p.user }, true);
				toast(t("saved"));
				return renderLogins();
			}
			if (act === "login-wa" && root._pinMsg) {
				return window.open("https://wa.me/" + waNumber(root._pinMsg.mobile) + "?text=" + encodeURIComponent(root._pinMsg.text), "_blank");
			}
			if (act === "newcard") { state.card = await call("next_card", { force: 1 }, true); return go(state.view); }
			if (act === "read" && state.card) return readAloud(state.card.card_text);
			if (act === "nav-back") return navBack();
			if (act === "nav-fwd") return history.forward();
			if (act === "pcmode") {
				try { localStorage.setItem("sk_mode", isPc() ? "phone" : "pc"); } catch (e) { /* private window */ }
				applyMode();
				return go(state.view);
			}
			if (act === "lang") {
				state.lang = state.lang === "English" ? "Marathi" : "English";
				if (state.viewAs) return go(state.view); // the member's own language setting is not changed
				await call("set_language", { language: state.lang }, true);
				state.card = await call("next_card", { force: 1 }, true);
				return go(state.view);
			}
			if (act === "sc-ans") {
				el.parentElement.querySelectorAll(".sk-chip").forEach((b) => b.classList.toggle("on", b === el));
				return;
			}
			if (act === "save-sc") {
				const answers = {};
				root.querySelectorAll("[data-sc]").forEach((g) => { const on = g.querySelector(".sk-chip.on"); answers[g.dataset.sc] = on ? on.dataset.v : null; });
				const photo = await photoUrl();
				if (Object.values(answers).some((v) => !v) || !photo) return toast(t("sc_fill"));
				el.disabled = true;
				await call("save_site_checklist", { deal: val("sc-deal"), answers: JSON.stringify(answers), note: val("f-sc-note"), photo }, true).catch((e) => { el.disabled = false; throw e; });
				toast(t("saved"));
				return go("home");
			}
			if (act === "save-dsi") {
				const chip = document.querySelector("#dsi-type .sk-chip.on");
				const saving = chip ? chip.dataset.ptype : null;
				if (!saving) return toast(t("dsi_pick_type"));
				if ((saving === "Time" || saving === "Cost") && !(parseFloat(val("f-saving")) > 0)) return toast(t("dsi_need_value"));
				el.disabled = true;
				await call("add_dsi", { what_changed: val("f-what"), before_text: val("f-before"), after_text: val("f-after"),
					saving_type: saving, saving_value: val("f-saving"), photo: await photoUrl() }, true);
				clearDraft();
				toast(t("saved"));
				return go("home");
			}
			if (act === "t480-tap") {  // SK 8-Dec: one tap = a typed Work Book entry, counted in the 480 minutes
				el.disabled = true;
				await call("time_tap", { work_type: el.dataset.wt }, true);
				toast(t("saved"));
				return go("my_day");
			}
			if (act === "tr-tab") { teamTab = el.dataset.tab; return go("team_reports"); }
			if (act === "t480-person") return personTime(el.dataset.user);
			if (act === "save-work") {
				el.disabled = true;
				const chip = root.querySelector(".sk-chip.on");
				await call("add_work", { description: val("f-desc"), entry_type: el.dataset.kind, problem_type: chip ? chip.dataset.ptype : null, photo: await photoUrl() }, true);
				toast(t("saved"));
				clearDraft();
				return go(el.dataset.kind === "Problem" ? "home" : "my_day");
			}
			if (act === "close-sheet") { setPending(null); return closeSheet(); }
			if (act && act.startsWith("dk-")) return deskAct(act, el);
			if (act && act.startsWith("tm-")) {
				const comm = el.dataset.comm;
				el.disabled = true;
				if (act === "tm-take") await call("team_mail_take", { comm }, true);
				if (act === "tm-notlead") await call("team_mail_not_lead", { comm }, true);
				if (act === "tm-give") { if (!val("tm-give")) throw new Error(t("give_to")); await call("team_mail_give", { comm, to_user: val("tm-give") }, true); }
				if (act === "tm-reply") await call("team_mail_reply", { comm, message: val("tm-reply") }, true);
				if (act === "tm-lead") {
					const r = await call("team_mail_lead", { comm }, true);
					closeSheet();
					toast(`✅ ${t("lead_saved")}: ${r.lead}`);
					current = { doctype: "CRM Lead", name: r.lead };
					return go("detail");
				}
				closeSheet();
				toast(t("saved"));
				return go("mail");
			}
			if (act === "faq-ask") {
				return helpSheet();
			}
			if (act === "hp-send") {
				if (!val("hp-q").trim()) { toast(t("hp_q"), true); return; }
				el.disabled = true;
				try {
					const r = await call("desk_send", { kind: "Question", area: "App / ERPNext", text: val("hp-q"), photos: JSON.stringify(await photoUrls("hp-shot")), screen: el.dataset.screen || screenName() }, true);
					closeSheet(); deskAnswer(r);
				} finally { el.disabled = false; }
				return;
			}
			if (act === "faq-ask-send") {
				el.disabled = true;
				try {
					const r = await call("training_ask", { question: val("faq-text"), photo: await photoUrl("faq-photo") }, true);
					closeSheet(); deskAnswer(r);
				} finally { el.disabled = false; }
				return;
			}
			if (act === "faq-answer") {
				const a = S.faqAsk[Number(el.dataset.i)];
				sheet(`<h3 class="sk-h">❓ ${esc(a.question)}</h3><p class="sk-item-meta">${esc(a.by)}</p>${formField("faq-ans", t("faq_answer"), true)}
					<label class="sk-row"><input type="checkbox" id="faq-add" checked> ${t("faq_add")}</label>
					<button class="sk-btn ok wide" data-act="faq-answer-send" data-todo="${esc(a.name)}">${t("send")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				return;
			}
			if (act === "faq-answer-send") {
				await call("training_answer", { todo: el.dataset.todo, text: val("faq-ans"), add_to_faq: document.getElementById("faq-add").checked ? 1 : 0 }, true);
				closeSheet(); toast(t("saved")); return go("training");
			}
			if (act === "p-send") return waTextSheet(productMessage(S.pcards[Number(el.dataset.i)]));
			if (act === "cp-new") return renderNewComplaint();
			if (act === "cp-save") {
				const cust = val("cp-cust");
				const o = [...document.querySelectorAll("#cp-cust-dl option")].find((x) => x.value === cust);
				if (!o) { toast(t("cp_pick_customer"), true); return; }
				el.disabled = true;
				try {
					const files = [await photoUrl("cp-f1"), await photoUrl("cp-f2")].filter(Boolean);
					const r = await call("complaint_new", { customer: cust, text: val("cp-text"), ctype: val("cp-type"), sales_order: val("cp-order"), files: JSON.stringify(files) }, true);
					clearDraft();
					toast(`${t("cp_sent")} ${r.person || r.function}`);
				} finally { el.disabled = false; }
				cpTab = "mine";
				return go("complaints");
			}
			if (act === "cp-accept") { await call("complaint_accept", { name: el.dataset.name, fix_by: val("cp-date") }, true); toast(t("saved")); return complaintSheet(el.dataset.name); }
			if (act === "cp-fixed") {
				el.disabled = true;
				try { await call("complaint_fixed", { name: el.dataset.name, note: val("cp-done"), photo: await photoUrl("cp-after") }, true); } finally { el.disabled = false; }
				closeSheet(); toast(t("saved")); return go("complaints");
			}
			if (act === "cp-ok") {
				await call("complaint_customer", { name: el.dataset.name, ok: el.dataset.ok, note: val("cp-note"), photo: await photoUrl("cp-proof") }, true);
				closeSheet(); toast(t("saved")); return go("complaints");
			}
			if (act === "att-me") return attSheet();
			if (act === "att-selfie") {
				const photo = await photoUrl("att-selfie");
				if (!photo) { toast(t("photo"), true); return; }
				el.disabled = true;
				try {
					const r = await call("attendance_selfie", { photo, ...(await where()) }, true);
					toast(`✓ ${r.log_type} ${r.time}`);
				} finally { el.disabled = false; }
				closeSheet(); return go("my_day");
			}
			if (act === "att-ask") {
				await call("attendance_ask_fix", { text: val("att-fix"), day: val("att-day") }, true);
				closeSheet(); toast(t("saved")); return;
			}
			if (act === "att-fixsheet") return attFixSheet(S.attFix[Number(el.dataset.i)]);
			if (act === "att-fix") {
				await call("hr_fix", { employee: el.dataset.employee, day: val("fx-day"), status: val("fx-status"), reason: val("fx-reason"), todo: el.dataset.todo }, true);
				closeSheet(); toast(t("saved")); return go("attendance");
			}
			if (act === "att-preview") {
				const url = await photoUrl("att-file");
				if (!url) { toast(t("att_file"), true); return; }
				el.disabled = true;
				try { attPreview = { ...(await call("hr_upload_preview", { file_url: url, device: val("att-device") || "Optick" }, true)), file_url: url }; } finally { el.disabled = false; }
				return go("attendance");
			}
			if (act === "att-save") {
				const p = attPreview, matches = {};
				p.not_found.forEach((r, i) => { const v = val("att-m-" + i); if (v) matches[r.id || r.mobile || r.name] = v; });
				el.disabled = true;
				try {
					const r = await call("hr_upload_save", { file_url: p.file_url, matches: JSON.stringify(matches), device: p.device }, true);
					document.getElementById("att-result").innerHTML = `<p class="sk-note">✅ ${r.checkins} ${t("att_made")} · ${r.attendance} ${t("att_att_made")} · ${r.missed_out} ${t("att_missed_out")}${r.not_matched ? ` · ${r.not_matched} ${t("att_skip")}` : ""}</p>
						${r.errors.map((x) => `<p class="sk-note bad">⚠ ${esc(x)}</p>`).join("")}`;
					attPreview = null;
				} finally { el.disabled = false; }
				return;
			}
			if (act === "lv-apply") {
				el.disabled = true;
				try {
					const r = await call("leave_apply", { leave_type: val("lv-type"), from_date: val("lv-from"), to_date: val("lv-to") || val("lv-from"),
						half_day: document.getElementById("lv-half").checked ? 1 : 0, reason: val("lv-reason") }, true);
					clearDraft(); toast(`${t("lv_sent")} ${r.approver || "HR"}`);
				} finally { el.disabled = false; }
				return go("leave_expense");
			}
			if (act === "ex-claim") {
				el.disabled = true;
				try {
					const r = await call("expense_claim", { expense_type: val("ex-type"), amount: val("ex-amt"), expense_date: val("ex-date"), note: val("ex-note"), photo: await photoUrl("ex-photo"),
						paid_to: val("ex-paid"), cabin: val("ex-cabin"), no_bill: val("ex-nobill") }, true);
					clearDraft(); toast(`${t("lv_sent")} ${r.approver || "HR"}`);
				} finally { el.disabled = false; }
				return go("leave_expense");
			}
			if (act === "lv-decide" && el.dataset.ok === "0" && el.dataset.kind === "expense") {
				return sheet(`<h3 class="sk-h">✗ ${t("reject_why")}</h3>${formField("ex-why", t("reject_why"), true)}
					<button class="sk-btn bad wide" data-act="ex-reject" data-name="${esc(el.dataset.name)}">${t("lv_reject")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
			}
			if (act === "ex-reject") {
				el.disabled = true;
				try {
					await call("expense_decide", { name: el.dataset.name, ok: 0, note: val("ex-why") }, true);
					closeSheet(); toast(t("ex_st_no"));
				} finally { el.disabled = false; }
				return go("leave_expense");
			}
			if (act === "lv-decide") {
				el.disabled = true;
				try {
					const r = await call(el.dataset.kind === "leave" ? "leave_decide" : "expense_decide", { name: el.dataset.name, ok: el.dataset.ok }, true);
					toast(r.posted ? t("ex_posted") : r.status);
				} finally { el.disabled = false; }
				return go("leave_expense");
			}
			if (act === "view-enter") return enterView(el.dataset.user, el.dataset.uname);
			if (act === "view-work") {
				if (!state.viewAs) return;
				state.viewAs.work = !state.viewAs.work;
				document.body.classList.toggle("sk-working", state.viewAs.work);
				toast(state.viewAs.work ? `✍️ ${t("working_as")} ${state.viewAs.name}` : t("view_only"));
				return go(state.view);
			}
			if (act === "view-exit") return exitView();
			if (act === "view-idea") {
				sheet(`<h3 class="sk-h">💡 ${esc(state.viewAs.name)} · ${esc(t(state.view))}</h3>${formField("vi-text", t("idea_q"), true)}
					<button class="sk-btn ok wide" data-act="view-idea-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				return;
			}
			if (act === "view-idea-save") {
				await call("view_suggest", { member: state.viewAs.user, view: state.view, text: val("vi-text") }, true);
				closeSheet();
				toast(t("idea_sent"));
				return;
			}
			if (act === "cust-tally") {
				const r = await call("tag_customers_from_tally", {}, true);
				toast(`✓ ${t("seg_cabin")} ${r.cabin} · ${t("seg_noncabin")} ${r.non_cabin}`);
				return go("customers");
			}
			if (act === "cust-tag") {
				const r = S.cust[Number(el.dataset.i)];
				await call("tag_customer", { customer: r.name, segment: el.dataset.seg }, true);
				toast(t("saved"));
				return go("customers");
			}
			if (act === "cold-set") {
				el.disabled = true;
				await call("cold_set", { lead: el.dataset.lead, cold: el.dataset.cold }, true);
				toast(`✓ ${t(el.dataset.cold === "1" ? "cold_to_mk" : "cold_moved")}`);
				leadData = null;
				// SK 28-Oct: a lead moved to the Marketing list is no longer a lead
				return go(state.view === "cold_calls" ? "cold_calls" : el.dataset.cold === "1" ? "my_leads" : "detail");
			}
			if (act === "cold-more") { coldShown += 60; return renderColdCalls(true); }
			if (act === "cc-res") {
				if (el.dataset.v === "Call later") { const box = document.getElementById("cc-later-" + el.dataset.c); if (box) box.style.display = ""; return; }
				el.disabled = true;
				return coldSave(el.dataset.c, el.dataset.v);
			}
			if (act === "cc-later-save") {
				const day = val("cc-date-" + el.dataset.c);
				if (!day) { toast(t("cc_pick_date"), true); return; }
				el.disabled = true;
				return coldSave(el.dataset.c, "Call later", day);
			}
			if (act === "cc-profile") {
				const w = window.open("", "_blank");
				const r = await call("cold_profile", { contact: el.dataset.c });
				const url = "https://wa.me/" + waNumber(r.mobile) + "?text=" + encodeURIComponent(r.message);
				if (w) w.location.href = url; else window.location.href = url;
				return;
			}
			if (act === "mb-box") { mailBox = el.dataset.box || ""; return renderMail(); }
			if (act === "mb-more") {
				const d = S.tmailData;
				const r = await call("team_mail", { box: mailBox || null, q: mailQ || null, start: d.mails.length });
				d.mails = d.mails.concat(r.mails); d.more = r.more;
				return renderMail(true);
			}
			if (act === "tm-move") {
				if (!val("tm-move")) { toast(t("mb_move"), true); return; }
				await call("team_mail_move", { comm: el.dataset.comm, to_box: val("tm-move") }, true);
				closeSheet();
				toast(`✓ ${t("mb_moved")} ${val("tm-move")}`);
				return renderMail();
			}
			if (act === "mk-more") { mkShown += 60; return renderMarketing(true); }
			if (act === "mk-fest") { mkFest = el.dataset.f; return renderMarketing(true); }
			if (act === "mk-save") {
				if (!val("mk-name")) { toast(t("mk_need_name"), true); return; }
				if (!val("mk-mobile") && !val("mk-email")) { toast(t("mk_need_mobile"), true); return; }
				el.disabled = true;
				const r = await call("marketing_add", { name: val("mk-name"), company: val("mk-org"), mobile: val("mk-mobile"), email: val("mk-email"),
					city: val("mk-city"), photo: await photoUrl("mk-card") }, true);
				toast(r.existing ? `✓ ${t("mk_existing")}` : `✓ ${t("mk_added")}`);
				return renderMarketing();
			}
			if (act === "mk-upload") {
				const url = await photoUrl("mk-file");
				if (!url) throw new Error(t("upload_list"));
				el.disabled = true;
				const r = await call("marketing_upload", { file_url: url }, true);
				toast(`✅ ${r.made} ${t("mk_added_n")} · ${r.existing} ${t("mk_existing_n")} · ${r.skipped} ${t("skipped_n")}`);
				return renderMarketing();
			}
			if (act === "mk-greet") {
				const r = (S.mk.rows || []).find((x) => x.name === el.dataset.c);
				const num = waNumber(r && r.mobile);
				if (num.length < 10) throw new Error(t("no_number"));
				if (mkFest === "promotion" && !val("mk-text")) { toast(t("mk_promo_text"), true); return; }
				const w = window.open("about:blank", "_blank"); // open now, while the tap still counts, so the phone allows it
				const d = await call("marketing_greet", { contact: el.dataset.c, festival: mkFest, text: val("mk-text") }, true);
				const url = "https://wa.me/" + num + "?text=" + encodeURIComponent(d.message);
				if (w) w.location.href = url; else window.location.href = url;
				r.greetings += 1; r.last = new Date().toISOString().replace("T", " "); r.last_what = t("mkf_" + mkFest); S.mk.today += 1;
				return renderMarketing(true);
			}
			if (act === "mk-lead") {
				S.mkPrefill = { ...(S.mk.rows || []).find((x) => x.name === el.dataset.c), contact: el.dataset.c };
				return go("new_lead");
			}
			if (act === "ls-check") { const r = await call("lead_sources_check_now", {}, true); toast(`${r.made || 0} ${t("leads_made")}`); return go("lead_sources"); }
			if (act === "ls-switch") { await call("lead_sources_switch", { setting: el.dataset.setting, on: el.dataset.on }, true); return go("lead_sources"); }
			if (act === "ls-upload") {
				const url = await photoUrl("ls-file");
				if (!url) throw new Error(t("upload_list"));
				el.disabled = true;
				const r = await call("leads_upload", { file_url: url, source: val("ls-src") || "IndiaMART" }, true);
				document.getElementById("ls-result").innerHTML = `<p class="sk-note">✅ ${r.made} ${t("leads_made")} · ${r.added_to_old} ${t("added_old")} · ${r.skipped} ${t("skipped_n")}</p>`;
				el.disabled = false;
				return;
			}
			if (act === "ai-close") {
				el.disabled = true;
				await call("ai_close", { todo: el.dataset.todo, note: val("ai-fix") || null }, true);
				closeSheet();
				toast(t("saved"));
				return go("improvement_inbox");
			}
			if (act === "ai-visit-note") {
				el.disabled = true;
				await call("ai_visit_note", { department: el.dataset.dept, text: val("ai-vnote") }, true);
				toast(t("saved"));
				return go("dept_visits");
			}
			if (act === "status-locked") { // SK 1-Dec (deal 00160): a clear red block naming each missing item, with the way to fill it
				const why = (el.dataset.why || "").split(" · ").filter(Boolean);
				const card = document.getElementById("sk-custcard");
				sheet(`<h3 class="sk-h sk-due">⛔ ${t("g_locked")}: ${esc(el.textContent.replace("🔒", "").trim())}</h3>
					<p class="sk-note"><b>${t("qb_missing")}:</b><br>${why.map((w) => "• " + esc(w)).join("<br>")}</p>
					${card ? `<button class="sk-btn go wide" data-act="go-custcard">🧾 ${t("qb_fill")}</button>` : ""}
					<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				return;
			}
			if (act === "dq-make") return dealQuoteSheet(el.dataset.name);
			if (act === "dq-keep") {
				el.disabled = true;
				try {
					const r = await call("deal_make_quote", { deal: el.dataset.name, keep: 1 }, true);
					if (!r || !r.name || !r.pdf) { toast(t("cq_not_saved"), true); return; }
					quoteDoneSheet(r);
				} finally { el.disabled = false; }
				return;
			}
			if (act === "dq-make-go") {
				const corr = Number(val("dq-corr")) || 0;
				if (val("dq-corr") && !(corr > 0)) { mustFill([["dq-corr", t("cq_corr"), false]]); return; }
				const g = (S.detailD && S.detailD.quote_gate) || {};
				if (corr > 0 && priceTooBig(corr, g.design_price)) { mustFill([["dq-corr", t("price_too_big"), false]]); return; }
				if (g.keep && !(corr > 0)) { mustFill([["dq-corr", t("cq_corr"), false]]); return; } // a kept quote changes only by a typed price
				el.disabled = true;
				try {
					const r = await call("deal_make_quote", { deal: el.dataset.name, corrected: corr }, true);
					if (!r || !r.name || !r.pdf) { toast(t("cq_not_saved"), true); return; }
					if (r.discount_waiting) toast(t("dq_waits_sk"));
					quoteDoneSheet(r);
				} finally { el.disabled = false; }
				return;
			}
			if (act === "drawing-ok") {
				el.disabled = true;
				try { await call("deal_drawing_approved", { deal: el.dataset.name }, true); toast(`✓ ${t("df_approved")}`); }
				finally { el.disabled = false; }
				return go("detail");
			}
			if (act === "go-custcard") { closeSheet(); const c = document.getElementById("sk-custcard"); if (c) c.scrollIntoView({ behavior: "smooth" }); return; }
			if (act === "gate-save") {
				const values = {};
				(S.gateKeys || []).forEach((k) => { if (document.getElementById("g-" + k)) values[k] = val("g-" + k); });
				const need = (S.gateKeys || []).filter((k) => document.getElementById("g-" + k)).map((k) => ["g-" + k, k === "mobile_no" ? t("mobile") : k === "source" ? t("source") : k === "sk_segment" ? t("segment") : k === "organization" ? t("company") : t("cust_name"),
					k === "mobile_no" ? values[k].replace(/\D/g, "").length >= 10 : undefined]);
				if (!mustFill(need)) return;
				el.disabled = true;
				try { await call("complete_lead", { doctype: current.doctype, name: current.name, values: JSON.stringify(values) }, true); toast(t("saved")); }
				finally { el.disabled = false; }
				return go("detail");
			}
			if (act === "gate-customer") {
				const unreg = document.getElementById("gc-unreg").checked;
				const shown = (id) => !document.getElementById(id).closest("[hidden]");
				if (!mustFill([["gc-gstin", t("g_gstin"), !shown("gc-gstin") || unreg || /^[0-9]{2}[A-Z0-9]{10}[0-9A-Z]{3}$/.test(val("gc-gstin").toUpperCase())],
					["gc-addr", t("g_addr"), !shown("gc-addr") || !!val("gc-addr")],
					["gc-state", t("g_state"), !shown("gc-state") || !!val("gc-state") || (!unreg && /^[0-9]{2}[A-Z0-9]{10}[0-9A-Z]{3}$/.test(val("gc-gstin").toUpperCase()))],
					["gc-pin", t("g_pin"), !shown("gc-pin") || /^\d{6}$/.test(val("gc-pin"))], ["gc-mobile", t("g_cmobile"), !shown("gc-mobile") || val("gc-mobile").replace(/\D/g, "").length >= 10]])) return;
				el.disabled = true;
				try {
					const r = await call("flow_make_customer", { deal: el.dataset.deal, gstin: unreg ? null : val("gc-gstin").toUpperCase(), unregistered: unreg ? 1 : 0,
						gst_note: val("gc-why") || null, address: val("gc-addr"), city: val("gc-city") || null, state: val("gc-state"), pincode: val("gc-pin"), mobile: val("gc-mobile") }, true);
					if (r.same_gstin) { // SK 27-Nov (HD deal 00190): no dead end; offer the customer that already has this GSTIN
						const o = r.same_gstin;
						return sheet(`<h3 class="sk-h">🧾 ${t("sg_title")}</h3><p class="sk-note">${t("sg_why").replace("{0}", esc(r.gstin))}</p>
							<div class="sk-card"><div class="sk-item-title">${esc(o.customer_name)}</div><div class="sk-item-meta">${esc(o.name)}</div></div>
							<button class="sk-btn go wide" data-act="use-customer" data-deal="${esc(el.dataset.deal)}" data-customer="${esc(o.name)}">✅ ${t("sg_use")}</button>
							<p class="sk-note">${t("sg_after")}</p><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
					}
					if (r.missing && r.missing.length) toast(`${t("g_fill")}: ${r.missing.join(", ")}`, true); else toast(t("g_cust_ok"));
				} finally { el.disabled = false; }
				return go("detail");
			}
			if (act === "use-customer") {
				el.disabled = true;
				try {
					const r = await call("flow_use_customer", { deal: el.dataset.deal, customer: el.dataset.customer }, true);
					closeSheet();
					toast(`✓ ${t("sg_done")}: ${r.customer_name}` + (r.missing && r.missing.length ? ` · ${t("g_fill")}: ${r.missing.join(", ")}` : ""), !!(r.missing && r.missing.length));
				} finally { el.disabled = false; }
				return go("detail");
			}
			if (act === "row-lost") {  // one-tap Lost from My Leads / My Deals: same reason sheet as on the lead
				current = { doctype: el.dataset.doctype, name: el.dataset.name };
				S.lostFromList = state.view;
				el.dataset.lost = "1";
			}
			if (act === "status" || act === "row-lost") {
				// SK 20-Nov: Deal Loss / Junk Lead / Lost need the reason ERPNext asks for: pick it (and a note) first
				if (el.dataset.lost) {
					const reasons = (await options()).lost_reasons || [];
					sheet(`<h3 class="sk-h">${esc(stLabel(el.dataset.status))}: ${t("lost_why")}</h3>
						<label class="sk-field"><span>${t("lost_reason")}</span><select id="f-lost"><option value="">${t("lost_pick")}</option>
						${reasons.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join("")}</select></label>
						${formField("f-lostnote", t("lost_note"), true)}
						<button class="sk-btn bad wide" data-act="status-lost" data-status="${esc(el.dataset.status)}">${t("save")}: ${esc(stLabel(el.dataset.status))}</button>
						<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
					return;
				}
				await call("set_crm_status", { doctype: current.doctype, name: current.name, status: el.dataset.status }, true);
				toast(t("saved"));
				return go("detail");
			}
			// SK 20-Nov: the customer's requirement is seen and updated on every lead / deal (salesperson and manager)
			if (act === "req-edit") {
				sheet(`<h3 class="sk-h">🧾 ${t("rq_customer")}</h3><p class="sk-note">${t("rq_hint")}</p>
					${formField("f-req", t("rq_customer"), true)}
					<button class="sk-btn ok wide" data-act="req-save">${t("save")}</button><button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				const box = document.getElementById("f-req");
				if (box) box.value = (S.detailDoc && S.detailDoc.sk_product) || "";
				return;
			}
			if (act === "req-save") {
				if (!mustFill([["f-req", t("rq_customer")]])) return;
				el.disabled = true;
				await call("set_requirement", { doctype: current.doctype, name: current.name, text: val("f-req") }, true);
				closeSheet(); toast(t("saved"));
				return go("detail");
			}
			if (act === "status-lost") {
				if (!mustFill([["f-lost", t("lost_reason")], ["f-lostnote", t("lost_note"), val("f-lost") !== "Other" || !!val("f-lostnote")]])) return;
				el.disabled = true;
				await call("set_crm_status", { doctype: current.doctype, name: current.name, status: el.dataset.status,
					lost_reason: val("f-lost"), lost_notes: val("f-lostnote") || null }, true);
				closeSheet();
				toast(t("saved"));
				if (S.lostFromList) { const back = S.lostFromList; S.lostFromList = null; leadData = null; return go(back); }
				return go("detail");
			}
			if (act === "save-note") {
				el.disabled = true;
				await call("add_crm_note", { doctype: current.doctype, name: current.name, text: val("f-note"), photo: await photoUrl("f-photo") }, true);
				toast(t("saved"));
				return askNext(current.doctype, current.name, "detail");
			}
			if (act === "nx-day") {
				const d = new Date(); d.setDate(d.getDate() + Number(el.dataset.n)); d.setHours(10, 30, 0, 0);
				document.getElementById("nx-when").value = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T10:30`;
				root.querySelectorAll("[data-act='nx-day']").forEach((b) => b.classList.toggle("on", b === el));
				return;
			}
			if (act === "nx-save" && S.next) {
				const when = val("nx-when"), stage = val("nx-stage");
				if (!when && !stage) { toast(t("nx_pick"), true); return; }
				el.disabled = true;
				if (when) await call("add_reminder", { title: t("nx_task"), when: when.replace("T", " ") + ":00", doctype: S.next.doctype, name: S.next.name }, true);
				if (stage) await call("set_crm_status", { doctype: S.next.doctype, name: S.next.name, status: stage }, true);
				const back = S.next.back; S.next = null; leadData = null;
				closeSheet(); toast(t("saved"));
				return go(back);
			}
			if (act === "nx-skip") { const back = S.next ? S.next.back : state.view; S.next = null; leadData = null; closeSheet(); return go(back); }
			if (act === "save-contact" && pending) {
				el.disabled = true;
				const chip = root.querySelector(".sk-sheet .sk-chip.on");
				await call("log_contact", { doctype: pending.doctype, name: pending.name, channel: pending.channel,
					outcome: chip ? chip.dataset.ptype : null, text: val("f-out"), photo: await photoUrl("f-outphoto"),
					duration: Math.round(Number(val("f-outmin") || 0) * 60) }, true);
				const done = { doctype: pending.doctype, name: pending.name };
				setPending(null);
				closeSheet();
				toast(t("saved"));
				leadData = null;
				return askNext(done.doctype, done.name, state.view);
			}
			if (act === "correction") {
				sheet(`<h3 class="sk-h">✏️ ${t("correction")}</h3><div class="sk-item-meta">${esc(el.dataset.file)}</div>
					${formField("f-fix", t("correction_q"), true)}${photoField("f-fixphoto", t("correction_photo"))}
					<button class="sk-btn bad wide" data-act="send-correction" data-fileid="${esc(el.dataset.fileid)}">${t("send_correction")}</button>
					<button class="sk-btn wide" data-act="close-sheet">${t("back")}</button>`);
				return;
			}
			if (act === "send-correction") {
				el.disabled = true;
				const r = await call("request_correction", { doctype: current.doctype, name: current.name, text: val("f-fix"),
					file: el.dataset.fileid, photo: await photoUrl("f-fixphoto") }, true);
				closeSheet();
				toast(r.status_set ? t("correction_sent") : t("saved"));
				return go("detail");
			}
			if (act === "reminder-new") return reminderSheet(el.dataset.doctype, el.dataset.name);
			if (act === "rem-save") {
				const d = val("f-remdate"), tm = val("f-remtime");
				if (!d || !tm) throw new Error(t("date") + " / " + t("time"));
				el.disabled = true;
				await call("add_reminder", { title: val("f-rem"), when: `${d} ${tm}:00`, repeat: val("f-remrep"),
					doctype: el.dataset.doctype || null, name: el.dataset.name || null, for_user: val("f-remfor") || null }, true);
				closeSheet();
				toast(t("saved"));
				return go(state.view);
			}
			if (act === "rem-done") {
				await call("done_reminder", { doctype: el.dataset.doctype, name: el.dataset.name }, true);
				if (state.home) state.home.due_reminders = (state.home.due_reminders || []).filter((r) => r.name !== el.dataset.name);
				toast(t("saved"));
				return go(state.view);
			}
			if (act === "rem-snooze") {
				const seen = store.get("sk_rem_seen") || {};
				seen[el.dataset.key] = Date.now() + 10 * 60 * 1000;
				store.set("sk_rem_seen", seen);
				return go(state.view);
			}
			if (act === "call-add") { await options(); return addCallSheet(); }
			if (act === "call-follow") { fuCalls = true; fuQuery = ""; return go("follow_up"); }
			if (act === "call-save") {
				const who = val("f-callwho");
				if (!who) throw new Error(t("pick_customer"));
				const [doctype, name] = who.split("|");
				const dir = root.querySelector(".sk-sheet [data-dir].on");
				const out = root.querySelector(".sk-sheet [data-ptype].on");
				el.disabled = true;
				await call("add_call", { doctype, name, direction: dir ? dir.dataset.dir : "Outgoing", outcome: out ? out.dataset.ptype : null,
					minutes: val("f-callmin") || 0, text: val("f-callnote") }, true);
				closeSheet();
				toast(t("saved"));
				return go(state.view);
			}
			if (act === "wa-free") {
				const num = waNumber(val("f-wanum"));
				if (num.length < 10) throw new Error(t("no_number"));
				window.open("https://wa.me/" + num + (val("f-wamsg") ? "?text=" + encodeURIComponent(val("f-wamsg")) : ""), "_blank");
				return;
			}
			if (act === "wa-text") {
				const num = waNumber(val("f-wa"));
				if (num.length < 10) throw new Error(t("no_number"));
				window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(val("f-watext")), "_blank");
				return closeSheet();
			}
			if (act === "lib-wa") {
				const x = libItems.find((r) => r.name === el.dataset.item);
				return waTextSheet(x ? libMessage(x) : "");
			}
			if (act === "lib-copy") {
				const x = libItems.find((r) => r.name === el.dataset.item);
				await navigator.clipboard.writeText(x ? libMessage(x) : "");
				return toast(t("copied"));
			}
			if (act === "mail-send") {
				el.disabled = true;
				const files = [...root.querySelectorAll(".sk-sheet [data-mfile].on")].map((c) => c.dataset.mfile);
				await call("send_mail", { doctype: el.dataset.doctype, name: el.dataset.name, to: val("f-mto"), subject: val("f-msub"),
					message: val("f-mbody"), files: JSON.stringify(files) }, true);
				closeSheet();
				toast(t("mail_sent"));
				return state.view === "detail" ? go("detail") : null;
			}
			if (act === "wa-send") return waSheet(el.dataset.doctype, el.dataset.name, el.dataset.mobile);
			if (act === "wa-go") {
				const num = waNumber(val("f-wa"));
				if (num.length < 10) throw new Error(t("no_number"));
				const w = window.open("about:blank", "_blank"); // open now, while the tap still counts, so the phone allows it
				const d = await call("share_link", { doctype: el.dataset.doctype, name: el.dataset.name }, true);
				const url = "https://wa.me/" + num + "?text=" + encodeURIComponent(d.message);
				if (w) w.location.href = url; else window.location.href = url;
				return closeSheet();
			}
			if (act === "share-pdf") {
				await sharePdf(el.dataset.pdf, el.dataset.file);
				if (el.dataset.fileid) {
					await call("mark_file_sent", { file: el.dataset.fileid }, true);
					if (state.home) state.home.new_files = (state.home.new_files || []).filter((f) => f.name !== el.dataset.fileid);
					toast(t("saved"));
				}
				return;
			}
			if (act === "call-list-up") {
				const f = document.getElementById("cl-file").files[0];
				if (!f) { toast(t("call_list_pick"), true); return; }
				el.disabled = true;
				try {
					const url = await uploadRetry(f);
					const r = await call("upload_call_list", { file_url: url }, true);
					toast(`${t("call_list_done")}: ${r.made} · ${t("call_list_already")} ${r.already} · ${t("call_list_other")} ${r.not_customers}`);
					return renderActivities();
				} finally { el.disabled = false; }
			}
			if (act === "nj-save") {
				el.disabled = true;
				try {
					const photos = [];
					for (const id of ["nj-photo1", "nj-photo2"]) { const inp = document.getElementById(id); if (inp && inp._up) photos.push(await inp._up); }
					const r = await call("new_joiner", { data: JSON.stringify({ name: val("nj-name"), gender: val("nj-gender"), dob: val("nj-dob"), joining: val("nj-join"),
						mobile: val("nj-mobile"), email: val("nj-email"), pan: val("nj-pan"), aadhaar: val("nj-aadhaar"), address: val("nj-address"),
						emergency_name: val("nj-emname"), emergency_mobile: val("nj-emmob") }), photos: JSON.stringify(photos) }, true);
					toast(`${t("nj_saved")}: ${r.employee_name} (${r.name})`);
					return go("home");
				} finally { el.disabled = false; }
			}
			if (act === "dq-make") {
				if (!(Number(val("dq-amount")) > 0)) { toast(t("dq_amount")); return; }
				el.disabled = true;
				try { await call("deal_quote_amount", { deal: el.dataset.name, amount: val("dq-amount") }, true); }
				finally { el.disabled = false; }
				toast(t("dq_done"));
				return go("detail");
			}
			if (act === "convert-deal") {
				el.disabled = true;
				const r = await call("convert_lead", { name: current.name }, true);
				toast(t("converted_ok"));
				current = { doctype: "CRM Deal", name: r.deal };
				return go("detail");
			}
			if (el.dataset.leadpick != null) {
				const r = (S.leadPicks || [])[Number(el.dataset.leadpick)];
				if (!r) return;
				const fill = window.skFillFromExisting({ first_name: val("f-first") }, r);
				S.leadCustomer = r.customer || null;  // the ERPNext customer goes on the lead (sk_customer): no second customer later
				[["f-org", fill.organization], ["f-first", fill.first_name], ["f-mobile", fill.mobile_no], ["f-email", fill.email]].forEach(([id, v]) => { const i = document.getElementById(id); if (i && v) i.value = v; });
				const seg = document.getElementById("f-segment");
				if (seg && fill.segment && [...seg.options].some((o) => o.value === fill.segment)) seg.value = fill.segment;
				const src = document.getElementById("f-source");
				if (src && [...src.options].some((o) => o.value === fill.source)) src.value = fill.source;
				const ng = document.getElementById("f-nogst");
				if (ng) ng.checked = !!fill.no_gstin;
				const sg = document.getElementById("f-org-sg");
				if (sg) sg.innerHTML = "";
				const note = document.getElementById("f-org-note");
				if (note) { note.hidden = false; note.textContent = `✅ ${t("ex_filled")}: ${r.customer_name}${r.gstin ? " · GSTIN " + r.gstin : ""}${r.salesperson ? " · " + t("ex_sales") + " " + r.salesperson : ""}`; }
				toast(t("ex_filled"));
				runCheck();
				return;
			}
			if (act === "hr-r2") { HR.candName = el.dataset.name; HR.r2 = null; return go("r2_interview"); }
			if (act === "r2-rate") { const e = r2Entry(); e[el.dataset.k] = Number(el.dataset.n); el.parentElement.querySelectorAll(".sk-chip").forEach((c) => c.classList.toggle("on", c === el)); return; }
			if (act === "r2-tag") { const e = r2Entry(); const tag = el.dataset.tag; e.tags = e.tags.includes(tag) ? e.tags.filter((x) => x !== tag) : [...e.tags, tag]; el.classList.toggle("on"); return; }
			if (act === "r2-own") {
				const q = val("r2-ownq"); if (!q) return toast(t("r2_add_own"), true);
				HR.r2.questions.splice(HR.r2.i + 1, 0, { q, mr: "", why: "", kind: "own" }); document.getElementById("r2-ownq").value = ""; toast("➕ " + t("r2_own")); return;
			}
			if (act === "r2-next" || act === "r2-skip" || act === "r2-back") {
				if (act === "r2-next") { const e = r2Entry(); el.disabled = true; await call("hiring_r2_save", { interview: HR.r2.interview, entry: JSON.stringify(e) }, true); }
				HR.r2.i += act === "r2-back" ? -1 : 1; if (HR.r2.i < 0) HR.r2.i = 0;
				return renderRound2Interview();
			}
			if (act === "r2-feel") { HR.r2.feel = Number(el.dataset.n); root.querySelectorAll("[data-act=r2-feel]").forEach((b) => b.classList.toggle("ok", b === el)); return; }
			if (act === "r2-finish") {
				if (!HR.r2.feel) return toast(t("r2_feel"), true);
				el.disabled = true;
				const r = await call("hiring_r2_finish", { interview: HR.r2.interview, feel: HR.r2.feel, decision: el.dataset.d, note: val("r2-final-note") }, true);
				toast(`${t("hr_status")}: ${r.status}${r.combined ? ` · ${t("r2_combined")} ${r.combined}` : ""}`);
				if (r.message && r.message.wa_link) window.open(r.message.wa_link, "_blank");
				HR.r2 = null; HR.cand = null;
				return go("hiring_cand");
			}
			if (act === "hr-open") { HR.candName = el.dataset.name; HR.iv = null; return go("hiring_cand"); }
			if (act === "hr-interview") { HR.candName = el.dataset.name; HR.cand = null; HR.iv = null; return go("interview"); }
			if (act === "hr-add") {
				if (!mustFill([["hr-name", t("cust_name")], ["hr-mobile", t("mobile"), val("hr-mobile").replace(/\D/g, "").length >= 10]])) return;
				el.disabled = true;
				const r = await call("hiring_add_candidate", { applicant_name: val("hr-name"), mobile: val("hr-mobile"), job: val("hr-job"), city: val("hr-city"), language: val("hr-lang"), resume: await photoUrl("hr-resume"), note: val("hr-note") }, true);
				toast(`${t("hr_added")}: ${r.applicant_name}`);
				HR.candName = r.name; HR.iv = null;
				return go("hiring_cand");
			}
			if (act === "hr-decide") {
				el.disabled = true;
				const r = await call("hiring_decide", { name: el.dataset.name, action: el.dataset.action }, true);
				toast(`${t("hr_status")}: ${r.status}`);
				if (r.message && r.message.wa_link) window.open(r.message.wa_link, "_blank");
				return go(state.view);
			}
			if (act === "hr-msg") {
				const m = await call("hiring_message", { name: el.dataset.name, key: el.dataset.key });
				const out = document.getElementById("hr-msg-out");
				if (out) out.innerHTML = `<pre class="sk-note" style="white-space:pre-wrap">${esc(m.text)}</pre>${m.wa_link ? `<a class="sk-btn go wide" href="${esc(m.wa_link)}" target="_blank">💬 ${t("hr_open_wa")}</a>` : ""}`;
				return;
			}
			if (act === "hr-book") {
				const [date, time] = (val("hr-slot") || "|").split("|");
				if (!date) return toast(t("hr_no_slot"), true);
				el.disabled = true;
				const r = await call("hiring_book", { applicant: el.dataset.name, round_type: el.dataset.round, date, time }, true);
				toast(`${t("hr_booked")} ${r.date} ${r.time}`);
				const out = document.getElementById("hr-msg-out");
				if (out && r.message) out.innerHTML = `<pre class="sk-note" style="white-space:pre-wrap">${esc(r.message.text)}</pre>${r.message.wa_link ? `<a class="sk-btn go wide" href="${esc(r.message.wa_link)}" target="_blank">💬 ${t("hr_open_wa")}</a>` : ""}`;
				return;
			}
			if (act === "wi-upload") {
				const url = await photoUrl("wi-file");
				if (!url) return toast(t("hr_workindia_file"), true);
				el.disabled = true;
				const r = await call("hiring_upload_workindia", { file_url: url, job: val("wi-job") }, true);
				document.getElementById("wi-out").innerHTML = `<p class="sk-note">✅ ${r.made} ${t("hr_wi_made")} · ${r.skipped} ${t("hr_wi_skipped")}</p><ul class="sk-list">${(r.first || []).map((c) => `<li class="sk-item"><div><div class="sk-item-title">${esc(c.applicant_name)}</div><div class="sk-item-meta">${esc(c.mobile)}</div></div>${c.message && c.message.wa_link ? `<a class="sk-chip" href="${esc(c.message.wa_link)}" target="_blank">💬 ${t("hr_send_wa")}</a>` : ""}</li>`).join("")}</ul>`;
				el.disabled = false;
				return;
			}
			if (act === "bc-send") {
				const out = document.getElementById("bc-out");
				const args = { mobile: val("bc-mobile"), text: val("bc-text") };
				if (el.dataset.media) { args.media_kind = el.dataset.media; args.media_url = "/private/files/test." + (el.dataset.media === "image" ? "jpg" : "ogg"); }
				const r = await call("hiring_bot_console", args, true);
				out.textContent += `\n📥 ${args.text || args.media_kind}\n` + r.replies.map((x) => "🤖 " + x).join("\n") + "\n";
				document.getElementById("bc-text").value = "";
				return;
			}
			if (act === "iv-lang") { HR.ivLang = el.dataset.lang; root.querySelectorAll("[data-act=iv-lang]").forEach((b) => b.classList.toggle("ok", b === el)); return; }
			if (act === "iv-hear-consent") {
				const txt = (document.getElementById("iv-consent-text") || {}).textContent || "";
				if (!window.speechSynthesis) return toast(t("mic_unsupported"), true);
				const u = new SpeechSynthesisUtterance(txt); u.lang = ivLangCode(HR.ivLang); u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u);
				return;
			}
			if (act === "iv-agree") {
				const adult = document.getElementById("iv-adult"), tick = document.getElementById("iv-agree-tick"), st = document.getElementById("iv-agree-status");
				if (!adult.checked || !tick.checked) { toast(KIOSK_TEXT.adult[HR.ivLang] + " · " + KIOSK_TEXT.agree[HR.ivLang], true); return; }
				if (!el.dataset.listening) {
					el.dataset.listening = "1"; el.classList.add("on"); st.textContent = "🔴 …";
					let heard = "";
					ivListen(null, { video: false, maxSec: 8, onText: (s) => { heard = s; } });
					await new Promise((ok) => setTimeout(ok, 6000));
					ivStop(null);
					const agreed = /agree|मान्य|सहमत|\bho\b|हो|हाँ|yes/i.test(heard);
					st.textContent = agreed ? "✅ " + heard : "🎤 " + (heard || "…");
					el.classList.remove("on"); delete el.dataset.listening;
					if (!agreed) { toast(KIOSK_TEXT.say_agree[HR.ivLang], true); return; }
					el.disabled = true;
					const consentUrl = await ivVoiceUrl();
					const r = await call("hiring_start", { applicant: HR.candName, language: HR.ivLang || "Marathi", consent: 1, adult: 1, spoken: heard.slice(0, 80), consent_url: consentUrl }, true);
					HR.iv = { interview: r.interview, questions: r.questions, i: 0, lang: r.language, answers: {}, steps: null, office_phone: r.office_phone };
					await renderInterview();
					const b = root.querySelector("[data-act=iv-hear]"); if (b) b.click();
				}
				return;
			}
			if (act === "iv-unlock") {
				try { await call("hiring_lock_check", { pin: val("iv-pin") }, true); } catch (e) { toast(e.message, true); return; }
				document.body.classList.remove("sk-kiosk"); HR.iv = null; HR.cand = null;
				return go("hiring_cand");
			}
			if (act === "iv-hear" || act === "iv-repeat") {
				const txt = (document.getElementById("iv-qtext") || {}).textContent || "";
				if (!window.speechSynthesis) return toast(t("mic_unsupported"), true);
				const u = new SpeechSynthesisUtterance(txt); u.lang = ivLangCode(HR.iv.lang); u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u);
				return;
			}
			if (act === "iv-mic") return ivListen(el);
			if (act === "iv-steps") { HR.iv.steps = Number(el.dataset.n); root.querySelectorAll("[data-act=iv-steps]").forEach((b) => b.classList.toggle("on", b === el)); return; }
			if (act === "iv-next" || act === "iv-skip") {
				const q = HR.iv.questions[HR.iv.i];
				ivStop(document.getElementById("iv-mic"));
				if (ivAudio) await new Promise((ok) => setTimeout(ok, 400));
				if (act === "iv-next") {
					el.disabled = true;
					const text = val("iv-ans");
					HR.iv.answers[q.code] = text;
					const m = ivMeasures(); ivMeta = null;
					const fileUrl = await ivVoiceUrl();
					await call("hiring_answer", { interview: HR.iv.interview, code: q.code, text, voice: ivVideo ? null : fileUrl, video: ivVideo ? fileUrl : null, measures: m ? JSON.stringify(m) : null,
						photo: q.is_test ? await photoUrl("iv-photo") : null, language: HR.iv.lang, steps_right: q.code === "C5" ? HR.iv.steps : null }, true);
				}
				HR.iv.i += 1; HR.iv.steps = null;
				await renderInterview();
				const b = root.querySelector("[data-act=iv-hear]"); if (b) b.click();
				return;
			}
			if (act === "iv-finish") {
				el.disabled = true;
				await call("hiring_finish", { interview: HR.iv.interview, note: val("iv-note") }, true);
				return kioskEnd();  // R10: the tablet locks itself; the office person's PIN opens it again
			}
			if (act === "save-lead") {
				// SK 28-Oct mandatory gate: real name (not "Enquiry"), company, mobile, source and segment before it is saved
				if (!mustFill([["f-first", t("cust_name"), !/^\s*(enquiry|inquiry|enq|lead|customer|sir|madam)?\s*$/i.test(val("f-first"))],
					["f-mobile", t("mobile"), val("f-mobile").replace(/\D/g, "").length >= 10], ["f-source", t("source")], ["f-segment", t("segment")]])) return;
				el.disabled = true;
				S.leadArgs = { first_name: val("f-first"), organization: val("f-org"), mobile_no: val("f-mobile"),
					email: val("f-email"), source: val("f-source"), segment: val("f-segment"), requirement: val("f-req"), photo: cardUrl, product: val("f-product"),
					no_gstin: document.getElementById("f-nogst") && document.getElementById("f-nogst").checked ? 1 : 0, customer: S.leadCustomer || "" };
				S.dblFor = "new_lead"; // SK 21-Nov: a "same customer" stop offers "New requirement for this customer" / "Real duplicate"
				let name;
				try { name = await call("new_lead", S.leadArgs, true); } finally { S.dblFor = null; el.disabled = false; }
				return leadDone(name);
			}
			if (act === "lead-new-req") { // the pop-up's "New requirement for this customer"
				el.disabled = true;
				const name = await call("new_lead", { ...S.leadArgs, new_requirement: 1 }, true);
				closeSheet();
				return leadDone(name);
			}
			if (act === "lesson-done") {
				const n = Number(el.dataset.n || 0);
				const answers = [];
				for (let i = 0; i < n; i++) { const c = root.querySelector(`[data-q="${i}"].on`); answers.push(c ? c.dataset.choice : ""); }
				const r = await call("training_done", { lesson: el.dataset.lesson, answers: JSON.stringify(answers) }, true);
				if (!r.passed) { toast(`${r.score} / ${r.questions} · ${t("try_again")}`, true); return; }
				toast(`✅ ${t("passed")}${r.questions ? ` ${r.score} / ${r.questions}` : ""}`);
				return go("training");
			}
			if (act === "save-report") {
				el.disabled = true;
				await call("send_day_report", { work_done: val("f-done"), problems: val("f-prob"), plan_tomorrow: val("f-plan"), photo: await photoUrl() }, true);
				if (state.home) state.home.day_report_sent = true;
				toast(t("report_sent"));
				return go("day_report");
			}
			if (act === "save-review") {
				const rep = el.dataset.report;
				const chip = root.querySelector(`[data-rate="${rep}"].on`);
				await call("review_day_report", { report: rep, rating: chip ? chip.dataset.rating : null, comment: val("c-" + rep) }, true);
				toast(t("saved"));
				return;
			}
		} catch (e) {
			// SK 16-Nov (Swati, revise quote): the server's refusal is shown in both languages and the screen stays alive:
			// every button we had put on hold is released, so nothing needs a restart
			el.disabled = false;
			root.querySelectorAll(".sk-busy, .sk-sheet button[disabled], .sk-sheet-wrap button[disabled]").forEach((b) => { b.classList.remove("sk-busy"); b.disabled = false; });
			const msg = (e && e.message) || t("rp_unreadable");
			toast(e && e.locked ? msg : `${t("err_hint")}: ${msg}`, true);
		}
	});

	function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ""; }
	// SK 28-Oct mandatory gate: [id, label, ok?] pairs; every empty (or not ok) field turns red and nothing is sent
	function mustFill(pairs) {
		const miss = pairs.filter(([id, , ok]) => ok === undefined ? !val(id) : !ok);
		root.querySelectorAll(".sk-missing").forEach((x) => x.classList.remove("sk-missing"));
		miss.forEach(([id]) => { const el = document.getElementById(id); if (el) (el.closest(".sk-field") || el).classList.add("sk-missing"); });
		if (!miss.length) return true;
		toast(`${t("g_fill")}: ${miss.map(([, label]) => label).join(", ")}`, true);
		const first = document.getElementById(miss[0][0]);
		if (first) first.focus();
		return false;
	}
	const GST_STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
		"Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
		"Karnataka", "Kerala", "Ladakh", "Lakshadweep Islands", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
		"Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];


	// SK 4-Nov rebuild (Phase 0): dropdown choices come from ERPNext (Customize Form / masters) and each module's Old / New
	// path from SK Path Switch, read once at start. The fixed lists in this file are only the fall-back if that read fails.
	const CONFIG = { options: {}, paths: {} };
	const opts = (key, fallback) => (CONFIG.options[key] && CONFIG.options[key].length ? CONFIG.options[key] : fallback);
	const newPath = (module) => CONFIG.paths[module] === "New";
	async function loadConfig() {
		try { Object.assign(CONFIG, (await call("app_config", null, false, true)) || {}); } catch (e) { /* old lists stay */ }
	}

	// ---------- App lock (point 20, SK 26-Oct): face / finger only after set-up, locks after 30 min without use ----------
	const b64u = {
		dec: (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0)),
		enc: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
	};
	const canFace = async () => {
		try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
	};
	let lockInfo = null, lastTouch = Date.now(), lockHit = false, faceFailedHere = false;
	["touchstart", "click", "keydown", "scroll"].forEach((ev) => document.addEventListener(ev, () => { lastTouch = Date.now(); }, { passive: true, capture: true }));
	async function faceUnlock() {
		const o = await call("face_options", { purpose: "unlock" }, true);
		const cred = await navigator.credentials.get({ publicKey: { challenge: b64u.dec(o.challenge), rpId: o.rpId, timeout: o.timeout,
			userVerification: "required", allowCredentials: o.allowCredentials.map((c) => ({ type: "public-key", id: b64u.dec(c.id) })) } });
		rememberFace(b64u.enc(cred.rawId));
		return call("face_unlock", { credential: { id: cred.id, rawId: b64u.enc(cred.rawId), type: cred.type, response: {
			clientDataJSON: b64u.enc(cred.response.clientDataJSON), authenticatorData: b64u.enc(cred.response.authenticatorData),
			signature: b64u.enc(cred.response.signature) } } }, true);
	}
	async function faceSetup() {
		const o = await call("face_options", { purpose: "setup" }, true);
		const cred = await navigator.credentials.create({ publicKey: { ...o, challenge: b64u.dec(o.challenge),
			user: { ...o.user, id: b64u.dec(o.user.id) }, excludeCredentials: (o.excludeCredentials || []).map((c) => ({ type: "public-key", id: b64u.dec(c.id) })) } });
		const r = await call("face_setup", { credential: { id: cred.id, rawId: b64u.enc(cred.rawId), type: cred.type, response: {
			clientDataJSON: b64u.enc(cred.response.clientDataJSON), attestationObject: b64u.enc(cred.response.attestationObject) } } }, true);
		rememberFace(b64u.enc(cred.rawId));
		return r;
	}
	// SK 28-Oct (Rev 1 point 1): the login screen offers "Login with fingerprint / face" for the keys linked on this phone
	function rememberFace(id) {
		try {
			const f = JSON.parse(localStorage.getItem("sk_face") || "{}");
			const ids = (f.ids || []).filter((x) => x !== id);
			localStorage.setItem("sk_face", JSON.stringify({ ids: [id, ...ids].slice(0, 3), name: (state.home && state.home.full_name) || f.name || "" }));
		} catch (e) { /* private mode */ }
	}
	function hasLocalFace() {
		try { return (JSON.parse(localStorage.getItem("sk_face") || "{}").ids || []).length > 0; } catch (e) { return false; }
	}
	function hideLock() {
		const el = document.getElementById("sk-lock");
		if (el) el.remove();
		lastTouch = Date.now();
	}
	// the lock covers the screen; what was typed or photographed under it stays (point 20: work kept as a draft)
	async function showLock(info) {
		if (state.viewAs) return;
		lockInfo = info || await fetch("/api/method/sk_app.api.lock_status", { headers: { Accept: "application/json" }, credentials: "same-origin" })
			.then((r) => r.json()).then((d) => d.message).catch(() => lockInfo);
		if (!lockInfo) return;
		let el = document.getElementById("sk-lock");
		if (!el) { el = document.createElement("div"); el.id = "sk-lock"; el.className = "sk-lock"; document.body.appendChild(el); }
		// SK 28-Oct: the fingerprint / face button is always shown when the phone has a fingerprint / face lock, with
		// the PIN under it. Not set up yet: the button says so and the PIN opens the app once, then set-up follows.
		// SK 29-Oct (PC): a key made on the phone is not on the PC, so Windows opened its passkey box ("Use a phone or
		// tablet"). The button opens the finger / face check only on a device that has its own key; a PC without one
		// shows no button, and a short help says what to do.
		const pc = !window.matchMedia("(pointer: coarse)").matches;
		const localKey = hasLocalFace();
		const phoneCan = await canFace() && (!pc || localKey);
		const face = phoneCan && lockInfo.has_key;
		el.innerHTML = `<div class="sk-lock-nav"><button class="sk-back" data-lock="back" title="${t("nav_back")}">‹</button>
			<button class="sk-back" data-lock="fwd" title="${t("nav_fwd")}">›</button></div>
			<div class="sk-lock-box"><img class="sk-lock-logo sk-brand-logo" src="/assets/sk_app/images/sk_logo.png" alt="SK Tech">
			<h2>🔒 ${t("lk_locked")}</h2><p class="sk-lock-name">${esc(lockInfo.name || "")}</p>
			${phoneCan ? `<button class="sk-btn go wide sk-face-btn" data-lock="${face ? "face" : "noface"}">👆 🙂 ${t(face ? "lk_open_face" : "lk_face_first")}</button>
				<p class="sk-login-or">${t("lk_or_pin")}</p>` : ""}
			<label class="sk-field"><span>${t("lk_pin")}</span><input id="lk-pin" class="sk-pin-big" type="password" inputmode="numeric" autocomplete="current-password"></label>
			<button class="sk-btn go wide" data-lock="pin">${t("lk_open")}</button>
			<p class="sk-lock-msg" id="lk-msg"></p>
			<!-- SK 29-Oct: one "Forgot PIN?" link opens the choices, instead of three Forgot PIN buttons -->
			<details class="sk-forgot"><summary class="sk-link-btn">${t("lk_forgot")}</summary>
			${lockInfo.email_code ? `<button class="sk-btn wide" data-lock="mailcode">📧 ${t("lk_f_mail")}</button>
				<div id="lk-code-box" hidden><label class="sk-field"><span>${t("lk_mail_code")}</span><input id="lk-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label>
				<button class="sk-btn ok wide" data-lock="mailopen">${t("lk_open")}</button></div>` : ""}
			<button class="sk-btn wide" data-lock="forgot">🔑 ${t("lk_f_ceo")}</button><button class="sk-btn wide" data-lock="relogin">↩ ${t("lk_f_relogin")}</button>
			<p class="sk-note">${t("lk_ask_ceo")}</p></details>
			<details class="sk-forgot sk-face-help"><summary class="sk-link-btn">❓ ${t("lk_help")}</summary><p class="sk-note">${t(pc ? "lk_help_pc" : "lk_help_phone")}</p></details></div>`;
		if (face && !lockInfo.usePin) setTimeout(() => el.querySelector("[data-lock=face]") && el.querySelector("[data-lock=face]").click(), 300);
	}
	const unlockWaiters = [];
	function waitUnlock() { return new Promise((ok) => unlockWaiters.push(ok)); }
	async function afterUnlock(st) {
		lockInfo = { ...st, usePin: false };
		hideLock();
		unlockWaiters.splice(0).forEach((ok) => ok());
		if (!state.home) await start();
		else if (lockHit) go(state.view); // a screen that could not load while locked opens now (typed forms are left as they are)
		lockHit = false;
		if ((!st.has_key || faceFailedHere) && !faceSkipped() && window.matchMedia("(pointer: coarse)").matches && await canFace()) faceSetupSheet();
		faceFailedHere = false;
		setTimeout(askPending, 800);
	}
	function faceSetupSheet() {
		sheet(`<h3 class="sk-h">🙂 ${t("lk_setup")}</h3><p class="sk-note">${t("lk_setup_why")}</p>
			<button class="sk-btn go wide" data-act="face-setup">👆 ${t("lk_setup_now")}</button>
			<button class="sk-btn wide" data-act="face-skip">${t("lk_setup_skip")}</button>`);
	}
	// SK 29-Oct (PC): "Not now" keeps the PIN on this device and does not ask again for 30 days
	function faceSkipped() {
		try { return Date.now() - Number(localStorage.getItem("sk_face_skip") || 0) < 30 * 24 * 3600 * 1000; } catch (e) { return false; }
	}
	document.addEventListener("click", async (ev) => {
		const b = ev.target.closest("[data-lock]");
		if (!b) return;
		const msg = document.getElementById("lk-msg");
		b.disabled = true;
		try {
			if (b.dataset.lock === "relogin") {
				await fetch("/api/method/logout", { method: "POST", credentials: "same-origin", headers: { "X-Frappe-CSRF-Token": CSRF } }).catch(() => {});
				return location.reload();
			}
			// SK 29-Oct: Back / Forward on the lock screen too; the app opens on that screen after unlock
			if (b.dataset.lock === "back" || b.dataset.lock === "fwd") {
				lockHit = true;
				b.disabled = false;
				return b.dataset.lock === "back" ? history.back() : history.forward();
			}
			if (b.dataset.lock === "usepin") { lockInfo.usePin = true; return showLock(lockInfo); }
			// SK 29-Oct: forgot PIN on the lock screen → code by e-mail opens the app; then a new PIN without the old one
			if (b.dataset.lock === "mailcode") {
				await call("lock_email_code", {}, true);
				const box = document.getElementById("lk-code-box");
				if (box) { box.hidden = false; document.getElementById("lk-code").focus(); }
				if (msg) msg.textContent = t("lk_mail_sent");
				b.disabled = false;
				return;
			}
			if (b.dataset.lock === "mailopen") {
				const st = await call("lock_email_verify", { code: (document.getElementById("lk-code") || {}).value || "" }, true);
				if (state.home) state.home.must_set_pin = state.home.pin_free = true;
				await afterUnlock(st);
				if (state.home) renderSetPin();
				return;
			}
			if (b.dataset.lock === "forgot") {
				const r = await fetch("/api/method/sk_app.api.forgot_pin_me", { method: "POST", credentials: "same-origin", headers: { "X-Frappe-CSRF-Token": CSRF, Accept: "application/json" } });
				if (msg) msg.textContent = r.ok ? t("fp_sent") : r.status === 429 ? t("fp_wait") : t("fp_fail");
				b.disabled = false;
				return;
			}
			if (b.dataset.lock === "noface") { if (msg) msg.textContent = t("lk_face_first_help"); const p = document.getElementById("lk-pin"); if (p) p.focus(); b.disabled = false; return; }
			if (b.dataset.lock === "face") await afterUnlock(await faceUnlock());
			else await afterUnlock(await call("unlock_pin", { pin: (document.getElementById("lk-pin") || {}).value || "" }, true));
		} catch (e) {
			if (msg) msg.textContent = e.name === "NotAllowedError" ? t("lk_cancelled") : e.message;
			// SK 28-Oct (Swati): no key on this phone or the face check failed: the PIN box comes up by itself
			if (b.dataset.lock === "face") faceFailedHere = true;
			if (b.dataset.lock === "face" && lockInfo && msg) msg.textContent = (e.name === "NotAllowedError" ? t("lk_cancelled") + " " : "") + t("lk_no_key");
			if (/log in again/i.test(e.message)) setTimeout(() => location.reload(), 1500);
		}
		b.disabled = false;
	});
	document.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && ev.target.id === "lk-pin") document.querySelector("[data-lock=pin]").click(); });
	// no touch for the lock time: lock (the server also locks by itself after that time)
	setInterval(() => {
		if (!lockInfo || !lockInfo.minutes || document.getElementById("sk-lock") || state.viewAs) return;
		if (Date.now() - lastTouch > lockInfo.minutes * 60 * 1000) call("lock_now", {}, true).catch(() => {}).finally(() => showLock());
	}, 20 * 1000);
	// every time the app is opened (not a reload of the open app): locked, unless the person has just logged in
	async function lockAtOpen() {
		const st = await fetch("/api/method/sk_app.api.lock_status", { headers: { Accept: "application/json" }, credentials: "same-origin" })
			.then((r) => r.json()).then((d) => d.message).catch(() => null);
		if (!st || !st.minutes) return false;
		lockInfo = st;
		let opened = false;
		try { opened = !!sessionStorage.getItem("sk_open"); sessionStorage.setItem("sk_open", "1"); } catch (e) { /* private mode */ }
		if (!opened && !st.locked && !st.just_unlocked) {
			await call("lock_now", {}, true).catch(() => {});
			st.locked = true;
		}
		if (st.locked) { showLock(st); return true; }
		if (!st.has_key && await canFace()) setTimeout(faceSetupSheet, 1500);
		return false;
	}

	// SK 8-Dec: a mail / desk link /sk?open=CRM%20Deal&name=... opens that lead or deal inside SK App (never /crm or /app)
	function openFromLink() {
		try {
			const q = new URLSearchParams(location.search);
			const dt = q.get("open"), nm = q.get("name");
			history.replaceState({ sk: "home", idx: 0 }, "", location.pathname);
			if ((dt === "CRM Lead" || dt === "CRM Deal") && nm) { current = { doctype: dt, name: nm }; go("detail"); }
		} catch (e) { /* old browser */ }
	}
	async function start() {
		try {
			const config = loadConfig();
			state.home = await call("home");
			if (!state.home) throw new Error(t("rp_unreadable") + " (home)");
			await config;
			state.lang = state.home.language || "English";
			state.card = state.home.card;
			renderHome();
			openFromLink();
			inAppBrowserBanner();
			helpButton();
			restoreDraft().catch(() => {});
			setTimeout(askPending, 800);
			if (!RO() && (!state.card || Date.now() - new Date(state.card.slot_start.replace(" ", "T")).getTime() > 60 * 60 * 1000)) {  // SK 8-Dec: no guide cards for a view-only login
				state.card = await call("next_card", {}, true);
				if (state.view === "home") renderHome();
			}
		} catch (e) {
			// SK 2-Nov: never only a blank error: the reason, Try again, and Log in again
			state.home = null;
			root.innerHTML = `<div class="sk-loading">${esc(e.message)}<p class="sk-gap"><button class="sk-btn go" id="sk-retry">↻ ${t("rp_retry")}</button>
				<a class="sk-btn" href="/login?redirect-to=/sk">↩ ${t("lk_f_relogin")}</a></p></div>`;
			const r = document.getElementById("sk-retry");
			if (r) r.onclick = () => location.reload();
		}
	}

	// back from the phone's call / WhatsApp / email app: ask what happened and log it in CRM
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) askPending();
	});

	function beep() {
		try {
			const ctx = new (window.AudioContext || window.webkitAudioContext)();
			const o = ctx.createOscillator();
			o.frequency.value = 880;
			o.connect(ctx.destination);
			o.start();
			o.stop(ctx.currentTime + 0.4);
		} catch (e) { /* no sound on this phone */ }
	}

	// check every minute while the app is open (and at once when it comes back to the screen):
	// a new drawing from the AI / design alerts straight away, not at the next hourly card
	async function poll() {
		if (document.hidden || !state.home) return;
		try {
			const h = await call("home", null, false, true);
			if (!h || !state.home) return; // Home never loaded: the Try again screen stays
			if (reloadIfNew(h)) return;
			const known = new Set((state.home.new_files || []).map((f) => f.name));
			const fresh = (h.new_files || []).filter((f) => !known.has(f.name));
			const newCard = h.card && (!state.card || h.card.name !== state.card.name);
			state.home = h;
			if (newCard) state.card = h.card;
			if (fresh.length) {
				if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
				beep();
				toast(`📐 ${t("new_drawing")}: ${fresh[0].title}`);
			} else if (newCard && navigator.vibrate) navigator.vibrate(200);
			// reminders whose time has come: buzz and beep once each, and show them on Home
			const alerted = store.get("sk_rem_alerted") || {};
			const ring = dueNow().filter((r) => !alerted[r.name + r.at]);
			ring.forEach((r) => { alerted[r.name + r.at] = 1; });
			if (ring.length) {
				store.set("sk_rem_alerted", alerted);
				if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
				beep();
				toast(`⏰ ${ring[0].title}`);
			}
			if ((fresh.length || newCard || ring.length) && state.view === "home") renderHome();
		} catch (e) { /* offline: try again later */ }
	}
	setInterval(poll, 60 * 1000);
	document.addEventListener("visibilitychange", () => { if (!document.hidden && !pending) poll(); });

	lockAtOpen().then((locked) => (locked ? null : start())).then(() => setTimeout(poll, 3000));
})();
