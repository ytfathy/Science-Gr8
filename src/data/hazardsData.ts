/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Quarter 2 — Lesson 4: Natural Hazards & Natural Disasters (NGSS MS-ESS3-2)
 * Source: Grade_8_Natural_Disasters_Student_Worksheet.pdf
 * The worksheet has no answer key: answers, explanations and model answers were written from its lesson summary.
 */

import type { Q2QuizItem } from './chemistryData.js';

export interface HazardNote {
  id: string;
  level: number;
  category: 'Hazards';
  title: string;
  keyTakeaway: string;
  scientificConcept: string;
  sourceReference: string;
  icon: string;
}

/** Lesson summary: shown in the lesson and in the Quarter 2 Field Notebook. */
export const HAZARD_NOTES: HazardNote[] = [
  {
    id: 'q2-note-hazard',
    level: 4,
    category: 'Hazards',
    title: 'What Is a Natural Hazard?',
    keyTakeaway:
      'A natural hazard is a naturally occurring event or phenomenon that has the potential to cause widespread injury, death, and property or environmental damage.',
    scientificConcept:
      'Examples: floods, storms, droughts, avalanches, wildfires, earthquakes, tsunamis, hurricanes, tornadoes, volcanic eruptions, the spread of disease, and space-related hazards like meteorite impacts. Humans cannot control the underlying causes, but human activities can influence how strong and how frequent hazards are. Studying hazards helps us find high-risk areas and reduce destruction.',
    sourceReference: 'Natural Hazards Worksheet • Part 1, Section 1',
    icon: '⚠️',
  },
  {
    id: 'q2-note-disaster',
    level: 4,
    category: 'Hazards',
    title: 'Hazard vs. Disaster',
    keyTakeaway:
      'A natural hazard becomes a natural disaster when it actually strikes and causes widespread injury, death, property damage, or severe ecosystem harm.',
    scientificConcept:
      'As the human population grows and expands into vulnerable areas, natural disasters become more frequent and more severe. For example, paving land with roads and buildings stops heavy rain from soaking into the soil. The water runs over the surface quickly and can flood a city.',
    sourceReference: 'Natural Hazards Worksheet • Part 1, Section 2',
    icon: '🏚️',
  },
  {
    id: 'q2-note-geologic',
    level: 4,
    category: 'Hazards',
    title: 'Geologic Hazards',
    keyTakeaway:
      'Geologic hazards are caused by Earth processes such as tectonic plate motion or erosion. They often happen suddenly, with little or no warning.',
    scientificConcept:
      "Examples: earthquakes, tsunamis, landslides, and volcanic eruptions. An earthquake happens when moving slabs of Earth's crust release built-up energy and cause violent shaking. A tsunami is a powerful ocean wave triggered by an earthquake, a landslide, or a volcanic eruption.",
    sourceReference: 'Natural Hazards Worksheet • Part 1, Section 3',
    icon: '🌋',
  },
  {
    id: 'q2-note-weather',
    level: 4,
    category: 'Hazards',
    title: 'Weather & Climate Hazards',
    keyTakeaway:
      'Weather describes atmospheric conditions at a specific time. Climate describes long-term weather patterns.',
    scientificConcept:
      'Examples: droughts, hurricanes, tornadoes, blizzards, severe thunderstorms, and floods. Severe storms bring heavy rain, lightning, high winds, and hail. A tornado is a rapidly spinning column of air that extends from a cloud to the ground. Floods occur when heavy rain cannot soak into the ground. Droughts happen when a long lack of rain dries out the land and plants cannot get water.',
    sourceReference: 'Natural Hazards Worksheet • Part 1, Section 4',
    icon: '🌪️',
  },
  {
    id: 'q2-note-data',
    level: 4,
    category: 'Hazards',
    title: 'Global Disaster Trends (1995–2015)',
    keyTakeaway: 'Floods (43%) and storms (28%) together made up 71% of natural disasters worldwide.',
    scientificConcept:
      'CRED data for 1995–2015 lists 3,062 floods, 2,018 storms, 562 earthquakes, 405 extreme temperature events, 387 landslides, 334 droughts, 251 wildfires, and 111 volcanic eruptions.',
    sourceReference: 'Natural Hazards Worksheet • Part 1, Section 5 & Table 1',
    icon: '📊',
  },
];

/** Table 1: Worldwide Natural Disaster Occurrences (1995–2015). Percentages are as printed in the worksheet. */
export const DISASTER_OCCURRENCES: { hazard: string; icon: string; occurrences: number; percent: number }[] = [
  { hazard: 'Flood', icon: '🌊', occurrences: 3062, percent: 43 },
  { hazard: 'Storm', icon: '⛈️', occurrences: 2018, percent: 28 },
  { hazard: 'Earthquake', icon: '🏚️', occurrences: 562, percent: 8 },
  { hazard: 'Extreme Temperature', icon: '🌡️', occurrences: 405, percent: 6 },
  { hazard: 'Landslide', icon: '⛰️', occurrences: 387, percent: 5 },
  { hazard: 'Drought', icon: '🏜️', occurrences: 334, percent: 5 },
  { hazard: 'Wildfire', icon: '🔥', occurrences: 251, percent: 3 },
  { hazard: 'Volcanic Eruption', icon: '🌋', occurrences: 111, percent: 2 },
];

/** Worksheet Part 2 (Q1–Q20). Options keep the worksheet's A–D order; the screens shuffle them. */
export const Q2_LEVEL_4_QUIZ: (Q2QuizItem & { imageNote?: string })[] = [
  {
    id: 'q2l4_q1',
    question: 'What is the scientific definition of a natural hazard according to the lesson glossary?',
    options: [
      'A human-made industrial accident that damages city infrastructure',
      'A natural process or phenomenon that may cause widespread injury, death, and property damage',
      'A temporary shift in atmospheric pressure caused strictly by environmental pollution',
      'An emergency event caused exclusively by space debris impacting populated areas',
    ],
    correctAnswer: 1,
    explanation: 'A natural hazard occurs naturally and has the potential to cause widespread injury, death, and property or environmental damage.',
  },
  {
    id: 'q2l4_q2',
    question: 'Which of the following is explicitly categorized in the lesson text as a space-related natural hazard?',
    options: ['Avalanche', 'Wildfire', 'Meteorite impact', 'Volcanic eruption'],
    correctAnswer: 2,
    explanation: 'Meteorites come from space. Avalanches, wildfires, and volcanic eruptions all start on Earth.',
  },
  {
    id: 'q2l4_q3',
    question: 'What critical factor transforms a natural hazard into a natural disaster?',
    options: [
      'When it occurs in an uninhabited wilderness area',
      'When it causes widespread injury, death, property damage, or ecosystem damage',
      'When it is predicted by meteorologists more than a month in advance',
      'When it is caused directly by human technological activity',
    ],
    correctAnswer: 1,
    explanation: 'A hazard is a possible danger. It becomes a disaster when it actually strikes and causes widespread harm.',
  },
  {
    id: 'q2l4_q4',
    question: 'How does human population growth affect the frequency and impact of natural disasters?',
    options: [
      'It eliminates natural hazards by expanding technological controls',
      'As human population grows and affects heavily populated areas, the number of natural disasters increases',
      'Population growth causes geologic tectonic plates to move slower',
      'It reduces the likelihood of weather hazards becoming disasters',
    ],
    correctAnswer: 1,
    explanation: 'More people living in vulnerable areas means that more hazards strike people and property, so more of them become disasters.',
  },
  {
    id: 'q2l4_q5',
    question: 'Why does paving land with roads and buildings increase flood disaster risks?',
    options: [
      'Paved surfaces absorb rainwater too quickly, drying out local soil',
      "Roads and buildings prevent heavy rain from soaking into the ground, causing water to run over Earth's surface",
      'Paved roads increase atmospheric temperature, triggering immediate thunderstorms',
      'Construction activities cause minor earthquakes that release groundwater',
    ],
    correctAnswer: 1,
    explanation: 'Water cannot soak through pavement. It runs over the surface quickly and can flood the city.',
  },
  {
    id: 'q2l4_q6',
    question: 'What underlying Earth processes cause geologic hazards?',
    options: [
      'Tectonic plate motion or erosion',
      'Atmospheric pressure shifts and severe thunderstorm clouds',
      'Solar flares and gravitational pulls from meteorite impacts',
      'Global ocean currents and seasonal temperature variations',
    ],
    correctAnswer: 0,
    explanation: 'Geologic hazards such as earthquakes, volcanic eruptions, and landslides come from tectonic plate motion or the erosion of soil and rock.',
  },
  {
    id: 'q2l4_q7',
    question: 'What key operational characteristic is shared by many geologic hazards like earthquakes and landslides?',
    options: [
      'They only occur during specific winter months',
      'They can happen quickly or without warning',
      'They can be completely prevented by planting trees',
      'They are always accompanied by heavy hail and lightning',
    ],
    correctAnswer: 1,
    explanation: 'Geologic hazards often occur suddenly, with little or no advance warning.',
  },
  {
    id: 'q2l4_q8',
    question: 'What physical mechanism generates an earthquake?',
    options: [
      'Heavy surface rain saturating deep rock layers',
      "Slabs of Earth's crust move and release energy, causing violent shaking",
      'Spinning air columns descending from storm clouds',
      'Rapid evaporation of coastal seawater',
    ],
    correctAnswer: 1,
    explanation: "Energy builds up as slabs of Earth's crust move. When it is released, the ground shakes violently.",
  },
  {
    id: 'q2l4_q9',
    question: 'What triggers a powerful ocean wave known as a tsunami?',
    options: [
      'Movement of ocean water after an earthquake, a landslide, or a volcanic eruption',
      'High winds during a severe blizzard over coastal waters',
      'Long-term drought conditions altering sea levels',
      'Rapid spinning air columns reaching the water surface',
    ],
    correctAnswer: 0,
    explanation: 'An earthquake, landslide, or volcanic eruption under the sea moves a huge amount of water, which starts the tsunami. Wind does not cause it.',
  },
  {
    id: 'q2l4_q10',
    question: 'How does the lesson material distinguish between weather and climate?',
    options: [
      'Weather describes long-term patterns; climate describes atmospheric conditions at any given time',
      'Weather describes atmospheric conditions at any given time; climate describes long-term weather patterns',
      'Weather refers only to temperature; climate refers only to ocean waves',
      'Weather applies to geologic hazards; climate applies to space hazards',
    ],
    correctAnswer: 1,
    explanation: 'Weather is what the atmosphere is like at a specific time. Climate is the pattern of weather over a long time.',
  },
  {
    id: 'q2l4_q11',
    question: 'Which group of phenomena is classified under weather and climate hazards?',
    options: [
      'Landslides, earthquakes, tsunamis, volcanic eruptions',
      'Meteorite impacts, disease spread, tectonic subduction',
      'Droughts, hurricanes, tornadoes, blizzards, severe thunderstorms, and floods',
      'Erosion, crustal shaking, mantle convection, continental drift',
    ],
    correctAnswer: 2,
    explanation: 'These hazards all come from conditions in the atmosphere. Landslides, earthquakes, tsunamis, and volcanic eruptions are geologic hazards.',
  },
  {
    id: 'q2l4_q12',
    question: 'What specific atmospheric conditions characterize severe storms?',
    options: [
      'Molten rock, ash plumes, seismic waves, and crustal fractures',
      'Heavy rain, lightning, high winds, and hail',
      'Space radiation, solar flare particles, and dust clouds',
      'Dry topsoil, low groundwater, and prolonged cloudless skies',
    ],
    correctAnswer: 1,
    explanation: 'Severe storms bring heavy rain, lightning, high winds, and hail, and they can also produce tornadoes.',
  },
  {
    id: 'q2l4_q13',
    question: 'According to the lesson, when does heavy rainfall result in a flood?',
    options: [
      'When water evaporates immediately into the cloud layer',
      "When heavy rain cannot soak into the ground and runs over Earth's surface",
      'When ocean waves move inland after an undersea earthquake',
      'When tectonic plates slide past each other during a storm',
    ],
    correctAnswer: 1,
    explanation: 'If the ground cannot take in the rain, the water stays on the surface, runs off, and causes a flood.',
  },
  {
    id: 'q2l4_q14',
    question: 'What primary environmental impact occurs during a drought?',
    options: [
      'Soil becomes oversaturated and causes mudslides',
      'Too little rain causes the land to dry out, and plants are unable to get needed water',
      'Atmospheric pressure drops violently, forming spinning funnels',
      'Ocean water surges onto land, drowning vegetation',
    ],
    correctAnswer: 1,
    explanation: 'A drought is a long period with too little rain. The land dries out and plants cannot get the water they need.',
  },
  {
    id: 'q2l4_q15',
    question: 'What is the lesson definition of a tornado?',
    options: [
      "A sudden shaking of Earth's crust caused by tectonic movement",
      'A rapidly spinning column of air that extends from a cloud to the ground',
      'A massive ocean wave generated by a submarine eruption',
      'A long-term heat wave that dries out agricultural soil',
    ],
    correctAnswer: 1,
    explanation: 'A tornado is a rapidly spinning column of air reaching from a storm cloud down to the ground.',
  },
  {
    id: 'q2l4_q16',
    question: 'Based on CRED data (1995–2015), which natural hazard was the most frequent worldwide?',
    options: ['Storms (28%)', 'Earthquakes (8%)', 'Floods (3,062 occurrences; 43% of total)', 'Wildfires (3%)'],
    correctAnswer: 2,
    explanation: 'Floods had the most occurrences: 3,062, which is 43% of the total.',
  },
  {
    id: 'q2l4_q17',
    question: 'According to the 1995–2015 global disaster statistics, what percentage of occurrences were storms?',
    options: ['43%', '28%', '8%', '5%'],
    correctAnswer: 1,
    explanation: 'There were 2,018 storms, which is 28% of the total. Floods were 43% and earthquakes were 8%.',
  },
  {
    id: 'q2l4_q18',
    question: 'Which natural hazard recorded 562 occurrences (8% of total) globally from 1995 to 2015?',
    options: ['Drought', 'Landslide', 'Earthquake', 'Extreme temperature'],
    correctAnswer: 2,
    explanation: 'Earthquakes had 562 occurrences (8%). Extreme temperature had 405, landslides 387, and droughts 334.',
  },
  {
    id: 'q2l4_q19',
    question: 'What role do humans play regarding the causes and mitigation of natural hazards?',
    options: [
      'Humans can control the causes of earthquakes and storms through technology',
      'Humans cannot control the causes of natural hazards, but can identify high-risk areas and prepare to lessen destruction',
      'Human activities have zero effect on the intensity or frequency of any hazard',
      'Humans can stop volcanic eruptions by sealing vent openings',
    ],
    correctAnswer: 1,
    explanation: 'We cannot control what causes natural hazards, but we can find high-risk areas and prepare, which reduces the damage.',
  },
  {
    id: 'q2l4_q20',
    question: 'Based on the U.S. hazard map in the lesson, which two hazard risks are specifically mapped across regions?',
    options: [
      'Earthquake risk and Tsunami risk',
      'Wildfire risk and Drought risk',
      'Tornado risk and Hurricane risk',
      'Landslide risk and Avalanche risk',
    ],
    correctAnswer: 2,
    explanation:
      'The map shows tornado risk and hurricane risk. In the U.S., tornadoes are most common in the central states, and hurricanes strike the Atlantic and Gulf coasts.',
    imageNote: 'Needs the U.S. hazard map from the textbook, which the worksheet does not include. Keeps it out of the exam builder.',
  },
];

export interface WritingQuestion {
  id: string;
  number: number;
  title: string;
  prompt: string;
  modelAnswer: string[];
}

/** Worksheet Part 3 (Q21–Q25). Not scored: students write, then compare with the model answer. */
export const HAZARD_WRITING_QUESTIONS: WritingQuestion[] = [
  {
    id: 'q2l4_w21',
    number: 21,
    title: 'Hazard vs. Disaster Distinction',
    prompt:
      'Using definitions and details from the lesson, explain the difference between a natural hazard and a natural disaster. Provide one specific example of how a hazard can become a disaster.',
    modelAnswer: [
      'A natural hazard is a natural event that has the potential to cause widespread injury, death, and damage. It becomes a natural disaster when it actually strikes and causes that widespread harm.',
      'Example: heavy rain is a hazard. If it falls on a paved city where the water cannot soak into the ground, it runs over the surface, floods homes and streets, and becomes a disaster.',
    ],
  },
  {
    id: 'q2l4_w22',
    number: 22,
    title: 'Geologic vs. Weather/Climate Hazards',
    prompt:
      'Compare Geologic Hazards with Weather and Climate Hazards. List two examples of each type and describe how the underlying physical processes that cause them differ.',
    modelAnswer: [
      'Geologic hazards, such as earthquakes and volcanic eruptions, are caused by Earth processes like tectonic plate motion or erosion. They often happen suddenly, with little or no warning.',
      'Weather and climate hazards, such as hurricanes and droughts, are caused by conditions in the atmosphere, like storms or a long lack of rain.',
      'So the main difference is the source: geologic hazards come from the movement of rock and soil, while weather and climate hazards come from the atmosphere.',
    ],
  },
  {
    id: 'q2l4_w23',
    number: 23,
    title: 'Data Analysis: Disaster Statistics',
    prompt:
      'Examine the worldwide natural disaster occurrences table (1995–2015). Identify the two most frequent hazards and analyze why water and atmospheric hazards account for over 70% of total global disasters.',
    modelAnswer: [
      'The two most frequent hazards are floods (3,062; 43%) and storms (2,018; 28%). Together they make 43% + 28% = 71% of all disasters.',
      'Rain and storms happen often and in most parts of the world, while earthquakes and volcanic eruptions happen mainly near tectonic plate boundaries.',
      'Storms also bring the heavy rain that causes floods, and many people live in cities where pavement stops the rain from soaking into the ground.',
    ],
  },
  {
    id: 'q2l4_w24',
    number: 24,
    title: 'Critical Thinking: Human Infrastructure & Urbanization',
    prompt:
      'The lesson notes that human activity does not cause natural hazards, but human infrastructure (like roads and pavement) alters natural processes and increases disaster risk. Analyze how urbanization transforms natural land absorption, and propose two evidence-based engineering or urban planning solutions that cities can implement to prevent natural heavy rains from becoming catastrophic flood disasters.',
    modelAnswer: [
      'Natural soil and plants absorb rain. Urbanization covers the soil with roads and buildings, so the rain cannot soak in. It becomes fast surface runoff that collects in low areas and floods them.',
      'Solution 1: use permeable pavement for parking areas and sidewalks, so that water passes through to the soil below and runoff decreases.',
      'Solution 2: add parks, rain gardens, and retention ponds, which absorb or hold the rainwater and release it slowly.',
    ],
  },
  {
    id: 'q2l4_w25',
    number: 25,
    title: 'Critical Thinking: Multi-Hazard Risk & Community Preparedness',
    prompt:
      'Imagine a coastal city located near a tectonic subduction zone that also experiences seasonal hurricanes. Based on your knowledge of geologic hazards (earthquakes, tsunamis) and weather hazards (hurricanes, floods), contrast the warning time and predictability of these two hazard types, and design a comprehensive 3-part Community Emergency Preparedness Plan to protect human lives and property.',
    modelAnswer: [
      'Earthquakes strike with little or no warning, and a tsunami may follow within minutes. Hurricanes come in a known season and can be tracked for days, so people have time to prepare.',
      'Part 1 – Warn: install earthquake and tsunami sensors, sirens, and phone alerts, and follow hurricane forecasts.',
      'Part 2 – Build: make buildings earthquake-resistant, keep homes and hospitals out of low coastal land, and improve drainage and sea walls.',
      'Part 3 – Practice: mark evacuation routes to high ground, hold regular drills, open shelters, and have every family keep an emergency kit.',
    ],
  },
];
