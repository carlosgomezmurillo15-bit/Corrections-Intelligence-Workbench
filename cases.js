"use strict";

// Each source contains, in order:
// title, event time, filing time, origin, chart references, narrative,
// exhibit excerpt, limitation, and the numbers of any earlier sources it draws on.
const CASES = {
  payment: {
    name: "The commissary payment",
    type: "Financial records",
    recipient: "Housing supervisor",
    task: "Before the afternoon briefing, establish how much money moved and what can be said about the resident’s allegation of pressure.",
    background: "A resident at fictional North River Center asked to speak privately after an $80 account transfer. By morning handover, the watch summary described two payments totaling $160. The supervisor has a copy of that summary but has not seen the original ledger or the resident’s clarification.",
    deliver: "Write two separate judgments: one about the number of payments and one about the reported pressure. Give a confidence level and a reason for each.",
    theories: [
      "Two separate payments account for the two receipts.",
      "One posting produced two receipts; the reason for payment is a separate question."
    ],
    gaps: [
      "Is there a second posted debit?",
      "Is any account of the demand independent of the resident?"
    ],
    docs: [
      [
        "Intake interview", "12 Nov 18:35", "12 Nov 19:05",
        "Housing interviewer", "Resident A;Referral desk",
        "The interviewer recorded the resident’s account during a private meeting. The resident described making one payment after being told an outstanding balance had to be settled. The interviewer did not witness the conversation or inspect the account. The resident supplied the amount from memory.",
        "Interview note: “I sent eighty once.” The resident could describe the request but could not identify who controlled the destination account.",
        "Firsthand account of perceived pressure. Identity and amount were not independently verified in this interview.",
        []
      ],
      [
        "Posted ledger", "12 Nov 17:42", "13 Nov 08:10",
        "Finance export", "Transfer 41;Account B;Resident A",
        "Finance supplied posted entries for the resident account for 12 November. The export excludes pending authorizations and covers only that account and day. The two rows below are the accounting sides of one journal entry.",
        "Journal 41 · 17:42 · Resident A · debit $80\nJournal 41 · 17:42 · Account B · credit $80\nPosted debits matching the request: 1",
        "Strong support for one posted debit within the export window. A ledger does not establish consent or identify the person using an account.",
        []
      ],
      [
        "Morning handover", "13 Nov 06:45", "13 Nov 07:00",
        "Watch summary", "Transfer 41;Referral desk",
        "The incoming supervisor received a summary describing two $80 payments. Its author counted two receipt images attached to the referral. The author did not query the ledger or conduct another interview.",
        "Handover line: “Two payments, $160 total.”\nAttachment A: payer receipt. Attachment B: receiving-account receipt.",
        "This is a derivative summary. Its repetition of the allegation is not a second allegation.",
        [1]
      ],
      [
        "Receipt reconciliation", "13 Nov 09:20", "13 Nov 09:40",
        "Finance reviewer", "Transfer 41;Account B",
        "A finance reviewer compared the receipt images with the journal. Both carry the same posting time and transaction reference. The second image records receipt of the first payment. The review covered the submitted images, not all prior dealings between the residents.",
        "Payer receipt → Journal 41 → $80 debit\nReceiving receipt → Journal 41 → $80 credit\nReconciliation: one matched posting.",
        "Resolves the counting discrepancy in the handover. It relies on the same ledger and is not a new observation of the original conversation.",
        [2, 3]
      ],
      [
        "Separate witness interview", "12 Nov 18:10", "13 Nov 10:25",
        "Second interviewer", "Resident A;Referral desk",
        "A second resident independently recalls seeing Resident A upset after dinner. They did not hear the earlier conversation. They learned the amount the following morning from someone discussing the handover.",
        "Observed personally: Resident A appeared distressed.\nLearned later: the amount and reason for the transfer.",
        "Independent evidence of distress, but not independent evidence of a demand or a second payment.",
        [3]
      ],
      [
        "Resident clarification", "13 Nov 11:15", "13 Nov 11:35",
        "Follow-up interviewer", "Resident A;Account B",
        "The original resident was asked to distinguish the number of requests from the number of payments. They recalled two conversations but maintained that they made only one transfer. They had not seen the receiving receipt before this interview.",
        "Clarification: two conversations recalled; one payment recalled; destination account operator unknown.",
        "A clarification from the original speaker can resolve ambiguity. It is not corroboration from a new witness.",
        [1]
      ]
    ]
  },

  handoff: {
    name: "The overnight handoff",
    type: "Custody records",
    recipient: "Morning watch commander",
    task: "Reconstruct an overnight hospital transfer and explain whether the apparent conflict in the records establishes a loss of custody.",
    background: "At morning review a clerk noticed that the unit roster listed a resident as present after the hospital recorded arrival. A correction was entered after midnight. The commander wants the event times separated from the times people updated the paperwork.",
    deliver: "Give the departure, arrival and signed acceptance times. Describe the five-minute interval in language the records support.",
    theories: [
      "The conflicting roster documents a physical custody discrepancy.",
      "The roster lagged behind the transfer; arrival and signed acceptance were separate events."
    ],
    gaps: [
      "Was the roster based on a fresh observation?",
      "What independent observation covers the interval before acceptance?"
    ],
    docs: [
      [
        "Departure register", "18 Nov 22:48", "18 Nov 22:50",
        "Transport register", "Transfer ticket;Patient reference",
        "The releasing officer signed the departure register and recorded the resident’s training identifier and transfer ticket. The extract includes the departure entry and its entry time but no receiving signature.",
        "Ticket 62 · resident reference 8 · departed 22:48 · entered 22:50.",
        "Establishes a recorded departure. It cannot establish when the receiving team accepted responsibility.",
        []
      ],
      [
        "Hospital arrival", "18 Nov 23:16", "18 Nov 23:18",
        "Receiving clerk", "Transfer ticket;Patient reference",
        "The receiving clerk recorded the transport party at the intake counter. The hospital register matches both identifiers on the departure entry. The clerk explained on the record that arrival is entered before the separate acceptance signature.",
        "Arrival 23:16 · ticket 62 · reference 8.\nAcceptance signature: maintained on the transfer receipt.",
        "The arrival timestamp concerns intake, not signed acceptance.",
        []
      ],
      [
        "Unit roster", "18 Nov 23:30", "18 Nov 23:30",
        "Scheduled roster export", "Patient reference;Unit roster",
        "A scheduled export still lists the resident as present. The report contains an account status and generation time. There is no observer name, physical count, or last-update time for the individual row.",
        "Snapshot generated 23:30 · reference 8 · location field: unit · observation field: blank.",
        "A database snapshot establishes what the system displayed, not the resident’s physical location.",
        []
      ],
      [
        "Signed receipt", "18 Nov 23:21", "19 Nov 00:12",
        "Records clerk / signed exhibit", "Transfer ticket;Amendment form",
        "A clerk indexed the signed receipt after midnight. The signature block names the receiving role and gives an acceptance time five minutes after arrival. The indexing stamp is on a different portion of the form.",
        "Receiving signature time: 18 Nov 23:21.\nRecords indexing stamp: 19 Nov 00:12.\nSame transfer ticket as departure and intake.",
        "Supports documented acceptance at 23:21. The receipt does not narrate the preceding five minutes.",
        []
      ],
      [
        "Morning exception", "19 Nov 06:05", "19 Nov 06:20",
        "Watch exception list", "Patient reference;Unit roster;Referral desk",
        "A watch reviewer compared the 23:30 roster with the 00:12 indexing stamp and raised a possible 42-minute discrepancy. The reviewer had not opened the signed exhibit when the exception was created.",
        "Exception interval: 23:30–00:12.\nBasis: roster export time compared with document indexing time.",
        "It is an alert derived from two records. It is not a firsthand report of a missing resident.",
        [3, 4]
      ],
      [
        "Records follow-up", "19 Nov 08:40", "19 Nov 09:05",
        "Records supervisor", "Transfer ticket;Amendment form;Referral desk",
        "The supervisor matched the ticket across departure, arrival and acceptance. The packet contains no separate observation covering 23:16–23:21. The roster’s audit history was requested but was not included by briefing time.",
        "Available: departure, hospital arrival, signed acceptance.\nOutstanding: row update history and a separate account of the five-minute interval.",
        "The packet supports a documented sequence. An explanation for the stale roster is plausible but its exact update history remains unverified.",
        [1, 2, 3, 4]
      ]
    ]
  }
};
