VAR took = ""
VAR told_tryphe = ""
VAR helped = false
VAR alias = false
VAR truth = 0
VAR stood = false
VAR first_word = ""
VAR asked = false
VAR sold_cup = false

-> night

=== night ===
# part: Colossae
# scene: house
My name means Useful. A trader gave it to me when I was six, the way you would name a mule.
I kept the wool tally in the house of Philemon, at Colossae. He was not a cruel man. I have said so many times since, and people always nod, as if that settled it.
On the first day of the week the house filled up with neighbours who called each other brother. I carried in the benches. When they had gone I carried them out again.
 * [Listen at the door while they pray]
   I used to stand in the passage with a bench on my shoulder. They were reading out a line about there being neither bond nor free. Then someone called for more oil, and I went and fetched it.
 * [Get on with the work]
   I did not listen. A man who listens starts to hope, and I had forty bales to count.
- -> why

=== why ===
# scene: tally
In the spring a buyer came from Laodicea. He looked over the wool, and then he looked over me. "That one can write," he said. "What would you take for him?"
Philemon laughed and said I was not for sale. He put his hand on my shoulder as he said it.
He meant it kindly. I lay awake all night, thinking of the word he had not needed to say, which was "yet".
 * [Go tonight]
 * [Wait for the new moon, and go then]
   I waited eleven nights. I was very useful. No one had ever seen a tally so clean.
- -> take

=== take ===
# scene: chest
The strongbox stood under the tally desk. I knew where the key was, because I was the one trusted to know.
 * [Take the purse]
   ~ took = "purse"
   # owe: Forty denarii, from the strongbox
   Forty denarii. I counted them twice, from habit, and almost wrote it down.
 * [Take the silver cup]
   ~ took = "cup"
   # owe: One silver cup, from the table
   The cup they passed round on the first day of the week was plain silver, worn thin at the lip. It weighed almost nothing. I felt it against my ribs for a hundred miles.
 * [Take nothing but bread]
   ~ took = "bread"
   # owe: One loaf, and a cloak
   I took a loaf and the cloak I slept in. Even the cloak was his. When you own nothing, you cannot leave without stealing.
- # owe: One servant, gone in the night
-> tryphe

=== tryphe ===
# scene: yard
Old Tryphe was awake in the yard. She had nursed Philemon, and his son after him, and me when I had the fever. She was sitting on the edge of the well with her feet in a basin.
She looked at my cloak and my shoes. "It's late for a walk," she said.
 * ["I'm going, Tryphe. For good."]
   ~ told_tryphe = "truth"
   ~ truth += 1
   "Yes," she said. She dried her feet, one and then the other, and went in, and came out with a cheese wrapped in a leaf. "They'll ask me in the morning. I'll tell them the truth. But I'm old, and I sleep late."
 * ["The master wants a message taken."]
   ~ told_tryphe = "lie"
   "At this hour," said Tryphe. "Well. Mind the dogs." She knew. I could hear her knowing it, all the way to the gate.
 * ["Come with me."]
   ~ told_tryphe = "asked"
   ~ truth += 1
   She laughed without any sound, and lifted one foot out of the basin to show me. It was the size of a loaf. "Where would I go on that? Go on, child. Go for both of us."
- The bolt was well oiled. I had oiled it myself.
-> road

=== road ===
# part: The road
# scene: road
It is six days on foot from Colossae to Ephesus, down the Lycus and along the Maeander. I had carried wool on that road a dozen times, and never once seen it by night.
 * [Walk by night and sleep in the ditches]
   By the third night I knew the sound of every kind of cart, and which ones slowed down.
 * [Join a string of wool carts, and act as if you belong]
   I walked beside the last cart with a hand on the bale. No one looks at a slave who is carrying something. It is the one advantage we have.
- -> collar

=== collar ===
# scene: collar
At Tralles a man was chained to the ring outside the inn. He had a bronze collar with writing on it, and since I could read, I read it.
HOLD ME. I HAVE RUN AWAY. TAKE ME BACK TO MY MASTER AND BE PAID.
His lips were split. The man who had caught him was inside at his dinner. I could hear the spoon.
 * [Give him water]
   ~ helped = true
   I held the dipper for him. He drank as a horse drinks, without stopping to breathe. "Is it far to the sea?" he asked me. I told him two days. He nodded, like a man planning a journey.
 * [Walk past]
   I walked past. I walked past at just the pace of someone with nothing to fear, and I have never in my life been so tired as I was at the end of that street.
 * {took == "purse"} [Try to buy him from the catcher]
   ~ helped = true
   # owe: Nine of the forty, spent at Tralles
   I put nine denarii beside the catcher's plate. He laughed, and kept them, and went on eating. But he let me take water out to the man. It was the dearest cup of water ever sold in Tralles.
- -> ephesus

=== ephesus ===
# scene: harbour
Ephesus smelled of fish and incense. In the market a crier was working through his list: a bay mare, strayed; a seal ring, lost; a slave of Colossae, about thirty, writes a clear hand, answers to Onesimus.
I had not known I wrote a clear hand. Nobody had told me.
There was a grain ship at the quay, going back to Italy.
 * {took == "purse"} [Pay for a place on deck]
   I paid what the master of the ship asked and did not bargain, which must have told him everything.
 * {took == "cup"} [Sell the silver cup]
   ~ sold_cup = true
   # owe: The cup itself, sold for less than its worth
   The silversmith turned it over. "Somebody drank from this a good deal," he said. He gave me eighteen for it, and I took it, and did not look to see where he put it down.
 * {took == "cup"} [Keep the cup, and work the passage]
   I hauled rope for my passage. I slept with the cup under my shirt, and had to think of a new lie each time somebody heard it knock against the deck.
 * {took == "bread"} [Work the passage]
   I hauled rope for my passage. My hands were used to a pen, and they bled as far as Cos.
- The mate wanted a name for his list.
 * ["Lucius."]
   ~ alias = true
   "Lucius," I said. It is a good name. It means light. I looked round each time they called it, to see who was coming.
 * ["Onesimus."]
   ~ truth += 1
   I said it before I had thought. He wrote it down without lifting his head. There is an Onesimus in every harbour in the world.
- -> sea

=== sea ===
# scene: ship
We were nineteen days on the water. At night the sailors told me the stars, and I made a tally of them on the rail with a nail, because I could not stop.
No one owned me. I tried saying that aloud, in the dark, near the rudder where it was noisy. I had expected it to feel like more.
 * [Think of Rome]
   In Rome, they said, there were a million people, and not one of them would know my face. I thought that would be freedom. It is only another kind of being nobody.
 * [Think of the house]
   I thought about the benches, and who was carrying them. It would be the boy, Linus. He was nine. I had not thought of that until I was halfway across the sea.
- -> rome

=== rome ===
# part: Rome
# scene: rome
I had a corner on the fifth floor of a house in the Trastevere, with eleven other men and a bucket. Whoever slept next to the wall had it until he snored.
 * [Unload grain at the docks]
   I carried grain. It is the same grain as in Asia and the sacks are the same weight, but at the end of the day there was a coin in my hand, and for a week I kept taking it out to look at it.
 * [Tread cloth at the fuller's]
   I trod cloth in the fuller's vats, in lye up to the knee. I had counted wool all my life, and now I found out what it costs to make it white.
- Then it was winter, and the grain ships stopped, and the coins stopped too. I got a cough. The wall went to somebody else.
{ took == "purse": The last of the forty went on a brazier that smoked. I noticed that I had been keeping the tally in my head all along: so much spent, so much owing. }
{ took == "cup" && not sold_cup: I still had the cup. I could have eaten for a month on it. I drank rainwater out of it instead, and could not have told you why. }
-> epaphras

=== epaphras ===
# scene: street
It was by the river stairs, in the rain, that a man took hold of my sleeve.
"I know you," he said. "You carry the benches."
It was Epaphras, of Colossae. He had sat in that house on the first day of the week, and prayed for everyone in it by name. He must have asked somebody mine.
 * [Pull free and run]
   I ran, with my chest full of wet wool, as far as the corner. Then the street went grey and tilted up, and I sat down in the gutter. When I looked up he was holding his cloak over the two of us.
 * [{alias: "You're mistaken. My name is Lucius." | "You're mistaken. I'm not from there."}]
   ~ alias = true
   "I beg your pardon," said Epaphras. He did not let go of the sleeve. "Whoever you are, you have a fever, and I know a doctor."
 * ["Yes. That was me."]
   ~ truth += 1
   ~ stood = true
   "Yes," I said. I waited for him to shout for the watch. He only looked at my feet, which were wrapped in sacking, and then he took off his own shoes.
- "There's a house near here," he said. "It's not a prison, quite. Can you manage stairs?"
-> hired

=== hired ===
# part: The hired house
# scene: paul
It was one long room over a baker's shop, and warm because of the ovens. A soldier sat on a stool. From his wrist a chain ran across the floor to the wrist of an old man, who was talking.
He was small, and he squinted. He stopped when he saw me and tried to get up, and the soldier, without looking, stood up too, so that he could.
"Luke!" said the old man. "Here's work for you."
The doctor had cold hands and asked no questions. They put me by the oven wall. No one took it back when I snored.
 * [Sleep]
   I slept for two days. Whenever I woke, somebody was praying, or arguing, or washing a pot.
 * [Lie awake and watch the chain]
   I watched the chain. They had put a man like that on a chain, and he handled it like a sleeve that was a little too long, twitching it out of the way of his plate.
- -> mark

=== mark ===
# scene: kitchen
When I could stand, I washed the pots. No one had told me to. I noticed that, and was angry with myself, and went on washing.
The one who dried was called Mark. He was careful with cups.
"He's easier than he looks," Mark said, and tipped his head at the old man. "I left him once, you know. At Perga, years ago. We had hardly begun. I got as far as the mountains and I went home to my mother."
 * ["What did he do?"]
   "He wouldn't have me back. There was a quarrel over it, a bad one." He held a cup up to the light. "And now he won't hear of my going. He tells people I'm a comfort to him." I put down the pot I was holding. I had not known that a man could run, and come back, and be that.
 * ["Why did you come back?"]
   "I got tired of being the man who left," said Mark. "It's a great deal of work. You have to keep on doing it every day."
 * [Say nothing, and hand him the next cup]
   I passed him a cup. He dried it. After a while he said, "Nobody here will ask you. But somebody here will always be washing up, if you should want to say."
- -> chain

=== chain ===
# scene: paul
In the evenings Paul talked, and I sat near the oven with my back to him and heard every word.
He was not what I expected. He spoke of a man who was in the form of God, and who took the form of a servant. He did not say it as they say it at a banquet. He said it as though it were news.
A servant. I knew what a servant is. A servant stands in the passage with a bench on his shoulder. I had never once thought to look for God there.
 * [Ask him about it]
   ~ asked = true
   "A servant?" I said. I had not meant to say it aloud. "Whose?" The old man turned all the way round, and the chain rang on the floor. "Yours," he said.
 * [Go down to the street and walk]
   I went down and walked by the river until the bakers lit their fires. I was trying to be angry. I had plenty to be angry with. But all night I kept meeting him, coming the other way, carrying something.
 * [Stay where you are and weep]
   I put my face against the warm bricks. The soldier, who was nineteen and came from Gaul, looked carefully at the ceiling until I had finished.
- -> begotten

=== begotten ===
# scene: dawn
I cannot tell you the hour when I believed it. It was like the thaw at home. One day you put your foot down and the ground takes it.
Paul wept, and laughed, and called me his son. He said I had been born in that room, chain and all, and that Luke ought to have charged for it.
{ alias: "And now," he said, "what is your name, my son? Your own one." }
{ not alias: "Onesimus," he said, trying it over. "Useful! And have you been?" }
 * ["Onesimus. I am Philemon's slave, and I ran away."]
   ~ truth += 1
   I said it to the floor. When I looked up, he was not surprised. He looked like a man who has been holding a door open for a long time, and at last sees somebody walk through it.
 * ["Epaphras knows. Ask him."]
   "Epaphras told me the first night," said Paul. "I was not asking Epaphras." So I had to say it after all: Onesimus. Philemon's. I ran.
- "Philemon," said Paul, very quietly. "Of Colossae. Oh, my son. I know him well. He is my son too."
-> useful

=== useful ===
# scene: letter
After that I was useful. I bought the lamp oil, and I found the soldiers something hot. I learned to walk on the outside of the chain. When Paul's eyes were bad I read to him, and he told me that I had a clear hand.
For the first time I was not useful to anybody. I was only useful. You would need to have been a slave to know the difference.
Then in the spring he had letters to send to Asia, and Tychicus to carry them. He asked me to sit down.
"I want to keep you," he said. "I want it very much. That is why I have to ask you this."
 * ["You want me to go back."]
 * ["He can brand me. You know what the law allows him."]
   "I know it," he said. "I have thought about it every night this week. I will not tell you that it is nothing."
 * ["You told me I was free."]
   "You are," he said. "I would not ask it of a slave."
- -> argue

=== argue ===
# scene: letter
He put the pen down. For once he did not seem to know how to start.
 * ["Then tell him to let me go. Order him. He'd do it, for you."]
   "I could," said Paul. "I have half a mind to. And he would obey me, and you would stand in his house as a thing that I had won from him." He rubbed his wrist, where the iron was. "I want him to open the door himself. I want him to see who is standing there."
 * ["And if he doesn't receive me?"]
   "Then he will have refused me," said Paul, "because that is how I mean to write it."
 * ["You are asking me to walk back into that house."]
   "I am asking," he said. "I am not sending you on a chain. I know something about chains. If you say no, you will wash the pots with Mark tomorrow, and I shall love you no less."
- I thought about it for three days. No one said a word to me about it, which in that house was a miracle.
 * [Think of Linus, carrying the benches]
   He would be ten by now. If nobody ever went back, nobody would ever tell that house what was standing in its passage.
 * [Think of being the man who ran]
   Mark was right. It was work. I was running still, every day, in a warm room, without moving.
 * [Think of the one who took a servant's form]
   He knew what was behind that door, and he came anyway. I could not get round that, though I tried.
- "I'll go," I said. "Not because I'm his."
"No," said Paul. "That is the whole of the letter."
-> writing

=== writing ===
# scene: scroll
Timothy sat ready to write, but Paul took the pen away from him. "This one I do with my own hand," he said. The letters came out large and crooked, and he said each line over as he made it.
# letter: 10
# letter: 11
"There," he said. "Useful. Do you think he'll smile?"
# letter: 15
# letter: 16
He looked across at me. I found that I could not look back.
 * [Ask what he will say about the money]
   ~ truth += 1
   "There is what I took," I said. "It ought to be in there." I had the whole account ready. I had been keeping it in my head since Colossae.
 * [Say nothing about the money]
   I watched the pen, and I thought: he has left it out. He does not know how much it is. Then he held out his hand, without looking up. "Give me the account," he said. "I know you've kept one."
- He read down the list. Then he wrote:
# letter: 18
# letter: 19
# strike
He blew on the ink to dry it. A man on a chain, with a borrowed cloak and a room over a baker's.
"But you haven't got it," I said.
"No," said Paul cheerfully. "I never have. But I know how it is done. It was done for me."
-> sail

=== sail ===
# part: Home
# scene: ship
I went back over the same sea with Tychicus. He carried the long letter for the church at Colossae, and another for Laodicea. I carried mine. It was one small sheet. I kept it where I had once kept {took == "cup": the cup | {took == "purse": the purse | the loaf}}.
{ took == "cup" && not sold_cup: The cup was in my bag, wrapped in one of Mark's cloths. That, at least, I could hand back with my own hands. }
 * [Tell Tychicus all of it]
   ~ truth += 1
   It took from Puteoli to Crete. He was a good listener. At the end he said, "In the long letter he calls you a faithful and beloved brother, who is one of you. He made me read that part back to him twice."
 * [Ask Tychicus what is in the long letter]
   "A great deal," said Tychicus. "Husbands, wives, fathers. And there's a line for masters, that they have a Master too. It will be read out in Philemon's house." He looked at the water. "With you sitting there."
- -> tralles

=== tralles ===
# scene: collar
At Tralles the ring was still there outside the inn. There was no one on it.
{ helped: The girl who drew the water remembered me. "You gave him a drink," she said. "He got away, you know. That same week. They found the collar in the river." I do not know if it was true. I thanked her as if it were. }
{ not helped: I stood and looked at the ring for some time. Then I went to the trough, and filled the dipper, and set it on the ground beside it. It was no use to anyone. I was ashamed, and it was something to do. }
Tychicus waited until we were out of the town.
"I'm not your guard," he said. "I have two other letters. If you turn off here, I'll deliver them, and I'll say that I last saw you walking in the sun."
 * [Walk on]
   "It's this way," I said. I knew the road better than he did.
 * [Turn off, and see how it feels]
   I took the left-hand road, and he let me go. It was a fine morning. I walked for a mile, and no one owned me, and no one was chasing me, and I sat down on a wall and read the letter again. When I caught him up he was sitting under a tree with two pieces of bread cut, and he had not started on his own.
- -> well

=== well ===
# scene: yard
We came up to Colossae in the evening, by the back way, past the well.
Tryphe was there. Her feet were in the basin.
{ told_tryphe == "truth": "I slept late," she said. "I slept till noon. I never slept so well." Then she had hold of my face in both her wet hands. }
{ told_tryphe == "lie": "That was a long message," said Tryphe. I said, "I'm sorry I lied to you." She thought about it. "It was a poor one," she said. "I was ashamed for you. Come here." }
{ told_tryphe == "asked": "Well?" she said. "How far did we get?" I told her Rome. She shut her eyes and made me tell her about the ships. }
A boy came across the yard with a bench on his shoulder. He had grown. He stopped when he saw me, and put it down.
It was the first day of the week.
 * [Pick up the other end of the bench]
   I took the other end. Linus and I have carried a good many benches since, and I can tell you they are half the weight with two.
 * [Go straight to the door]
   I did not stop. If I had stopped I might have been there still.
- -> door

=== door ===
# scene: door
The bolt had been oiled. I could hear them inside, singing, badly. Then they stopped, and there were footsteps I would have known anywhere.
Philemon opened the door himself.
He had gone grey. He looked at me as you look at a stair that is not there. He did not say my name. I do not think he could.
 * [Hold out the letter]
   ~ first_word = "letter"
   I had prepared a great many words between Rome and that door. I held out the letter.
 * ["I have come back. No one brought me."]
   ~ first_word = "came"
   "I have come back," I said. "No one brought me." My voice held. Then I gave him the letter, and saw that my hand did not hold at all.
 * ["I robbed you. I have it all written down."]
   ~ first_word = "robbed"
   "I robbed you," I said. "I have it all written down." And then I remembered that I had not, not any more, and I gave him the letter instead.
{ took == "cup" && not sold_cup: I set the cup on the bench beside us. He looked at it for a long time. }
- He knew the handwriting. He came out on to the step, where there was still some light, and there, with the whole house crowding up behind him, he began to read.
-> reading

=== reading ===
# scene: scroll
# whole
He read it through to the end. I watched his lips move at one line, and go back, and read it again.
{ truth >= 5: I had told the truth to everybody else by then, and there was only him left. I found I was not afraid. I had not expected that. }
{ truth < 5: I had told so many people so many things. This was the one paper in the world with the truth about me on it, and it was kinder than any lie that I had thought of. }
# scene: bench
Behind him, in the lamplight, somebody had left a place on the bench.
Then he looked up.
-> END
