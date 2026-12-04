"use strict";

const packets = {
  payment: [
    ["Interview","Housing interview · resident copy",
`Interviewer: Walk me through the payment you mentioned.
Resident A: I sent eighty once. I remember because I checked what I had left afterward.
Interviewer: What made you send it?
Resident A: I was told I needed to settle up. I felt like I did not have a choice.
Interviewer: Did you see who was using the receiving account?
Resident A: No. I was given the account name. I never saw who signed in.
End note: No receipts were shown during this interview.`],

    ["Ledger","Resident accounts · daily posting extract",
`Business date: 12 November 2026 | Search: Resident A, posted transfers
17:42 | Journal 41 | Resident A | debit 80.00 | posted
17:42 | Journal 41 | Account B  | credit 80.00 | posted
Control totals: journals 1; lines 2; debits 80.00; credits 80.00.
The two lines are the payer and recipient sides of the same journal. Pending entries, earlier dates and account ownership history are outside this extract.`],

    ["Memo","Morning watch · briefing entry",
`06:45 | Carry forward to afternoon watch.
The referral describes pressure to settle a balance. Two receipt images attached; each shows $80. Total entered on this sheet: $160.
Attachment list copied from the intake envelope:
A. Payment confirmation, payer copy.
B. Payment received, account copy.
Prepared from the envelope at turnover. Finance posting history had not been requested when this sheet was written.`],

    ["Ledger","Finance desk · receipt match worksheet",
`Image A: payer copy | Journal 41 | 12 Nov 17:42 | $80.00 OUT
Image B: receiving copy | Journal 41 | 12 Nov 17:42 | $80.00 IN
Matching fields checked: reference, time, amount and direction.
Reviewer entry: Both images match the same posting. A search of the supplied day’s ledger returned no second debit. No statement was obtained from the receiving account holder.`],

    ["Interview","Housing interview · separate witness",
`Question: What do you remember seeing after dinner yesterday?
Answer: A looked upset. I asked if they wanted me to get somebody. They said no.
Question: Did you hear a conversation about money yesterday?
Answer: No. This morning someone was talking about the handover and said eighty dollars. That was when I first heard an amount.
Interviewer’s note: The witness could describe the encounter after dinner. They did not identify anyone who requested money.`],

    ["Interview","Resident follow-up · clarification",
`Interviewer: The morning sheet says there were two payments. What happened twice?
Resident A: I spoke about it twice. I didn’t pay twice.
Interviewer: Had you seen the receiving receipt?
Resident A: Only my own confirmation. I hadn’t seen that second picture.
Interviewer: Can you identify the person who received the money?
Resident A: I can tell you which account was on the screen. I can’t tell you who was behind it.`]
  ],

  handoff: [
    ["Register","Transport office · departure book",
`18 November | outbound register
Ticket 62 | resident reference 8 | destination: hospital intake
Departed: 22:48 | register entry: 22:50 | releasing officer: signed
Receiving signature: separate form
Margin note: The time in this book is the departure time. Neither member of the receiving team completed an entry in this register.`],

    ["Register","Hospital intake · arrival entry",
`23:16 | Party arrived at intake counter | Ticket 62 | reference 8
23:18 | Arrival entry saved by receiving clerk.
Clerk note: I entered arrival when the party checked in at the counter. Acceptance is recorded by the receiving team on the transfer receipt. I did not complete that signature and cannot give its time from this book.`],

    ["Ledger","Unit management · scheduled roster",
`Run: 18 Nov 23:30 | output: location-status snapshot
Reference 8 | assigned location: unit | status: present
Observer: [blank] | time last physically seen: [blank]
Report footer: Values reflect the location field when this export ran. This report does not include edit history for individual rows. No manual count sheet accompanied this export.`],

    ["Receipt","Hospital transfer · signed acceptance",
`Ticket 62 | resident reference 8
Receiving team: acceptance signed 18 Nov at 23:21.
Document intake: indexed 19 Nov at 00:12, records desk.
The two marks appear in separate boxes. No amendment to the acceptance time appears on the copy. There is no running account of the minutes between arrival at the counter and signature.`],

    ["Memo","Morning watch · exception worksheet",
`Flag raised: two files give a different picture of the transfer.
Time copied from unit roster: 23:30. Time copied from indexing screen: 00:12. Difference entered: 42 minutes.
Reviewer: I had the roster and the index on screen. I had not yet opened the signed form. Asked records to check which event each time describes before this goes into the morning brief.`],

    ["Memo","Records supervisor · reply to morning watch",
`To: Morning watch commander | Subject: Ticket 62
I matched reference 8 on the departure entry, hospital arrival and signed receipt. The receiving team signed at 23:21; 00:12 is the records filing time.
I requested the unit roster change history. It has not been supplied. None of the material sent to me describes the five minutes after arrival. I cannot give a separate observation for that interval.
Enclosures checked: departure register, arrival register, roster snapshot and signed receipt.`]
  ]
};

// Each new record supplies both a readable original and the metadata used
// by the source register, timeline, source chain, chart and brief.
function addFile(key,info,rows) {
  packets[key] = rows.map(r => [r[0],r[4],r[6]]);
  CASES[key] = {
    ...info,
    docs: rows.map(r => [
      r[1],r[2],r[3],r[4],r[5],
      "Training copy supplied by "+r[4]+".",r[7],r[8],r[9]
    ])
  };
}

addFile("radio", {
  name:"The missing radio",
  type:"Equipment accountability",
  recipient:"Operations lieutenant",
  background:"The morning equipment count shows one radio missing. A supervisor wants to know whether the equipment was lost or whether the overnight loan and repair records were matched to the wrong unit. Two radios have nearly identical serial endings.",
  task:"Reconcile the two radios separately. Tell the lieutenant what has been physically accounted for and what still needs to be checked.",
  deliver:"Give the last supported location of each radio. Cite the record that identifies the unit by serial, and name the one physical check still outstanding.",
  theories:[
    "A loaned radio was not returned.",
    "The loan and repair entries were filed under different identifiers for the same equipment."
  ],
  gaps:[
    "Which identifier is printed on the equipment itself?",
    "Does a signed paperwork return establish what was physically in the cabinet?"
  ]
}, [
  ["Register","Shift issue book","20 Nov 17:55","20 Nov 18:02",
   "Equipment desk","Radio 417;Loan ticket;Equipment desk",
`17:55 | cabinet slot 4 | loan ticket L9 | radio ending 417 | issued to evening watch. Signature present.
Second entry: slot 7 stayed marked “repair hold.” Desk clerk: I copied the number for L9 from the slot card. I did not turn the radio over to check the plate. The repair unit and the loan unit use the same model and charger.`,
   "Ticket L9 lists 417, copied from a slot card.",
   "A slot label identifies the expected contents, not necessarily the device handed over.",[]],

  ["Receipt","Return slip","20 Nov 23:40","20 Nov 23:46",
   "Return desk","Radio 471;Loan ticket",
`Ticket L9 | one portable radio returned with battery and clip. Clerk wrote 471 in the serial box.
Clerk note: I read the last three digits off the metal plate while checking the clip. The slot label supplied with the ticket said 417. I left that label unchanged and put both numbers on the slip for next watch. Cabinet placement was not initialed.`,
   "Plate read at return: 471. Slot card on L9: 417.",
   "Documents a handover of 471; does not identify who put it away afterward.",[]],

  ["Register","Morning cabinet count","21 Nov 06:10","21 Nov 06:20",
   "Inventory clerk","Radio 417;Radio 471;Equipment desk",
`Count by serial plate: slot 4 empty; slot 7 contains radio 471. No unit ending 417 found in the cabinet. Count performed with the cabinet open; chargers excluded. Report field “missing” automatically lists 417 because it is assigned a cabinet slot. Offsite repair stock is not part of the count.`,
   "Physically seen in cabinet: 471. Not seen in cabinet: 417.",
   "A cabinet count cannot establish whether equipment was at a repair shop.",[]],

  ["Receipt","Repair pickup receipt","20 Nov 15:20","21 Nov 07:05",
   "Repair contractor","Radio 417;Repair tag",
`Collected: one portable radio | repair tag M6 | equipment plate ending 417. Technician wrote “plate checked at pickup.” Collection signature and desk release signature present. Complaint: intermittent speaker. Return-to-site box blank. Scanned into the local file the next morning; no shop bench inventory attached.`,
   "Tag M6 records pickup of plate 417 at 15:20, before evening issue.",
   "Establishes pickup; it is not a current physical verification at the shop.",[]],

  ["Memo","Loss notification","21 Nov 06:40","21 Nov 06:45",
   "Duty supervisor","Radio 417;Loan ticket;Equipment desk",
`Preliminary notice: Unit 417 appears overdue from evening watch. Basis: issue book shows 417 on L9; morning count lists it missing. Repair receipt was not in the packet when notice was written. No statement from the person returning the radio was obtained before this notification.`,
   "Notice based on the issue book and cabinet count.",
   "Repeats the label-based issue entry; adds no independent sighting.",[1,3]],

  ["Interview","Desk clerk follow-up","21 Nov 08:10","21 Nov 08:25",
   "Review officer","Radio 417;Radio 471;Repair tag",
`Clerk: The slot cards were still in their normal positions that evening. I can explain where I copied 417 from; I cannot say I saw that plate. The morning count and repair paperwork were shown to me today.
Reviewer: A current bench check of M6 was requested from the repair shop at 08:15. No reply is in this packet. Do not enter the request itself as a confirmation.`,
   "Issue clerk confirms using the card; no shop reply yet.",
   "The clerk can explain their own entry, not confirm the radio’s present location.",[1,4]]
]);

addFile("request", {
  name:"The unanswered request",
  type:"Service request review",
  recipient:"Resident services supervisor",
  background:"A resident says they waited four days for an answer to a property question. A service dashboard shows the request as closed the next morning. The supervisor needs to know whether that status reflects a reply reaching the resident.",
  task:"Reconstruct submission, routing, response and acknowledgment. Decide which part of the resident’s complaint the records support.",
  deliver:"Identify the first documented opportunity to read the reply. Separate what staff prepared from what anyone can verify was received.",
  theories:[
    "The closed status shows the resident received a timely answer.",
    "Staff prepared a reply, but the resident did not receive an accessible copy until later."
  ],
  gaps:[
    "What action changed the status to closed?",
    "What proves delivery, and what establishes understanding?"
  ]
}, [
  ["Receipt","Resident request stub","22 Nov 14:05","22 Nov 14:10",
   "Services intake","Request slip;Property desk",
`Resident copy | received 22 Nov 14:05 | subject: property receipt. Request: “Necesito una copia del recibo de mis pertenencias.” Intake translation: “I need a copy of the receipt for my belongings.” Preferred written language marked Spanish. Receipt stamped at intake. Response and delivery lines left empty on the resident copy.`,
   "A stamped Spanish-language request arrived on 22 November.",
   "The stub establishes submission, not what happened afterward.",[]],

  ["Ledger","Service history export","23 Nov 08:31","26 Nov 09:00",
   "Service system","Request slip;Reply envelope",
`22 Nov 14:10 | created by intake
22 Nov 15:20 | routed to property
23 Nov 08:30 | reply attached
23 Nov 08:31 | status closed | action: envelope placed in dispatch tray
Delivery acknowledgment field: empty. Export generated 26 Nov. “Closed” is the property desk workflow status; it is not a signature field.`,
   "Closure was triggered by dispatch, not acknowledgment.",
   "Accurate about recorded clicks; cannot identify the recipient.",[]],

  ["Memo","Property desk reply","23 Nov 08:30","23 Nov 08:30",
   "Property clerk","Property desk;Reply envelope",
`To: Resident services | Subject: Copy of requested receipt
Your receipt is available. Present the enclosed collection slip to services.
Language of typed reply: English. Enclosure listed: collection slip. Clerk initialed “prepared.” Resident signature and interpreter fields blank. This is the outgoing office copy; there is no tracking mark showing it left the tray.`,
   "An English reply was prepared the next morning.",
   "Preparation does not establish delivery or understanding.",[]],

  ["Register","Dispatch return sheet","24 Nov 11:20","24 Nov 11:35",
   "Internal mail clerk","Reply envelope;Property desk",
`Envelope returned to services. Delivery line did not include the resident’s current assignment. Envelope remained sealed. The small reference printed on it matches the property reply. Mail clerk entry: I returned it to the desk; I did not speak with the resident. Desk accepted the envelope for rerouting.`,
   "The identified sealed envelope was returned on 24 November.",
   "Does not rule out a separate conversation or a different copy.",[]],

  ["Interview","Resident services meeting","26 Nov 08:40","26 Nov 08:55",
   "Bilingual services clerk","Request slip;Reply envelope",
`Clerk: I read the property response in Spanish and provided a copy of the collection slip. Resident said this was the first answer they had received. Receipt line: “Copia recibida,” signed 26 Nov, 08:40. Clerk did not ask the resident to explain the collection process back. No claim is made about how much was understood.`,
   "The clerk witnessed delivery; the resident reported no earlier reply.",
   "Direct evidence of this meeting; earlier nonreceipt remains the resident’s account.",[]],

  ["Memo","Supervisor’s review note","26 Nov 09:35","26 Nov 09:45",
   "Services supervisor","Request slip;Property desk",
`Initial performance report counted this item as answered within one day because it used the closure field. I checked the history export and the dated meeting entry. The two answer different questions. Before changing our report I want the analyst to state which date measures staff preparation and which date measures documented receipt. No earlier signed delivery was attached.`,
   "The first dashboard summary used closure as its answer date.",
   "A review of existing records is not another independent delivery witness.",[2,5]]
]);
