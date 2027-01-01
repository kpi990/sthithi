export type Path = {
  id: string; name: string; deity: string; for: string; free: boolean; field: string; tint: string;
  mantra: { script: string; roman: string; say: string; meaning: string };
  story: { title: string; source: string; parts: string[]; lesson: string };
  thoughts: string[]; // one a day, repeating weekly
  example: string; exampleAction: string;
  care?: string;
};

export const PATHS: Path[] = [
  {
    id: 'ganesha', name: 'New beginnings', deity: 'Ganesha', for: 'Starting something, or getting unstuck', free: true, field: '#96590F', tint: '#FBE8CB',
    mantra: { script: 'ॐ गं गणपतये नमः', roman: 'Om Gam Ganapataye Namah', say: 'ohm · gum · guh-nuh-puh-tuh-yay · nuh-muh-ha', meaning: 'Salutations to Ganapati, lord of the hosts.' },
    story: {
      title: 'Once around the world', source: 'Shiva Purana, Rudra Samhita, Kumara Khanda. Retellings differ in detail.',
      parts: [
        'Shiva and Parvati set their two sons a contest: whoever circled the whole earth first would win. Kartikeya set off at once.',
        'Ganesha looked at his own heavy body and knew he could not win that race by speed. So he stopped and thought about what the task really asked.',
        'He seated his parents, honoured them, and walked around them seven times. To honour one’s parents, he said, carries the merit of circling the earth.',
        'He was declared the winner before his brother had returned.',
      ],
      lesson: 'Begin with what you have. The first step is often nearer than the one you were bracing for.',
    },
    thoughts: ['What is the smallest true beginning you could make today?', 'Which obstacle is real, and which is only unfamiliar?', 'Ganesha thought before he moved. What does your task really ask of you?', 'You do not need his brother’s speed. What is your own strength here?', 'What could you clear off your path in ten minutes?', 'Who has already helped you start? Thank one of them.', 'Look back at day one. What has already moved?'],
    example: 'I open my home bakery and take my first ten orders by the end of March.', exampleAction: 'Spend 20 minutes on one task for the bakery',
  },
  {
    id: 'hanuman', name: 'Courage', deity: 'Hanuman', for: 'Doing the thing you are afraid of', free: true, field: '#9C4741', tint: '#FAE1DE',
    mantra: { script: 'ॐ हनुमते नमः', roman: 'Om Hanumate Namah', say: 'ohm · huh-noo-muh-tay · nuh-muh-ha', meaning: 'Salutations to Hanuman.' },
    story: {
      title: 'The strength he had forgotten', source: 'Valmiki Ramayana, Kishkindha Kanda, sarga 66 onward.',
      parts: [
        'The search for Sita had reached the southern shore. A hundred yojanas of ocean lay ahead, and one by one the vanaras said how far they could leap. None could cross and return.',
        'Hanuman sat apart and said nothing.',
        'Old Jambavan went to him. He told Hanuman whose son he was, and what he had done as a child, when he sprang at the sun thinking it was a fruit.',
        'As he listened, Hanuman grew. He stood, climbed the mountain, and leapt.',
      ],
      lesson: 'Courage can be a kind of remembering. Let someone who knows you remind you what you can do.',
    },
    thoughts: ['When have you already done something this hard?', 'Who is your Jambavan? What would they tell you today?', 'Hanuman leapt for someone else’s sake. Who else gains if you act?', 'Name the fear in one plain sentence. Then take the step anyway.', 'What would you do today if you trusted your strength?', 'Strength and humility sat together in him. Where can you ask for help?', 'What did you do this week that last week’s you would not have?'],
    example: 'I speak up with one clear idea in every weekly team meeting this month.', exampleAction: 'Write down one point I will say aloud today',
  },
  {
    id: 'dhruva', name: 'Focus and purpose', deity: 'Vishnu', for: 'Holding steady on one goal', free: true, field: '#3F63A6', tint: '#DEE8FB',
    mantra: { script: 'ॐ नमो भगवते वासुदेवाय', roman: 'Om Namo Bhagavate Vasudevaya', say: 'ohm · nuh-mo · bhuh-guh-vuh-tay · vaa-soo-day-vaa-yuh', meaning: 'Salutations to the Lord, Vasudeva. This is the mantra Narada gives Dhruva in the story.' },
    story: {
      title: 'The boy who became the pole star', source: 'Bhagavata Purana, Book 4, chapters 8 and 9.',
      parts: [
        'Dhruva was five when his stepmother told him he had no right to sit on his father’s lap. Hurt, he left for the forest to win a place no one could take from him.',
        'The sage Narada tested his resolve, then taught him how to sit, how to breathe, what to picture, and a mantra of twelve syllables.',
        'Dhruva practised for months, each month more steadily than the last, until Vishnu stood before him.',
        'And then the wish he had come with looked small to him. He had asked for a throne, he said, like a man who finds a jewel while searching for broken glass. He was still given his place: the star that does not move.',
      ],
      lesson: 'Steady practice works on the goal, and it works on the one who holds the goal.',
    },
    thoughts: ['What will you say no to today, to protect this?', 'Dhruva was given a method, not only a wish. Which part of your method needs care?', 'What need sits underneath what you asked for?', 'When your mind wanders today, return once. That return is the practice.', 'Is this still the goal you would choose?', 'What pulled at you most this week? Plan around it for tomorrow.', 'What has grown steadier in you since you began?'],
    example: 'I finish the first draft of my book by 30 April, one page a day.', exampleAction: 'Write one page before opening any messages',
  },
  {
    id: 'lakshmi', name: 'Prosperity', deity: 'Lakshmi', for: 'Work, income and building a good life', free: false, field: '#B03052', tint: '#FBDFE4',
    mantra: { script: 'ॐ श्रीं महालक्ष्म्यै नमः', roman: 'Om Shreem Mahalakshmyai Namah', say: 'ohm · shreem · muh-haa-luck-shm-yai · nuh-muh-ha', meaning: 'Salutations to Mahalakshmi. Shreem is her seed syllable.' },
    story: {
      title: 'What the ocean gave up', source: 'Bhagavata Purana, Book 8, chapters 5 to 8.',
      parts: [
        'The gods had lost their fortune. Vishnu’s advice was plain: make peace with your rivals, and churn the ocean of milk together.',
        'They took a mountain for a churning rod and the serpent Vasuki for a rope. The mountain began to sink, and Vishnu became a tortoise to hold it up.',
        'Poison came first. Only after that did the treasures rise, one after another.',
        'Then Lakshmi appeared, bright as lightning. She looked over everyone gathered there, and chose for herself where she would stay.',
      ],
      lesson: 'Prosperity rises from long, shared effort on a steady base, and the hard part often surfaces first.',
    },
    thoughts: ['What useful thing will you make or offer today?', 'What is your tortoise, the steady base under all this?', 'If something unpleasant has surfaced, is it part of the churning?', 'Whose cooperation would make this lighter?', 'Look at one number you have been avoiding.', 'What do you already have that deserves better care?', 'Share something today: credit, time or money.'],
    example: 'I earn ₹20,000 a month from freelance design by the end of June.', exampleAction: 'Contact one possible client or improve one sample',
    care: 'Practice supports your effort. It is not financial advice, and it cannot promise income. Avoid risking money because a vow feels strong.',
  },
  {
    id: 'saraswati', name: 'Learning and craft', deity: 'Saraswati', for: 'Exams, study, music and skill', free: false, field: '#0A746F', tint: '#D4EEED',
    mantra: { script: 'ॐ ऐं सरस्वत्यै नमः', roman: 'Om Aim Saraswatyai Namah', say: 'ohm · aym · suh-rus-wut-yai · nuh-muh-ha', meaning: 'Salutations to Saraswati. Aim is her seed syllable.' },
    story: {
      title: 'Satyakama and the thousand cows', source: 'Chandogya Upanishad 4.4 to 4.9. The story is paired here with Saraswati, goddess of learning.',
      parts: [
        'Satyakama wished to study, and the teacher asked his family line. He gave the honest answer: his mother did not know it, so neither did he.',
        'Only a true seeker speaks so plainly, the teacher said, and accepted him.',
        'He was given four hundred thin cows to tend. Satyakama promised not to return until they were a thousand, and he stayed away for years.',
        'On the way home a bull, the fire, a swan and a diver-bird each taught him a part of the truth. His teacher saw it shining in his face.',
      ],
      lesson: 'Learning begins with honesty about what you do not know, and ripens in patient, ordinary work.',
    },
    thoughts: ['What do you not understand yet? Say it plainly.', 'Tend the herd: do the ordinary repetition today.', 'What taught you something this week that was not a book?', 'Test yourself on one thing instead of rereading it.', 'Which question have you been too shy to ask?', 'Rest is part of learning. Is yours enough?', 'Explain one thing you learned to someone else.'],
    example: 'I complete all twelve physics chapters and three mock tests before 15 May.', exampleAction: 'Study one topic for 40 minutes, then test myself',
  },
  {
    id: 'parvati', name: 'Love and relationships', deity: 'Parvati and Shiva', for: 'Becoming a good partner, friend or parent', free: false, field: '#3F7048', tint: '#DFEFE0',
    mantra: { script: 'ॐ उमामहेश्वराभ्यां नमः', roman: 'Om Uma Maheshwarabhyam Namah', say: 'ohm · oo-maa · muh-haysh-wuh-raa-bhyaam · nuh-muh-ha', meaning: 'Salutations to Uma and Maheshwara, Parvati and Shiva together.' },
    story: {
      title: 'Parvati’s own work', source: 'Told in the Shiva Purana and in Kalidasa’s Kumarasambhava, canto 5.',
      parts: [
        'Parvati loved Shiva, who sat deep in meditation. Kama, god of desire, tried to win him for her with an arrow, and was burnt to ash.',
        'So Parvati put aside charm and force. She went to the mountains and took up a discipline of her own.',
        'A young ascetic came and mocked Shiva to test her. She answered him with a clear and quiet mind, and turned to leave.',
        'The ascetic was Shiva himself. He came to her freely.',
      ],
      lesson: 'You cannot vow another person’s feelings. You can vow the kind of person you will be.',
    },
    thoughts: ['What can you offer today without keeping count?', 'Listen to someone fully, without preparing your answer.', 'Kama’s arrow failed. Where are you trying to force something?', 'What do you value that you will not trade away?', 'Say one kind, specific thing to someone.', 'Is there an apology that is yours to make?', 'How have you treated yourself this week?'],
    example: 'I give my family my full attention at dinner, phone away, every evening.', exampleAction: 'Have one unhurried conversation today',
    care: 'Keep the vow about your own conduct. If a relationship makes you feel unsafe, please talk to someone you trust or a local helpline.',
  },
  {
    id: 'shiva', name: 'Peace and letting go', deity: 'Shiva', for: 'Anger, worry and old hurts', free: false, field: '#C04A12', tint: '#FFE1D0',
    mantra: { script: 'ॐ नमः शिवाय', roman: 'Om Namah Shivaya', say: 'ohm · nuh-muh-ha · shi-vaa-yuh', meaning: 'Salutations to Shiva, the auspicious one.' },
    story: {
      title: 'The blue throat', source: 'Bhagavata Purana, Book 8, chapter 7.',
      parts: [
        'When the ocean was churned, the first thing to rise was a poison that threatened every living being.',
        'The gods ran to Shiva. He turned to Parvati and said that those who protect others give their own life its meaning.',
        'He gathered the poison into his palm and drank it.',
        'It stayed in his throat and turned it blue. He did not pour it back onto the world, and the mark became an ornament: Neelakantha, the blue-throated one.',
      ],
      lesson: 'You can hold something bitter without passing it on.',
    },
    thoughts: ['What are you carrying that you do not need to pass on?', 'Pause for one full breath before you reply today.', 'What is yours to change here, and what is not?', 'Where in your body do you hold this? Soften it.', 'What would today look like without rehearsing the argument?', 'Spend ten minutes somewhere quiet.', 'What feels lighter than it did seven days ago?'],
    example: 'I pause for three breaths before I answer in anger, every day for 21 days.', exampleAction: 'Take three slow breaths before one difficult reply',
    care: 'If worry or low mood is making daily life hard, please also speak to a doctor or counsellor.',
  },
  {
    id: 'durga', name: 'Inner strength', deity: 'Durga', for: 'Coming through a hard time', free: false, field: '#A5341F', tint: '#FCDDD5',
    mantra: { script: 'ॐ दुं दुर्गायै नमः', roman: 'Om Dum Durgayai Namah', say: 'ohm · doom · door-gaa-yai · nuh-muh-ha', meaning: 'Salutations to Durga. Dum is her seed syllable.' },
    story: {
      title: 'Made of everyone’s light', source: 'Devi Mahatmya (Markandeya Purana), chapters 2 and 3.',
      parts: [
        'Mahishasura had driven the gods from heaven, and none of them could defeat him alone.',
        'From each of them a light came forth. The lights joined into one blazing form, and it was the Goddess.',
        'Each god gave her something of his own: a trident, a discus, a bow, a lion to ride.',
        'Mahishasura changed shape again and again, buffalo to lion to man to elephant. She met each shape as it came, and ended him.',
      ],
      lesson: 'Strength can be gathered. Trouble will change its shape, and you can meet each one as it comes.',
    },
    thoughts: ['Name three strengths you can bring to this.', 'Whose light could join yours? Ask them for one thing.', 'What shape is the trouble wearing today? Meet only that one.', 'Which boundary needs to be kept today?', 'What have you already come through?', 'Rest before the next round. It is not retreat.', 'What are you proud of this week?'],
    example: 'I rebuild my routine: awake by 7, one walk and one proper meal, every day.', exampleAction: 'Do one thing today that makes tomorrow easier',
    care: 'You do not have to do this alone. Please reach out to someone you trust, and to a professional if you can.',
  },
  {
    id: 'krishna', name: 'Joy and friendship', deity: 'Krishna', for: 'Standing by your people, with a light heart', free: false, field: '#2A6690', tint: '#D9EAF5',
    mantra: { script: 'ॐ कृष्णाय नमः', roman: 'Om Krishnaya Namah', say: 'ohm · krish-naa-yuh · nuh-muh-ha', meaning: 'Salutations to Krishna.' },
    story: {
      title: 'The hill that became a roof', source: 'Bhagavata Purana, Book 10, chapters 24 and 25',
      parts: [
        'The herders of Vraja were preparing a great offering to Indra, lord of the rain. The boy Krishna asked his father why.',
        'Our living comes from the cows, the forest and this hill, he said. Let us honour what feeds us every day. So they honoured the hill, Govardhana.',
        'Indra was furious and sent a storm that drowned the fields. Krishna lifted the hill and held it up, as easily as a child holds a mushroom.',
        'For seven days the people and their cattle stood under it together. When the rain stopped, he set the hill back in its place.',
      ],
      lesson: 'Look after what looks after you. When the storm comes, make room under your roof.',
    },
    thoughts: ['What feeds you every day without being thanked?', 'Who could stand under your roof today?', 'Krishna asked why. Which habit of yours needs that question?', 'Where could you do the same work more lightly?', 'Call one friend for no reason at all.', 'What storm have you and your people already come through?', 'What made you laugh this week?'],
    example: 'I meet my three oldest friends once a month, all through this year.', exampleAction: 'Send one message to a friend and mean it',
  },
  {
    id: 'arjuna', name: 'Concentration', deity: 'Arjuna and Krishna', for: 'One target, and skill through practice', free: false, field: '#5F6420', tint: '#EBEED0',
    mantra: { script: 'ॐ पार्थसारथये नमः', roman: 'Om Parthasarathaye Namah', say: 'ohm · paar-thuh-saa-ruh-tuh-yay · nuh-muh-ha', meaning: 'Salutations to Krishna, the charioteer of Partha. Partha is a name of Arjuna.' },
    story: {
      title: 'Only the bird', source: 'Mahabharata, Adi Parva. Retellings differ in detail.',
      parts: [
        'Drona, the teacher of the princes, set a carved bird high in a tree. Aim at its head, he said, and tell me what you see.',
        'The first prince saw the tree, his teacher, his brothers and the bird. Step aside, said Drona. One after another gave the same answer.',
        'Then he asked Arjuna. I see only the bird, said Arjuna. Describe the bird, said Drona. I see only its head, he answered.',
        'Shoot, said Drona. The arrow flew and the bird’s head fell to the ground.',
      ],
      lesson: 'You do not need to see less of life. For the length of one arrow, look at one thing.',
    },
    thoughts: ['What is your bird today? Name one.', 'What else is in the tree that you could stop looking at for an hour?', 'Which small part of the skill needs practice now?', 'Put your phone in another room for one task.', 'Arjuna had a teacher. Who could watch you and correct you?', 'Did you aim, or did you only worry?', 'What has become easier since day one?'],
    example: 'I finish my certification by studying one chapter each week until June.', exampleAction: 'Study for 25 minutes with my phone in another room',
  },
  {
    id: 'rama', name: 'Integrity', deity: 'Rama', for: 'Keeping your word when it is hard', free: false, field: '#2F7052', tint: '#D8EEE2',
    mantra: { script: 'ॐ श्रीरामाय नमः', roman: 'Om Shri Ramaya Namah', say: 'ohm · shree · raa-maa-yuh · nuh-muh-ha', meaning: 'Salutations to Shri Rama.' },
    story: {
      title: 'The sandals on the throne', source: 'Ramayana, Ayodhya Kanda',
      parts: [
        'On the eve of Rama’s coronation, Queen Kaikeyi claimed two boons the king had once promised her. Her son Bharata would rule, and Rama would live in the forest for fourteen years.',
        'The king was broken by it. Rama was not angry. He took leave of everyone so that his father’s word would hold, and Sita and Lakshmana went with him.',
        'Bharata had wanted none of this. He followed Rama to the forest and begged him to come home and rule.',
        'Rama would not break the promise. So Bharata carried his brother’s sandals back, placed them on the throne and governed in his name until he returned.',
      ],
      lesson: 'A promise is tested on the day it costs something. Keep it gently, without making others pay for it.',
    },
    thoughts: ['Which promise of yours is waiting?', 'Make one small promise today, and keep it before night.', 'Is there a promise you should honestly ask to change?', 'Bharata could have kept the throne. What are you only looking after for someone else?', 'Say no to one thing you would not really do.', 'Who trusts you? What did you do to earn it?', 'Which promise to yourself did you keep this week?'],
    example: 'I am home for dinner with my family on four evenings every week.', exampleAction: 'Tell them in the morning what time I will be home, and be there',
    care: 'Keeping your word never means staying where you are being harmed.',
  },
  {
    id: 'murugan', name: 'Finding your voice', deity: 'Murugan (Kartikeya)', for: 'Speaking up, leading and being heard', free: false, field: '#A33A2E', tint: '#FADDD8',
    mantra: { script: 'ॐ शरवणभवाय नमः', roman: 'Om Sharavanabhavaya Namah', say: 'ohm · shuh-ruh-vuh-nuh-buh-vaa-yuh · nuh-muh-ha', meaning: 'Salutations to the one born among the reeds.' },
    story: {
      title: 'The child who taught his father', source: 'Temple tradition of Swamimalai, Tamil Nadu. Retellings differ in detail.',
      parts: [
        'The child Murugan once stopped Brahma, the creator, and asked him the meaning of Om. Brahma could not explain it well.',
        'So the boy held him back from his work. Shiva came to ask for his release, and wondered whether his son knew the answer himself.',
        'I do, said Murugan, but a teacher must be listened to as a teacher. Shiva smiled, bent down and lent his ear like a pupil.',
        'The child whispered the meaning. At Swamimalai he is honoured as Swaminatha, the one who taught his own father.',
      ],
      lesson: 'If you know something, say it with respect and stand by it. If someone younger knows it, bend down and listen.',
    },
    thoughts: ['What do you know that you have not said?', 'Ask one honest question in a room where you are usually quiet.', 'Prepare one sentence before the meeting, and say it.', 'Whose voice is missing? Invite it.', 'Shiva listened. To whom could you lend your ear today?', 'What would you say if you were not trying to please anyone?', 'When did you speak well this week?'],
    example: 'I present my own work to the team once a month, starting in February.', exampleAction: 'Say one clear sentence in the first ten minutes of a meeting',
  },
  {
    id: 'surya', name: 'Health and energy', deity: 'Surya', for: 'Rising, moving and caring for your body', free: false, field: '#B4530F', tint: '#FDE5CC',
    mantra: { script: 'ॐ सूर्याय नमः', roman: 'Om Suryaya Namah', say: 'ohm · soor-yaa-yuh · nuh-muh-ha', meaning: 'Salutations to Surya, the sun.' },
    story: {
      title: 'The hymn before the last battle', source: 'Ramayana, Yuddha Kanda: the Aditya Hridayam. Some editions leave it out.',
      parts: [
        'Rama stood on the battlefield, worn out, with Ravana before him and the hardest part still to come.',
        'The sage Agastya came to him. He did not bring a weapon. He taught him a hymn to the sun, who rises for everyone and never skips a day.',
        'Rama washed, steadied himself and recited it three times, facing the light.',
        'His sorrow lifted and his strength came back. Then he picked up his bow.',
      ],
      lesson: 'Before the hard part, stop and restore yourself. The sun does not hurry, and it does not miss a morning.',
    },
    thoughts: ['Get some morning light before you look at a screen.', 'Move for ten minutes, in any way your body allows.', 'What drains you that you could do less of today?', 'Drink water before you feel thirsty.', 'When will you stop work tonight? Decide it now.', 'Which meal could you eat slowly today?', 'On which day did you have the most energy? What was different?'],
    example: 'I walk for thirty minutes, five mornings a week, until the end of April.', exampleAction: 'Put on my shoes and walk for ten minutes',
    care: 'Never look straight at the sun. If you are ill, in pain or pregnant, ask your doctor before you change how you eat or exercise.',
  },
  {
    id: 'annapurna', name: 'Home and nourishment', deity: 'Annapurna', for: 'Food, family and having enough to share', free: false, field: '#8B5524', tint: '#F8E4CF',
    mantra: { script: 'ॐ अन्नपूर्णायै नमः', roman: 'Om Annapurnayai Namah', say: 'ohm · un-nuh-poor-naa-yai · nuh-muh-ha', meaning: 'Salutations to Annapurna, who is full of food.' },
    story: {
      title: 'The empty kitchen', source: 'Popular tradition of Kashi (Varanasi). Retellings differ, and we name no single scripture for it.',
      parts: [
        'Shiva once told Parvati that the whole world is an illusion, and that food is part of it.',
        'Parvati, who nourishes every living thing, said nothing. She went away, and the kitchens of the world grew cold. Everyone was hungry.',
        'Then word came that she had opened a kitchen in Kashi. Shiva went there with his bowl in his hand, like any other hungry man.',
        'Now I know that food is not an illusion, he said. She smiled and filled his bowl, and she is honoured there as Annapurna.',
      ],
      lesson: 'The work that feeds people is holy work. Notice it, share it and thank the hands that do it.',
    },
    thoughts: ['Who cooked for you, or earned the meal? Thank them.', 'Eat one meal today without a screen.', 'What do you have enough of to share?', 'Which job at home does nobody notice? Do it, or praise it.', 'Shiva changed his mind. What did you once call unimportant?', 'Invite someone to your table this week.', 'What felt like home this week?'],
    example: 'We eat together as a family on Sunday, with everyone helping to cook.', exampleAction: 'Cook or set out one simple meal with care',
    care: 'If food or eating is a painful subject for you, choose another path and talk to a doctor or someone you trust.',
  },
];
/** Shown where something ends: a finished vow, a closed day, an intention that was reset. A popular modern phrase in Sanskrit. No scripture is claimed for it. */
export const CLOSING = { script: 'अन्तः अस्ति प्रारम्भः', roman: 'Antah asti prarambhah', meaning: 'The end is the beginning.' };
/** What turns each story into a practice: how it can be read, a question for the journal, a step for the day and a technique to go with it. */
export const WISDOM: Record<string, { meaning: string; prompt: string; daily: string; look: string; technique: string }> = {
  ganesha: { meaning: 'Ganesha is honoured at beginnings and as a remover of obstacles. Here the obstacle is the obvious way of seeing the task. He wins by asking what it means before he moves.', prompt: 'Which race am I running because someone else named the rules?', daily: 'Clear one small obstacle from your path before noon.', look: 'Did the task change once you asked what it was for?', technique: 'sankalpa' },
  hanuman: { meaning: 'Hanuman does not gain new strength on the shore. He is reminded of strength he already has, and he uses it in the service of others.', prompt: 'What would someone who believes in me say I have forgotten?', daily: 'Do one thing you have been avoiding, for someone else’s sake.', look: 'What did you find that you were able to do?', technique: 'replay' },
  dhruva: { meaning: 'Dhruva begins with a wound and a wish for rank. The practice carries him past the wish. Many readers take the story as a picture of how steady attention refines what we want.', prompt: 'If I had this already, what would I still long for?', daily: 'Give one task thirty minutes without a second screen.', look: 'When your mind wandered, what did it go to?', technique: 'process' },
  lakshmi: { meaning: 'Lakshmi rises from a shared and difficult effort, and she chooses where to stay. The story joins prosperity to cooperation, patience and conduct.', prompt: 'What am I willing to churn for, and with whom?', daily: 'Look after one thing you already have: a bill, a tool or a promise.', look: 'What did you notice about how you treat money or work?', technique: 'outcome' },
  saraswati: { meaning: 'Satyakama’s name means one who loves truth. His honesty makes him a student, and patient work makes him ready to learn from everything he meets.', prompt: 'What am I pretending to know?', daily: 'Ask one honest question.', look: 'Who or what taught you something today?', technique: 'why' },
  parvati: { meaning: 'Desire’s arrow fails and discipline does not. Parvati works on herself, and the meeting is free on both sides. It is a story about devotion without force.', prompt: 'What kind of partner, friend or parent do I promise to be?', daily: 'Give someone your full attention for ten minutes.', look: 'What changed when you stopped trying to steer them?', technique: 'people' },
  shiva: { meaning: 'Shiva neither spreads the poison nor denies it. He holds it where it harms no one. Some readers see in this a way to meet anger: feel it, contain it and do not hand it on.', prompt: 'What bitterness am I still passing around?', daily: 'Wait one full breath before each reply today.', look: 'What did you not pass on?', technique: 'night' },
  durga: { meaning: 'The Goddess is formed from the light of all the gods, so no one’s share is wasted. The trouble she meets keeps changing shape, and her steadiness does not depend on what shape it takes.', prompt: 'Whose light do I carry with me?', daily: 'Ask for one piece of help.', look: 'What did you meet today that you would once have run from?', technique: 'identity' },
  krishna: { meaning: 'Krishna turns the herders from a distant power to what sustains them each day. When trouble comes he does not send them away. He makes a shelter and stands in it with them.', prompt: 'What sustains me that I have stopped noticing?', daily: 'Thank one person who makes your day easier.', look: 'Who stood under the same roof as you today?', technique: 'people' },
  arjuna: { meaning: 'Every prince could shoot. What sets Arjuna apart is what he leaves out. His attention narrows by choice and for a moment, and it rests on long practice.', prompt: 'What am I still looking at besides the bird?', daily: 'Do the most important thing first, for twenty-five minutes.', look: 'How long did your attention stay before it moved?', technique: 'process' },
  rama: { meaning: 'Rama is often honoured as an example of right conduct. In this episode two brothers each refuse what they could have taken. Readers still argue about what the promise cost others, and that is worth thinking about too.', prompt: 'Where do my words and my actions not match yet?', daily: 'Keep one promise before the day ends.', look: 'What did keeping your word cost you, and what did it give?', technique: 'why' },
  murugan: { meaning: 'The story honours knowledge wherever it appears, even in a child. It also shows a father who is secure enough to become a student.', prompt: 'What would I say if I trusted that I had something to teach?', daily: 'Say one thing that you would normally keep to yourself, kindly.', look: 'What happened after you spoke?', technique: 'replay' },
  surya: { meaning: 'The help that arrives before the battle is not a weapon. It is a pause, a breath and a look at something steady. The effort comes after it.', prompt: 'What restores me, and when did I last do it?', daily: 'Spend ten minutes outdoors in daylight.', look: 'How was your energy after you rested?', technique: 'woop' },
  annapurna: { meaning: 'The story corrects a lofty idea with an empty bowl. Spiritual life here includes the kitchen, and care for the body is not a lower kind of work.', prompt: 'Who nourishes me, and whom do I nourish?', daily: 'Make or share one meal with full attention.', look: 'What did you notice when you ate slowly?', technique: 'plenty' },
};
export const pathOf = (id: string) => PATHS.find((p) => p.id === id) ?? PATHS[0];
