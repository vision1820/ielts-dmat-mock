/* Rotating Writing and Speaking banks + Likely Topics notes.
   Themes follow topics that recur in test-taker reports; prompts are original. */

/* ---------- Writing Task 1: chart templates with fresh numbers each attempt ---------- */
const T1_TEMPLATES = [
 { id:"commute", type:"bar", unit:"%", title:"Methods of travel to work",
   prompt:y=>`The chart below shows the percentage of workers in one European city who used different methods to travel to work in ${y[0]} and ${y[1]}.`,
   cats:["Car","Bus","Train","Bicycle","Walking"], series:2, shares:true,
   base:[[56,18,9,5,12],[40,20,16,13,11]] },
 { id:"leisure", type:"bar", unit:"hours", title:"Weekly leisure time by age group",
   prompt:y=>`The chart below shows the average number of hours per week that two age groups in one country spent on four leisure activities in ${y[1]}.`,
   cats:["Watching TV","Online games","Sport","Reading"], seriesNames:["Aged 16–24","Aged 55+"], base:[[7,9,5,2],[14,1,3,6]] },
 { id:"students", type:"line", unit:"thousands", title:"International students by region of origin",
   prompt:y=>`The graph below shows the number of international students (in thousands) enrolling at universities in one country, by region of origin, between ${y[0]} and ${y[1]}.`,
   seriesNames:["Asia","Europe","Africa"] },
 { id:"spending", type:"pie", unit:"%", title:"Household spending",
   prompt:y=>`The pie charts below show how the average household in one country spent its income in ${y[0]} and ${y[1]}.`,
   cats:["Housing","Food","Transport","Leisure","Other"], base:[[24,32,14,10,20],[35,18,16,17,14]] },
 { id:"water", type:"table", unit:"litres", title:"Daily water use per person",
   prompt:y=>`The table below shows the average daily water use per person (in litres) in five cities in ${y[0]} and ${y[1]}.`,
   cats:["City A","City B","City C","City D","City E"], base:[[310,180,145,95,220],[260,190,120,110,170]] }
];
const T1_ASK="Summarise the information by selecting and reporting the main features, and make comparisons where relevant.";

/* ---------- Writing Task 2 bank ---------- */
const T2_BANK = [
 {theme:"Education",type:"Discussion",prompt:"Some people believe that universities should mainly prepare students for employment. Others think the main role of a university is to develop knowledge for its own sake.",ask:"Discuss both these views and give your own opinion."},
 {theme:"Education",type:"Opinion",prompt:"Some people think children should start learning a foreign language at primary school rather than at secondary school.",ask:"To what extent do you agree or disagree?"},
 {theme:"Education",type:"Two-part",prompt:"Many students now choose to study in a foreign country.",ask:"What are the benefits of this for the students and for their home countries? Are there any drawbacks?"},
 {theme:"Education",type:"Opinion",prompt:"Some people think that online learning will eventually replace traditional classrooms.",ask:"To what extent do you agree or disagree?"},
 {theme:"Technology",type:"Advantages / disadvantages",prompt:"More and more people now work from home rather than in an office.",ask:"Do the advantages of this development outweigh the disadvantages?"},
 {theme:"Technology",type:"Opinion",prompt:"Some people believe that artificial intelligence will create more jobs than it destroys.",ask:"To what extent do you agree or disagree?"},
 {theme:"Technology",type:"Two-part",prompt:"Many children now spend several hours a day using smartphones and tablets.",ask:"Why is this happening? Is it a positive or negative development?"},
 {theme:"Environment",type:"Problem / solution",prompt:"In many cities, the amount of household waste is increasing rapidly.",ask:"What are the causes of this problem, and what measures could be taken to reduce it?"},
 {theme:"Environment",type:"Discussion",prompt:"Some people think individuals can do little to solve environmental problems and that only governments and large companies can make a difference. Others believe individuals have an important role to play.",ask:"Discuss both these views and give your own opinion."},
 {theme:"Health",type:"Opinion",prompt:"Some people say governments should tax unhealthy foods, such as sugary drinks, in order to improve public health.",ask:"To what extent do you agree or disagree?"},
 {theme:"Health",type:"Two-part",prompt:"Many people now look up their symptoms online instead of seeing a doctor.",ask:"Why is this happening? Is it a positive or negative development?"},
 {theme:"Government spending",type:"Discussion",prompt:"Some people believe governments should spend money on building more public transport, while others think it is better to improve roads for cars.",ask:"Discuss both these views and give your own opinion."},
 {theme:"Government spending",type:"Opinion",prompt:"Some people think that spending money on space exploration is a waste when there are so many problems on Earth.",ask:"To what extent do you agree or disagree?"},
 {theme:"Work",type:"Discussion",prompt:"Some people prefer to stay in the same job for many years, while others change jobs frequently.",ask:"Discuss both these views and give your own opinion."},
 {theme:"Work",type:"Advantages / disadvantages",prompt:"In some countries, young people are encouraged to take a year off between school and university to work or travel.",ask:"Do the advantages of this outweigh the disadvantages?"},
 {theme:"Crime",type:"Discussion",prompt:"Some people think the best way to reduce crime is to give longer prison sentences. Others believe there are better ways to reduce crime.",ask:"Discuss both these views and give your own opinion."},
 {theme:"Society",type:"Two-part",prompt:"In many countries, the proportion of older people in the population is increasing.",ask:"What problems might this cause? How can these problems be solved?"},
 {theme:"Society",type:"Discussion",prompt:"Some people believe parents should teach children how to manage money, while others think this should be taught at school.",ask:"Discuss both these views and give your own opinion."},
 {theme:"Cities",type:"Problem / solution",prompt:"Many young people are moving from rural areas to cities.",ask:"What problems does this cause, and how can they be solved?"},
 {theme:"Culture & tourism",type:"Advantages / disadvantages",prompt:"Tourism brings money to many countries, but it can also damage local culture and the environment.",ask:"Do the advantages of tourism outweigh the disadvantages?"},
 {theme:"Culture & tourism",type:"Opinion",prompt:"Museums and art galleries should be free for everyone to visit.",ask:"To what extent do you agree or disagree?"},
 {theme:"Media",type:"Two-part",prompt:"News stories in the media are becoming increasingly negative.",ask:"Why do you think this is? What effects does it have on people?"},
 {theme:"Sport",type:"Opinion",prompt:"Professional sports stars are paid far too much money compared with people in other important jobs.",ask:"To what extent do you agree or disagree?"},
 {theme:"Science",type:"Opinion",prompt:"Scientific research should be funded by governments rather than by private companies.",ask:"To what extent do you agree or disagree?"}
];
const T2_CLOSE="Give reasons for your answer and include any relevant examples from your own knowledge or experience.";

/* ---------- Speaking bank ---------- */
const SP1_BANK = [
 {topic:"Work or studies",qs:["Do you work, or are you a student?","Why did you choose that subject or job?","What do you find most difficult about it?","What would you like to do in the future?"]},
 {topic:"Hometown",qs:["Where is your hometown?","What do you like most about it?","Has it changed much in recent years?","Would you like to live there in the future?"]},
 {topic:"Home",qs:["Do you live in a house or a flat?","Which room do you spend the most time in?","What would you like to change about your home?"]},
 {topic:"Music",qs:["What kind of music do you usually listen to?","Did you learn to play an instrument as a child?","Do you prefer live music or recorded music?"]},
 {topic:"Public transport",qs:["How often do you use public transport?","What do you like or dislike about it?","How could public transport be improved where you live?"]},
 {topic:"Weather",qs:["What's the weather like where you live?","What kind of weather do you like best?","Does the weather affect your mood?"]},
 {topic:"Mobile phones",qs:["How often do you use your phone?","What do you mainly use it for?","Could you live without your phone for a week?"]},
 {topic:"Food",qs:["Do you enjoy cooking?","What did you eat for breakfast today?","Is there any food you disliked as a child but enjoy now?"]},
 {topic:"Reading",qs:["Do you read much in your free time?","Do you prefer paper books or e-books?","What did you like reading when you were younger?"]},
 {topic:"Friends",qs:["Do you have many close friends?","How often do you meet them?","Is it easy to make new friends as an adult?"]},
 {topic:"Shopping",qs:["Do you enjoy shopping?","Do you prefer shopping online or in shops?","What was the last thing you bought?"]},
 {topic:"Sleep",qs:["How many hours do you usually sleep?","Do you ever take a nap during the day?","What do you do if you can't sleep?"]},
 {topic:"Holidays",qs:["Where did you go on your last holiday?","Do you prefer holidays in your own country or abroad?","Do you like to plan holidays in detail?"]},
 {topic:"Learning languages",qs:["Which languages can you speak?","Why are you learning English?","Would you like to learn another language, such as German?"]}
];
const SP2_BANK = [
 {theme:"Experiences",cue:"Describe a skill you learned that took you a long time to master.",points:["what the skill was","when and why you started learning it","how you practised it"],explain:"and explain how you felt once you had mastered it.",p3:["Which skills do you think young people most need to learn today?","Is it better to learn a new skill from a teacher or by yourself online?","Do schools put too much emphasis on exams rather than practical skills?","How might the skills people need for work change in the next twenty years?"]},
 {theme:"People",cue:"Describe a person who has inspired you to study or work hard.",points:["who the person is","how you know them","what they did"],explain:"and explain why they inspired you.",p3:["What qualities make someone a good role model?","Do young people today have good role models?","Are teachers more influential than parents?","Should famous people be expected to behave responsibly?"]},
 {theme:"People",cue:"Describe a teacher who had a strong influence on you.",points:["who the teacher was","what subject they taught","what they did that was special"],explain:"and explain how they influenced you.",p3:["What makes a good teacher?","Will technology ever replace teachers?","Should teachers be paid more?","How has education changed since your parents were at school?"]},
 {theme:"Places",cue:"Describe a place in your country that you would recommend to visitors.",points:["where it is","how you know about it","what people can do there"],explain:"and explain why you would recommend it.",p3:["How does tourism benefit local communities?","Can tourism cause problems for a place?","Why do some people prefer to travel abroad rather than in their own country?","How will tourism change in the future?"]},
 {theme:"Places",cue:"Describe a city you would like to live in, apart from your own.",points:["which city it is","how you know about it","what life there is like"],explain:"and explain why you would like to live there.",p3:["Why do many young people move to big cities?","What are the disadvantages of living in a big city?","How can cities be made more pleasant to live in?","Will more people work remotely from smaller towns in future?"]},
 {theme:"Places",cue:"Describe a park or garden you enjoy visiting.",points:["where it is","what it looks like","what you do there"],explain:"and explain why you enjoy going there.",p3:["Why are green spaces important in cities?","Should governments spend money on parks?","Do children today spend enough time outdoors?","How can people be encouraged to protect nature?"]},
 {theme:"Places",cue:"Describe a building you find interesting.",points:["where it is","what it looks like","what it is used for"],explain:"and explain why you find it interesting.",p3:["Should old buildings be protected or replaced?","What makes a building attractive?","How has architecture changed in your country?","Who should pay to preserve historic buildings?"]},
 {theme:"Objects",cue:"Describe an object you use every day that is important to you.",points:["what it is","when you got it","how you use it"],explain:"and explain why it is important to you.",p3:["Do people today own too many things?","Why do people buy things they don't need?","Is it better to repair things or replace them?","How has technology changed the things people own?"]},
 {theme:"Objects",cue:"Describe a piece of technology you would like to own.",points:["what it is","what it does","how you heard about it"],explain:"and explain why you would like to own it.",p3:["How has technology changed the way people communicate?","Are older people disadvantaged by new technology?","Should children be allowed to use technology freely?","What technology will be most important in the future?"]},
 {theme:"Media",cue:"Describe a website or app that you find useful.",points:["what it is","how you found out about it","what you use it for"],explain:"and explain why you find it useful.",p3:["How has the internet changed the way people learn?","What are the risks of sharing personal information online?","Should there be limits on how long children spend online?","Will people still read newspapers in the future?"]},
 {theme:"Media",cue:"Describe a book or film that made you think.",points:["what it was","when you read or watched it","what it was about"],explain:"and explain why it made you think.",p3:["Do people read less than they did in the past?","Are films better at telling stories than books?","Should schools make students read classic literature?","How do films influence young people?"]},
 {theme:"Events",cue:"Describe a decision you made that changed your life.",points:["what the decision was","when you made it","how you made it"],explain:"and explain how it changed your life.",p3:["Do young people have to make too many important decisions?","Should parents help their children make decisions?","Is it better to make decisions quickly or slowly?","Why do some people find it hard to make decisions?"]},
 {theme:"Events",cue:"Describe a journey you remember well.",points:["where you went","how you travelled","who you went with"],explain:"and explain why you remember it well.",p3:["What are the advantages of travelling by train compared with flying?","How has travel changed in recent years?","Should governments discourage air travel?","Why do some people enjoy long journeys?"]},
 {theme:"Events",cue:"Describe a time when you helped someone.",points:["who you helped","what the situation was","how you helped them"],explain:"and explain how you felt about it.",p3:["Why do some people volunteer to help others?","Should schools encourage students to do volunteer work?","Are people less helpful in big cities?","Who should be responsible for helping people in need?"]},
 {theme:"Events",cue:"Describe a celebration or family event you enjoyed.",points:["what it was","where it took place","who was there"],explain:"and explain why you enjoyed it.",p3:["Why are traditional celebrations important?","How have celebrations changed in your country?","Do people spend too much money on celebrations?","Are family events less important to young people today?"]},
 {theme:"Experiences",cue:"Describe a time when you learned something from a mistake.",points:["what the mistake was","when it happened","what you did afterwards"],explain:"and explain what you learned from it.",p3:["Why are people afraid of making mistakes?","Should teachers correct every mistake students make?","Can failure be good for young people?","How do companies learn from mistakes?"]},
 {theme:"Experiences",cue:"Describe a goal you hope to achieve in the future.",points:["what the goal is","when you set it","what you are doing to achieve it"],explain:"and explain why it is important to you.",p3:["Is it important to set goals in life?","Do young people today have realistic goals?","What helps people achieve their goals?","Should success be measured by money?"]},
 {theme:"Experiences",cue:"Describe a time when you were very busy.",points:["when it was","why you were busy","what you had to do"],explain:"and explain how you felt during that time.",p3:["Are people busier now than in the past?","How can people manage their time better?","Is it good for children to have many activities after school?","Should companies limit working hours?"]},
 {theme:"People",cue:"Describe an interesting conversation you had with someone you didn't know.",points:["who the person was","where you met","what you talked about"],explain:"and explain why it was interesting.",p3:["Is it easy to talk to strangers in your country?","Have mobile phones made people less sociable?","What makes someone a good conversationalist?","Should children be taught not to talk to strangers?"]},
 {theme:"Experiences",cue:"Describe a time when you had to wait for something.",points:["what you were waiting for","how long you waited","what you did while waiting"],explain:"and explain how you felt about waiting.",p3:["Are people less patient than they used to be?","In what situations do people have to wait a long time?","How can businesses make waiting less annoying?","Is patience an important quality for a leader?"]}
];

/* ---------- Likely Topics notes ---------- */
const TOPIC_NOTES = {
 listening:[
  ["Part 1","Everyday conversation, usually a form or notes: booking accommodation or a course, joining a club, reporting a lost item, renting a flat. Expect names spelled out, numbers, dates and prices, often with a correction (\"sorry, I mean…\")."],
  ["Part 2","One speaker describing a place or event: a tour of a museum or park, a festival programme, a new facility, a volunteer briefing. Often includes a map or matching task."],
  ["Part 3","Students discussing an assignment with each other or a tutor: choosing a topic, problems with sources, dividing tasks, feedback on a draft."],
  ["Part 4","A short academic lecture with note completion: history of an invention, animal behaviour, environmental science, psychology or city planning. Answers are usually single nouns."]],
 reading:["Environment and climate (energy, farming, wildlife, water)","Science and technology (inventions, AI, space, medicine)","Psychology and behaviour (memory, decision-making, learning)","History and archaeology (trade, ancient cities, transport)","Society and economics (work, consumer behaviour, languages, cities)"],
 t1types:["Bar chart","Line graph","Pie charts","Table","Process diagram","Map (changes over time)"],
 dmat:[
  ["Figure Sequences","A row of grids in which shapes move, turn or change colour by fixed rules. Work out each shape's rule separately, then apply it one step. Reported: about 20 questions in 25 minutes."],
  ["Mathematical Equations","Several linked equations where letters stand for whole numbers from 1 to 20. Find the equation with only one unknown, solve it, then substitute. Reported: about 20 questions in 25 minutes."],
  ["Latin Squares","A 5 × 5 grid where each letter A–E appears exactly once in every row and every column. Eliminate letters already in the row and column; fill easy cells first. Reported: about 16 questions in 25 minutes."],
  ["General Academic Module","Input-based questions on a short text, table or chart: percentages, rates and averages, and logical inference. Reported: 20–25 questions in about 90 minutes, four options each."]]
};
