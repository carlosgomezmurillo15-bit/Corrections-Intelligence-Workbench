"use strict";

// investigation.js fills this register with the four base cases.
const CASES = {};

// Fictional booking numbers for this training site.
// Each entry: name, booking number, case, profile detail, related sources.
const bookingIndex = [
  [
    "Elias Vela", "260184", "payment",
    "Housing B. Requested the initial private interview and later clarified his account. Match the booking number on his interview cover to the payer entry before counting receipts.",
    [1, 2, 3, 4, 5, 6, 8, 9]
  ],
  [
    "Damon Pike", "260217", "payment",
    "Housing B. Listed as an evening meal worker. He was near Vela after dinner; his assignment alone does not establish what he could hear.",
    [5, 8]
  ],
  [
    "Micah Doran", "260193", "payment",
    "Named in the account directory as the registered recipient. His own statement is filed separately from Vela’s. Compare the two accounts of why the money moved.",
    [6, 7, 9]
  ],
  [
    "Miles Arden", "260308", "handoff",
    "Inmate on transfer ticket 62. The transport office used trip reference 8 on the paper ticket. That is a trip reference, not his booking number.",
    [1, 2, 3, 4, 5, 6, 7, 8, 9]
  ],
  [
    "Jonah Serrin", "260271", "radio",
    "Assigned to the laundry detail on 20 November. His work slip covers a delivery of twelve towels. The equipment desk used a separate signature line for loan L9.",
    [1, 5, 6, 7, 8]
  ],
  [
    "Lucía Tovar", "260346", "request",
    "Filed a property request before her housing assignment changed. The request, the returned envelope and the signed collection slip refer to the same booking.",
    [1, 2, 3, 4, 5, 6, 7, 8, 9]
  ]
];

// Each new record:
// type, title, event time, filing time, author, chart labels,
// original text, supported fact, limitation, earlier sources used.
const supplements = {
  payment: [
    [
      "Register",
      "Meal detail closeout",
      "12 Nov 18:02",
      "13 Nov 12:08",
      "Food service clerk",
      "Damon Pike;Elias Vela;Dining return",

      `Evening meal return / 12 Nov. Detail worker: Damon Pike, booking 260217. Tray count signed at 18:02. Supervisor’s entry: Pike remained to collect the last return from table four.

Clerk’s cover note: I supplied the slip because intake asked whether Pike was working that meal. Table assignments for the inmates who ate there were not recorded. No conversation appears on this form.`,

      "The slip independently places Pike on the evening meal detail.",
      "It does not identify who sat at table four or verify what Pike heard.",
      []
    ],
    [
      "Interview",
      "Receiving account holder’s statement",
      "13 Nov 12:30",
      "13 Nov 12:47",
      "Officer Lena Ward",
      "Micah Doran;Elias Vela;Account B",

      `Doran, booking 260193: Vela told me the eighty was repayment. I saw the credit later. I did not see him enter the transfer.

Ward: Do you have anything from before the transfer showing the amount or an agreement?

Doran: No. We didn’t write it down.

Interview note: Doran was told which posting was being discussed. He was not shown Vela’s statement. He agreed the account was his; he disputed the reason Vela gave for the payment.`,

      "Doran acknowledges the credit and offers a different explanation.",
      "His interview is evidence of his account, not independent proof of a debt.",
      []
    ]
  ],

  handoff: [
    [
      "Register",
      "Roster change history",
      "18 Nov 23:44",
      "19 Nov 09:32",
      "Records auditor",
      "Miles Arden;Unit roster;Ticket 62",

      `Audit extract / booking 260308 / trip reference 8.

22:48 departure recorded in transport register.
23:44 housing location field changed from unit to outside placement.
Origin of the 23:44 entry: records queue. Observation field: none.

Auditor: I retrieved the field history requested in the morning memo. The location had not been updated when the 23:30 snapshot ran. This extract contains no bedside or counter observations.`,

      "The housing field was updated fourteen minutes after the roster snapshot.",
      "An update time explains the stale roster. It cannot assign custody minute by minute.",
      [1, 3, 6]
    ],
    [
      "Interview",
      "Receiving employee’s clarification",
      "19 Nov 09:35",
      "19 Nov 09:46",
      "Officer Ada Finch",
      "Miles Arden;Acceptance receipt;Ticket 62",

      `Receiving employee Mara Penn: The signature on ticket 62 is mine. I checked Arden’s name and booking 260308 against the ticket before I signed. I can speak to the acceptance, not his trip from housing.

Finch: Did you watch him from the moment the party arrived at the counter?

Penn: No. Frost received the party. I came to the counter to finish the acceptance.

Penn identified her signature from the form. She did not give an independent clock reading.`,

      "Penn identifies her signature and describes the identity check she performed.",
      "The receipt remains the source for the exact signature time.",
      [4]
    ]
  ],

  radio: [
    [
      "Register",
      "Evening work detail return",
      "20 Nov 18:04",
      "21 Nov 09:10",
      "Laundry lead Tess Orr",
      "Jonah Serrin;Laundry return;Loan ticket",

      `Laundry return / booking 260271 / Jonah Serrin. Twelve clean towels out; twelve accepted. Receiving initials: NC. Task closed at 18:04 when Serrin brought the initialed slip back.

Orr: My initials close the laundry task. I stayed in laundry and did not watch the handoff at the equipment counter. The earlier delivery time was copied from the returned slip.`,

      "Orr documents the completed laundry assignment and the slip coming back.",
      "The copied delivery time is not another independent sighting at the counter.",
      [7]
    ],
    [
      "Register",
      "Repair bench verification",
      "21 Nov 09:35",
      "21 Nov 09:52",
      "Workshop lead Emil Rusk",
      "Radio 417;Repair tag M6",

      `Bench check requested by operations. I went to the repair bench, turned over the unit attached to M6 and read 417 from the metal plate. Speaker repair incomplete. The site return box on M6 remains unsigned.

Rusk: I checked the device itself. I did not issue or count radios at North River and cannot identify the device handed to evening watch.`,

      "Rusk physically located 417 at the repair bench at 09:35.",
      "This updates the last sighting of 417. It does not identify the evening issue by itself.",
      [4]
    ]
  ],

  request: [
    [
      "Register",
      "Dispatch batch manifest",
      "23 Nov 09:10",
      "26 Nov 10:22",
      "Dispatch clerk Ina Wren",
      "Lucía Tovar;Reply envelope;Dispatch batch",

      `Morning batch / property desk / 23 Nov. Envelope keyed to booking 260346 appears on the 09:10 dispatch list. Address field copied from the request stub. No individual delivery signature.

Wren: The batch total means the envelopes left our desk. We did not receive a signature for each addressee. I cannot say Tovar had this envelope in hand that morning.`,

      "The manifest distinguishes dispatch at 09:10 from desk closure at 08:31.",
      "Dispatch proves the envelope left the desk, not that it reached Tovar.",
      [1]
    ],
    [
      "Interview",
      "Property window follow-up",
      "26 Nov 11:05",
      "26 Nov 11:19",
      "Property clerk Ren Shaw",
      "Lucía Tovar;Property desk;Collection slip",

      `Window record: Lucía Tovar, booking 260346, presented the collection slip and received a copy of her property receipt at 11:05.

Shaw: I checked the booking number and handed her the copy. I did not deliver the earlier envelope.

Tovar: North explained the answer to me this morning. This is the first time I have had the property receipt itself.

The item released was a copy of the receipt. No personal property was released in this transaction.`,

      "Tovar collected the document at 11:05 after the 08:40 services meeting.",
      "Receipt of the answer and collection of the requested document are separate events.",
      []
    ]
  ]
};

function finishTrainingFiles() {
  // Append to each packet so existing source links and saved citations
  // continue to point to the same records.
  for (const [key, rows] of Object.entries(supplements)) {
    const file = CASES[key];

    for (const row of rows) {
      const [
        type, title, event, filed, author, labels,
        body, fact, limit, refs
      ] = row;

      file.docs.push([
        title,
        event,
        filed,
        author,
        labels,
        "Fictional record supplied by " + author + ".",
        fact,
        limit,
        refs
      ]);

      packets[key].push([type, author, body]);
    }
  }

  // Update the supervisor's assignment to reflect the expanded packet.
  // Earlier reports still read as they did at the time they were filed.
  CASES.payment.background =
    "Inmate Elias Vela reported an $80 payment. By morning watch, two receipt images had become a $160 entry. Finance traced the posting, Officer Ward interviewed the receiving account holder, and Lt. Bell now has two different explanations for the same transfer.";

  CASES.payment.deliver =
    "Give Bell a supported dollar amount. Compare Vela’s explanation with Doran’s and say precisely what Pike can corroborate.";

  CASES.handoff.deliver =
    "Give the times of departure, arrival and acceptance. Explain the 42-minute exception and say whether the full five minutes at intake are accounted for.";

  CASES.radio.deliver =
    "Report the latest verified location of each radio. Separate the copied serial, the plate checks and the reason Serrin appears in the referral.";

  CASES.request.deliver =
    "Tell Lane when the reply was prepared, dispatched and received, then when the actual document was collected. Which event should count as an answer?";

  CASES.radio.gaps = [
    "Which employee checked 417 after the pickup?",
    "Did anyone identify the radio by its plate at the evening issue?"
  ];

  // The account directory was filed before Doran's interview.
  CASES.payment.docs[6][5] =
    "The directory extract was filed at 11:52. Compare it with the later interview before you finish the brief.";

  packets.payment[0][2] =
    "Interview cover: Elias Vela / inmate booking 260184.\n" +
    packets.payment[0][2];

  packets.payment[1][2] =
    "Payer account: Elias Vela / inmate booking 260184.\n" +
    packets.payment[1][2];

  // Put booking numbers on the case desk and in the searchable records.
  // Keep the index separate from what a witness actually said.
  for (const [name, number, key, detail, numbers] of bookingIndex) {
    const profile = intakeFiles[key].people.find(
      person => person[0] === name
    );

    if (profile) {
      profile[1] += " · Booking " + number;
      profile[2] = detail;
    }

    for (const sourceNumber of numbers) {
      const record = packets[key][sourceNumber - 1];

      record[2] +=
        "\n\nTraining file index (not original testimony): " +
        name + " · Inmate booking " + number + ".";
    }
  }
}

// The six existing pages already load these deferred scripts in order:
// cases.js -> investigation.js -> script.js.
// Finish the packets after the original records exist and before
// script.js builds the source library, timeline and relationship chart.
const basePacketScript = Array.from(document.scripts).find(
  script =>
    script.src &&
    new URL(script.src).pathname.endsWith("/investigation.js")
);

if (basePacketScript) {
  basePacketScript.addEventListener("load", finishTrainingFiles, {
    once: true
  });
}
