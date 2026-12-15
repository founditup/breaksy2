// One versioned source for the editorial queue, exports and public SEO build.
export const contentDate = '2026-12-05';
export const topics = [
  { id:'quit-smoking', name:'quitting smoking', keyword:'quit smoking', cue:'a cigarette break', action:'Put cigarettes, lighters and ashtrays out of your immediate environment. Choose a different place for the next break.', question:'Which place or person is most closely linked with smoking in this situation?', support:'Ask a clinician or pharmacist about evidence-based cessation support rather than choosing a medicine or dose from a blog.', source:'https://smokefree.gov/challenges-when-quitting/cravings-triggers' },
  { id:'quit-vaping', name:'quitting vaping', keyword:'quit vaping', cue:'reaching for a vape', action:'Notice where the device normally sits. Replace that reach with a prepared object such as a water bottle, and choose a vape-free place for the next activity.', question:'Is the cue the device being visible, a flavor, a social setting, or a break in attention?', support:'Nicotine dependence can need professional support. Discuss a quit approach with a qualified clinician, especially if symptoms are difficult to manage.', source:'https://smokefree.gov/quit-vaping' },
  { id:'reduce-alcohol', name:'changing drinking habits', keyword:'reduce alcohol', cue:'the usual drink', action:'Choose a non-alcohol-centered activity and arrange a way home that does not involve driving after drinking. Talk with a clinician before cutting down if dependence may be present.', question:'What does drinking seem to offer here: company, relief, a transition, or a familiar ritual?', support:'Alcohol withdrawal can be dangerous. If you drink heavily or have had withdrawal symptoms, seek medical advice before stopping or reducing. Severe shaking, confusion, hallucinations or seizures need urgent medical care.', source:'https://www.niaaa.nih.gov/health-professionals-communities' },
  { id:'phone-balance', name:'reducing automatic phone use', keyword:'reduce screen time', cue:'an automatic phone check', action:'Choose one app or notification to change rather than blocking everything. Keep access to work, accessibility, navigation and emergency tools.', question:'Was the phone use intentional, required, or a response to an idle moment?', support:'Screen-time totals are not a diagnosis. If phone use is seriously affecting sleep, relationships or daily functioning, discuss it with a qualified professional.', source:'https://www.apa.org/topics/social-media-internet' },
  { id:'habit-change', name:'changing a difficult habit', keyword:'change habits', cue:'the familiar automatic response', action:'Describe one observable action you want to change. Move one cue or prepare one alternative that fits the same place and time.', question:'What need does the old behavior meet, and what smaller response could meet some of that need?', support:'General habit planning is not treatment for addiction or a mental-health condition. Use professional support when safety, dependence or significant distress is involved.', source:'https://www.niddk.nih.gov/health-information/diet-nutrition/changing-habits-better-health' },
];

// Each context supplies a distinct obstacle, exercise and example, not just a title swap.
export const contexts = [
  ['first-day','on the first day','Too many changes at once can make a new plan hard to follow.','Write down the next ordinary situation you expect today and prepare one alternative before it happens.','Today I am protecting one decision, not proving that I can manage every future day.'],
  ['first-week','during the first week','Daily routines may keep presenting the same cues.','At the end of each day, note one situation that was easier and one that needs a different plan tomorrow.','The evening was harder than the morning; tomorrow I will arrange support earlier.'],
  ['at-work','at work','A workplace break may be both a social routine and a trigger.','Map one break location, one coworker who respects your boundary, and one short activity that does not require an explanation.','I am taking my break in the courtyard today. Want to walk with me?'],
  ['after-work','after work','The transition from obligations to free time can happen on autopilot.','Write a short arrival routine before you finish work: put your bag down, have something to eat if needed, and start a prepared activity.','I will make the first part of the evening predictable before deciding what comes next.'],
  ['weekends','on weekends','Unstructured time may remove the boundaries that help during the week.','Give one open block of time a beginning, an activity and an end; leave realistic room for rest.','Saturday afternoon needs a plan, but the whole weekend does not need a strict schedule.'],
  ['social-events','at social events','An invitation can bring pressure to follow everyone else.','Choose a boundary sentence, a supportive person and an independent exit option before you arrive.','Thanks, I am doing something different tonight. I do not need a debate about it.'],
  ['stress','during stress','A plan that needs calm concentration may be unrealistic in a stressful moment.','Choose one low-effort response, such as moving to a quieter space, and postpone non-urgent decisions until you feel steadier.','I need a quiet minute before I decide what to do next.'],
  ['boredom','when bored','Removing a familiar activity can leave an empty stretch of time.','Prepare three alternatives with different effort levels: something restful, something practical and something social.','If I have little energy, I can choose the restful option without treating that as failure.'],
  ['travel','while traveling','A different route or accommodation can remove familiar supports.','Save your support contact details and a brief plan offline; identify a suitable place to take a break at your destination.','If the travel schedule changes, I can still use the small version of my plan.'],
  ['evenings','in the evening','Fatigue can make a complicated plan difficult to start.','Prepare the easiest useful alternative earlier in the day and leave it somewhere visible.','Tonight I will choose the version that needs the least setup.'],
  ['mornings','in the morning','The first familiar cue may happen before you have thought about your goal.','Change the order or location of one part of your morning and put the replacement cue in place the night before.','Before starting the usual routine, I will pause and choose the first step deliberately.'],
  ['with-friends','with friends','People may offer the old routine without knowing your plans.','Ask one friend for a specific kind of support and make clear that monitoring or criticism is not helpful.','Please invite me to the activity, but skip offering me the thing I am trying to change.'],
  ['alone','when alone','It can be harder to ask for support when nobody is already nearby.','Choose one person or moderated support space you can contact, and write a message before a difficult moment.','Could you keep me company for a few minutes? I do not need you to solve everything.'],
  ['after-a-slip','after a setback','Shame can turn one event into a reason to abandon the whole plan.','Write what happened immediately before the setback, what support was missing, and one change for the next similar situation.','I can describe what happened honestly without deciding that the entire effort was pointless.'],
  ['strong-urges','during a strong urge','A long explanation may be hard to use when the urge feels immediate.','Move away from the cue where safe, delay the next decision, and contact your support person; seek medical help for concerning symptoms.','I will focus on the next safe action rather than argue with the entire urge.'],
  ['poor-sleep','after poor sleep','A tired day may not support the same plan as a rested day.','Reduce optional demands and choose a low-effort alternative; avoid using tiredness as a reason to take risks.','Today I will make my plan simpler, not demand more willpower.'],
  ['celebrations','during celebrations','A reward or toast may be tied to the behavior you are changing.','Suggest an activity, food or shared ritual that lets you participate without crossing your chosen boundary.','I still want to celebrate with you; let us choose a way that works for both of us.'],
  ['relationships','in relationships','Unspoken expectations can create conflict around a personal goal.','Explain one boundary and one helpful action; ask the other person what is realistic for them too.','Encouragement helps me more than checking up on me. Could we agree on what support looks like?'],
  ['long-term','for the long term','A familiar plan may stop matching your current routines.','Review a recent difficult situation and a recent success; keep the useful parts and change one part that no longer fits.','My plan can change as my life changes without losing the progress I have made.'],
  ['privately','while keeping it private','You may want support without disclosing your goal to everyone.','Choose what to record, who can see it and where to store it. Keep sensitive notes out of shared devices or public posts.','I can ask for company without sharing details I am not ready to discuss.'],
];

export const formats = ['practical-plan','checklist','conversation-guide','reflection'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function sectionsFor(topic, context, format) {
  const [, where, obstacle, exercise, example] = context;
  const setting = `${topic.name} ${where}`;
  const shared = [
    {heading:'The situation to prepare for',body:`When you are ${setting}, the useful unit of change is a specific situation rather than a promise to be different forever. ${obstacle} Look for the place, time and people around ${topic.cue}. Describe what happens without labeling yourself as weak or successful. A precise description gives you something you can change and discuss with a support person.`},
    {heading:'A context-specific exercise',body:`${exercise} ${topic.action} Keep the alternative small enough to use on an ordinary day. Check that it is available, affordable and safe in your actual setting. If it requires equipment or privacy you do not have, choose another version before the situation arrives. The point is a workable option, not an impressive plan.`},
  ];
  const unique = {
    'practical-plan':[
      {heading:'Write an if-then plan',body:`Use this structure: If I notice ${topic.cue} ${where}, then I will pause, use my prepared alternative and decide whether to contact support. ${topic.question} Put the answer beside your plan so you can see the need behind the cue. Add a backup for days when the first option is unavailable. You can change the location, shorten the activity or ask someone to stay with you.`},
      {heading:'Try it and adjust one detail',body:`Use the plan in the next suitable situation rather than waiting for an ideal day. Afterwards, record what you noticed, which action you actually used and what got in the way. Do not invent a score for how well you should have felt. Compare the plan with what happened and change one detail. Example reminder: "${example}"`},
    ],
    'checklist':[
      {heading:'Before the situation: five checks',body:`Check the cue: can you name what normally happens? Check the alternative: is it ready now? Check your surroundings: can you move somewhere more suitable? Check support: who can you contact without needing a long explanation? Check your exit: what will you do if the situation becomes unsafe or your boundary is not respected? Write the answers in plain language rather than treating a checked box as proof that the situation will be easy.`},
      {heading:'Afterwards: three useful observations',body:`Record one thing that helped, one obstacle and one change for the next attempt. ${topic.question} If you used none of the checklist, find the first point where it stopped being usable. Make that point easier rather than adding more items. A note you could keep beside the checklist is: "${example}" Review the list before the next similar situation, not only after a difficult one.`},
    ],
    'conversation-guide':[
      {heading:'Make a clear support request',body:`Start with a request that another person can act on: "${example}" Then name whether you want listening, company, a different activity or practical help. Avoid asking someone to guarantee that you will not struggle. Explain what is unhelpful, such as teasing or repeated offers, without assuming that the person already understands your goal. They can respect your boundary even if they do not share the same goal.`},
      {heading:'If the conversation is difficult',body:`Repeat your boundary once, suggest an alternative, and leave the conversation if it becomes hostile. You do not owe everyone the details of your health or history. ${topic.question} Share that answer only with someone you trust. If the person cannot provide the kind of support you need, use another contact or an appropriate moderated support service. A peer conversation is not a replacement for urgent or professional care.`},
    ],
    'reflection':[
      {heading:'Use a short observation log',body:`Write four lines: the situation, the cue, the response and the result. ${topic.question} Record observable details, such as where you were and what you tried, rather than guessing what the event says about your character. You can include how you felt without needing to make the entry positive. Keep it private if public sharing would make honest reflection harder.`},
      {heading:'Turn the observation into an experiment',body:`Choose one change that follows from the log. Keep the setting similar enough that you can tell whether the change is useful, but never repeat an unsafe situation for the sake of comparison. After the next attempt, ask whether the new response was available and whether you would choose it again. Your reminder can be: "${example}" A pattern across several observations is more informative than judging your whole effort from a single day.`},
    ],
  };
  return [...shared,...unique[format],{heading:'Safety and scope',body:`${topic.support} This draft offers general educational ideas, not a diagnosis, personalized treatment or a promised outcome. Its practical examples are editorial suggestions and need individual judgment. Breaksy can help you record a plan or ask for support, but an app should not be your only source of help when there is immediate danger. Review the linked resources and discuss questions about your health with a qualified professional.`}];
}

export const keywordTargets = topics.flatMap((topic) => contexts.map((context) => ({
  keyword:`${topic.keyword} ${context[1]}`,topic:topic.id,context:context[0],intent:'informational',volume:null,
})));

export const programmaticPosts = topics.flatMap((topic) => contexts.flatMap((context) => formats.map((format) => {
  const slug = `${topic.id}-${context[0]}-${format}`;
  const title = `${cap(topic.name)} ${context[1]}: ${format.replaceAll('-',' ')}`;
  const sections = sectionsFor(topic,context,format);
  const wordCount = sections.reduce((n,s) => n+s.body.split(/\s+/).length,0);
  return {
    slug,title,topic:topic.id,format,keyword:`${topic.keyword} ${context[1]}`,
    excerpt:`A ${format.replaceAll('-',' ')} for ${topic.name} ${context[1]}, with a specific exercise, support options and safety boundaries.`,
    answer:`For ${topic.name} ${context[1]}, start by identifying the immediate cue and preparing one safe alternative. ${context[3]} ${topic.action}`,
    sections,readMinutes:Math.ceil(wordCount/200),wordCount,
    sources:[{title:'Further reading from a public health or professional resource',url:topic.source}],
    relatedSlugs:formats.filter(f=>f!==format).map(f=>`${topic.id}-${context[0]}-${f}`),
    createdAt:contentDate,status:'draft',author:'Breaksy content team',
    disclosure:'Programmatically prepared draft. Not clinically or editorially reviewed.',
    quality:{original_value:false,expert_review:false,sources_verified:false,medical_safety:false},
  };
})));

export function canPublish(post) {
  return post.status === 'published' && !!post.reviewedBy?.trim() && /^\d{4}-\d{2}-\d{2}$/.test(post.reviewedAt || '')
    && post.reviewedAt <= contentDate && ['original_value','expert_review','sources_verified','medical_safety'].every(key=>post.quality?.[key] === true);
}

export function articleMarkdown(post) {
  return `# ${post.title}\n\nStatus: ${post.status}\nPrimary keyword: ${post.keyword}\n${post.disclosure}\n\n## Quick answer\n${post.answer}\n\n${post.sections.map(s=>`## ${s.heading}\n${s.body}`).join('\n\n')}\n\n## Sources\n${post.sources.map(s=>`- [${s.title}](${s.url})`).join('\n')}\n\n## Related articles\n${post.relatedSlugs.map(s=>`- /blog/${s}`).join('\n')}\n`;
}
