import json,random,sys
maps=[]
def v(do,*cond): 
    d={}
    if cond: d["if"]=list(cond)
    d["do"]=do; return d
def e(at,kind,look=None,name=None,script=None,cond=None,under=None,battle=None,returns=False,wander=False):
    d={"at":at,"kind":kind}
    for k,x in (("look",look),("name",name),("under",under),("battle",battle),("if",cond),("script",script)):
        if x: d[k]=x
    if returns: d["returns"]=True
    if wander: d["wander"]=True
    return d
def spot(at,under=None): return e(at,"spot",under=under)
def bead(under=None): return e("$","pickup","bead",script=[v(["!give bead 3","!gone","You find three small carnelian beads in the dust."])],under=under)
def mp(id,name,fill,rows,light,ents,**k):
    w=max(map(len,rows)); rows=[r.ljust(w,fill) for r in rows]
    maps.append({"id":id,"name":name,"fill":fill,"light":light,"rows":rows,**k,"entities":ents})
DAY=[{"is":"day"}]
ask=lambda t,*o:{"ask":t,"options":[{"text":a,"do":b} for a,b in o]}

# ------------------------------------------------------------------ home
mp("home","Your family's house","_",[
"iiiiiiiiiii",
"iiiiiiiiiii",
"i_h_j___mmi",
"i_________i",
"i_B__tt_F_i",
"i_G_____C_i",
"i____s____i",
"iiiiixiiiii"],[{"if":["night"],"is":"lamp"},{"is":"inside"}],[
 spot("s"),
 e("m","prop","mat",script=[v(["Your sleeping mat. No time for that now."])]),
 e("B","npc","mother","Mother",[
  v(["Mother: Is it done? The door?",
     "@Exodus 12:11|The word that Moses brought|with your loins girded, your shoes on your feet, and your staff in your hand; and ye shall eat it in haste: it is the LORD'S passover.",
     "You eat standing up: roast lamb, flat bread, herbs so bitter that Tirzah pulls a face. Nobody tells her off.",
     "The lamp burns low. The street outside is completely silent.",
     "!move C DLL","!face C D","Caleb: Let me sit by the door with you.",
     "!set caleb_in","!join caleb",
     "!wait 700","!effect flash","At midnight, far off across the river, a cry goes up. It spreads from house to house. In this room nobody speaks.",
     "Something cold slides in under the door. Your hands begin to shake.",
     "!battle midnight",
     "Your breathing slows. The lamp is still burning. Everyone in the room is still here.",
     "@Exodus 12:13|The word that Moses brought|when I see the blood, I will pass over you",
     "!effect shake","!emote F !","Then fists are hammering on every door in the street, and Egyptian voices are begging you to go.",
     "@Exodus 12:31|Pharaoh|Rise up, and get you forth from among my people, both ye and the children of Israel; and go, serve the LORD, as ye have said.",
     "!emote B !","Mother: {name}! The dough has not even risen. Wrap it up. We are leaving.",
     "She ties the kneading bowl into her cloak and puts her hand on your face for a moment.",
     "Mother: Whatever happens out there, start with this one.",
     "!learn ps107_1",
     "!set left",
     "!card Chapter 3|The Way of the Wilderness",
     "!warp road s"],"night"),
  v(["Mother: The dough is mixed. How long shall we leave it?",
     ask("The bread for tonight",
      ("Bake it now, flat",["@Exodus 12:8|The word that Moses brought|roast with fire, and unleavened bread; and with bitter herbs they shall eat it.",
        "You press the dough thin and lay it on the hot stones. It is done almost before you have turned round.","!give bread 1","!set bread"]),
      ("Leave it to rise until morning",["Mother: By morning we may be gone. Think again about what Moses said."]))],"told","!bread"),
  v(["Mother: The bread is ready. See to the rest, and be inside before dark."],"told"),
  v(["Mother: Three days of darkness, and a lamp in every house here. Go and hear what Moses is saying. He is in the square."],"plagues"),
  v(["Mother: {name}. The officers have been shouting since before sunrise. Something has changed.","Mother: Go and find out what they want. Keep your head down, and come home."])]),
 e("F","npc","sister","Tirzah",[
  v(["Tirzah: Why are we eating with our sandals on?","You tell her it is because tonight is the night you leave."],"night"),
  v(["Tirzah: I named the frog that was in the oven. Then there were a lot of frogs, and I ran out of names."],"plagues"),
  v(["Tirzah: If you find any beads, the red ones, keep them. Traders like the red ones."])]),
 e("C","npc","caleb","Caleb",[v(["Caleb: Your mother says I eat like a man who has a long walk ahead. I hope she is right.","Caleb: Speak to her when you are ready."])],["night","!caleb_in"]),
 e("G","npc","meri","Meri",[v(["Meri: My father said you people were cursed. Then your sister gave me her blanket.","She holds the blanket a little tighter."])],["night","meri"]),
 e("x","trigger",under="D",script=[
  v(["@Exodus 12:22|The word that Moses brought|none of you shall go out at the door of his house until the morning.","!back"],"night"),
  v(["!warp goshen g"])]),
],onEnter=[
 v(["Caleb is here. His own house is down by the river, and he did not want to spend tonight alone.",
    {"if":["meri"],"do":["Meri is here too, sitting very straight in the corner."]}],"night"),
 v(["!set begun","!card Chapter 1|The Bricks of Goshen",
    "Goshen, in the land of Egypt. Your family has made bricks here for longer than anyone can remember.",
    "This morning the shouting started early. You tie your six red beads into the corner of your robe, and get up.","!give bead 6"],"!begun")])

# ------------------------------------------------------------------ goshen
straw=["!give straw 1","!gone",{"if":["straw>=5"],"do":["That is five bundles. It is mostly stubble, but it will have to do."],"else":["You pull up a bundle of dry stubble."]}]
def lamb(at,ok,text): return e(at,"npc","lamb","Lamb",[
  v([text,ask("Take this one?",("Take it home",(["!give lamb 1","!set lamb","It follows you without being pulled. That makes it harder, somehow."] if ok else ["The shepherd shakes his head. \"Without blemish, he said. Look again.\""])),("Look at the others",[]))],"told","!lamb"),
  v(["It looks at you and goes on chewing."])],(["!lamb"] if ok else None),under='"')
mp("goshen","Goshen",".",[
'~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
'~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
'rr"rr"""r"rr"y"rr"""r"rrr""r"""rr"rr',
'""""P"""""""$""""""""""""""P"""""P""',
'""RRRR""""RRRR"""""":*::*:::""""""""',
'""RRRR"P""RRRR""""""::*:::::"""""1""',
'""WWaW""""WDWw"""""":*::::::"""2""""',
'"""=g""""""=""""""""::::::*:""H""3""',
'"""="""""""=""""""""::::::::"fffff""',
'"""=========================""""""""',
'...........=......P........=......P.',
'..RRRR.....=.E.............=........',
'..RRRR.....=............b.b=........',
'..WdDW.....=....RRRR....bck=.K......',
'..Z.=......=....RRRR......C=...O....',
'....=......=....RRRR...bbb.=........',
'....========....WWDW.......=....P...',
'...........=......=........=........',
'.P.........=================....$...',
'...........=...M.N..................',
'.o.........=.......j......o.........',
'...........=...,....P..........,....',
],[{"is":"day"}],[
 spot("g",'"'),bead('"'),
 e("a","trigger",under="D",script=[
  v(["!wait 400","You dip the hyssop and reach up.",
     "@Exodus 12:7|The word that Moses brought|strike it on the two side posts and on the upper door post of the houses, wherein they shall eat it.",
     "Left side. Right side. The beam above. Your arm is steady the whole time, which surprises you.",
     "The sun touches the far bank. All along the street, doors are closing.",
     "!take lamb 1","!take hyssop 1","!take bread 1","!set marked night","!card Chapter 2|The Night of Watching","!warp home s"],"lamb","hyssop","bread","zadok_marked"),
  v(["!warp home s"])]),
 e("d","prop","doorpost",under="W",script=[
  v(["You reach up where he cannot, and mark the beam, then each side.",
     "Zadok: My father told me we would leave this place. His father told him.",
     "Zadok: I have a word for you. I kept it for the day I would need it, and now I think it is yours.",
     "!learn ps118_6","!set zadok_marked"],"hyssop","lamb","!zadok_marked"),
  v(["The mark is dark against the old wood."],"zadok_marked"),
  v(["Zadok's doorway. The wood is worn smooth at the height of a hand."])]),
 e("Z","npc","elder","Zadok",[
  v(["Zadok: Go home, child. Shut the door, and do not be afraid."],"zadok_marked"),
  v(["Zadok: You have the hyssop? My arms do not go up that far any more. Would you mark the doorpost for me? It is just beside me."],"hyssop","lamb"),
  v(["Zadok: A lamb for every house, he said. I have mine. But look at the height of that door, and look at me.","Zadok: Come back when you have your own lamb and a bunch of hyssop."],"told"),
  v(["Zadok: Four hundred and thirty years. I have been counting. Go and listen to him."],"plagues"),
  v(["Zadok: Still here? The straw, child. The straw."],"zadok"),
  v(["Zadok: No straw now, and the same count of bricks. I heard.",
     "Zadok: They can take the straw. Let me give you two things they cannot take. Say them until you do not need to think.",
     "!learn ps130_5","!learn ps56_3","!set zadok",
     "Zadok: There will be days when something heavier than bricks sits on you. That is when you say them."])]),
 e("K","npc","taskmaster","Taskmaster",[
  v(["The taskmaster does not shout today. He keeps looking at the sky."],"plagues"),
  v(["@Exodus 5:7|Taskmaster|Ye shall no more give the people straw to make brick, as heretofore: let them go and gather straw for themselves.",
     "He says it to the officer, and never once looks at you."])]),
 e("O","npc","man","Officer",[
  v(["Officer: They beat me for the count. Me, and then all the rest of us. Now they whisper when Moses walks past."],"plagues"),
  v(["Officer: Is it done? Mix it at the clay pit, over by the stacks."],"task"),
  v(["Officer: You heard him. No more straw from Pharaoh, and the count stays the same.",
     "@Exodus 5:11|Taskmaster|Go ye, get you straw where ye can find it: yet not ought of your work shall be diminished.",
     "Officer: Five bundles. Try the stubble in the north field. Then bring it to the clay pit.",
     "Officer: And look in on old Zadok, in the house to the west. He was asking for you.","!set task"])]),
 e("*","pickup","straw",cond=["task"],under=":",script=[v(straw)]),
 e("c","prop","claypit",script=[
  v(["The clay has dried and cracked. Nobody has come back to it."],"bricks"),
  v(["Wet clay, and no straw. It would fall apart in your hands."],"!task"),
  v(["Your hands are shaking already. Old Zadok was asking for you. Perhaps go to him first."],"straw>=5","!zadok"),
  v(["You tread the stubble into the clay until it holds together.",
     ask("What comes next?",
      ("Press it into the mould",["You press, scrape and turn it out. One brick. Then another. Then two hundred more."]),
      ("Set it out in the sun",["The wet clay slumps into a puddle. You scrape it up, find the mould and start again. Two hundred bricks."])),
     "!take straw 9",
     "At sunset the officer counts them. Then he counts them again.",
     "Officer: It is short. I am sorry. It was always going to be short.",
     "You sit down on the stack. It will be the same tomorrow, and the day after, for ever.",
     "!battle bricks",
     "It lets go of you. The bricks are still here. So are you.",
     "!emote C !","!face C L",
     "Caleb: You stood up again. I saw you. My name is Caleb.",
     "!set bricks plagues",
     "!card Some months later|The river. The frogs. The hail. The dark.",
     "Everyone in Egypt has seen it now. And Moses has called the people together in the square.",
     "!warp goshen g"],"straw>=5"),
  v(["You need five bundles of straw for the mix."])]),
 e("k","prop","mould",script=[v(["A wooden brick mould, worn to the shape of somebody else's hands."])]),
 e("C","npc","caleb","Caleb",[
  v(["Caleb: A lamb without blemish, the shepherd has them. Hyssop down by the reeds. And bread with no leaven.","Caleb: I have been saying it to myself all morning so that I get it right."],"told"),
  v(["Caleb: The square is full. I have never seen people stand so still."],"plagues"),
  v(["The man lifts his chin at you, and slides a bundle of straw along the wall with his foot.","!give straw 1","!set calebstraw","Caleb: You did not get that from me."],"task","!calebstraw"),
  v(["He goes on stacking bricks. His hands never stop."])]),
 e("M","npc","moses","Moses",[
  v(["@Exodus 12:13|Moses|And the blood shall be to you for a token upon the houses where ye are: and when I see the blood, I will pass over you"],"told"),
  v(["@Exodus 12:3|Moses|In the tenth day of this month they shall take to them every man a lamb, according to the house of their fathers, a lamb for an house:",
     "@Exodus 12:5|Moses|Your lamb shall be without blemish, a male of the first year",
     "@Exodus 12:22|Moses|And ye shall take a bunch of hyssop, and dip it in the blood that is in the bason, and strike the lintel and the two side posts",
     "!emote N !","!emote me !","Nobody asks a question. Then everybody goes at once.","!set told"])],["plagues"]),
 e("N","npc","aaron","Aaron",[v(["Aaron stands beside his brother and watches the people's faces, one after another."])],["plagues"]),
 e("H","npc","shepherd","Shepherd",[
  v(["Shepherd: You chose well. Go on."],"lamb"),
  v(["Shepherd: Three left. Look at them properly, all the way round. A male, in its first year, with nothing wrong with it."],"told"),
  v(["Shepherd: Hail as big as my fist, and not one stone on this side of the river. Explain that to me."],"plagues"),
  v(["Shepherd: Mind the lambs."])],under='"'),
 lamb("1",False,"It comes to you quickly, but it puts no weight on one back foot."),
 lamb("2",False,"A fine animal. There is an old scar under the wool on its shoulder."),
 lamb("3",True,"You go round it twice. Clear eyes, sound feet, clean wool. Not yet a year old."),
 e("y","prop","hyssop",under='"',script=[v(["You cut a good bunch of hyssop and tie it with a reed.","!give hyssop 1","!set hyssop","!gone"],"told"),v(["Hyssop. It grows out of anything."])]),
 e("E","npc","meri","Meri",[
  v(["Meri: I will come before dark. I will bring my own cup."],"meri"),
  v(["Meri: My street is on the other side of the river. Everyone there is frightened, and nobody will say why.",
     "She is Egyptian, about your sister's age, and she has nobody with her.",
     ask("Meri waits.",
      ("Come and sit with us tonight",["Meri: In your house? With your family?","You tell her there is a lamb for the whole house, and that she can be in the house.","!set meri","!heart 2","Your courage grows. Everyone in your party gains 2 heart."]),
      ("I have to go",["She nods, as if that is what people always say."]))],"told"),
  v(["Meri: I like it over here. There is still a lamp in every window."],"plagues"),
  v(["An Egyptian girl is watching the brickmakers from the shade. She looks away when you see her."])]),
])

# ------------------------------------------------------------------ road
mp("road","The road out of Egypt",".",[
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^o....^^^^....$..^^^^^^^......^^^^^^^^^^^^',
'^.....,....^.......^^^.........o..^^^^..^^^^',
'...P.........................,...........^^^',
'....Y......1....o........Tu...............^^',
'...........................L..........P....^',
'=s=====M====..........................=====x',
'...N.B..F..=====.......=====..........=....x',
'..C............==..Q..==...==........==....x',
'....P...........=======.....==.......=.....^',
'......,.....................=====.====....^^',
'.o................o......J.......===..W..^^^',
'^^........$............................^^^^^',
'^^^^....,.....^^^^.....V....^^^....G..^^^^^^',
'^^^^^^......^^^^^^^......^^^^^^^......^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^'],[{"is":"day"}],[
 spot("s","="),bead(),
 e("M","npc","moses","Moses",under="=",script=[v(["Four men walk behind Moses with a long wooden chest between them. It is very old.",
   "@Exodus 13:19|Moses|God will surely visit you; and ye shall carry up my bones away hence with you.","Those were Joseph's words. They have been waiting to be kept for a very long time."])]),
 e("N","npc","elder","Zadok",[v(["Zadok: I am walking. Look at me. I am walking out of Egypt.","Zadok: The other road is shorter, along the coast. I asked. But he goes in front, and he turned this way."])]),
 e("B","npc","mother","Mother",[v(["Mother: Do not wait for us. Tirzah is counting goats, and it is going to take all day."])]),
 e("F","npc","sister","Tirzah",[v(["!emote F !","Tirzah: It is a cloud, but it is standing up.","Tirzah: Do you think it can see us?"])]),
 e("C","npc","man","Officer",[v(["Officer: Nobody has told me how many bricks I need today. I keep waiting for it."])]),
 e("Y","npc","meri","Meri",[v(["Meri: There are others like me, look. Egyptians, and people from further south. Nobody has sent us back."])],["meri"]),
 e("1","npc","woman","Woman with a bundle",[v(["Woman with a bundle: They gave us silver on the way out. The same people! They pushed it into our hands."])]),
 e("L","npc","shepherd","Goatherd",[
  v(["Goatherd: Seventeen. All seventeen. Thank you."],"goat_done"),
  v(["Goatherd: You found her! She always goes south. I do not know what she thinks is there.","Goatherd: My wife sings this one every morning. You have earned it.","!learn ps118_24","!take goat 1","!set goat_done"],"goat>=1"),
  v(["Goatherd: Sixteen. There should be seventeen. She is brown, and she is probably somewhere to the south, eating something she should not."])]),
 e("G","npc","goat","Goat",[v(["The goat looks up from a thorn bush, decides you will do, and falls in behind you.","!give goat 1","!gone"])]),
 e("Q","wisp","fear",battle="road_fear",under="=",returns=True),
 e("J","wisp","hopelessness",battle="road_hopeless",returns=True),
 e("V","npc","man","Tired man",[v(["Tired man: My feet have never gone this far in a straight line. In Egypt we only ever went round and round."])]),
 e("W","prop","sign",script=[v(["The last boundary stone of Egypt. Someone has already sat down on it to shake out a sandal."])]),
 e("x","trigger",under="=",script=[v(["The ground turns to sand, and then you smell salt.","!warp shore s"])]),
],pillar=[38,1],onEnter=[
 v(["You walk out in the grey before sunrise, with bread dough on your shoulders. The whole road is full of people.","!gaze 36,3","!wait 900","!gaze me",
    "@Exodus 13:21||And the LORD went before them by day in a pillar of a cloud, to lead them the way; and by night in a pillar of fire, to give them light"])])

# ------------------------------------------------------------------ shore
mp("shore","The camp by the sea",".",[
'^^^^^^^^^^^^^^^^~~~~~~~~~~',
'^^^^^^^^^^^^.....~~~~~~~~~',
'^^^^o......,.....~~~~~~~~~',
'^^....Tu..........~~~~~~~~',
'^.......1..Tu.....~~~~~~~~',
'..................qqqqqqq~',
'.s....2......M....qqqqqqqx',
'.............N....qqqqqqqx',
'...Tu.....4.......qqqqqqqx',
'.....&......3.....qqqqqqq~',
'^.................~~~~~~~~',
'^^...Tu.....Tu....~~~~~~~~',
'^^^...5..,.......~~~~~~~~~',
'^^^^......$......~~~~~~~~~',
'^^^^^^^^^......~~~~~~~~~~~',
'^^^^^^^^^^^^^^^~~~~~~~~~~~'],[{"is":"night"}],[
 spot("s"),bead(),
 e("&","prop","fire",script=[v(["A cooking fire that nobody is cooking on."])]),
 e("1","npc","woman","Frightened woman",[v(["Frightened woman: Look at it. Just look at it."],"parted"),v(["Frightened woman: Listen. That is not thunder. That is wheels."])]),
 e("2","npc","man","Officer",[v(["Officer: I take back what I said."],"parted"),
   v(["@Exodus 14:11|The people|Because there were no graves in Egypt, hast thou taken us away to die in the wilderness?","The officer has said it out loud, and now everyone is saying it."])]),
 e("3","npc","mother","Mother",[v(["Mother: Go and help people across. I have Tirzah."],"parted"),v(["Mother: I have counted the children four times. Stay where I can see you."])]),
 e("4","npc","sister","Tirzah",[v(["Tirzah: The cloud moved! It went behind us!"],"parted"),v(["Tirzah is holding on to your mother's cloak with both hands."])]),
 e("5","npc","elder","Zadok",[v(["Zadok: I shall need an arm over the stones. I will start now, and you will catch me up."],"!parted"),],["!parted"]),
 e("N","npc","aaron","Aaron",[v(["Aaron does not take his eyes off the water."])]),
 e("M","npc","moses","Moses",[
  v(["Moses holds his hand out over the sea, and does not lower it."],"parted"),
  v(["@Exodus 14:13|Moses|Fear ye not, stand still, and see the salvation of the LORD, which he will shew to you to day",
     "!learn ex14_13",
     "You try to stand still. Behind you the dust is as wide as the horizon, and every part of you wants to run.",
     "!battle sea",
     "It breaks apart like smoke. All round you, people are lifting their heads.",
     "@Exodus 14:14|Moses|The LORD shall fight for you, and ye shall hold your peace.",
     "!gaze 21,3","!wait 700","!gaze me","The pillar moves. It passes over the camp and stands behind you, between Israel and the chariots.",
     "@Exodus 14:21||And Moses stretched out his hand over the sea; and the LORD caused the sea to go back by a strong east wind all that night, and made the sea dry land, and the waters were divided.",
     "!gaze 21,6","!wait 500","!set parted","!effect part","!gaze me",
     "There is a road where the water was."])]),
 e("x","trigger",under="q",script=[v(["!warp seabed s"])]),
],changing={"q":{"flag":"parted","on":"s","off":"~"}},pillar=[21,2],pillarMoved=["parted",3,4],onEnter=[
 v(["You camp with the sea in front of you and the mountains on both sides.",
    "!effect shake","!emote 1 !","!emote 2 !","!emote 3 !","At dusk somebody on the ridge starts to shout.",
    "@Exodus 14:10||the children of Israel lifted up their eyes, and, behold, the Egyptians marched after them; and they were sore afraid"],"!parted")])
# the spot marker 's' would hide seabed tiles named s, so give the spot its own mark
m=maps[-1]; m["rows"]=[r.replace(".s....2",".@....2") for r in m["rows"]]; m["entities"][0]["at"]="@"

# ------------------------------------------------------------------ seabed
W=62; g=[["%"]*W for _ in range(3)]+[["s"]*W for _ in range(9)]+[["%"]*W for _ in range(2)]
rnd=random.Random(5)
for x in range(6,W-4,4):
    gap=rnd.randrange(9)
    for k in range(9):
        if abs(k-gap)>1 and rnd.random()<.55: g[3+k][x+rnd.randrange(2)]="o"
for x,y,c in((1,7,"@"),(17,4,"1"),(33,10,"2"),(47,5,"3"),(25,3,"$"),(41,11,"$")):
    g[y][x]=c
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)):
        if 0<=x+dx<W and g[y+dy][x+dx]=="o": g[y+dy][x+dx]="s"
for y in range(3,12): g[y][W-1]="x"
mp("seabed","The path through the sea","s",["".join(r) for r in g],[{"is":"night"}],[
 spot("@"),bead(),
 e("1","npc","elder","Zadok",[v(["Zadok: I got this far on my own. I would like it noted.","You give him your arm over the wet stones, and a young man takes his other side.","!gone","!set help1"])]),
 e("2","npc","child","Lost boy",[v(["Lost boy: I stopped to look at a fish. It is in the wall. It is still swimming.","You look. It is. Then you lift him up, and his uncle comes running back for him.","!gone","!set help2"])]),
 e("3","npc","woman","Woman with a cart",[v(["The wheel is stuck between two rocks. She is pulling with all her strength.","You put your shoulder to it, and push. It rolls free.","!gone","!set help3"])]),
 e("x","trigger",script=[
  v(["You climb out on to dry sand, and turn round.",
     "@Exodus 14:27||And Moses stretched forth his hand over the sea, and the sea returned to his strength when the morning appeared",
     "The road is gone. There is only water, and the sun coming up over it.",
     "@Exodus 14:30||Thus the LORD saved Israel that day out of the hand of the Egyptians",
     "!warp farshore s"],"help1","help2","help3"),
  v(["Someone behind you is still calling for help. You cannot leave them in here.","!back"])]),
],pursuer={"start":-9,"speed":1.15,"caught":["The rumble of wheels is right behind you, and you lose your footing.","You scramble up. Everyone you helped is safe ahead. Try again.","!warp seabed @"]},
onEnter=[v(["!set crossing","The wind roars overhead. On your right hand and on your left the water stands up like a wall.","People are struggling on the stones ahead. Help them, and keep moving."],"!crossing")])

# ------------------------------------------------------------------ far shore
mp("farshore","The far shore",".",[
'~~~~~~~~~~~~~~~~^^^^^^^^^^',
'~~~~~~..........o..^^^^^^^',
'~~~~......,..........^^^^^',
'~~~....1.......Tu.......^^',
'~~~......5................',
'~~~~....W.w..........====x',
'~~~~s...........======...x',
'~~~.....M.N.....=........x',
'~~~........======....P....',
'~~~~...2.................^',
'~~~~......3....Tu..4....^^',
'~~~~~...........,.....^^^^',
'~~~~~~...$........^^^^^^^^',
'~~~~~~~~~~~^^^^^^^^^^^^^^^'],DAY,[
 spot("@"),bead(),
 e("W","npc","miriam","Miriam",[
  v(["@Exodus 15:21|Miriam|Sing ye to the LORD, for he hath triumphed gloriously; the horse and his rider hath he thrown into the sea.",
     "!move W LR","!move w RL","!move 5 RL","!move W LR","The timbrels start, and then the whole shore is dancing. Zadok is dancing. You had no idea he could.",
     "When it is quieter, Miriam looks at you for a long moment, and picks up her timbrel.",
     "!join miriam","!set sang"])],["!sang"]),
 e("w","npc","woman","Dancer",[v(["Dancer: I have never danced in the daytime before."])]),
 e("5","npc","woman","Dancer",[v(["Dancer: My arms ache. I am not going to stop."])]),
 e("M","npc","moses","Moses",[
  v(["@Exodus 15:2|Moses|The LORD is my strength and song, and he is become my salvation","!learn ex15_2","People are already singing it back to him, a line behind."])]),
 e("N","npc","aaron","Aaron",[v(["Aaron is wringing out the hem of his robe and laughing."])]),
 e("1","npc","elder","Zadok",[v(["Zadok: You will tell your grandchildren, and they will say you made it up."])]),
 e("2","npc","sister","Tirzah",[v(["Tirzah: I got a shell from the bottom of the sea. The actual bottom."])]),
 e("3","npc","mother","Mother",[v(["Mother: Fill everything that holds water. There is a lot of nothing in front of us."])]),
 e("4","npc","shepherd","Old shepherd",[
  v(["Old shepherd: Steady pace. Sheep and people, it is the same."],"psalm23"),
  v(["Old shepherd: Three days of dry ground, I would guess. Your belly will start talking to you. Have something to answer it with.","!learn ps23_1","!set psalm23"])]),
 e("x","trigger",under="=",script=[
  v(["Miriam has not finished singing, and neither has anyone else. Go to her first.","!back"],"!sang"),
  v([{"if":["!psalm23"],"do":["An old shepherd falls into step beside you as you leave.","Old shepherd: Three dry days ahead. Your belly will start talking to you. Have something to answer it with.","!learn ps23_1","!set psalm23"]},
     "!learn ex15_2",
     "!card Chapter 4|Bitter Water",
     "@Exodus 15:22||and they went three days in the wilderness, and found no water.","!warp shur s"])]),
],pillar=[23,0])
m=maps[-1]; m["rows"][6]=m["rows"][6].replace("~~~~s","~~~~@")

# ------------------------------------------------------------------ shur
mp("shur","The wilderness of Shur",".",[
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^...o...^^^^^^^.......^^^^^^....$..^^^^^^',
'^^....,.......^^^...o..........,.......^^^^^',
'^...........................o............^^^',
'@......o........G.................C.......^^',
'.............,.......^^^..............,....x',
'....................^^^^^^...o.............x',
'..,......A.........^^^^^^^^................x',
'.............o......^^^^^^......A.....o...^^',
'.....1...............^^.......2..........^^^',
'^..........K...............,...........^^^^^',
'^^......................o........V..^^^^^^^^',
'^^^^..$...^^^^.....w..........^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^......^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^'],DAY,[
 spot("@"),bead(),
 e("G","wisp","grumbling",battle="shur_grumble",returns=True),
 e("K","wisp","hopelessness",battle="road_hopeless",returns=True),
 e("C","wisp","craving",battle="shur_crave",returns=True),
 e("1","npc","man","Officer",[v(["Officer: Day two. In Egypt I knew where the water was.","He hears himself say it, and stops talking."])]),
 e("2","npc","woman","Mother with a baby",[
  v(["Mother with a baby: She is asleep. Look at her. Thank you."],"shared"),
  v(["Mother with a baby: Is there any? Even a mouthful, for her?",
     "Your waterskin has perhaps one good drink left in it.",
     ask("One drink left.",
      ("Give it to them",["The baby drinks, and hiccups, and goes to sleep.","Caleb says nothing, but he shifts your pack on to his own shoulder.","!set shared","!heart 2","Your courage grows. Everyone in your party gains 2 heart."]),
      ("I need it myself",["You say so, and it is true, and you walk on feeling thirstier than before."]))])]),
 e("w","prop","drywell",script=[v(["A well. You let a stone fall. It takes a long time, and then it lands on sand."])]),
 e("V","npc","shepherd","Goatherd",[v(["Goatherd: The goats keep walking east. Goats know. I am following the goats."])]),
 e("x","trigger",script=[v(["You smell it before you see it. Water! People begin to run.","!warp marah s"])]),
],pillar=[40,1])

# ------------------------------------------------------------------ marah
mp("marah","Marah",".",[
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^......^^^^^^......^^^^^^',
'^^...A.A......^....o......^^',
'^...A.1.A..................^',
'^....A....,........A3.....$^',
'^..................oo......^',
'...........~~~~............x',
'@.........~~~~~~...........x',
'.....G...~~~~~~~~..........x',
'.......H..~~~~~~...M.......x',
'...F.......~~~~....N....Tu.^',
'^....B..............E......^',
'^.........2................^',
'^^.......A...........Tu...^^',
'^^^...,......o.........^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^'],DAY,[
 spot("@"),bead(),
 e("G","npc","man","Officer",[
  v(["Officer: It is good. It is actually good. I had three."],"sweet"),
  v(["Officer: All right. All right. I will be quiet."],"quieted"),
  v(["@Exodus 15:24|The people|What shall we drink?",
     "!emote G !","!effect shake","The officer shouts it, and somebody behind him shouts it louder.",
     "Miriam: Before you answer them, borrow this.","!learn ps103_2",
     "!battle marah",
     "The shouting runs out. The officer sits down in the sand and puts his head on his knees.","!set quieted"])]),
 e("H","npc","woman","Thirsty woman",[v(["Thirsty woman: Sweet as anything. Taste it!"],"sweet"),v(["Thirsty woman: I drank it. Do not drink it. It is like licking a wall."])]),
 e("F","npc","sister","Tirzah",[v(["Tirzah: I am going to float in it."],"sweet"),v(["Tirzah: It looks like water. That is what makes it so mean."])]),
 e("B","npc","mother","Mother",[v(["Mother: Fill the skins. All of them, this time."],"sweet"),v(["Mother: Somebody has to speak to that officer before the whole camp catches it."])]),
 e("M","npc","moses","Moses",[
  v(["@Exodus 15:26|Moses|for I am the LORD that healeth thee."],"sweet"),
  v(["You and Caleb drag the tree to the edge, and Moses casts it in.",
     "@Exodus 15:25||the LORD shewed him a tree, which when he had cast into the waters, the waters were made sweet",
     "!effect flash","!set sweet","For a moment nobody wants to be first.","!emote F !","!move F RRRRRRR","Then Tirzah puts her whole face in it.",
     "!take tree 1","!set sweet"],"tree>=1"),
  v(["Moses is on his knees at the edge of the water, with his hands open. This is not the moment to interrupt him.","Aaron waves you over."],"quieted"),
  v(["Moses is looking at the water. The crowd is so loud that he cannot make himself heard."])]),
 e("N","npc","aaron","Aaron",[
  v(["Aaron drinks, wipes his beard, and drinks again."],"sweet"),
  v(["The LORD has shown Moses a tree, Aaron tells you, and it needs strong arms to bring it.","It stands by itself, he says, away from any others, with broken rock at its foot.","!set clue"],"quieted"),
  v(["Aaron has one hand on Moses' shoulder and is trying to see over the crowd."])]),
 e("E","npc","elder","Zadok",[v(["Zadok: Three days from the sea to complaining. I counted. Mind you, I was complaining on the second."])]),
 e("1","prop","tree",script=[v(["It grows in a thicket with others all round it. Aaron said it stood by itself."],"clue"),v(["A scrubby desert tree."])]),
 e("2","prop","tree",script=[v(["It leans on its neighbour, and the ground here is all soft sand. This is not the one."],"clue"),v(["A scrubby desert tree."])]),
 e("3","prop","tree",cond=["!cut"],script=[v(["By itself, on the high side, with broken rock all round the root. This one.","Caleb takes the thick end. You take the other.","!give tree 1","!set cut"],"clue"),v(["A scrubby desert tree, growing out of broken rock."])]),
 e("x","trigger",script=[
  v(["!card Chapter 5|Twelve Wells","@Exodus 15:27||And they came to Elim, where were twelve wells of water, and threescore and ten palm trees: and they encamped there by the waters.","!warp elim s"],"sweet"),
  v(["You cannot walk away from the only water in three days, even if nobody can drink it yet.","!back"])]),
],pillar=[24,1])
# A lone tree: the extra A beside "3" is not wanted
m=maps[-1]; m["rows"][4]=m["rows"][4].replace("A3",".3"); 

# ------------------------------------------------------------------ elim
W,H=36,28
g=[["."]*W for _ in range(H)]
for x in range(W):
    for y in (0,H-1): g[y][x]="^"
for y in range(H):
    for x in (0,W-1): g[y][x]="^"
keep=set()
def put(x,y,s):
    for i,c in enumerate(s): g[y][x+i]=c; keep.add((x+i,y))
for y in range(12,16): put(0,y,"."*5)
put(1,13,"@")
wells=[(8,5),(14,4),(20,5),(27,4),(7,11),(29,10),(6,18),(30,17),(9,23),(16,24),(22,23),(28,22)]
for x,y in wells: put(x,y,"S")
for x,y,c in((17,13,"f"),(15,12,"M"),(19,12,"C"),(20,14,"I"),(14,14,"B"),(15,15,"F"),(12,9,"Q"),(23,9,"Z"),(24,17,"Y"),(11,18,"1"),(31,13,"2"),(25,6,"3"),(19,21,"4"),(4,8,"$"),(32,24,"$"),(5,24,"L")): put(x,y,c)
for x,y in((10,14),(23,13),(13,18),(21,17),(26,14)): put(x,y,"Tu")
for x,y in list(keep):
    for dx in(-1,0,1):
        for dy in(-1,0,1): keep.add((x+dx,y+dy))
for x in range(12,24):
    for y in range(9,18): keep.add((x,y))
rnd=random.Random(11); free=[(x,y) for x in range(1,W-1) for y in range(1,H-1) if (x,y) not in keep]
rnd.shuffle(free); n=0; P=set()
for x,y in free:
    if n==70: break
    # never two palms side by side, so there is always a way through
    if any((x+dx,y+dy) in P for dx in(-1,0,1) for dy in(-1,0,1) if (dx,dy)!=(0,0) and abs(dx)+abs(dy)==1): continue
    g[y][x]="P"; P.add((x,y)); n+=1
for y in range(1,H-1):
    for x in range(1,W-1):
        if g[y][x]=="." and min(abs(x-a)+abs(y-b) for a,b in wells)<=3: g[y][x]='"'
def cup(at,name,look,text): return e(at,"npc",look,name,[
  v([name+": I can feel my feet again."],"cup"+at),
  v([text,"!take water 1","!set cup"+at,"!give cups 1",
     {"if":["cups>=4"],"do":["That was the last of them. An old woman nearby has been watching you go to and fro.","Old woman: He let us be hungry, and he let us be thirsty, and here we are beside twelve wells. There is a word for what that teaches.","!learn dt8_3"]}],"water>=1"),
  v([name+": If you are passing a well, I would not say no."])])
mp("elim","Elim",".",["".join(r) for r in g],[{"if":["done"],"is":"day"},{"if":["looked_back"],"is":"night"},{"is":"day"}],[
 spot("@"),bead(),
 e("S","prop","spring",under="S",script=[v(["Your waterskin is already full. The water is cold, and it tastes of nothing at all, which is wonderful."],"water>=1"),v(["You fill your waterskin.","!give water 1"])]),
 e("M","npc","moses","Moses",[
  v(["Moses is watching the pillar."],"promise"),
  v(["@Exodus 6:6|Moses|I am the LORD, and I will bring you out from under the burdens of the Egyptians","That was the promise, back when you were still counting bricks.","!learn ex6_6","!set promise"])]),
 e("C","npc","aaron","Aaron",[v(["Aaron has counted the palm trees. Seventy. He looks extremely pleased about it."])]),
 e("I","npc","elder","Zadok",[v(["Zadok: Shade. Water. My sandals off. If you are looking for complaints, try another tent."])]),
 e("B","npc","mother","Mother",[v(["Mother: Sleep when you can. Come to the fire when you have done everything you want to do today."])]),
 e("F","npc","sister","Tirzah",[v(["Tirzah: Twelve wells! I have been in four. Not in in. Mostly in."])]),
 e("Q","npc","woman","Weaver",[
  v(["Weaver: One small tent, one good carpet. I need nothing else, and I have tried having other things."],"weaver"),
  v(["Weaver: Look at that family over there, with the bronze pots. They have not slept since the sea, for guarding them.","!learn ps37_16","!set weaver"])]),
 e("Z","npc","trader","Trader",[v(["Trader: Red beads! Now we can talk.","!shop elim"])]),
 e("Y","npc","meri","Meri",[v(["Meri: Your sister says I am her cousin now. I said I am not. She said it was decided."])],["meri"]),
 e("L","npc","shepherd","Goatherd",[v(["Goatherd: Seventeen goats, twelve wells. This is the best day of my life."])]),
 cup("1","Tired man","man","You hold the skin while he drinks. It takes a while."),
 cup("2","Woman with a cart","woman","Her hands are blistered from the cart. You pour the first of it over them."),
 cup("3","Old man","elder","He drinks half, and gives the other half to his donkey."),
 cup("4","Lost boy","child","He drinks it all, then asks whether there are fish in the wells."),
 e("f","prop","fire",script=[
  v(["The fire has burned down to red. You are ready to walk."],"done"),
  v(["You could sit down here for the night. But you have not spoken with Moses yet."],"!promise"),
  v([ask("Sit by the fire until morning?",
     ("Rest here",["You mean only to close your eyes.","!set looked_back",
       "!gaze 2,13","!effect glow","!wait 600","!gaze me","It is the smell that wakes you. Bread, and onions frying. In the west, where Egypt is, the sky is glowing.",
       "@Numbers 11:5|The people|We remember the fish, which we did eat in Egypt freely; the cucumbers, and the melons, and the leeks, and the onions, and the garlick",
       "All over the camp people are sitting up and turning their heads the same way.",
       "Miriam: That is not Egypt. That is only what you miss. Stand up. Both of you.",
       "!battle longing",
       "The glow goes out like a lamp. The west is dark, and the smell is only woodsmoke.",
       "Somebody at the next fire starts to hum Miriam's song.",
       "!gaze 31,4","!wait 900","Ahead of the camp, the pillar of fire has begun to move.","!gaze me","!set done",
       "!end"]),
     ("Not yet",[]))])]),
],pillar=[31,2])

# ------------------------------------------------------------------ more places
def M(i): return next(m for m in maps if m["id"]==i)
def put_at(i,x,y,c,want=None):
    m=M(i); r=m["rows"][y]
    assert want is None or r[x]==want,(i,x,y,r[x])
    m["rows"][y]=r[:x]+c+r[x+1:]
def also(i,*ents): M(i)["entities"]+=ents
def ent(i,at): return next(e for e in M(i)["entities"] if e["at"]==at)
def brush(i,*boxes):
    """Dry thicket where animals live. Only ever grows on open ground."""
    m=M(i)
    for x0,y0,w,h in boxes:
        for y in range(y0,y0+h):
            for x in range(x0,x0+w):
                if m["rows"][y][x] in '."': put_at(i,x,y,"v")
CAVE=[{"is":"cave"}]
def stone(n,at,ref,words,cond=None,under=None):
    return e(at,"prop","stele",under=under,cond=cond,script=[
      v(["You have already copied these words. They are still warm from the sun, or from something."],f"stone{n}"),
      v(["A standing stone, older than anything near it. Somebody has cut words into it, one careful stroke at a time.",
         f"@{ref}|The old stone|{words}",
         "You rub ash over a scrap of linen and take a copy.",
         "!give stone 1",f"!set stone{n}",
         {"if":["stone>=5"],"do":["That is the fifth. Zadok will want to see this."],
          "else":["The words stop halfway, as if the rest were cut somewhere else."]}])])

mp("store","The potter's store","_",[
"iiiiiiiii",
"iiiiiiiii",
"ieee_ejji",
"i__tNt__i",
"i_______i",
"ij__s__ei",
"iiiixiiii"],[{"is":"inside"}],[
 spot("s"),
 e("N","npc","trader","Trader",[v(["Trader: Beads, please. Red ones. I do not take bricks.","!shop goshen"])]),
 e("x","trigger",under="D",script=[v(["!warp goshen ("])]),
])
mp("oldhouse","An empty house","_",[
"iiiiiiiii",
"iiiiiiiii",
"ie_e__eei",
"i_______i",
"i__H__e_i",
"i___s___i",
"iiiixiiii"],[{"is":"lamp"}],[
 spot("s"),
 e("H","trigger","hatch",script=[v(["Under the dust there is a wooden hatch, and steps going down.","!warp vault s"])]),
 e("x","trigger",under="D",script=[v(["!warp goshen )"])]),
],onEnter=[v(["!set oldhouse","Nobody has lived here for a very long time. The floor sounds hollow."],"!oldhouse")])
mp("vault","Under the empty house","d",[
"nnnnnnnnnnn",
"nnnnn1nnnnn".replace("1","n"),
"nnnd...dnnn",
"nn...1...nn",
"n.........n",
"n.$.....$.n",
"nn.......nn",
"nnnn.s.nnnn",
"nnnnnxnnnnn"],CAVE,[
 spot("s"),
 bead(),
 stone(1,"1","Genesis 15:13","Know of a surety that thy seed shall be a stranger in a land that is not theirs"),
 e("x","trigger",under="d",script=[v(["!warp oldhouse s"])]),
],onEnter=[v(["!set vault","The air is cool and dry. Something tall is standing in the dark.","!emote me !"],"!vault")])
M("vault")["rows"]=[r.replace(".","d") for r in M("vault")["rows"]]

mp("hollow","The hollow in the rock","d",[
"nnnnnnnnnnnnnnn",
"nnnnnnnnnnnnnnn",
"nnnnndd4ddnnnnn",
"nnnnndddddnnnnn",
"nnnnnnnynnnnnnn",
"nnnnnnnynnnnnnn",
"nndddddddddddnn",
"nnd1dddd2ddd3nn",
"nndddddddddddnn",
"nn$ddddddddddnn",
"nndW dsdddddnnn".replace(" ","d"),
"nnnnnnxnnnnnnnn"],CAVE,[
 spot("s"),bead(),
 e("W","prop","sign",script=[v(["Letters scratched low down on the wall, where a child might write them.","\"First they came as guests. Then they carried the bricks. Then the door was opened.\""])]),
 e("1","prop","glyph_chain",script=[
   v(["It has sunk into the floor and will not move."],"hollow_open"),
   v(["Carved chains. The stone sinks a hand's breadth, and stays down.","!effect shake","!set p2"],"p1","!p2"),
   v(["Carved chains. It is already down."],"p2"),
   v(["Carved chains. The stone sinks, then grinds slowly back up."])]),
 e("2","prop","glyph_door",script=[
   v(["The carved door."],"hollow_open"),
   v(["A carved door, standing open. The stone sinks, and somewhere behind the wall a weight rolls away.","!effect shake","!set hollow_open","!gaze 7,4","!wait 900","!gaze me"],"p2"),
   v(["A carved door. The stone sinks, then all the stones grind back up again.","!effect shake","!clear p1 p2"])]),
 e("3","prop","glyph_guest",script=[
   v(["The carved traveller."],"hollow_open"),
   v(["A carved traveller with a staff and a bundle. It is already down."],"p1"),
   v(["A carved traveller with a staff and a bundle. The stone sinks a hand's breadth, and stays down.","!effect shake","!set p1"])]),
 stone(4,"4","Genesis 15:14","and afterward shall they come out with great substance."),
 e("x","trigger",under="d",script=[v(["!warp shur ("])]),
],changing={"y":{"flag":"hollow_open","on":"d","off":"n"}},
onEnter=[v(["!set hollow","It is much bigger inside than it looked. Three low stones stand in a row, each with a picture cut into it."],"!hollow")])

wild=[
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^......^^^^^^......^^^^^^',
'^^....vvvv....^^...vvv....^^^',
'^...vvvvvvv......vvvvvv.....^',
'^...vvv..vv..A...vvvv....o..^',
'^..............oo...........^',
'^..o....G...................@x',
'^...........vvvv......K......x',
'^....A......vvvvv............x',
'^..vvv.......vvv.....vvvv...^',
'^.vvvvv..............vvvvv..^',
'^..vvvv...o.....A.....vvv...^',
'^^....$......C............^^^',
'^^^^^....^^^^.....^^^..$.^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^']
mp("wilds","The wild palms","\"",[r.replace(".",'"') for r in wild],[{"if":["done"],"is":"day"},{"if":["looked_back"],"is":"night"},{"is":"day"}],[
 spot("@"),bead(),
 e("G","wisp","grumbling",battle="shur_grumble",returns=True),
 e("K","wisp","hopelessness",battle="road_hopeless",returns=True),
 e("C","wisp","craving",battle="shur_crave",returns=True),
 e("x","trigger",script=[v(["!warp elim ("])]),
],onEnter=[v(["!set wilds","Beyond the last well the palms grow as they like. There are tracks everywhere, small ones and large ones."],"!wilds")])

# doors, cave mouths and paths into the new places
put_at("goshen",11,6,"q","D"); put_at("goshen",11,7,"(","=")
put_at("goshen",18,16,"Q","D"); put_at("goshen",18,17,")","=")
put_at("goshen",9,10,"}",".")
also("goshen",spot("(","="),spot(")","="),
 e("q","trigger",under="D",script=[v(["!warp store s"])]),
 e("Q","trigger",under="D",script=[v(["!warp oldhouse s"],"plagues"),v(["The door is tied shut with a very old rope.","!back"])]),
 e("}","npc","dove","Dove",cond=["!flock:dove"],script=[v(["A rock dove is walking up and down, looking for something. It has not noticed you yet.","!meet dove"])]))
H=ent("goshen","H"); H["script"].insert(0,v(["Shepherd: You have quiet hands. Take some barley.",
 "Shepherd: Never grab at an animal. Watch what it is doing, and answer that. If it trembles, speak softly. If it freezes, so do you.",
 "Shepherd: The wild ones live in the thicket. There is a dove by the west road that would let you try.","!give barley 4","!give greens 2","!set fed"],"!fed"))
Z=ent("goshen","Z"); Z["script"].insert(0,v(["Zadok: You found it. I was a boy when my father showed me that cellar.",
 "Zadok: There were five stones, he said, and one promise cut across all of them, so that nobody could carry it off whole. I have only ever seen the one.",
 "Zadok: If you find another, copy it down. I should like to hear the end of the sentence.","!set zadok_stones"],"stone1","!zadok_stones"))
O=M("goshen"); O["onEnter"]=[
 v(["!set yard","!gaze K","!wait 500","!emote K !","!move K RR","!wait 200","!move K LL","!emote O ...","!wait 500","!gaze me","Across the yard a taskmaster is striding up and down in front of the officers."],"!yard"),
 v(["!set square","!gaze M","!wait 1100","!gaze me"],"plagues","!square")]
brush("goshen",(14,3,5,6),(29,9,7,2),(28,16,7,5),(3,18,8,3),(17,12,2,2))

put_at("road",20,1,"5","^"); put_at("road",19,1,".","^"); 
also("road",stone(2,"5","Genesis 15:13","and shall serve them; and they shall afflict them four hundred years;"))
brush("road",(4,10,6,3),(16,4,7,2),(24,10,7,4),(33,4,7,3))
put_at("shore",9,2,"o",None)
brush("shore",(5,8,5,3),(9,12,6,2),(12,2,5,2))
put_at("farshore",13,1,"6",".")
also("farshore",stone(3,"6","Genesis 15:14","And also that nation, whom they shall serve, will I judge:"))
put_at("farshore",13,9,"7",".")
also("farshore",e("7","npc","trader","Trader",[v(["Trader: I followed the noise. Forty years I have crossed this desert, and I never saw a camp come out of the sea.","!shop caravan"])]))
brush("farshore",(17,2,4,2),(8,10,4,3),(17,9,6,2))
put_at("shur",22,9,"j","^"); put_at("shur",22,10,"(",".")
also("shur",spot("("),e("j","trigger",under="l",script=[v(["!warp hollow s"])]))
brush("shur",(5,2,6,3),(27,2,6,4),(3,10,7,2),(26,9,6,2),(33,6,5,2))
put_at("marah",3,6,"7",".")
also("marah",e("7","npc","trader","Trader",[v(["Trader: You again! I have figs, honey, and no water at all. Do not ask."],"!sweet"),v(["Trader: Sweet water! In Marah! I shall have to change the name on my map.","!shop caravan"],"sweet")]))
ent("marah","7")["script"][0]["do"].append("!shop caravan")
brush("marah",(3,12,6,2),(17,3,6,2),(20,12,4,2))
# bitter water looks bitter until it is made sweet
M("marah")["rows"]=[r.replace("~","z") for r in M("marah")["rows"]]; M("marah")["changing"]={"z":{"flag":"sweet","on":"~","off":"z"}}
for y in range(12,16): put_at("elim",0,y,"w")
put_at("elim",2,13,"(")
also("elim",spot("("),e("w","trigger",under=".",script=[v(["!warp wilds @"])]))
brush("elim",(2,2,4,4),(31,19,3,4),(12,24,3,2),(10,1,4,2))
I=ent("elim","I"); I["script"].insert(0,v(["You lay the five pieces of linen side by side in the shade, and Zadok reads them aloud without once looking down.",
 "@Genesis 15:13|Zadok|Know of a surety that thy seed shall be a stranger in a land that is not theirs, and shall serve them; and they shall afflict them four hundred years;",
 "@Genesis 15:14|Zadok|And also that nation, whom they shall serve, will I judge: and afterward shall they come out with great substance.",
 "Zadok: That was said to Abraham, before there was anybody to be afflicted. And here is the fifth stone. That is Joseph. The box Moses walks beside.",
 "Zadok: They knew. All the time we were counting bricks, it was already written down.",
 "He folds your fingers over the linen.","!learn ge50_24","!heart 4","!set promise_whole",
 "Your courage grows. Everyone in your party gains 4 heart."],"stone>=5","!promise_whole"))
I["script"].insert(1,v(["Zadok: You have been copying stones! So have I. I took these on the way, in case you walked past them.",
 {"if":["!stone1"],"do":["!give stone 1","!set stone1"]},{"if":["!stone2"],"do":["!give stone 1","!set stone2"]},
 {"if":["!stone3"],"do":["!give stone 1","!set stone3"]},{"if":["!stone4"],"do":["!give stone 1","!set stone4"]},
 "Zadok: That makes four. The last one must be near here. Try among the wild palms, west of the camp.","!set zadok_gave"],"!zadok_gave","!stone5"))
put_at("wilds",8,1,"5",'"')
also("wilds",stone(5,"5","Genesis 50:24","God will surely visit you, and bring you out of this land unto the land which he sware to Abraham, to Isaac, and to Jacob."))
for i,at in(("road","G"),("road","B"),("elim","F"),("goshen","1"),("goshen","2"),("shur","V"),("elim","L")): ent(i,at)["wander"]=True

place={"home":("home",12,30,[]),"store":("home",12,30,[]),"oldhouse":("cave",12,30,[]),"vault":("cave",12,30,[]),
 "goshen":("goshen",12,30,[["dove",4],["stork",3],["fox",2]]),
 "road":("road",27,46,[["ass",3],["fox",3],["dove",1]]),
 "shore":("night",42,40,[["raven",3],["coney",2]]),
 "seabed":("sea",50,46,[]),
 "farshore":("song",57,52,[["stork",3],["raven",2],["coney",2]]),
 "shur":("desert",66,68,[["ostrich",3],["ass",2],["ibex",3],["raven",1]]),
 "hollow":("cave",66,68,[]),
 "marah":("desert",77,58,[["ibex",2],["coney",3],["hind",3]]),
 "elim":("elim",89,74,[["hind",2],["dove",2],["stork",2]]),
 "wilds":("elim",89,74,[["eagle",1],["hind",2],["ibex",2],["ostrich",2],["ass",2],["fox",2],["raven",2],["coney",2],["stork",2],["dove",2]])}
for m in maps:
    m["music"],x,y,w=place[m["id"]]; m["at"]=[x,y]
    if w: m["wild"]=w

def it(name,hint="",kind="key",**k): return {"name":name,"hint":hint,"kind":kind,**k}
items={
 "bead":it("Red beads","Carnelian. Every trader on this road takes them."),
 "stone":it("Stone copies","Words copied from the old standing stones. There are said to be five."),
 "straw":it("Straw","Dry stubble for the brick clay."),"lamb":it("Lamb","Without blemish."),
 "hyssop":it("Hyssop","A good bunch, tied with a reed."),"bread":it("Unleavened bread","Baked flat, in haste."),
 "goat":it("Lost goat","She is following you, for now."),"tree":it("The tree","Caleb has the thick end."),
 "water":it("Full waterskin","Somebody will be glad of it."),
 "figcake":it("Fig cake","Restores 16 heart to whoever eats it.","remedy",price=3,remedy={"heart":16}),
 "honey":it("Honeycomb","Shared round. Everyone gets back 10 heart.","remedy",price=6,remedy={"heart":10,"everyone":True}),
 "mint":it("Mint water","Restores 5 Spirit.","remedy",price=4,remedy={"spirit":5}),
 "balm":it("Balm","Settles everyone who is shaken, and restores 8 heart.","remedy",price=4,remedy={"heart":8,"calm":True}),
 "barley":it("Barley","Doves will walk a long way for it.","food",price=1),
 "greens":it("Green leaves","For anything that grazes.","food",price=1),
 "figs":it("Dried figs","Clever animals like these.","food",price=2),
 "fish":it("Dried fish","For birds with long beaks or sharp ones.","food",price=2),
 "sandals":it("Good sandals","You start each battle with 2 more Spirit.","gear",price=14,spirit=2),
 "cloak":it("Thick cloaks","Everyone in your party has 4 more heart.","gear",price=14,heart=4),
 "staff":it("Almond staff","Every verse you speak lands a little harder.","gear",price=20,force=1.1),
}
shops={
 "goshen":{"name":"The potter's store","hello":"Everything on the shelves is for sale. The shelves are not.","goods":["figcake","mint","barley","greens","fish"]},
 "caravan":{"name":"The caravan trader","hello":"Look with your eyes. Then pay with your beads.","goods":["figcake","honey","mint","balm","barley","greens","figs","fish","sandals"]},
 "elim":{"name":"The trader at Elim","hello":"Shade, water and good prices. Well, shade and water.","goods":["figcake","honey","mint","balm","barley","greens","figs","fish","sandals","cloak","staff"]},
}
def cr(id,name,home,likes,shy,help,ref,words,about):
    return {"id":id,"name":name,"home":home,"likes":likes,"shy":shy,"help":help,"ref":ref,"words":words,"about":about}
creatures=[
 cr("dove","Rock dove","Goshen","barley",.2,["Soft wings","calm",5,2],"Psalm 55:6","Oh that I had wings like a dove! for then would I fly away, and be at rest.","It nests in cliffs and in the walls of quiet houses, and always knows the way home."),
 cr("stork","White stork","Riverbanks","fish",.4,["The right time","again",2,2],"Jeremiah 8:7","Yea, the stork in the heaven knoweth her appointed times","Twice a year storks cross this land in their thousands, always in the same weeks."),
 cr("fox","Sand fox","Field edges","figs",.6,["Quick feet","grip",12,4],"Matthew 8:20","The foxes have holes, and the birds of the air have nests","It hunts by ear at night and sleeps the day away in a hole in the sand."),
 cr("ass","Wild ass","Open road","greens",.7,["Broken bands","grip",14,5],"Job 39:5","Who hath sent out the wild ass free? or who hath loosed the bands of the wild ass?","Nobody has ever put a load on its back. It can outrun a horse over rough ground."),
 cr("raven","Raven","Sea cliffs","figs",.4,["Fed each day","spirit",3,1],"Psalm 147:9","He giveth to the beast his food, and to the young ravens which cry.","Clever enough to remember a face, and to hold a grudge."),
 cr("coney","Coney","Broken rock","greens",.5,["House in the rocks","ward",2,2],"Proverbs 30:26","The conies are but a feeble folk, yet make they their houses in the rocks;","A rock hyrax. It looks like a large mouse, and lives in families that take turns to keep watch."),
 cr("ostrich","Ostrich","Shur","barley",.6,["Outrun","again",3,3],"Job 39:18","What time she lifteth up herself on high, she scorneth the horse and his rider.","The fastest thing on two legs. It has good reason to look pleased with itself."),
 cr("ibex","Wild goat","High hills","greens",.6,["High refuge","ward",4,3],"Psalm 104:18","The high hills are a refuge for the wild goats","An ibex. It stands on ledges no wider than your hand, and seems to enjoy it."),
 cr("hind","Hind","Marah and Elim","greens",.8,["Sure feet","heal",8,3],"Psalm 18:33","He maketh my feet like hinds' feet, and setteth me upon my high places.","A female deer. She places each back foot exactly where the front foot stood."),
 cr("eagle","Eagle","The wild palms","fish",1,["On the wing","grip",22,6],"Exodus 19:4","how I bare you on eagles' wings, and brought you unto myself.","Hardly anyone has ever stood near one. It lets very few people try."),
]

goals=[
 (["done"],"The Wilderness of Sin lies ahead"),
 (["looked_back"],"Stand against the glow in the west: go to the fire"),
 (["sweet","promise"],"Help around the camp, then rest by the fire"),
 (["elim_seen"],"Look around Elim, and speak with Moses"),
 (["tree>=1"],"Bring the tree to Moses"),
 (["sweet","!promise"],"Follow the pillar east. At Elim, speak with Moses"),
 (["clue"],"Find the lone tree with broken rock at its foot"),
 (["quieted"],"See what Aaron wants, near the water"),
 (["sang","marah_seen"],"Speak to the shouting officer"),
 (["sang"],"Follow the pillar east through the wilderness"),
 (["help1","help2","help3"],"Speak with Miriam on the far shore"),
 (["crossing"],"Help the three who are struggling, and get across"),
 (["parted"],"Cross the sea on the dry ground"),
 (["shore_seen"],"Go to Moses by the water"),
 (["left"],"Follow the pillar east"),
 (["night"],"Speak to Mother when you are ready to eat"),
 (["told","lamb","hyssop","bread","zadok_marked"],"Go home and mark your own door"),
 (["told","lamb","hyssop","bread"],"Mark old Zadok's doorpost"),
 (["told","lamb","hyssop"],"Bake the bread with Mother"),
 (["told","lamb"],"Cut hyssop by the reeds"),
 (["told"],"Choose a lamb without blemish from the flock"),
 (["plagues"],"Hear Moses in the square"),
 (["straw>=5","!zadok"],"Speak with old Zadok, in the west"),
 (["straw>=5"],"Make bricks at the clay pit"),
 (["task"],"Gather five bundles of straw in the north field"),
 ([],"Find out what the officers want, east of the village")]
# flags the goals need when a place is first seen
for m in maps:
    if m["id"]=="shore": m["onEnter"][0]["do"].insert(0,"!set shore_seen")
    if m["id"]=="marah": m["onEnter"]=[v(["!set marah_seen","The first people to reach the water spit it out. The word goes back through the crowd: bitter. Marah."],"!marah_seen")]
    if m["id"]=="elim": m["onEnter"]=[v(["!set elim_seen","Green. You had almost forgotten the colour."],"!elim_seen")]
goals=[g for g in goals if g[0]!=["sweet","!promise"]]; goals.insert(4,(["sweet"],"Follow the pillar east to Elim"))
# spots named s are called @ on some maps
# Where each goal points: "map marker", then any flags it depends on.
TO={
 "Stand against the glow in the west: go to the fire":["elim f"],
 "Help around the camp, then rest by the fire":["elim %d !cup%d water>=1"%(n,n) for n in (1,2,3,4)]+["elim S !cup%d !water>=1"%n for n in (1,2,3,4)]+["elim f cup1 cup2 cup3 cup4"],
 "Look around Elim, and speak with Moses":["elim M"],
 "Follow the pillar east to Elim":["elim M"],
 "Bring the tree to Moses":["marah M"],
 "Find the lone tree with broken rock at its foot":["marah 3"],
 "See what Aaron wants, near the water":["marah N"],
 "Speak to the shouting officer":["marah G"],
 "Follow the pillar east through the wilderness":["marah G"],
 "Speak with Miriam on the far shore":["farshore W"],
 "Help the three who are struggling, and get across":["seabed 1 !help1","seabed 2 !help2","seabed 3 !help3"],
 "Cross the sea on the dry ground":["seabed 1"],
 "Go to Moses by the water":["shore M"],
 "Follow the pillar east":["shore M"],
 "Speak to Mother when you are ready to eat":["home B"],
 "Go home and mark your own door":["goshen a"],
 "Mark old Zadok's doorpost":["goshen d"],
 "Bake the bread with Mother":["home B"],
 "Cut hyssop by the reeds":["goshen y"],
 "Choose a lamb without blemish from the flock":["goshen 3"],
 "Hear Moses in the square":["goshen M"],
 "Speak with old Zadok, in the west":["goshen Z"],
 "Make bricks at the clay pit":["goshen c"],
 "Gather five bundles of straw in the north field":["goshen *"],
 "Find out what the officers want, east of the village":["goshen O"],
}
assert set(TO)<={t for _,t in goals}, set(TO)-{t for _,t in goals}
s=json.dumps({"start":["home","s"],"items":items,"shops":shops,"creatures":creatures,"goals":[{**({"if":c} if c else {}),"text":t,**({"to":TO[t]} if t in TO else {})} for c,t in goals],"maps":maps},ensure_ascii=False,indent=1)
for k in("shore","farshore","shur","marah","elim","seabed"): s=s.replace(f"!warp {k} s",f"!warp {k} @")
open(sys.argv[1],"w",encoding="utf8",newline="\n").write(s)
