"use strict";

/*
  Corrections Intelligence Workbench
  Fictional training cases for North River Center.

  This file uses the existing cases.js, script.js and HTML pages.
  Source numbers 1–6 retain their original positions in each file.
  Source 7 adds a new record to each investigation.
*/

const packets = {};
const intakeFiles = {};

function intakeCase(key, info, people, rows, exhibit) {
  intakeFiles[key] = { people, exhibit };

  CASES[key] = {
    ...info,
    docs: rows.map(row => [
      row[1],                          // Document title
      row[2],                          // Event time
      row[3],                          // Filing time
      row[4],                          // Author or originating office
      row[5],                          // People and items on the link chart
      "Training copy supplied by " + row[4] + ".",
      row[7],                          // What the record supports
      row[8],                          // Limits of the record
      row[9]                           // Earlier source numbers cited
    ])
  };

  packets[key] = rows.map(row => [
    row[0],                            // Record type
    row[4],                            // Origin
    row[6]                             // Full text available to the analyst
  ]);
}

/* CASE: THE COMMISSARY PAYMENT */

intakeCase("payment", {
  name: "The commissary payment",
  type: "Financial intelligence",
  owner: "Lt. Nia Bell",
  recipient: "Lt. Nia Bell, housing supervisor",
  due: "13 Nov · 14:00",

  background:
    "Inmate Elias Vela asked to speak privately after an $80 transfer. By the next watch briefing, the amount had become $160. The referral names the inmate who owns the receiving account, but nobody has interviewed him. Lt. Bell needs to know what she can accurately tell the afternoon watch.",

  task:
    "How much money changed hands? What evidence supports Vela’s report that he felt pressured, and does any source identify who made the demand?",

  deliver:
    "Brief Bell separately on the payment and the reported pressure. Cite the original source for each judgment and identify one question the current file cannot answer.",

  theories: [
    "The two receipts document two separate payments.",
    "The receipts show opposite sides of one payment. Its purpose is a separate question."
  ],

  gaps: [
    "Do the two receipts carry different journal numbers?",
    "Who heard a demand directly, and who learned about it afterward?"
  ]
}, [
  [
    "Elias Vela",
    "Inmate · reporting party",
    "Vela requested the private interview. The payer copy identifies his account. He can describe the conversation and his own decision to send money, but he did not see who used the receiving account."
  ],
  [
    "Damon Pike",
    "Inmate · witness",
    "Pike sat with Vela after dinner. He describes what he saw that evening and distinguishes it from what he heard around the unit the following morning."
  ],
  [
    "Micah Doran",
    "Inmate · registered account holder",
    "The account directory lists Doran as the holder of Account B. The packet contains no interview with Doran and no record identifying who was at the receiving terminal."
  ]
], [
  [
    "Interview", "Intake interview",
    "12 Nov 18:35", "12 Nov 19:05", "Officer Ada Finch",
    "Elias Vela;Referral desk",
    `Finch: Tell me what you personally remember.
Vela: I sent eighty once. I was told there was a balance I needed to settle. I thought saying no was going to cause trouble for me.
Finch: Did you see who used the receiving account?
Vela: No. I recognized the account name on my screen. I never saw who was on the other end.
Interview note: Finch did not show Vela a receipt during this interview.`,
    "Vela recalls one $80 payment and says he felt pressured.",
    "Firsthand account of Vela’s experience. It does not identify the speaker or account operator.",
    []
  ],
  [
    "Ledger", "Posted ledger",
    "12 Nov 17:42", "13 Nov 08:10", "Finance desk",
    "Elias Vela;Account B;Journal 41",
    `Search scope: posted transfers from Vela’s account on 12 November.
17:42 | Journal 41 | Vela | debit $80.00
17:42 | Journal 41 | Account B | credit $80.00
Control total: one journal, two accounting lines. No second posted debit appears in the export. Pending items and previous dates are excluded.`,
    "One journal contains an $80 debit and a matching credit.",
    "The ledger documents the posting. It does not explain why Vela sent the money.",
    []
  ],
  [
    "Memo", "Morning handover",
    "13 Nov 06:45", "13 Nov 07:00", "Watch desk",
    "Journal 41;Referral desk",
    `Turnover entry: Two $80 confirmations attached. Entered total: $160. Vela reports being pressured.
Attachments: payment sent, payer copy; payment received, recipient copy.
Author’s note: I entered the total from the two images in the referral. I did not interview Vela or search the ledger.`,
    "Watch staff added the amounts displayed on both receipt copies.",
    "The allegation came from intake. The total was the watch author’s calculation.",
    [1]
  ],
  [
    "Ledger", "Receipt reconciliation",
    "13 Nov 09:20", "13 Nov 09:40", "Finance reviewer Ren Shaw",
    "Journal 41;Account B",
    `Payer image: sent $80 / 17:42 / journal 41.
Recipient image: received $80 / 17:42 / journal 41.
Both images match opposite sides of one posting. Neither shows another journal number. The review did not cover other dates or informal exchanges.`,
    "Both receipts match Journal 41.",
    "This review reconciles the receipts using the same posting as the ledger.",
    [2, 3]
  ],
  [
    "Interview", "Separate witness interview",
    "12 Nov 18:10", "13 Nov 10:25", "Officer Lena Ward",
    "Damon Pike;Elias Vela;Referral desk",
    `Pike: Vela stayed at the table after dinner. His hands were shaking. I offered to get somebody and he said no.
Ward: Did you hear anyone demand money?
Pike: No. I heard about eighty dollars this morning when people were talking about the turnover. I didn’t know an amount last night.`,
    "Pike personally observed Vela after dinner. He learned the amount the next day.",
    "Pike independently describes Vela’s behavior. He did not witness a demand.",
    [3]
  ],
  [
    "Interview", "Inmate clarification",
    "13 Nov 11:15", "13 Nov 11:35", "Officer Ada Finch",
    "Elias Vela;Account B",
    `Finch: The turnover says two payments. What happened twice?
Vela: Two conversations. One payment. I saw the confirmation on my screen once.
Finch: Had you seen the receiver’s copy before today?
Vela: No. And I can’t say Doran was the one using that account.`,
    "Vela recalls two conversations and one payment.",
    "A second interview with the same person is not a second witness.",
    [1]
  ],
  [
    "Register", "Account directory extract",
    "13 Nov 11:45", "13 Nov 11:52", "Accounts clerk",
    "Micah Doran;Account B",
    `Account B | registered holder: inmate Micah Doran | active on business date 12 Nov.
Fields requested: account label and registered holder.
The directory does not record who was present at a terminal. No login history, reply from Doran, or firsthand identification accompanied this extract.`,
    "Doran is the registered holder of Account B.",
    "Registration alone does not establish use, knowledge or involvement.",
    []
  ]
], [
  2, "Ledger detail", "Journal 41",
  "17:42  /  PAYER DEBIT", "$80.00",
  "17:42  /  RECIPIENT CREDIT", "$80.00",
  "Check the journal number before counting these as separate transactions."
]);

/* CASE: THE OVERNIGHT HANDOFF */

intakeCase("handoff", {
  name: "The overnight handoff",
  type: "Custody records review",
  owner: "Sgt. Jonah Vale",
  recipient: "Sgt. Jonah Vale, morning watch",
  due: "19 Nov · 10:00",

  background:
    "Hospital intake recorded inmate Miles Arden at the counter before a housing roster listed him as present in the unit. A morning notice flagged a 42-minute discrepancy. Sgt. Vale needs to know whether those 42 minutes describe Arden’s whereabouts or the way the paperwork was filed.",

  task:
    "Reconstruct departure, hospital arrival and signed acceptance. What can you establish about the five minutes between arrival and acceptance?",

  deliver:
    "Give Vale the three event times and cite their sources. Explain what the 00:12 entry records and whether anyone personally saw Arden in housing at 23:30.",

  theories: [
    "The 23:30 roster reflects a fresh observation of Arden in housing.",
    "The roster retained an earlier location while transfer records were being processed."
  ],

  gaps: [
    "Does the roster identify anyone who physically counted Arden?",
    "Can any witness account for the whole interval before acceptance?"
  ]
}, [
  [
    "Miles Arden",
    "Inmate · subject of transfer",
    "Arden is listed as reference 8 on ticket 62. He recalls the order of events at hospital intake. His interview is included alongside the administrative records."
  ],
  [
    "Imani Frost",
    "Receiving clerk · arrival witness",
    "Frost saw Arden at the hospital intake counter and entered the arrival time. A different employee signed the acceptance receipt."
  ],
  [
    "Jonah Vale",
    "Sergeant · requesting supervisor",
    "Vale received the morning discrepancy notice. He wants to know which times represent observations and which came from a computer or filing action."
  ]
], [
  [
    "Register", "Departure register",
    "18 Nov 22:48", "18 Nov 22:50", "Transport desk",
    "Miles Arden;Ticket 62",
    `Outbound register: inmate Miles Arden / reference 8 / ticket 62.
Departed 22:48. Releasing officer signed. Entry saved at 22:50.
Receiving signature: separate transfer receipt. No hospital arrival time appears in this book.`,
    "Departure is recorded at 22:48.",
    "The departure book cannot establish when the hospital accepted custody.",
    []
  ],
  [
    "Register", "Hospital arrival",
    "18 Nov 23:16", "18 Nov 23:18", "Imani Frost",
    "Miles Arden;Ticket 62;Imani Frost",
    `23:16 | Arden, reference 8 | party at intake counter. Entry saved at 23:18.
Frost: I wrote the arrival time while the party was at the counter. Another staff member handled the acceptance receipt. I did not sign that box and did not see when it was signed.`,
    "Frost observed Arden’s arrival at 23:16.",
    "Arrival at the counter and signed acceptance are different events.",
    []
  ],
  [
    "Ledger", "Unit roster",
    "18 Nov 23:30", "18 Nov 23:30", "Scheduled roster export",
    "Miles Arden;Unit roster",
    `Snapshot generated 23:30.
Miles Arden / reference 8 / status: present in unit.
Observer name: blank. Last physical sighting: blank.
The export reproduces the location field at run time. No count sheet or edit history accompanies the row.`,
    "The system displayed Arden as present at 23:30.",
    "The row identifies no employee who physically observed Arden in housing.",
    []
  ],
  [
    "Receipt", "Signed receipt",
    "18 Nov 23:21", "19 Nov 00:12", "Records clerk",
    "Miles Arden;Ticket 62;Acceptance receipt",
    `Ticket 62 / reference 8 / inmate Miles Arden.
Receiving signature block: 18 November, 23:21. Receiving employee signed.
Document indexing box: 19 November, 00:12. Records clerk initialed.
The form contains no entries describing the five minutes preceding signature.`,
    "The receiving employee signed at 23:21. Records indexed the form at 00:12.",
    "The signature documents acceptance. It is not a continuous observation log.",
    []
  ],
  [
    "Memo", "Morning exception",
    "19 Nov 06:05", "19 Nov 06:20", "Watch reviewer",
    "Unit roster;Acceptance receipt;Referral desk",
    `Exception: 23:30 unit roster to 00:12 document index = 42 minutes. Please reconcile.
Reviewer: I copied the two displayed times. I had not opened the signed form. I did not see Arden in the unit that night.
Forwarded to Sgt. Jonah Vale for the morning watch.`,
    "The 42 minutes compare the roster snapshot with a filing stamp.",
    "The reviewer did not witness Arden’s location or the transfer.",
    [3, 4]
  ],
  [
    "Memo", "Records follow-up",
    "19 Nov 08:40", "19 Nov 09:05", "Records supervisor",
    "Ticket 62;Acceptance receipt;Referral desk",
    `To: Sgt. Jonah Vale | Subject: Ticket 62
I matched reference 8 across departure, arrival and signed acceptance. The receiving employee signed at 23:21. The 00:12 entry is the filing time.
I requested the roster change history. It has not arrived. At the time of this memo the packet contained no separate account of the five minutes after arrival.`,
    "The ticket identifiers match. Roster edit history remains outstanding.",
    "This memo summarizes earlier documents and predates Arden’s interview.",
    [1, 2, 3, 4]
  ],
  [
    "Interview", "Arden’s account",
    "19 Nov 09:12", "19 Nov 09:24", "Officer Lena Ward",
    "Miles Arden;Imani Frost",
    `Arden: I remember stopping at the counter. The clerk asked my name. Someone signed a paper later.
Ward: Were you looking at a clock? Could you identify who held responsibility the whole time?
Arden: No to both. I remember the order. I couldn’t give you a number of minutes.
Ward recorded the statement without showing Arden the receipt.`,
    "Arden recalls visiting the counter before the paperwork was signed.",
    "His account supports the sequence, not an exact time or continuous custody.",
    []
  ]
], [
  4, "Transfer receipt detail", "Ticket 62",
  "18 NOV  /  ACCEPTANCE", "23:21",
  "19 NOV  /  INDEXED", "00:12",
  "These boxes appear on the same form, but record different events."
]);

/* CASE: THE MISSING RADIO */

intakeCase("radio", {
  name: "The missing radio",
  type: "Equipment accountability",
  owner: "Lt. Amara Holt",
  recipient: "Lt. Amara Holt, operations",
  due: "21 Nov · 11:00",

  background:
    "The morning count flagged a radio assigned to the evening watch. Inmate Jonah Serrin’s name appeared in the loss referral because he delivered towels near the equipment desk at turnover. Lt. Holt wants the last documented location of each radio and an explanation of why Serrin was named.",

  task:
    "Where was each radio last physically identified? Does a source describe Serrin handling either device?",

  deliver:
    "Account separately for units 417 and 471. Tell Holt which serial numbers someone actually read and which were copied from paperwork.",

  theories: [
    "Unit 417 was issued to evening watch and subsequently lost.",
    "A cabinet card was mistaken for a physical serial check at issue."
  ],

  gaps: [
    "Who read a serial number directly from a device?",
    "Does the repair shop have a physical inventory more recent than the pickup receipt?"
  ]
}, [
  [
    "Jonah Serrin",
    "Inmate · laundry detail witness",
    "Serrin delivered twelve towels at turnover. The receiving clerk initialed his laundry slip. His work assignment explains why he was at the counter; the slip records no radio or equipment transfer."
  ],
  [
    "Nell Corin",
    "Equipment clerk · issuing employee",
    "Corin entered the evening issue from a cabinet card. The return clerk used the number stamped on the radio. Their records describe different ways of identifying a device."
  ]
], [
  [
    "Register", "Shift issue book",
    "20 Nov 17:55", "20 Nov 18:02", "Nell Corin",
    "Radio 417;Loan ticket;Nell Corin",
    `17:55 / slot 4 / loan L9 / 417 issued to evening watch.
Corin: I copied 417 from the slot card. I did not turn the device over to read its plate. Inmate Serrin delivered towels around turnover. His name is on the laundry slip, not the equipment loan signature line.`,
    "Corin copied 417 from the slot card.",
    "The issue entry does not establish the serial of the physical radio.",
    []
  ],
  [
    "Receipt", "Return slip",
    "20 Nov 23:40", "20 Nov 23:46", "Return desk",
    "Radio 471;Loan ticket",
    `Ticket L9: one portable radio, battery and clip returned.
Clerk: I read 471 from the metal plate while checking the clip. The accompanying slot card said 417. I recorded both numbers.
The cabinet placement box was not initialed.`,
    "The return clerk personally read 471 from the metal plate.",
    "The slip documents the return, not where the radio was subsequently shelved.",
    []
  ],
  [
    "Register", "Morning cabinet count",
    "21 Nov 06:10", "21 Nov 06:20", "Inventory clerk",
    "Radio 417;Radio 471",
    `Physical count by plate: slot 4 empty; slot 7 contains 471.
No plate ending 417 was found in this cabinet. The exception list flags 417 because the unit has an assigned slot. Offsite repair stock was outside this count.`,
    "471 was physically in slot 7. The clerk did not find 417 in the cabinet.",
    "The count did not cover the repair shop.",
    []
  ],
  [
    "Receipt", "Repair pickup receipt",
    "20 Nov 15:20", "21 Nov 07:05", "Repair contractor",
    "Radio 417;Repair tag M6",
    `Workshop tag M6 / one portable radio / plate ending 417 / speaker fault.
Technician initialed “plate checked at pickup.” Pickup time: 15:20, before evening issue. Site return box: empty. Local copy scanned the next morning. No current shop inventory accompanied the receipt.`,
    "The contractor signed for radio 417 at pickup.",
    "Pickup is the last documented physical check in this record, not proof of present location.",
    []
  ],
  [
    "Memo", "Loss notification",
    "21 Nov 06:40", "21 Nov 06:45", "Duty supervisor",
    "Radio 417;Loan ticket;Jonah Serrin",
    `Preliminary: 417 listed on L9; morning count says missing.
Serrin’s name appears on a delivery slip from turnover. The slip was attached because it identifies one person present near the counter. No employee reported seeing him touch a radio. The repair copy had not yet been received.`,
    "The referral names Serrin because of a separate delivery slip.",
    "Presence near the desk is not evidence of possession.",
    [1, 3]
  ],
  [
    "Interview", "Desk clerk follow-up",
    "21 Nov 08:10", "21 Nov 08:25", "Review officer",
    "Nell Corin;Radio 417;Repair tag M6",
    `Corin: The cabinet cards stayed in place during the repair pickup. I can say where I copied 417 from. I cannot say I saw that plate at issue.
I remember taking the towel slip from Serrin. I did not see him handling equipment.
Review note: A current physical check of M6 was requested at 08:15. No reply is in the packet.`,
    "Corin confirms using the card and receiving Serrin’s towel slip.",
    "She did not personally identify radio 417 at evening issue.",
    [1, 4]
  ],
  [
    "Interview", "Laundry detail statement",
    "21 Nov 08:42", "21 Nov 08:55", "Officer Ada Finch",
    "Jonah Serrin;Nell Corin",
    `Serrin: My job was to take twelve towels to the counter and get the slip signed. Corin signed it. I remember hearing radio traffic, but I couldn’t tell you which radio it came from.
Attached laundry copy: twelve towels delivered; Corin initials; time entered 17:51. No equipment serial or custody field appears on the slip.`,
    "Serrin’s account and the initialed slip support the laundry delivery.",
    "Neither identifies which radio was present.",
    []
  ]
], [
  4, "Repair tag detail", "Workshop tag M6",
  "PLATE CHECKED AT PICKUP", "417",
  "RETURN TO SITE", "Not signed",
  "Compare the plate on this receipt with the number copied from the cabinet card."
]);

/* CASE: THE UNANSWERED REQUEST */

intakeCase("request", {
  name: "The unanswered request",
  type: "Inmate request review",
  owner: "Sgt. Petra Lane",
  recipient: "Sgt. Petra Lane, inmate services",
  due: "26 Nov · 13:30",

  background:
    "Inmate Lucía Tovar says she waited four days for an answer about her property receipt. The weekly dashboard counted her request as answered the next morning. Both accounts appear plausible until someone checks what the dashboard means by “answered.”",

  task:
    "When was the response prepared, sent for delivery, returned and actually received? Which of those events answers Tovar’s complaint?",

  deliver:
    "Give Sgt. Lane the earliest documented preparation and receipt dates. Explain the relevance of the housing change and language preference without assuming either proves delivery.",

  theories: [
    "Closing the service request recorded successful delivery.",
    "Staff prepared a response promptly, but Tovar received it later."
  ],

  gaps: [
    "Is there an acknowledgment earlier than 26 November?",
    "Does the housing history record a delivery or only an assignment change?"
  ]
}, [
  [
    "Lucía Tovar",
    "Inmate · requester",
    "Tovar requested a copy of her property receipt in Spanish and selected Spanish for written replies. Her housing assignment changed after she filed the request."
  ],
  [
    "Alma North",
    "Bilingual inmate services clerk",
    "North met with Tovar and witnessed the final receipt. She was not present when the property desk prepared the first envelope."
  ]
], [
  [
    "Receipt", "Inmate request stub",
    "22 Nov 14:05", "22 Nov 14:10", "Inmate services intake",
    "Lucía Tovar;Property desk",
    `Stamped inmate copy: Lucía Tovar / 22 Nov 14:05.
“Necesito una copia del recibo de mis pertenencias.”
Intake translation: “I need a copy of the receipt for my belongings.”
Preferred written language: Spanish. Delivery and reply boxes are empty on this copy.`,
    "Tovar submitted a property request in Spanish.",
    "The stub establishes intake, not a later reply or delivery.",
    []
  ],
  [
    "Ledger", "Service history export",
    "23 Nov 08:31", "26 Nov 09:00", "Service system",
    "Lucía Tovar;Reply envelope",
    `22 Nov 14:10 created / 15:20 routed to property.
23 Nov 08:30 reply attached / 08:31 marked closed: envelope in dispatch tray.
Delivery acknowledgment field: empty.
Export run on 26 Nov. “Closed” is a desk status, not a recipient signature field.`,
    "The system closed the request when the envelope entered dispatch.",
    "The entry does not identify anyone who received the envelope.",
    []
  ],
  [
    "Memo", "Property desk reply",
    "23 Nov 08:30", "23 Nov 08:30", "Property clerk",
    "Property desk;Reply envelope",
    `Office copy to Lucía Tovar: Your receipt is available. Present the enclosed collection slip to inmate services.
Reply typed in English. Clerk initialed “prepared.” Addressee line copied from original request; current housing assignment not entered. No inmate signature or interpreter entry.`,
    "An English reply was prepared on 23 November.",
    "An outgoing office copy cannot establish delivery.",
    []
  ],
  [
    "Register", "Dispatch return sheet",
    "24 Nov 11:20", "24 Nov 11:35", "Mail clerk",
    "Reply envelope;Property desk",
    `Sealed property envelope addressed to Tovar returned to inmate services. No current assignment on delivery line. Reference matches outgoing reply.
Mail clerk: I did not speak with Tovar. The services clerk accepted the envelope for rerouting.`,
    "The identified envelope returned sealed.",
    "That does not rule out a separate oral response or another copy.",
    []
  ],
  [
    "Interview", "Inmate services meeting",
    "26 Nov 08:40", "26 Nov 08:55", "Alma North",
    "Lucía Tovar;Alma North;Reply envelope",
    `North: I read the response aloud in Spanish and handed Tovar the collection slip. She said this was the first answer she had received.
Receipt line: “Copia recibida,” signed by Tovar at 08:40.
North: I did not ask her to explain the collection process back to me.`,
    "North witnessed delivery, and Tovar signed at 08:40.",
    "Direct evidence of this receipt. Earlier nonreceipt is Tovar’s own account.",
    []
  ],
  [
    "Memo", "Supervisor’s review note",
    "26 Nov 09:35", "26 Nov 09:45", "Petra Lane",
    "Lucía Tovar;Property desk",
    `The weekly report counted this as answered within one day. Its formula uses the closure field.
Before I amend the figure, identify the date supported for preparation and the earliest date supported for receipt. No earlier signed acknowledgment accompanied the file.`,
    "The performance report used the closure date.",
    "The supervisor reviewed other records and did not witness the delivery.",
    [2, 5]
  ],
  [
    "Register", "Housing assignment history",
    "22 Nov 20:10", "26 Nov 10:15", "Housing records clerk",
    "Lucía Tovar;Reply envelope",
    `Assignment change for inmate Lucía Tovar: effective 22 Nov 20:10.
The intake copy shows the earlier assignment. The property desk reply did not list the new one. This extract records an administrative change only. It contains no mail-delivery event or acknowledgment.`,
    "Tovar’s housing assignment changed between submission and preparation.",
    "This is a plausible explanation for the return, not proof of when she learned the answer.",
    []
  ]
], [
  5, "Acknowledgment detail", "Property request",
  "23 NOV  /  DESK STATUS", "Closed",
  "26 NOV  /  SIGNED RECEIPT", "08:40",
  "The desk closure and the inmate’s signature answer different questions."
]);

/* SHARED INTERFACE ADDITIONS */

document.addEventListener("DOMContentLoaded", () => {
  // The same mark appears in the sidebar and the browser tab.
  const mark = `
    <svg xmlns="http://www.w3.org/2000/svg"
         viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="12" fill="#112b40"/>
      <path d="M13 20h15l5 5h18v22H13z"
            fill="none" stroke="#edc277" stroke-width="3"/>
      <path d="m21 39 10-8 11 5"
            fill="none" stroke="#d9e6ed" stroke-width="2.5"/>
      <g fill="#d9e6ed">
        <circle cx="21" cy="39" r="3"/>
        <circle cx="31" cy="31" r="3"/>
        <circle cx="42" cy="36" r="3"/>
      </g>
    </svg>`;

  const badge = document.querySelector(".brand .seal");
  if (badge) {
    badge.className = "file-mark";
    badge.innerHTML = mark;
  }

  const favicon = document.createElement("link");
  favicon.rel = "icon";
  favicon.type = "image/svg+xml";
  favicon.href = "data:image/svg+xml," + encodeURIComponent(mark.trim());
  document.head.append(favicon);

  const css = document.createElement("style");
  css.textContent = `
    .file-mark {
      display: block;
      flex: 0 0 42px;
      line-height: 0;
    }
    .file-mark svg {
      width: 42px;
      height: 42px;
    }
    .docket a.entry {
      padding: 12px 14px;
    }
    .docket .phase {
      display: block;
      color: #475c68;
      font-size: .8rem;
      margin-top: 4px;
    }
    .docket .current {
      color: #835600;
      font-weight: 700;
    }
    .docket .queue-note {
      margin: 0;
      padding: 9px 14px;
      font-size: .86rem;
      border-bottom: 1px solid #c8d2da;
    }
    .people {
      border-top: 1px solid #c8d2da;
      margin: 14px 0;
      padding-top: 8px;
    }
    .people details {
      padding: 5px 0;
    }
    .people summary {
      cursor: pointer;
    }
    .people p {
      margin: 4px 0 6px;
    }
    .facsimile {
      margin: 14px 0;
    }
    .facsimile svg {
      width: 100%;
      max-width: 540px;
      height: auto;
      display: block;
    }
    .facsimile figcaption {
      font-size: .9rem;
      margin-top: 5px;
      color: #415669;
    }
  `;
  document.head.append(css);

  function exhibitFor(caseKey) {
    const a = intakeFiles[caseKey].exhibit;
    const sourceNumbers = caseKey === "request" ? [2, 5] : [a[0]];

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           viewBox="0 0 510 183"
           role="img"
           aria-label="${esc(a.slice(2, 7).join(". "))}">
        <rect x="1" y="1" width="508" height="181" rx="4"
              fill="#faf9f3" stroke="#a6adb0"/>
        <path d="M18 56h474M18 106h474" stroke="#bcc4c6"/>
        <g font-family="system-ui,sans-serif" fill="#193245">
          <text x="18" y="24" font-size="12" font-weight="700">
            NORTH RIVER CENTER / TRAINING FACSIMILE
          </text>
          <text x="18" y="47" font-size="18" font-weight="700">${esc(a[2])}</text>
          <text x="18" y="86" font-size="14">${esc(a[3])}</text>
          <text x="490" y="86" font-size="20" text-anchor="end">${esc(a[4])}</text>
          <text x="18" y="138" font-size="14">${esc(a[5])}</text>
          <text x="490" y="138" font-size="20" text-anchor="end">${esc(a[6])}</text>
          <text x="18" y="168" font-size="11">ILLUSTRATION FROM THE CASE RECORDS</text>
        </g>
      </svg>`;

    const references = sourceNumbers.map(number =>
      link(
        "reports",
        CASES[caseKey].docs[number - 1][0],
        { s: number },
        "",
        caseKey
      )
    ).join(" · ");

    return `
      <figure class="facsimile">
        ${svg}
        <figcaption>
          <b>${esc(a[1])}.</b> ${esc(a[7])} Source: ${references}
        </figcaption>
      </figure>`;
  }

  function workloadEntry(caseKey, caseInfo) {
    const state = caseKey === id
      ? w
      : read("ciw:training-files:v1:" + caseKey, {});

    const total = caseInfo.docs.length;
    const reviewed = caseInfo.docs.filter(
      (_, index) => state.reviews?.[index + 1]
    ).length;

    let phase = "Assigned";
    if (reviewed === total) {
      phase = "Sources reviewed";
    } else if (reviewed > 0 || state.findings?.length) {
      phase = "In review";
    }

    const current = caseKey === id;

    return `
      <a class="entry ${current ? "on" : ""}"
         href="index.html?case=${encodeURIComponent(caseKey)}"
         ${current ? 'aria-current="true"' : ""}>
        ${current ? '<small class="current">Current assignment</small>' : ""}
        <b>${esc(caseInfo.name)}</b>
        <small>Requested by ${esc(caseInfo.owner)}</small>
        <small>Brief due ${esc(caseInfo.due)}</small>
        <span class="phase">${phase} · ${reviewed}/${total} reviewed</span>
      </a>`;
  }

  if (p === "index") {
    const queue = document.querySelector("#queue");
    const background = document.querySelector("#background");

    if (queue) {
      queue.classList.add("docket");

      const assignments = Object.entries(CASES)
        .map(([caseKey, caseInfo]) => workloadEntry(caseKey, caseInfo))
        .join("");

      queue.innerHTML = `
        <p class="queue-note">
          Training assignments · briefing times are local to each scenario.
        </p>
        ${assignments}
        <div class="pad">${link("cases", "Open case register", {}, "btn")}</div>`;
    }

    if (background && intakeFiles[id]) {
      const profiles = intakeFiles[id].people.map(([name, role, note]) => {
        // Reports often use only a surname after the first mention.
        const surname = name.split(" ").at(-1);
        const searchLink = link(
          "library",
          "Search this file for " + surname,
          { file: id, who: surname }
        );

        return `
          <details>
            <summary>${esc(name)} · ${esc(role)}</summary>
            <p>${esc(note)}</p>
            ${searchLink}
          </details>`;
      }).join("");

      background.insertAdjacentHTML("afterend", `
        <section class="people">
          <h3>People in this file</h3>
          ${profiles}
        </section>`);
    }
  }

  if (p === "reports" && intakeFiles[id] && n === intakeFiles[id].exhibit[0]) {
    const reader = document.querySelector("#reader");
    if (reader) reader.insertAdjacentHTML("afterend", exhibitFor(id));
  }

  if (p === "library" && query.get("who")) {
    const searchBox = document.querySelector("#libSearch");
    if (searchBox) {
      searchBox.value = query.get("who");
      searchBox.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
});
