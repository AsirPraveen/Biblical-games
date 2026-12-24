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
       "Nobody gives an order. People just start to fold their tents."]),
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


# =================================================== part two: Elim to Sinai
class Ground:
    """A map drawn by placing things on open ground inside a ragged ridge."""
    def __init__(g,w,h,seed,fill=".",top=2):
        r=random.Random(seed); g.w,g.h,g.fill=w,h,fill
        g.c=[[fill]*w for _ in range(h)]
        for x in range(w):
            for y in range(top+r.randrange(2)): g.c[y][x]="^"
            for y in range(1+r.randrange(2)): g.c[h-1-y][x]="^"
        for y in range(h):
            for x in range(1+r.randrange(2)): g.c[y][x]="^"; g.c[y][w-1-x]="^"
    def box(g,x,y,w,h,c):
        for j in range(y,y+h):
            for i in range(x,x+w): g.c[j][i]=c
    def put(g,*things):
        for x,y,text in things:
            for i,c in enumerate(text):
                assert g.c[y][x+i]==g.fill,(x+i,y,text,g.c[y][x+i])
                g.c[y][x+i]=c
    def rows(g): return ["".join(r) for r in g.c]
WORD="The word of the LORD"
def mark(n,at,where):
    return e(at,"prop","cairn",script=[
      v(["Three flat stones and a round one. You have already copied the mark."],f"mark{n}"),
      v([f"Three flat stones, with a round one on top. {where}",
         "Scratched on the round one is a shepherd's crook. It is an old mark, worn soft by the wind. Somebody used to bring a flock this way.",
         "You draw the crook on your scrap of linen.","!give mark 1",f"!set mark{n}",
         {"if":["mark>=3"],"do":["Three marks now. Whoever made them was always walking towards the mountain."]}])])

# ------------------------------------------------------------------ sin
g=Ground(42,21,31)
g.box(0,9,3,4,"."); g.box(39,9,2,4,"."); g.box(41,9,1,4,"x")
g.put((1,10,"@"),(9,14,"("),(18,9,"M"),(20,9,"N"),(11,13,"B"),(13,15,"F"),(12,15,"&"),(8,7,"I"),(27,14,"G"),(15,6,"H"),
 (31,6,"7"),(24,7,"Y"),(35,3,"5"),(9,12,"Tu"),(22,13,"Tu"),(27,12,"Tu"),(15,16,"Tu"),(6,16,"Tu"),(13,3,"o"),(33,15,"o"),(21,4,"o"),(36,14,"K"),(34,8,"J"),
 (6,9,"*"),(16,12,"*"),(20,15,"*"),(25,9,"*"),(12,9,"*"),(29,9,"*"),(18,6,"*"),(24,16,"*"),
 (14,11,"["),(19,12,"["),(8,10,"["),(23,10,"["),(29,16,"["),(16,8,"["),(4,4,"$"),(37,17,"$"))
mp("sin","The wilderness of Sin",".",g.rows(),[{"if":["quails","!dew"],"is":"dusk"},{"is":"day"}],[
 spot("@"),spot("("),bead(),
 e("&","prop","fire",script=[v(["The fire is lit, out of habit. There is nothing to put on it."],"!quails"),v(["Fat drips and spits in the fire. Nobody in the family is talking."],"!dew"),v(["Flat white cakes are baking on the stones."])]),
 e("M","npc","moses","Moses",[
  v(["@Exodus 16:32|Moses|Fill an omer of it to be kept for your generations; that they may see the bread wherewith I have fed you in the wilderness"],"measured"),
  v(["@Exodus 16:15|Moses|This is the bread which the LORD hath given you to eat.","@Exodus 16:16|Moses|Gather of it every man according to his eating"],"dew"),
  v(["@Exodus 16:8|Moses|the LORD shall give you in the evening flesh to eat, and in the morning bread to the full"],"quails"),
  v(["@Exodus 16:3|The people|ye have brought us forth into this wilderness, to kill this whole assembly with hunger.",
     "!emote H !","!emote G !","!effect shake","They are not whispering any more. Your own stomach is shouting with them.",
     "@Exodus 16:8|Moses|your murmurings are not against us, but against the LORD.",
     "!battle sin_hunger",
     "The noise drains away. One after another, people are turning round to look at the empty desert.",
     "!gaze 37,3","!effect glow","!wait 900","!gaze me",
     "@Exodus 16:10||they looked toward the wilderness, and, behold, the glory of the LORD appeared in the cloud.",
     f"@Exodus 16:12|{WORD}|At even ye shall eat flesh, and in the morning ye shall be filled with bread; and ye shall know that I am the LORD your God.",
     "The sun goes down. Then you hear wings, more wings than you have ever heard.",
     "!set quails","@Exodus 16:13||at even the quails came up, and covered the camp"])]),
 e("N","npc","aaron","Aaron",[
  v(["Aaron has a small clay pot under his arm, and is carrying it as if it held gold."],"measured"),
  v(["Aaron is standing perfectly still, because a quail is sitting on his foot."],"quails","!dew"),
  v(["Aaron has gone hoarse from asking people to come nearer and be quiet."])]),
 e("B","npc","mother","Mother",[
  v(["Mother: Twice as much on the sixth day, and none on the seventh. I have not planned a week so easily in my life."],"rested"),
  v(["Mother: Go and see that officer. He is sitting on his own tent flap, and he will not let anybody look inside."],"measured"),
  v(["You tip out your cloth. Mother tips out hers. Tirzah has gathered eleven pieces, and one beetle.",
     "Mother fills the measure, and fills it again, and it comes out exactly even.",
     "@Exodus 16:18||he that gathered much had nothing over, and he that gathered little had no lack; they gathered every man according to his eating.",
     "!learn ex16_18","!take manna 20",
     "@Exodus 16:19|Moses|Let no man leave of it till the morning.",
     ask("There are a few cakes left at bedtime.",
      ("Eat them, and trust tomorrow",["You eat the last one lying on your back. It tastes of honey.","!heart 2","Your courage grows. Everyone in your party gains 2 heart."]),
      ("Hide them under your mat",["You wake because of the smell.","@Exodus 16:20||it bred worms, and stank","Mother does not say a word. She holds the tent flap open while you carry it out."])),
     "In the morning the ground is white again. Mother packs a few fresh cakes for you.","!give wafer 3","!set measured"],"dew","manna>=4"),
  v(["Mother: An omer for each of us, Moses says. Bring me four good handfuls, and do be quick. It melts when the sun is hot."],"dew"),
  v(["You eat until you cannot eat any more. You had forgotten what that was like.","Mother: Now lie down. He said there would be bread in the morning. I should like to see where from.",
     "!set dew","!card In the morning|The dew lay round about the host","!warp sin (",
     "!emote F !","@Exodus 16:14||upon the face of the wilderness there lay a small round thing, as small as the hoar frost on the ground.",
     "Tirzah: What is it? {name}, what is it?","@Exodus 16:15|The people|It is manna: for they wist not what it was."],"quails"),
  v(["Mother: That was the last of the dough. I scraped the bowl twice.","She says it quietly, so that Tirzah will not hear. Tirzah heard."])]),
 e("F","npc","sister","Tirzah",[
  v(["Tirzah: It means \"what is it\". We are having what-is-it for breakfast. Again."],"dew"),
  v(["Tirzah: There is one asleep in my hood. Nobody is to eat that one."],"quails"),
  v(["Tirzah: I am not hungry. I am only thinking about cucumbers."])]),
 e("I","npc","elder","Zadok",[
  v(["Zadok: Seven days. A whole day with nothing to count. I hardly knew what to do with my hands."],"rested"),
  v(["Zadok: You came looking for a grumble. I have one ready. But I also have this, and it is better.","!learn ps34_10","!set zadok_sin"],"!zadok_sin"),
  v(["Zadok: Bread on the ground, every morning. My father would have walked out of Egypt on his knees for that."],"dew"),
  v(["Zadok: Lions go hungry. I find that a comfort, on a day like this."])]),
 e("G","npc","man","Officer",[
  v(["Officer: One day's worth. That is all I took. I counted it twice, and then I made myself stop counting."],"hoard_done"),
  v(["The officer is sitting in front of his tent with his arms folded. There is a smell.",
     "Officer: You do not know what it was like. They counted everything. If you were short, they beat you. I am never going to be short again.",
     "Behind him are jars, and baskets, and a sandal, all packed with yesterday's manna. Some of it is moving.",
     "!emote G ...","Something is crouching over the jars with its arms wrapped round them.",
     "!battle sin_hoard",
     "He looks at the jars for a long time. Then he starts to laugh, and then he is not laughing, and Caleb sits down beside him.",
     "The three of you bury the lot. In the morning he goes out with one small bowl.","!set hoard_done",
     "!card The seventh day|Nobody gathers. Nobody works.",
     "@Exodus 16:29|Moses|abide ye every man in his place, let no man go out of his place on the seventh day.",
     "In Egypt there was never a day like this. Not one, in your whole life.",
     "You lie on your back and watch a cloud. Nobody comes to tell you to get up.",
     "!heart 3","!set rested","Rest does you good. Everyone in your party gains 3 heart."],"measured"),
  v(["Officer: Is there more? Is that all there is? What if there is none tomorrow?"],"dew"),
  v(["Officer: Say what you like about Egypt, there was a pot, and there was something in it."])]),
 e("H","npc","woman","Hungry woman",[v(["Hungry woman: I made mine into a sort of dumpling. Come and try it!"],"dew"),v(["Hungry woman: I have boiled a belt. Do not ask me how it was."],"!quails"),v(["Hungry woman: They just sat there and let us pick them up!"])]),
 e("Y","npc","meri","Meri",[v(["Meri: Tirzah showed me how to catch the flakes on a cloth. We raced. I won, but I let her say she did."],"dew"),v(["Meri: In my old street there would be bread now. I would rather be here. I am quite surprised about that."])],["meri"]),
 e("7","npc","trader","Trader",[v(["Trader: You are eating what? Off the ground? Let me see. No, I cannot sell that. It would not last the day.","!shop caravan"],"dew"),v(["Trader: I am down to my last figs, and there are a great many of you.","!shop caravan"])]),
 e("*","pickup","manna",cond=["dew","!measured"],script=[v(["!give manna 1","!gone",{"if":["manna>=4"],"do":["That is a full measure. Take it to Mother before the sun gets hot."],"else":["Small, round and white, like seed. You sweep it into your cloth."]}])]),
 e("[","npc","quail","Quail",[v(["It blinks at you. It has flown all the way across the sea, and it is not going one step further."])],["quails","!dew"],wander=True),
 e("K","wisp","grumbling",battle="shur_grumble",returns=True),
 e("J","wisp","hoarding",battle="sin_clutch",cond=["dew"],returns=True),
 mark(1,"5","It stands where you can see the whole valley."),
 e("x","trigger",under=".",script=[
  v(["!card Chapter 7|The Rock in Horeb","@Exodus 17:1||and pitched in Rephidim: and there was no water for the people to drink.","!warp rephidim @"],"rested"),
  v(["The pillar has not moved on yet, and nor should you.","!back"])]),
],pillar=[37,3],onEnter=[v(["!set sin_seen","A month out of Egypt. Every bag in the camp has been turned inside out and shaken.",
  "@Exodus 16:2||And the whole congregation of the children of Israel murmured against Moses and Aaron in the wilderness"],"!sin_seen")])
brush("sin",(4,3,6,3),(24,3,6,3),(32,16,5,3),(17,17,5,2))

# ------------------------------------------------------------------ rephidim
g=Ground(46,23,32)
g.box(0,11,3,4,"."); g.box(43,12,2,4,"."); g.box(45,12,1,4,"x")
g.box(29,2,11,5,"^"); g.box(33,7,3,2,"q"); g.box(32,9,6,3,"q"); g.box(33,12,4,1,"q")
g.box(15,1,2,3,"."); g.c[0][15]=g.c[0][16]="^"; g.box(15,1,2,1,"<")
g.put((1,12,"@"),(15,4,"("),(17,10,"M"),(19,10,"N"),(30,8,"&"),(7,7,"1"),(22,18,"2"),(11,18,"3"),(28,7,"4"),(28,9,"5"),(27,8,"6"),
 (12,12,"B"),(13,13,"F"),(20,13,"G"),(23,12,"J"),(24,8,"+"),(25,8,"/"),(38,17,"7"),(9,14,"Y"),(41,5,"8"),(8,12,"Tu"),(14,16,"Tu"),(5,17,"Tu"),(25,16,"Tu"),(18,19,"o"),
 (30,18,"U"),(36,14,"K"),(24,5,"o"),(5,4,"$"),(42,18,"$"))
def elder(at,n,look,name,before,called):
    return e(at,"npc",look,name,[v(called+[f"!set e{n}",{"if":["e1","e2","e3"],"do":["!set rock_go","That is all three. Moses has already started walking, with the rod in his hand."]}],"massah"),v([before])],[f"!e{n}"])
mp("rephidim","Rephidim",".",g.rows(),DAY,[
 spot("@"),spot("("),bead(),
 e("M","npc","moses","Moses",[
  v(["Moses is waiting, looking towards the cliff in the east. He needs the elders with him."],"massah"),
  v(["@Exodus 17:2|The people|Give us water that we may drink.",
     "@Exodus 17:2|Moses|Why chide ye with me? wherefore do ye tempt the LORD?",
     "!emote G !","!effect shake","Somebody bends down and picks up a stone. Then the officer says it, very quietly, and that is worse than all the shouting.",
     "@Exodus 17:7|The people|Is the LORD among us, or not?",
     "It is a cold question. It gets in under your ribs, and starts to grow.",
     "!battle massah",
     "You breathe again. There was bread on the ground this morning. The pillar is still there. You had stopped looking.",
     "@Exodus 17:4|Moses|What shall I do unto this people? they be almost ready to stone me.",
     f"@Exodus 17:5|{WORD}|Go on before the people, and take with thee of the elders of Israel",
     "Moses looks round for the elders. They have all gone to find shade.","!set massah"])],["!rock_go"]),
 e("N","npc","aaron","Aaron",[v(["Aaron is letting everyone else drink first."],"rock_open"),v(["Aaron has put himself between his brother and the people holding stones."])],["!amalek"]),
 elder("1",1,"elder","Zadok","Zadok: Dry again. I have stopped counting the days. That is how you know it is serious.",["Zadok: The elders? I suppose that is me. I thought he meant somebody old."]),
 elder("2",2,"hur","Hur","A broad, quiet man is carrying another family's bundles as well as his own.",["He puts down three bundles, none of them his.","Hur: I am Hur. If you are fetching people, I will come. I would sooner go together than sit alone.","Hur: My grandmother used to say this one while she worked.","!learn ec4_9"]),
 elder("3",3,"shepherd","Old elder","The old elder is asleep with a cloth over his face.",["You lift the corner of the cloth.","Old elder: Is it water? No? Then it had better be important.","He is already reaching for his staff."]),
 e("4","npc","elder","Zadok",[v(["Zadok: Out of a rock! I put my whole head in it. I am sixty-eight years old."],"rock_open"),v(["Zadok: It is a cliff. I do not see a well. Do you see a well?"])],["e1"]),
 e("5","npc","hur","Hur",[v(["Hur is filling other people's waterskins."],"rock_open"),v(["Hur folds his arms and waits. He looks like someone who could wait all day."])],["e2","!amalek"]),
 e("6","npc","shepherd","Old elder",[v(["Old elder: All right. It was important."],"rock_open"),v(["Old elder: I gave up a very good patch of shade for this."])],["e3"]),
 e("&","npc","moses","Moses",[
  v([f"@Exodus 17:6|{WORD}|Behold, I will stand before thee there upon the rock in Horeb; and thou shalt smite the rock, and there shall come water out of it, that the people may drink.",
     "Moses walks up to the bare cliff, and lifts the rod that struck the river.","!wait 500","!effect shake","!gaze 34,8","!wait 400","!set rock_open","!effect flash","!wait 900","!gaze me",
     "It does not trickle. It roars. It comes out of solid rock and goes looking for the lowest ground, and people are running to meet it.",
     "Miriam: There will be a song about this one too.","!learn ps105_41",
     "You drink until you have to stop and breathe.",
     "!wait 500","!effect shake","!emote 5 !","!emote me !","Then, from the far end of the camp, where the slow and the tired are still coming in, somebody screams.",
     "@Exodus 17:8||Then came Amalek, and fought with Israel in Rephidim.",
     "@Exodus 17:9|Moses|to morrow I will stand on the top of the hill with the rod of God in mine hand.",
     "!set amalek","!card Chapter 8|Steady Hands","!warp rephidim ("])],["rock_go","!amalek"]),
 e("J","npc","joshua","Joshua",[
  v(["Joshua has not sat down since it ended. He is going from tent to tent, asking after people by name."],"hill_done"),
  v(["A young man called Joshua is choosing people to go with him. He looks at your face, and shakes his head, but not unkindly.","Joshua: Not you. He will need somebody up there. Go with them."])],["amalek"]),
 e("+","npc","moses","Moses",[v(["Moses has built an altar here, stone upon stone, and given it a name.","@Exodus 17:15||And Moses built an altar, and called the name of it Jehovah-nissi","Zadok leans over and tells you what it means. \"The LORD is my banner.\""])],["hill_done"]),
 e("/","prop","altar",cond=["hill_done"],script=[v(["An altar of rough stones. None of them has been cut."])]),
 e("B","npc","mother","Mother",[v(["Mother: You were up there all day. Sit. No, sit. Drink something."],"hill_done"),v(["Mother: Tirzah is under the cart, and she is staying there. Go up with Moses. Go."],"amalek"),v(["Mother: Look at that. Look at it run."],"rock_open"),v(["Mother: We have half a skin. I have hidden it from your sister, and from myself."])]),
 e("F","npc","sister","Tirzah",[v(["Tirzah: It got dark, and then it was over, and everybody came back. I counted them."],"hill_done"),v(["Tirzah: I am not scared. I am looking after the goat."],"amalek"),v(["Tirzah: The rock is crying. It is happy crying."],"rock_open"),v(["Tirzah: My tongue has gone furry."])]),
 e("G","npc","man","Officer",[v(["Officer: They came for the ones at the back. The slow ones. I went and stood at the back."],"amalek"),v(["Officer: I had a stone in my hand. I want you to know I put it down before the water came. Just before."],"rock_open"),v(["The officer is turning a stone over and over in his hand."])]),
 e("Y","npc","meri","Meri",[v(["Meri: Moses hit the river with that stick once, and it was blood. Now he hits a rock with it, and it is water. I like this one better."],"rock_open"),v(["Meri: There is a crack in the ground shaped like a crocodile. I have been keeping it company."])],["meri"]),
 e("7","npc","trader","Trader",[v(["Trader: I keep telling them, Rephidim is dry. Everybody knows Rephidim is dry. Then I look round and there is a river.","!shop caravan"],"rock_open"),v(["Trader: I have sold every skin of water I had. I did not charge for the last three. Do not tell anyone.","!shop caravan"])]),
 e("K","wisp","doubt",battle="reph_doubt",returns=True),
 e("U","wisp","weariness",battle="reph_weary",returns=True),
 mark(2,"8","It is tucked into the foot of the cliff, out of the wind."),
 e("<","trigger",under=".",script=[
  v(["!warp hill @"],"amalek"),
  v(["A goat path climbs the hill. There is nothing for you up there today.","!back"])]),
 e("x","trigger",under=".",script=[
  v(["!card Chapter 9|The Mountain","@Exodus 19:2||For they were departed from Rephidim, and were come to the desert of Sinai, and had pitched in the wilderness; and there Israel camped before the mount.","!warp mount @"],"hill_done"),
  v(["You cannot leave yet. Look behind you: the whole camp is still here.","!back"])]),
],pillar=[42,4],changing={"q":{"flag":"rock_open","on":"~","off":"."}},
onEnter=[v(["!set reph_seen","The stream bed is dry. People are digging in it with their hands."],"!reph_seen")])
brush("rephidim",(3,5,6,3),(18,3,5,3),(38,8,5,3),(32,18,6,3))

# ------------------------------------------------------------------ hill
g=Ground(28,18,33,top=3)
g.box(12,15,4,3,"."); g.box(12,17,4,1,"x")
g.put((13,15,"@"),(13,7,"M"),(11,8,"N"),(16,8,"O"),(4,11,"1"),(19,5,"2"),(23,12,"3"),(8,5,"o"),(21,8,"o"),(6,13,"$"),(18,13,"o"),(9,11,"o"))
mp("hill","The top of the hill",".",g.rows(),[{"if":["held"],"is":"dusk"},{"is":"day"}],[
 spot("@"),bead(),
 e("M","npc","moses","Moses",[
  v(["Moses is asleep where he sits. Nobody is going to wake him."],"hill_done"),
  v(["You and Caleb set the stone down behind him. Moses sits, and shuts his eyes for one breath.",
     "@Exodus 17:12||they took a stone, and put it under him, and he sat thereon; and Aaron and Hur stayed up his hands, the one on the one side, and the other on the other side",
     "!take flatstone 1","!move N R","!face N U","!move O LL","!face O U","!set held",
     "The sun crawls. You fetch water. You hold an elbow. You shift a foot, and put it back. Nobody down there can see any of this.",
     "Your eyes close by themselves. It would be so easy to let go for a moment. Only for a moment.",
     "Miriam: Not on your own strength. Here. Borrow this.","!learn is40_31",
     "!battle amalek",
     "The heaviness lifts off you like a wet cloak. You look up. The rod has not moved.",
     "@Exodus 17:12||and his hands were steady until the going down of the sun.",
     "The dust in the valley thins and settles. Amalek has gone. Joshua's people are walking home, slowly, holding one another up.",
     "!heart 3","!set hill_done","Everyone in your party gains 3 heart."],"flatstone>=1"),
  v(["Both his arms are in the air, and both of them are trembling. The rod dips. Far below, a cry goes up. He lifts it again.","He cannot stand like this until dark. He needs something to sit on, wide and flat."])]),
 e("N","npc","aaron","Aaron",[v(["Aaron cannot straighten his arms. He seems pleased about it."],"hill_done"),v(["Aaron: He has been standing since sunrise. Find him a seat. We will see to his hands."])]),
 e("O","npc","hur","Hur",[v(["Hur: Two are better than one. Three was better still."],"hill_done"),v(["Hur is watching the rod. Every time it dips, so does his face."])]),
 e("1","prop","roundstone",script=[v(["It is a good size, but round. He would roll straight off the hill."])]),
 e("2","prop","roundstone",script=[v(["You could lift this one by yourself, which means it is too small."])]),
 e("3","prop","flatstone",cond=["!stone_moved"],script=[v(["Wide, flat and very heavy. This one.","You get your fingers under one edge, and Caleb takes the other.","!give flatstone 1","!set stone_moved"])]),
 e("x","trigger",under=".",script=[
  v(["!warp rephidim ("],"hill_done"),
  v(["You cannot go down. They need you up here.","!back"])]),
],onEnter=[v(["!set hill_seen","From up here you can see the whole valley. It is full of dust and shouting, and you cannot tell who is who.",
  "@Exodus 17:11||And it came to pass, when Moses held up his hand, that Israel prevailed: and when he let down his hand, Amalek prevailed."],"!hill_seen")])

# ------------------------------------------------------------------ mount
g=Ground(50,31,34)
for y in range(11):
    half=8+y*1.7
    for x in range(50):
        if abs(x-25)<half: g.c[y][x]="^"
g.box(0,20,3,4,".")
g.box(5,25,5,3,"~")
g.box(45,9,3,2,"."); g.box(48,9,1,2,"<"); g.box(49,9,1,2,"^")
for y in range(9,11):
    for x in range(44,48): g.c[y][x]="."
g.put((1,21,"@"),(20,24,"("),(26,20,"M"),(24,21,"J"),(25,14,"&"),(11,13,"1"),(20,13,"2"),(30,13,"3"),(39,13,"4"),
 (11,26,"U"),(19,25,"B"),(21,26,"F"),(20,26,"{"),(15,19,"I"),(32,22,"H"),(33,22,"?"),(34,22,"+"),(38,18,"Q"),(39,18,"/"),(30,27,"L"),(31,27,"["),(36,26,"7"),(28,20,"G"),(14,23,"Y"),
 (16,24,"Tu"),(23,27,"Tu"),(34,19,"Tu"),(40,23,"Tu"),(9,18,"Tu"),(28,24,"Tu"),(44,14,"5"),(46,12,"!"),(42,27,"K"),(6,15,"X"),(12,16,"o"),(36,15,"o"),(44,25,"$"),(4,17,"$"),
 (18,16,"0"),(22,15,"0"),(28,16,"0"),(32,16,"0"),(24,17,"9"),(30,15,"9"),(21,18,"9"))
matter=lambda n,done: [f"!set m{n}",*done,{"if":["m1","m2","m3"],"do":["That is all three. Go and tell Jethro."]}]
def bound(at,n):
    return e(at,"prop","rubble",cond=[f"!b{n}"],script=[
     v(["You heave the stones up into a pillar as high as your chest. Nobody can say they did not see it.",f"!set b{n}",
        {"if":["b1","b2","b3","b4"],"do":["That is the last of the four."]}],"prepare"),
     v(["A heap of loose stones, near the foot of the mountain."])])
mp("mount","The camp before the mountain",".",g.rows(),[{"if":["third","!covenant"],"is":"storm"},{"is":"day"}],[
 spot("@"),spot("("),bead(),
 e("J","npc","jethro","Jethro",[
  v(["Jethro is packing. He has a long road home, and he looks like a man with one thing less to worry about.","Jethro: He was always the same. He would carry the whole flock if you let him."],"judged"),
  v(["You tell him about the goat, and the pot, and the jar. He laughs out loud at the goat.",
     "@Exodus 18:23|Jethro|then thou shalt be able to endure, and all this people shall also go to their place in peace.",
     "Moses has gone. While you were settling small matters, he has had time to climb the mountain.",
     "Then you see him, coming down between the rocks, very small, and in no hurry.",
     "!heart 3","!set judged","Everyone in your party gains 3 heart."],"m1","m2","m3"),
  v(["@Exodus 18:22|Jethro|every small matter they shall judge: so shall it be easier for thyself, and they shall bear the burden with thee."],"matters"),
  v(["An old man in the clothes of Midian has ridden in with a woman and two boys. Moses ran to meet them. You have never seen Moses run.",
     "@Exodus 18:10|Jethro|Blessed be the LORD, who hath delivered you out of the hand of the Egyptians",
     "That was last night. This morning Moses sat down to settle people's quarrels. It is nearly evening, and the line still goes out of sight.",
     "!emote J ...",
     "@Exodus 18:14|Jethro|why sittest thou thyself alone, and all the people stand by thee from morning unto even?",
     "@Exodus 18:18|Jethro|for this thing is too heavy for thee; thou art not able to perform it thyself alone.",
     "Moses, who has argued with Pharaoh, does not argue with this.",
     "@Exodus 18:24||So Moses hearkened to the voice of his father in law, and did all that he had said.",
     "He chooses people he can trust to take the small matters. Caleb is one. Caleb looks at the length of the line, and then at you.",
     "Caleb: Three each?","!set matters"])],["!third"]),
 e("M","npc","moses","Moses",[
  v(["Moses is telling everyone the same thing.","@Exodus 19:15|Moses|Be ready against the third day"],"prepare"),
  v([f"@Exodus 19:4|{WORD}|Ye have seen what I did unto the Egyptians, and how I bare you on eagles' wings, and brought you unto myself.",
     f"@Exodus 19:5|{WORD}|ye shall be a peculiar treasure unto me above all people: for all the earth is mine",
     "A treasure. They used to count you with the bricks.","!learn ex19_4",
     "!emote H !","!emote Q !",
     "@Exodus 19:8|The people|All that the LORD hath spoken we will do.",
     f"@Exodus 19:10|{WORD}|sanctify them to day and to morrow, and let them wash their clothes",
     f"@Exodus 19:12|{WORD}|And thou shalt set bounds unto the people round about, saying, Take heed to yourselves, that ye go not up into the mount",
     "There is a pool in the west for the washing. There are four heaps of stones along the foot of the mountain.","!set prepare"],"judged"),
  v(["Two people are explaining something to Moses, both at once. He is nodding at each of them in turn."],"!judged")],["!third"]),
 e("G","npc","woman","Zipporah",[v(["Zipporah: He told me about the sea. I said, start again, and leave nothing out."])],["!third"]),
 e("H","npc","man","Herdsman",[
  v(["Herdsman: She walked straight past me. Well. I suppose that is an answer."],"m1"),
  v(["Herdsman: That is my goat!","Neighbour: That is my goat!","The goat is eating the herdsman's sleeve.",
     ask("Whose goat is it?",
      ("Let the goat decide",["You ask them both to step back, and let go of the rope. The goat yawns. Then she trots over to the neighbour, and leans on his knees.",*matter(1,["Herdsman: They do all look alike."])]),
      ("Cut it in half",["Both men stare at you. So does the goat. Caleb coughs. Perhaps think again."]))],"matters"),
  v(["Herdsman: We have been in this line since breakfast. So has the goat."])],["!third"]),
 e("+","npc","man","Neighbour",[v(["Neighbour: I knew her by the ear."],"m1"),v(["Neighbour: Speak to him. I am not speaking to him."])],["!third"]),
 e("?","npc","goat","Goat",[v(["The goat has no opinion."])],["!third"]),
 e("Q","npc","woman","Woman with a pot",[
  v(["Woman with a pot: It leaks a little. So do I, in the mornings."],"m2"),
  v(["Woman with a pot: I lent her a good pot, and she gave me back a cracked one!","Young mother: It was cracked already! Nearly.",
     ask("The pot is cracked. Now what?",
      ("Mend it together",["You find pitch, and a strip of linen. One holds and the other winds. By the time it is dry they are talking about their children.",*matter(2,[])]),
      ("She must buy a new one",["She turns out her purse. There is one bead in it. Now there are two unhappy women and one cracked pot. Perhaps think again."]))],"matters"),
  v(["Woman with a pot: Some of us have been waiting since dawn."])],["!third"]),
 e("/","npc","mother","Young mother",[v(["Young mother: It was a very old pot."])],["!third"]),
 e("L","npc","child","Boy with a stick",[
  v(["Boy with a stick: We made the pieces into a road for ants."],"m3"),
  v(["There is a broken jar on the ground, and two boys looking at the sky.","Boy with a stick: He did it.","Small boy: He did it.",
     ask("Who broke the jar?",
      ("Ask who will help clear it up",["Both hands go up at once. It seems they were both rather hoping to be asked.",*matter(3,[])]),
      ("Shout until somebody owns up",["Now there are two boys crying, and the jar is still broken. Perhaps think again."]))],"matters"),
  v(["Boy with a stick: We are not doing anything."])],["!third"]),
 e("[","npc","child","Small boy",[v(["Small boy: It was like that when we got here."])],["!third"]),
 e("U","prop","basket",script=[
  v(["Everyone's robes are spread out on the rocks to dry. The whole hillside is the colour of a market."],"washed"),
  v(["You wade in up to your knees and scrub. The water goes brown, and then red. That is brick dust. It is still coming out, after all this time.",
     "You wring out your robe, and hold it up. You had no idea it was that colour.","!set washed"],"prepare"),
  v(["Somebody's washing. Beside it there is a pool, clear and cold."])]),
 bound("1",1),bound("2",2),bound("3",3),bound("4",4),
 e("B","npc","mother","Mother",[
  v(["Mother: I told your father, before you were born, that we would see something one day. I had no idea what I was talking about."],"covenant"),
  v(["Mother: Hold my hand. Never mind how old you are."],"third"),
  v(["Mother has laid out clean clothes for everyone. Nobody is hungry tonight, but nobody can sleep.",
     "!card The third day|In the morning","!set third","!warp mount (",
     "!effect flash","!effect shake","!emote B !","!emote F !",
     "@Exodus 19:16||there were thunders and lightnings, and a thick cloud upon the mount, and the voice of the trumpet exceeding loud; so that all the people that was in the camp trembled.",
     "The ground is moving. It is coming up through the soles of your feet.",
     "Miriam: {name}. Look at me. Say this with me, and then walk.","!learn ps46_2"],"washed","b1","b2","b3","b4"),
  v(["Mother: The day after tomorrow. Clean clothes, he said, and nobody is to cross the stones."],"prepare"),
  v(["Mother: Three months since we left. I keep waking up to go to the brick field."])]),
 e("F","npc","sister","Tirzah",[v(["Tirzah: I stood still the whole time. The whole time, {name}."],"covenant"),v(["Tirzah has both hands over her ears, and is staring at the mountain with her mouth open."],"third"),v(["Tirzah: It is only a mountain. Why is everybody whispering?"])]),
 e("{","prop","fire",script=[v(["The fire has burned low."])]),
 e("I","npc","elder","Zadok",[
  v(["Zadok takes off his sandals, then and there, and says nothing for some time.","Zadok: Four hundred and thirty years of asking whether anyone had heard us. And somebody had. He was keeping sheep."],"holy"),
  v(["Zadok: You have been copying the shepherd's marks! I passed two of those on the way, and drew them. Here, have mine.",
     {"if":["!mark1"],"do":["!give mark 1","!set mark1"]},{"if":["!mark2"],"do":["!give mark 1","!set mark2"]},
     "Zadok: Moses kept sheep in these hills for forty years, before he ever came back for us. I think they are his.",
     "Zadok: Look for a third one, over in the east. And then look for a path.","!set zadok_marks"],"!zadok_marks"),
  v(["Zadok: He came home to this mountain with a flock. Only a rather larger one."])]),
 e("Y","npc","meri","Meri",[v(["Meri: They said \"all the people\". I asked your mother, does that mean me? She said, who do you think is standing here?"],"covenant"),v(["Meri: In Egypt the gods all have faces. Jackals, and hawks. Here there is only the mountain, and it is looking at me."])],["meri"]),
 e("7","npc","trader","Trader",[v(["Trader: Even I have washed. Do not look so surprised. Buy something, before my hands start shaking.","!shop sinai"],"prepare"),v(["Trader: The whole camp in one place, and nobody going anywhere. This is the best day of my working life.","!shop sinai"])]),
 mark(3,"5","The round stone has been set down very carefully."),
 e("!","npc","man","Officer",[
  v(["Officer: \"Out of the house of bondage.\" He said it first. Before any of the rules. We were already out."],"covenant"),
  v(["Officer: I looked back. Then I looked at you, and you had not gone. So."],"third"),
  v(["Officer: They have asked me to be a ruler of ten. Ten people! I said, what do I count? They said, nothing. You just look after them."],"judged"),
  v(["Officer: I came over here to be alone. It turns out I do not like it any more."])]),
 e("0","npc","man","Man of Israel",[v(["He cannot take his eyes off the mountain."])],["third"]),
 e("9","npc","woman","Woman of Israel",[v(["Her lips are moving. You cannot hear a word over the thunder."],"!covenant"),v(["She is saying the words over, one at a time, so as not to lose any."])],["third"]),
 e("&","npc","moses","Moses",[
  v(["Under the hill stand twelve pillars of stone, one for every tribe. Moses is resting his hand on the last of them."],"covenant"),
  v(["@Exodus 19:17||And Moses brought forth the people out of the camp to meet with God; and they stood at the nether part of the mount.",
     "!gaze 25,4","!effect shake","!wait 500",
     "@Exodus 19:18||And mount Sinai was altogether on a smoke, because the LORD descended upon it in fire",
     "!effect flash","!wait 500","!gaze me","The trumpet goes on, louder and louder, and no one is blowing it. Then everything stops.","!wait 900",
     "@Exodus 20:1||And God spake all these words, saying,",
     "@Exodus 20:2||I am the LORD thy God, which have brought thee out of the land of Egypt, out of the house of bondage.",
     "!learn ex20_2",
     "@Exodus 20:3||Thou shalt have no other gods before me.",
     "@Exodus 20:4||Thou shalt not make unto thee any graven image",
     "@Exodus 20:7||Thou shalt not take the name of the LORD thy God in vain",
     "@Exodus 20:8||Remember the sabbath day, to keep it holy.",
     "@Exodus 20:12||Honour thy father and thy mother",
     "@Exodus 20:13||Thou shalt not kill.",
     "@Exodus 20:14||Thou shalt not commit adultery.",
     "@Exodus 20:15||Thou shalt not steal.",
     "@Exodus 20:16||Thou shalt not bear false witness against thy neighbour.",
     "@Exodus 20:17||Thou shalt not covet",
     "!effect shake","!effect flash",
     "@Exodus 20:18||and when the people saw it, they removed, and stood afar off.",
     "All round you they are backing away. Every part of you wants to go with them, and cover your face, and not be seen.",
     "@Exodus 20:20|Moses|Fear not: for God is come to prove you, and that his fear may be before your faces, that ye sin not.",
     "!learn ex20_20",
     "!battle hiding",
     "You take your hands away from your face. You are still here. You were seen the whole time, and you are still here.",
     "@Exodus 20:21||And the people stood afar off, and Moses drew near unto the thick darkness where God was.",
     "Days later he comes down, and builds an altar under the hill, and round it he sets up twelve pillars, one for every tribe. Then he reads it all aloud.",
     "@Exodus 24:7|The people|All that the LORD hath said will we do, and be obedient.",
     "The officer says it. Meri says it. Zadok says it twice.","!set covenant",
     "!end"])],["third"]),
 e("K","wisp","weariness",battle="reph_weary",returns=True,cond=["!third"]),
 e("X","wisp","doubt",battle="reph_doubt",returns=True,cond=["!third"]),
 e("<","trigger",under=".",script=[
  v(["!warp fold @"],"mark>=3"),
  v(["The rocks close in, and the path divides, and divides again. A shepherd would know the way. A shepherd might have marked it.","!back"])]),
],pillar=[25,2],changing={str(n):{"flag":f"b{n}","on":"o","off":"."} for n in (1,2,3,4)},
onEnter=[v(["!set mount_seen","!gaze 25,4","!wait 1200","!gaze me","Nobody told you to stop. The whole camp just did, all together, and looked up."],"!mount_seen")])
brush("mount",(3,12,5,3),(40,15,3,3),(30,28,6,2),(42,20,5,4))

# ------------------------------------------------------------------ fold
g=Ground(19,14,35,fill='"',top=3)
g.box(8,12,3,2,'"'); g.box(8,13,3,1,"x")
g.put((9,11,"@"),(9,5,"1"),(4,6,"2"),(14,8,"o"),(5,10,"$"),(13,4,"$"),(6,4,"o"),(15,10,"o"))
mp("fold","The shepherd's hollow",'"',g.rows(),[{"if":["third","!covenant"],"is":"storm"},{"is":"day"}],[
 spot("@"),bead(),
 e("1","prop","bush",script=[
  v(["A thorn bush, and quiet, and grass under your bare feet."],"holy"),
  v(["A thorn bush. It is green all over. There is nothing strange about it, except that the birds have gone quiet, and so have you.",
     "Without quite deciding to, you take off your sandals.",
     f"@Exodus 3:5|{WORD}|put off thy shoes from off thy feet, for the place whereon thou standest is holy ground.",
     "It was here. One shepherd, with somebody else's sheep, and nobody watching. And this was said to him:",
     f"@Exodus 3:12|{WORD}|When thou hast brought forth the people out of Egypt, ye shall serve God upon this mountain.",
     "!wait 500","You turn round. Between the rocks you can see the tents, right to the edge of the desert. All of them. All of you.",
     "!learn ps121_2","!heart 4","!set holy","Your courage grows. Everyone in your party gains 4 heart."])]),
 e("2","prop","basket",script=[v(["An old wool basket, bleached white, with a bird's nest in it. It has been here a very long time."])]),
 e("x","trigger",under='"',script=[v(["!warp mount ]"])]),
],onEnter=[v(["!set fold","The path squeezes between two rocks, and opens. Grass. You can hear bees."],"!fold")])
m=M("mount"); put_at("mount",46,10,"]","."); m["entities"].append(spot("]"))
# out of Elim, once the night by the fire is over
for y in (13,14):
    assert M("elim")["rows"][y][34] in '."v'
    put_at("elim",35,y,">","^")
also("elim",e(">","trigger",under=".",script=[
 v(["!card Chapter 6|What Is It?","@Exodus 16:1||And they took their journey from Elim","!warp sin @"],"done"),
 v(["The pillar is still standing over Elim. There is no hurry.","!back"])]))

place={"home":("home",12,30,[]),"store":("home",12,30,[]),"oldhouse":("cave",12,30,[]),"vault":("cave",12,30,[]),
 "goshen":("goshen",12,30,[["dove",4],["stork",3],["fox",2]]),
 "road":("road",27,46,[["ass",3],["fox",3],["dove",1]]),
 "shore":("night",42,40,[["raven",3],["coney",2]]),
 "seabed":("sea",50,46,[]),
 "farshore":("song",57,30,[["stork",3],["raven",2],["coney",2]]),
 "shur":("desert",69,18,[["ostrich",3],["ass",2],["ibex",3],["raven",1]]),
 "hollow":("cave",69,18,[]),
 "marah":("desert",87,26,[["ibex",2],["coney",3],["hind",3]]),
 "elim":("elim",73,41,[["hind",2],["dove",2],["stork",2]]),
 "wilds":("elim",73,41,[["eagle",1],["hind",2],["ibex",2],["ostrich",2],["ass",2],["fox",2],["raven",2],["coney",2],["stork",2],["dove",2]]),
 "sin":("desert",88,54,[["quail",4],["ostrich",1],["fox",2],["raven",1]]),
 "rephidim":("desert",68,63,[["camel",3],["coney",2],["ibex",2],["quail",1]]),
 "hill":("night",68,63,[]),
 "mount":("mount",84,80,[["lion",1],["eagle",1],["ibex",2],["hind",2],["camel",1]]),
 "fold":("cave",84,80,[])}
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
 "manna":it("Manna","White, like coriander seed. An omer for each of you."),
 "mark":it("Shepherd's marks","A crook, copied from old heaps of stones. They seem to lead somewhere."),
 "flatstone":it("The flat stone","Caleb has the other end."),
 "wafer":it("Manna cakes","Like wafers made with honey. Everyone gets back 14 heart.","remedy",remedy={"heart":14,"everyone":True}),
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
 "belt":it("Woven belts","Everyone in your party has 6 more heart.","gear",price=22,heart=6),
 "lamp":it("Oil lamp","You start each battle with 2 more Spirit.","gear",price=22,spirit=2),
 "staff":it("Almond staff","Every verse you speak lands a little harder.","gear",price=20,force=1.1),
}
shops={
 "goshen":{"name":"The potter's store","hello":"Everything on the shelves is for sale. The shelves are not.","goods":["figcake","mint","barley","greens","fish"]},
 "caravan":{"name":"The caravan trader","hello":"Look with your eyes. Then pay with your beads.","goods":["figcake","honey","mint","balm","barley","greens","figs","fish","sandals"]},
 "elim":{"name":"The trader at Elim","hello":"Shade, water and good prices. Well, shade and water.","goods":["figcake","honey","mint","balm","barley","greens","figs","fish","sandals","cloak","staff"]},
 "sinai":{"name":"The trader at the mountain","hello":"Everything must go. I have a feeling about tomorrow.","goods":["figcake","honey","mint","balm","barley","greens","figs","fish","sandals","cloak","belt","lamp","staff"]},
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
 cr("quail","Quail","The wilderness of Sin","barley",.3,["Bread at evening","heal",10,3],"Psalm 105:40","The people asked, and he brought quails","Quails cross the whole sea in one flight, and land so tired that you can walk right up to them."),
 cr("camel","Camel","Rephidim","greens",.5,["Long patience","ward",4,3],"Genesis 24:19","I will draw water for thy camels also, until they have done drinking.","It can go for days without water, and then drink a whole trough. It never hurries for anybody."),
 cr("lion","Young lion","The mountain","fish",1,["Roar","grip",26,7],"Psalm 104:21","The young lions roar after their prey, and seek their meat from God.","There were lions in these lands once. Very few people have sat down beside one, and got up again."),
]

goals=[
 (["covenant"],"Rest by the mountain. The next part of the road is still ahead"),
 (["third"],"Go to Moses at the foot of the mountain"),
 (["washed","b1","b2","b3","b4"],"Everything is ready: go to Mother, and sleep"),
 (["prepare"],"Wash your clothes, and raise the four stones"),
 (["judged"],"Hear what Moses has brought down"),
 (["m1","m2","m3"],"Tell Jethro how it went"),
 (["matters"],"Settle three small matters around the camp"),
 (["mount_seen"],"Meet the visitor sitting near Moses"),
 (["hill_done"],"Follow the pillar east to the mountain"),
 (["flatstone>=1"],"Bring the flat stone to Moses"),
 (["hill_seen"],"Find Moses a stone to sit on"),
 (["amalek"],"Climb the hill to Moses"),
 (["rock_go"],"Go with the elders to the rock in the east"),
 (["massah"],"Fetch three elders from around the camp"),
 (["reph_seen"],"Get to Moses through the angry crowd"),
 (["rested"],"Follow the pillar east out of the wilderness of Sin"),
 (["measured"],"See what the officer is hiding"),
 (["dew","manna>=4"],"Take the manna to Mother"),
 (["dew"],"Gather four handfuls of manna"),
 (["quails"],"Eat with Mother by the fire"),
 (["sin_seen"],"Go to Moses: the whole camp is shouting"),
 (["done"],"Follow the pillar east, out of Elim"),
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
goals=[g for g in goals if g[0]!=["sweet","!promise"]]; goals.insert(next(i for i,g in enumerate(goals) if g[0]==["elim_seen"])+1,(["sweet"],"Follow the pillar east to Elim"))
# spots named s are called @ on some maps
# Where each goal points: "map marker", then any flags it depends on.
TO={
 "Go to Moses at the foot of the mountain":["mount &"],
 "Everything is ready: go to Mother, and sleep":["mount B"],
 "Wash your clothes, and raise the four stones":["mount U !washed"]+["mount %d !b%d"%(n,n) for n in (1,2,3,4)],
 "Hear what Moses has brought down":["mount M"],
 "Tell Jethro how it went":["mount J"],
 "Settle three small matters around the camp":["mount H !m1","mount Q !m2","mount L !m3"],
 "Meet the visitor sitting near Moses":["mount J"],
 "Follow the pillar east to the mountain":["mount J"],
 "Bring the flat stone to Moses":["hill M"],
 "Find Moses a stone to sit on":["hill 3"],
 "Climb the hill to Moses":["hill M"],
 "Go with the elders to the rock in the east":["rephidim &"],
 "Fetch three elders from around the camp":["rephidim 1 !e1","rephidim 2 !e2","rephidim 3 !e3"],
 "Get to Moses through the angry crowd":["rephidim M"],
 "Follow the pillar east out of the wilderness of Sin":["rephidim M"],
 "See what the officer is hiding":["sin G"],
 "Take the manna to Mother":["sin B"],
 "Gather four handfuls of manna":["sin *"],
 "Eat with Mother by the fire":["sin B"],
 "Go to Moses: the whole camp is shouting":["sin M"],
 "Follow the pillar east, out of Elim":["sin M"],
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
