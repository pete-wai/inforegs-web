// Presentation notes keyed by stable archive IDs. The snapshot owns order and decisions.
export const models = {
  agency: {
    name: "Agency build",
    short: "Agency",
    intro:
      "Federal employees build and operate the service on agency infrastructure.",
    journey:
      "Start with the agency’s mission and the information people will entrust to you. Establish which safeguards the agency already provides, then test what the application team must do. Check purchases separately, even when the agency runs the whole service.",
    highlights: ["internal", "buy", "release", "authorize"],
  },
  host: {
    name: "Contractor hosting",
    short: "Contractor",
    intro:
      "One contractor builds and runs the service for the agency without cloud services.",
    journey:
      "Trace every copy of agency data, including backups and subcontractor access. Verify the hosting arrangement before award. Put inspection, incident reporting and return of records into the contract so the agency can exercise those rights through exit.",
    highlights: ["facility", "privacycontract", "agreement", "transfer"],
  },
  cloud: {
    name: "Mixed team and cloud",
    short: "Multi-cloud",
    intro:
      "Federal staff and contractors build one system across multiple cloud services.",
    journey:
      "Check each offering and dependency separately, including logging and support. Identify who secures each connection, then test the combined system. The agency makes its own authorization decision and reports each covered use to FedRAMP.",
    highlights: ["services", "reuse", "tenant", "notify"],
  },
};

export const phases = [
  [
    "Authority",
    "What authorizes the work, and how serious could a failure be?",
    "Begin assigning accountable officials at concept. Use the information inventory to test impact before selecting a baseline.",
  ],
  [
    "Information",
    "What can the agency collect, keep, share or publish?",
    "Start privacy, records and collection reviews early. Notice periods can run alongside design work. Keep personal records restricted while disclosure is unresolved.",
  ],
  [
    "Delivery",
    "Who operates each part of the service?",
    "Start acquisition planning as soon as a need is known. Carry the information rules into specifications and agreements before committing to a supplier.",
  ],
  [
    "Controls",
    "Who will implement and test the safeguards?",
    "Assign responsibility for each control. Design access, accessibility and recovery together so the team can test complete user journeys.",
  ],
  [
    "Approval",
    "What has the agency authorized for operation and release?",
    "Resolve applicable deadlines as they arise. Keep system authorization and the decision to publish specific information separate.",
  ],
  [
    "Operations",
    "What changes after launch?",
    "Monitoring continues throughout operation. Changes reopen earlier decisions. A suspected incident can interrupt any phase.",
  ],
];

export const gsa =
  "https://www.gsa.gov/directives-library/developing-and-maintaining-privacy-threshold-assessments-privacy-impact-assessments-privacy-act-notices-and-system-of-records-notices-3";
export const labels = {
  prerequisite: "Prerequisite",
  conditional: "If applicable",
  approval: "Approval required",
  recurring: "Recurring duty",
  urgent: "Immediate action",
  review: "Scope decision",
};

// A leading reference supports the explanation. Supporting editions remain available in full.
function note(kind, basis, when, why) {
  return { kind, basis, when, why };
}
export const notes = {
  mission: note(
    "prerequisite",
    "44-3554",
    "Before funding or committing to a design",
    "Identify the program authority for the work and each use of data. FISMA assigns security responsibilities even when someone else runs the system. Collection and publication need their own legal basis.",
  ),
  scope: note(
    "review",
    "44-3552",
    "At concept, before adopting the civilian requirements",
    "Check the national security definition and exclusions with counsel. Move any classified or excluded component to the appropriate review before applying this route to the remaining system.",
  ),
  inventory: note(
    "prerequisite",
    "44-3505",
    "At concept and on every material change",
    "Draw the path from the public form to storage, backups and exports. An omitted connection can change the system’s impact rating and leave responsibility for a control unassigned.",
  ),
  impact: note(
    "approval",
    "f199",
    "After identifying information types, before choosing controls",
    "Rate the damage from loss of confidentiality, integrity and availability separately. If the result differs from Moderate, revisit the baseline before relying on this route.",
  ),
  minimum: note(
    "prerequisite",
    "f200",
    "Once the impact ratings are supported",
    "Turn the approved category into minimum security requirements. Use the corresponding baseline as the starting point for tailoring and assess privacy risks separately.",
  ),
  govern: note(
    "prerequisite",
    "a130",
    "Begin at concept, in parallel with scoping",
    "Identify who can accept risk, approve exceptions and fund corrective work. Set those responsibilities early so the security and privacy offices can shape the design.",
  ),
  minimize: note(
    "prerequisite",
    "a130",
    "As fields are proposed, before collecting real data",
    "Tie every field to a purpose, legal authority and recipient. Removing unnecessary fields now narrows the privacy review and limits what can be disclosed later.",
  ),
  pia: note(
    "conditional",
    "gov",
    "Before covered development, procurement or collection",
    "Test the technology and the proposed collection separately. If either triggers a privacy impact assessment, complete the assessment and obtain review before the covered activity begins.",
  ),
  sorn: note(
    "conditional",
    "5-552a",
    "Before operating a system of records or relying on a new routine use",
    "Determine how staff actually retrieve personal records. If the Privacy Act applies, allow time for reporting, publication of the system of records notice (SORN) and any waiting period for routine uses.",
  ),
  rights: note(
    "conditional",
    "5-552a",
    "For a covered system, before collecting or disclosing records",
    "Use the preceding coverage decision to design the collection statement and access, correction and disclosure procedures. Test that people can exercise the rights that apply.",
  ),
  matching: note(
    "conditional",
    "5-552a",
    "Before a covered match or renewal",
    "A covered comparison of records can require a written agreement, board approval and separate notice periods. Verify each clock before beginning the match.",
  ),
  pra: note(
    "conditional",
    "5:1320",
    "Before asking for covered information",
    "Screen the request under the Paperwork Reduction Act (PRA). Budget time for consultation and clearance. Verify the approved collection and display requirements before opening the form.",
  ),
  handling: note(
    "conditional",
    "32:2002",
    "When classifying the data, before sharing it",
    "Find the authority behind any controlled unclassified information (CUI) designation. Apply the corresponding handling rules and revisit confidentiality if needed.",
  ),
  overlays: note(
    "conditional",
    "32:170",
    "As soon as a special use, dataset or procurement is identified",
    "Special rules can change the system boundary or the terms of a purchase. For example, check the scope of defense contracting rules before applying them to a civilian supplier.",
  ),
  release: note(
    "approval",
    "5-552a",
    "Before public release and each material dataset change",
    "A public website can serve restricted records. Determine who would see each field and on what legal basis. Keep identifiable records restricted until the release official resolves the question.",
  ),
  publication: note(
    "prerequisite",
    "controls",
    "After deciding the audience, before exposing any data",
    "Translate the release decision into an explicit list of public fields. Test downloads, search results and error messages for leaks, even when the public dataset contains no personal records.",
  ),
  records: note(
    "prerequisite",
    "44-3303a",
    "During design, before setting retention or deletion rules",
    "Map records to scheduling authority. Keep unscheduled records and material under hold. Build export and retrieval into the service so the agency can preserve records when systems change.",
  ),
  model: note(
    "review",
    "definition",
    "During planning, before choosing a hosting arrangement",
    "Classify each service by what it does. Backup, monitoring or remote support may introduce cloud services even when the primary servers sit in a dedicated facility.",
  ),
  internal: note(
    "prerequisite",
    "a130",
    "Before claiming protections supplied by the agency",
    "Confirm exactly which safeguards the facility and shared services provide. Assign the remaining work to the application team and obtain evidence for inherited controls.",
  ),
  buy: note(
    "conditional",
    "48:39",
    "Before ordering hardware, software or support",
    "Screen separate purchases for applicable terms. Revisit the operating model if a vendor will start processing agency data or operating part of the service.",
  ),
  facility: note(
    "prerequisite",
    "definition",
    "Before accepting the non-cloud design or awarding the contract",
    "Trace failover, backups and administration to their actual providers. An external cloud backup conflicts with this route. Remove that dependency or reconsider the operating model before award.",
  ),
  teams: note(
    "prerequisite",
    "a130",
    "Before assigning work or privileges to the mixed team",
    "Identify the federal official responsible for each handoff. Separate government risk and authorization decisions from the contractor’s implementation work.",
  ),
  services: note(
    "review",
    "cloud",
    "For each offering and dependency, before relying on coverage",
    "Trace what the service receives, including logs and metadata. Decide whether this use falls within FedRAMP. Document exclusions individually and continue applying agency controls.",
  ),
  reuse: note(
    "prerequisite",
    "44-3613",
    "Before selection and again before relying on the offering",
    "Match the package to the exact features, region and boundary in use. Apply the presumption of adequacy where applicable. A coverage gap requires a separate sponsorship or replacement decision.",
  ),
  sponsorship: note(
    "conditional",
    "sponsor",
    "If usable coverage is missing, before proceeding with that offering",
    "Decide whether to sponsor certification. Verify the resulting coverage before use. If the agency declines, replace or rescope the service and repeat the scope review.",
  ),
  solicit: note(
    "prerequisite",
    "48:7.1",
    "Start planning at identification of need. Check terms before solicitation, award and changes.",
    "Translate the design into requirements suppliers can price and the agency can test. The contracting officer checks applicable clauses, deviations and acceptance criteria.",
  ),
  privacycontract: note(
    "conditional",
    "48:24",
    "During drafting, before award or access to personal information",
    "Check operator obligations for a system of records separately from training and access clauses. Include the applicable requirements for subcontractors before granting access.",
  ),
  supplier: note(
    "prerequisite",
    "41-1323",
    "Before supplier selection, personnel access and substitution",
    "Check applicable exclusions and supply chain orders for products and suppliers. Verify credentials separately for each person who will have access.",
  ),
  business: note(
    "conditional",
    "48:52.204-21",
    "Before a supplier processes contract information on its own systems",
    "Separate the supplier’s internal business systems from the service it runs for the agency. Check the contract and information type to establish which safeguarding clauses apply.",
  ),
  agreement: note(
    "prerequisite",
    "48:52.239-1",
    "Before award or onboarding",
    "Secure enforceable inspection, response, testing and exit arrangements. Check the clause prescriptions and specify how quickly providers must act for the agency to meet its deadlines.",
  ),
  tailor: note(
    "prerequisite",
    "f200",
    "After categorization, before finalizing implementation plans",
    "Select controls for the verified impact and privacy risks. Record who performs each one and how the assessor can test it. Resolve gaps in inherited protections.",
  ),
  workforce: note(
    "prerequisite",
    "44-3554",
    "Before access, on role changes and when people leave",
    "Tie permissions to assigned responsibilities and training. Verify privileged access, authentication and revocation before trusting the account lifecycle.",
  ),
  publicid: note(
    "conditional",
    "login",
    "Design for launch. Check DIRM completion by April 28, 2027.",
    "For personal services, decide how people prove their identity, sign in and recover access. Check separately whether each person is entitled to see the requested record.",
  ),
  platform: note(
    "prerequisite",
    "zero",
    "Before connecting environments or exposing services",
    "Check which users, devices and services can reach each tier. An unexpected external connection sends the team back to the boundary review.",
  ),
  tenant: note(
    "prerequisite",
    "agu",
    "Before relying on shared controls or connecting tenants",
    "Test what the provider supplies and what the agency configures. Review each connection and management interface so a gap between services cannot escape assessment.",
  ),
  crypto: note(
    "prerequisite",
    "crypto",
    "Before deployment and upon cryptographic changes. TLS target by January 2, 2030.",
    "Verify the actual module, approved mode and operating environment. Assign key recovery and plan migrations across every provider that handles protected data.",
  ),
  build: note(
    "prerequisite",
    "software",
    "Throughout development and before accepting a release",
    "Trace a release to its code, dependencies and build process. Check current assurance obligations and contract terms before using a supplier’s evidence.",
  ),
  website: note(
    "prerequisite",
    "29-794d",
    "From design through public acceptance testing",
    "Include accessibility and public service requirements in acceptance criteria. Test forms, documents, sign-in and support together so the whole service is usable.",
  ),
  portal: note(
    "conditional",
    "america",
    "Verify implementation guidance. December 28, 2026 is OMB’s 90-day milestone.",
    "Check the service’s audience and the order’s exclusions. Keep America.gov integration separate from the decision about personal sign-in.",
  ),
  logging: note(
    "prerequisite",
    "logs",
    null,
    "Plan for retrieval across providers and test it with realistic time ranges. Check retention against privacy requirements, approved schedules and any holds.",
  ),
  resilience: note(
    "prerequisite",
    "44-3554",
    "Before assessment and again after material changes",
    "Exercise a failure with everyone who operates the service. Confirm that backups, keys and logs can be recovered and that staff know where to escalate incidents.",
  ),
  directives: note(
    "recurring",
    "44-3553",
    "Before exposure and continuously. Emergency instructions can require earlier action.",
    "Check which directives cover the agency and its assets as soon as each instruction is issued. Record the trigger and deadline for each affected asset.",
  ),
  remediate: note(
    "recurring",
    "patch",
    null,
    "Calculate the applicable deadline for each finding at intake. Document the action, verification and any remaining risk before sending the assessment for approval.",
  ),
  assessment: note(
    "prerequisite",
    "a130",
    "After implementation and before authorization",
    "Test the deployed boundary, including inherited controls and public data limits. Present unresolved findings and retest results to the official making the risk decision.",
  ),
  authorize: note(
    "approval",
    "a130",
    "Before operation and again when the authorization basis changes",
    "The agency authorizing official decides whether to accept risk for the integrated system. A denial stops operation. Contract acceptance and provider coverage cannot grant this approval.",
  ),
  notify: note(
    "prerequisite",
    "agu",
    "Upon agency authorization, for each covered use",
    "Match each offering to the agency authorization and send the required information to FedRAMP. Retain a receipt for each use before moving to the launch review.",
  ),
  launch: note(
    "approval",
    "a130",
    "Before initial launch and each significant release",
    "Compare the production build and proposed public fields with the actual approvals. Limit release to the cleared scope and prepare to reverse it if verification fails.",
  ),
  monitor: note(
    "recurring",
    "a130",
    "Continuously during operation",
    "Check for changes to the service, vendors, data uses and risk. A material change reopens the inventory and affected decisions before the agency relies on existing approvals.",
  ),
  oversight: note(
    "recurring",
    "48:37.6",
    "At contractual intervals, options and material changes",
    "Compare performance with the agreement. Use agency inspection rights, check subcontractors and route corrective action through the contracting officer.",
  ),
  cloudwatch: note(
    "recurring",
    "ccm",
    null,
    "Review each active offering’s reports and changes. If coverage changes or disappears, reopen the package decision for that offering and reassess the agency’s exposure.",
  ),
  urgent: note(
    "urgent",
    "incident",
    "Immediately on suspicion, during any phase",
    "Use the agency’s incident channels immediately. Security, privacy and records teams may have different reporting triggers. Preserve evidence in authorized systems and reassess before resuming.",
  ),
  evaluate: note(
    "recurring",
    "44-3555",
    null,
    "Schedule the agency’s control tests separately from its annual independent evaluation. Confirm each reporting office’s filing instructions and dates.",
  ),
  cycle: note(
    "review",
    "a130",
    "On review, renewal, redesign or retirement",
    "Continue monitoring an unchanged service, reopen its boundary for a material change, or arrange retirement. Recheck whether the authorization still covers the current use.",
  ),
  transfer: note(
    "prerequisite",
    "36:1236",
    "On exit or provider replacement, before final acceptance",
    "Recover readable copies and the context needed to use them. Test restoration before ending access and check every remaining provider copy against retention and hold instructions.",
  ),
  close: note(
    "approval",
    "44-3314",
    "Only on approved retirement",
    "Verify disposition authority and preserve permanent, unscheduled and held records. Withdraw access and endpoints only after arranging continuity and custody.",
  ),
};
