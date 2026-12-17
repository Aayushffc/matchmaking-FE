import type {
  ActivityLog,
  Introduction,
  IntroductionEvent,
  Member,
  MemberResponse,
  PairExclusion,
} from "@/types/domain";

export interface InitiateIntroductionInput {
  firstMember: Member;
  secondMember: Member;
  matchmakerName: string;
  compatibilityScore: number;
  compatibilitySummary: string;
  existingCount: number;
}

export function createIntroductionRecord(input: InitiateIntroductionInput): {
  introduction: Introduction;
  activity: ActivityLog;
} {
  const now = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const id = `intro-${crypto.randomUUID().slice(0, 8)}`;
  const referenceCode = `INT-${2042 + input.existingCount}`;

  const events: IntroductionEvent[] = [
    {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      introductionId: id,
      eventType: "initiated",
      actorLabel: input.matchmakerName,
      description: `Selected ${input.secondMember.fullName} (${input.compatibilityScore}% compatibility) for ${input.firstMember.fullName} and initiated introduction.`,
      createdAt: now,
    },
    {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      introductionId: id,
      eventType: "first_email_sent",
      actorLabel: "Introduction Dispatch",
      description: `Sent ${input.secondMember.fullName}'s curated profile dossier to ${input.firstMember.fullName} with secure Yes/No response links.`,
      createdAt: now,
    },
  ];

  const introduction: Introduction = {
    id,
    referenceCode,
    firstMemberId: input.firstMember.id,
    secondMemberId: input.secondMember.id,
    matchmakerName: input.matchmakerName,
    compatibilityScore: input.compatibilityScore,
    compatibilitySummary: input.compatibilitySummary,
    status: "awaiting_first_response",
    firstMemberNotifiedOfDecline: false,
    matchmakerNotifiedOfAcceptance: false,
    expiresAt,
    createdAt: now,
    updatedAt: now,
    events,
  };

  const activity: ActivityLog = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    actionType: "introduction_started",
    title: `Introduction ${referenceCode} dispatched`,
    description: `${input.matchmakerName} sent ${input.secondMember.fullName}'s profile to ${input.firstMember.fullName} (${input.compatibilityScore}% match).`,
    actorName: input.matchmakerName,
    memberId: input.firstMember.id,
    introductionId: id,
    createdAt: now,
  };

  return { introduction, activity };
}

export function transitionFirstResponse(
  introduction: Introduction,
  firstMember: Member,
  secondMember: Member,
  response: MemberResponse,
): {
  updatedIntroduction: Introduction;
  newExclusion?: PairExclusion;
  activity: ActivityLog;
} {
  if (introduction.status !== "awaiting_first_response") {
    throw new Error("Introduction is not awaiting first member response.");
  }

  const now = new Date().toISOString();

  if (response === "no") {
    const newEvents: IntroductionEvent[] = [
      ...introduction.events,
      {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        introductionId: introduction.id,
        eventType: "first_response_no",
        actorLabel: firstMember.fullName,
        description: `${firstMember.fullName} selected No via secure introduction link.`,
        createdAt: now,
      },
      {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        introductionId: introduction.id,
        eventType: "pair_excluded",
        actorLabel: "Exclusion Registry",
        description: `Pair added to exclusion history. Ready to proceed with the next eligible candidate for ${firstMember.fullName}.`,
        createdAt: now,
      },
    ];

    const updatedIntroduction: Introduction = {
      ...introduction,
      status: "declined",
      firstMemberResponse: "no",
      firstMemberRespondedAt: now,
      updatedAt: now,
      events: newEvents,
    };

    const newExclusion: PairExclusion = {
      id: `excl-${crypto.randomUUID().slice(0, 8)}`,
      memberAId: firstMember.id,
      memberBId: secondMember.id,
      reason: "declined",
      introductionId: introduction.id,
      createdAt: now,
    };

    const activity: ActivityLog = {
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      actionType: "pair_excluded",
      title: `${introduction.referenceCode} declined at Stage 1`,
      description: `${firstMember.fullName} declined ${secondMember.fullName}; pair added to exclusion history.`,
      actorName: firstMember.fullName,
      memberId: firstMember.id,
      introductionId: introduction.id,
      createdAt: now,
    };

    return { updatedIntroduction, newExclusion, activity };
  }

  // response === "yes" -> advance to Stage 2
  const newEvents: IntroductionEvent[] = [
    ...introduction.events,
    {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      introductionId: introduction.id,
      eventType: "first_response_yes",
      actorLabel: firstMember.fullName,
      description: `${firstMember.fullName} selected Yes via secure introduction link.`,
      createdAt: now,
    },
    {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      introductionId: introduction.id,
      eventType: "second_email_sent",
      actorLabel: "Introduction Dispatch",
      description: `Sent ${firstMember.fullName}'s profile dossier to ${secondMember.fullName} for Stage 2 response.`,
      createdAt: now,
    },
  ];

  const updatedIntroduction: Introduction = {
    ...introduction,
    status: "awaiting_second_response",
    firstMemberResponse: "yes",
    firstMemberRespondedAt: now,
    updatedAt: now,
    events: newEvents,
  };

  const activity: ActivityLog = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    actionType: "response_recorded",
    title: `Stage 1 accepted on ${introduction.referenceCode}`,
    description: `${firstMember.fullName} responded Yes; profile dispatched to ${secondMember.fullName}.`,
    actorName: "Introduction Dispatch",
    memberId: firstMember.id,
    introductionId: introduction.id,
    createdAt: now,
  };

  return { updatedIntroduction, activity };
}

export function transitionSecondResponse(
  introduction: Introduction,
  firstMember: Member,
  secondMember: Member,
  response: MemberResponse,
): {
  updatedIntroduction: Introduction;
  newExclusion?: PairExclusion;
  activity: ActivityLog;
} {
  if (introduction.status !== "awaiting_second_response") {
    throw new Error("Introduction is not awaiting second member response.");
  }

  const now = new Date().toISOString();

  if (response === "no") {
    const newEvents: IntroductionEvent[] = [
      ...introduction.events,
      {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        introductionId: introduction.id,
        eventType: "second_response_no",
        actorLabel: secondMember.fullName,
        description: `${secondMember.fullName} selected No via secure introduction link.`,
        createdAt: now,
      },
      {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        introductionId: introduction.id,
        eventType: "pair_excluded",
        actorLabel: "Exclusion Registry",
        description: "Pair excluded from future matchmaking recommendations.",
        createdAt: now,
      },
      {
        id: `evt-${crypto.randomUUID().slice(0, 8)}`,
        introductionId: introduction.id,
        eventType: "first_member_notified_decline",
        actorLabel: "Introduction Dispatch",
        description: `Sent courteous update to ${firstMember.fullName} that the introduction was not accepted. No matchmaker mutual-acceptance alert sent.`,
        createdAt: now,
      },
    ];

    const updatedIntroduction: Introduction = {
      ...introduction,
      status: "declined",
      secondMemberResponse: "no",
      secondMemberRespondedAt: now,
      firstMemberNotifiedOfDecline: true,
      matchmakerNotifiedOfAcceptance: false,
      updatedAt: now,
      events: newEvents,
    };

    const newExclusion: PairExclusion = {
      id: `excl-${crypto.randomUUID().slice(0, 8)}`,
      memberAId: firstMember.id,
      memberBId: secondMember.id,
      reason: "declined",
      introductionId: introduction.id,
      createdAt: now,
    };

    const activity: ActivityLog = {
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      actionType: "pair_excluded",
      title: `${introduction.referenceCode} declined at Stage 2`,
      description: `${secondMember.fullName} declined; ${firstMember.fullName} notified and pair excluded.`,
      actorName: secondMember.fullName,
      memberId: secondMember.id,
      introductionId: introduction.id,
      createdAt: now,
    };

    return { updatedIntroduction, newExclusion, activity };
  }

  // Mutual Yes!
  const newEvents: IntroductionEvent[] = [
    ...introduction.events,
    {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      introductionId: introduction.id,
      eventType: "second_response_yes",
      actorLabel: secondMember.fullName,
      description: `${secondMember.fullName} selected Yes via secure introduction link.`,
      createdAt: now,
    },
    {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      introductionId: introduction.id,
      eventType: "matchmaker_notified_mutual",
      actorLabel: "Introduction Dispatch",
      description: `Mutual acceptance confirmed! Notified ${introduction.matchmakerName} to coordinate next steps.`,
      createdAt: now,
    },
  ];

  const updatedIntroduction: Introduction = {
    ...introduction,
    status: "mutually_accepted",
    secondMemberResponse: "yes",
    secondMemberRespondedAt: now,
    matchmakerNotifiedOfAcceptance: true,
    updatedAt: now,
    events: newEvents,
  };

  const activity: ActivityLog = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    actionType: "mutual_match",
    title: `Mutual acceptance on ${introduction.referenceCode}`,
    description: `${firstMember.fullName} and ${secondMember.fullName} both responded Yes. ${introduction.matchmakerName} notified.`,
    actorName: introduction.matchmakerName,
    memberId: firstMember.id,
    introductionId: introduction.id,
    createdAt: now,
  };

  return { updatedIntroduction, activity };
}
