// Longer guides for the other 36 games. The numbers come from the game code itself, or from test runs of it on 29 December 2026.
import { table } from './guides.mjs';

export const guides2 = {
  'merge-orchard': {
    shot: ['A four by four board of fruit tiles with a pineapple worth 512 in the top left corner', 'A tidy board. Join the two lemons and they make an orange, which can then meet the 16 on its left and start a longer chain.'],
    html: `<h2>What the corner habit is worth</h2>
<p>Everyone who plays this kind of puzzle tells you to pick a corner. We wanted to see how much it matters, so we let two very simple programs play 120 games each. One slid the board in any direction at random. The other pressed left and down in turn, and used right or up only when nothing else moved. Neither of them looked at the fruit.</p>
${table(['Best tile reached', 'Random slides', 'Left and down'], [['32 or 64', '56 games', '12 games'], ['128', '51 games', '45 games'], ['256', '13 games', '58 games'], ['512', 'none', '5 games']], 'Best tile in 120 games each')}
<p>The habit alone lifted the middle score from 1,016 to 2,552. It never came near the golden apple, though. That last part needs somebody who looks.</p>
<h2>How long is the road to 2048?</h2>
<p>Every move adds a 2, or a 4 about one time in ten, so the board gains 2.2 on average. A golden apple therefore takes more than 900 moves. If you make one move a second, that is about a quarter of an hour, and you will have the most trouble just after each big merge, when the board is full of small fruit again.</p>
<h3>Three questions before each slide</h3>
<ol><li>Does it leave my largest fruit in its corner?</li><li>Is the row beside it still full, so that it cannot shift next time?</li><li>Where could a new cherry appear, and would it hurt there?</li></ol>` },

  'neon-serpent': {
    shot: ['A gray serpent curled up tightly in the bottom right part of a dark grid', 'How a run ends. This serpent turned into its own fold and left itself no way out, although the rest of the grid was empty.'],
    html: `<h2>Speed, light by light</h2>
<p>The field is 20 squares wide. This is how fast you cross it as the lights add up.</p>
${table(['Lights eaten', 'Squares per second', 'Seconds from wall to wall', 'Length'], [['0', '6.5', '3.1', '4'], ['10', '8.1', '2.5', '14'], ['25', '10.5', '1.9', '29'], ['40', '12.9', '1.6', '44'], ['54 and more', '15', '1.3', '58 and up']], 'Pace of the serpent')}
<p>After 54 lights the game stops getting faster. From there on, only your length works against you.</p>
<h2>Is the star worth it?</h2>
<p>Usually, yes. The first star comes after five lights, when you move at 7.3 squares per second. In its six seconds you can travel 43 squares, and two places on this field are only about 13 squares apart on average. A typical detour takes less than two seconds and leaves a reward of about 45 points, more than four lights.</p>
<p>The sum changes when you are long. A detour through open space costs nothing. A detour that cuts your folds in half can cost the run, so look at the way back out before you look at the star.</p>
<h2>The trap in the picture</h2>
<p>Most runs do not end in a crash at full speed. They end a few seconds earlier, at the moment you enter a pocket that is smaller than your own body. Before you turn into a gap, count roughly: if there are fewer free squares inside than you are long, your tail has to open the exit before you need it. If you are not sure, stay outside and go around once more.</p>` },

  'word-lantern': {
    shot: ['Five lanterns with the letters C and A lit, and the guesses CRATE and LIONS below them', 'After CRATE and LIONS. C and A are in place, and the answer also has an R and an I somewhere else.'],
    html: `<h2>Openers, put to the test</h2>
<p>We compared every word the game accepts with every possible answer, and counted how many answers would still fit after that one guess. Fewer is better.</p>
${table(['Word length', 'Possible answers', 'Good first words', 'Answers left on average', 'A typical word leaves'], [['4 letters', '168', 'ALOE, LANE', '11 to 12', '33'], ['5 letters', '257', 'CRATE, TRACE', '6', '22'], ['6 letters', '163', 'CANTER, TAILOR', '2 to 3', '8']], 'How much one guess tells you')}
<p>A rare word shows the other side of it. Open a four letter round with FUZZ and about 104 of the 168 answers are still possible.</p>
<h2>What is hiding in the answers</h2>
<ul><li><b>E is everywhere.</b> It is in 37 percent of the four letter answers, 48 percent of the five letter ones and 63 percent of the six letter ones.</li><li><b>Six letter words like to repeat.</b> More than half of them, 53 percent, use some letter twice. With five letters it is one in five, and with four about one in eight.</li><li><b>Beware of families.</b> BEACH, PEACH and TEACH are all in the list. So are FINGER, GINGER and SINGER, and BOAT, COAT and GOAT. When only the first letter is missing, one test word that holds several of the candidates saves you guesses.</li></ul>
<h3>How many guesses should it take?</h3>
<p>A program that knows our list and always picks some answer that still fits needs 3.6 guesses for four letters, 3.1 for five and 2.8 for six. You do not have the list, so finding a word in four or five guesses is a strong result.</p>` },

  'bubble-lagoon': {
    shot: ['Rows of marked bubbles at the top of a lagoon and a dotted aiming line from the shell', 'Level 1 with a purple bubble loaded. The dotted line shows its path, and the six dots at the bottom count the misses you have left before a new row.'],
    html: `<h2>What changes from level to level</h2>
${table(['Level', 'Rows at the start', 'Colors', 'Misses before a new row'], [['1', '5', '4', '6'], ['2', '6', '5', '6'], ['3', '7', '6', '5'], ['4', '8', '6', '5'], ['5', '9', '6', '5'], ['6 to 8', '9', '6', '4'], ['9 and up', '9', '6', '3']], 'The first levels')}
<p>The number of rows stops at nine and the colors stop at six. After that, the only thing that gets tighter is patience: three shots without a pop, and the next row arrives. A shot that pops something does not refill the dots, so a miss on this turn still counts ten turns later.</p>
<h2>Cutting is better than popping</h2>
<p>Popping three bubbles gives 30 points. If the same shot cuts off five more, they pay 20 each and the shot is worth 130. The bubbles you did not even aim at brought in most of it.</p>
<p>So read the cluster from the top down. Follow a big group upward until you find the place where it hangs by one or two bubbles. That neck is your target, even when it takes two shots to prepare.</p>
<h2>Bank shots without guesswork</h2>
<p>The walls act like mirrors. A bubble leaves the side at the same angle at which it arrived, and it loses no speed, so the dotted line can be trusted all the way. You can aim as low as about nine degrees above the ground. A flat shot like that bounces several times and climbs slowly, which makes it useful for slipping under an overhang at the edge.</p>
<h3>When the lagoon is nearly empty</h3>
<p>Slow down when a color is down to its last one or two bubbles. If you remove them, the shell no longer hands out that color, and it also swaps a waiting bubble of that color for one you can use.</p>` },

  'sky-stacker': {
    shot: ['A tall tower of colorful floors with a pink floor hanging from a crane on the right', 'More than thirty floors up. The white frame shows that the last floor landed perfectly.'],
    html: `<h2>How exact do you have to be?</h2>
<p>A drop counts as perfect when the floor is less than 5 units off, on a playing area that is 440 units wide. That distance never changes. What shrinks is the time you have for it, because the crane speeds up.</p>
${table(['Floor', 'Crane crosses in', 'Time window for a perfect drop'], [['1', '2.8 seconds', '64 thousandths of a second'], ['10', '2.1 seconds', '49 thousandths'], ['20', '1.7 seconds', '38 thousandths'], ['30', '1.4 seconds', '32 thousandths'], ['51 and up', '1.0 second', '23 thousandths']], 'Timing by height')}
<p>Nobody reacts within 23 thousandths of a second. High up, you cannot wait until the edges meet and then tap. You have to tap to a beat, a moment before you see them line up.</p>
<h2>The arithmetic of a narrow tower</h2>
<p>You start 170 units wide. If you miss by 10 units on every floor, the tower is gone after 16 floors. If you miss by 15, it lasts 11. So your average error matters far more than one bad drop.</p>
<p>Repair is slow but steady: from the third perfect drop in a row, each one gives back 8 units. A run of six perfect drops returns 32 units, which pays for three ordinary mistakes. The run stops at the first imperfect drop, however small.</p>
<h3>A plan in three parts</h3>
<ol><li><b>Up to floor 10</b> the crane is slow. Aim for perfect drops only, because this is where the width is cheapest to keep.</li><li><b>From 10 to 40</b> accept small losses and never drop in a hurry.</li><li><b>After 50</b> the speed no longer rises. If your tower is still wide here, the rhythm you have found will carry you a long way.</li></ol>` },

  'planet-plop': {
    shot: ['A box of smiling planets sorted by size, with Saturn on the left and small moons on the right', 'Sorted by size, with Saturn on the left and the small worlds on the right. The odd one out is the moon stuck in the bottom left corner.'],
    html: `<h2>Sorted or scattered?</h2>
<p>We dropped worlds in two ways, 100 games each. The first program let go anywhere. The second dropped onto a matching world if it could see one, and otherwise put big worlds to the left and small ones to the right.</p>
${table(['', 'Anywhere', 'Matched and sorted'], [['Middle score', '1,121', '1,597'], ['Best score', '2,447', '2,909'], ['Games that made Jupiter', '46 of 100, once even the Sun', '68 of 100, five of them the Sun']], 'A hundred games in each style')}
<p>The sorted program never looked at the next world in the corner. You can, so its best score is a fair target for your first week.</p>
<h2>What one Sun is made of</h2>
<p>Each world is two of the size below, so a Sun is worth 1,024 Comets. The five sizes you are handed are worth 1, 2, 4, 8 and 16 Comets, about 6 on average. Even without any waste you need around 165 drops for a single Sun.</p>
${table(['World', 'Points when you make it', 'Width compared with the box'], [['Moon', '1', '11%'], ['Mars', '6', '17%'], ['Earth', '15', '26%'], ['Uranus', '28', '36%'], ['Saturn', '36', '42%'], ['Jupiter', '45', '49%'], ['Sun', '55', '57%']], 'Seven of the eleven worlds')}
<p>Look at Jupiter: two of them fill the floor from wall to wall, with almost nothing to spare. When you work on your second one, there must be no small world left on the floor between them, because it can keep them apart for good.</p>
<h3>The dashed line is kinder than it looks</h3>
<p>A world may stick out over the line for a moment. The game waits until something has been resting there for more than a second and a half. If your box looks full, drop quickly on a match. The merge often pulls the pile back down in time.</p>` },

  'puffin-pass': {
    shot: ['A puffin gliding down toward a gap between two gray sea stacks with a fish in the middle', 'Fifteen points in. The puffin enters below the fish on purpose, because one flap will lift it through the middle.'],
    html: `<h2>Where in the gap should you flap?</h2>
<p>This turned out to be the most useful thing we measured. A program flew 200 times with one rule: flap as soon as the puffin sinks below a certain height. We moved that height and compared the results.</p>
${table(['Flap when you are', 'Middle flight', 'Best flight'], [['A little above the middle', '29 points', '39'], ['Exactly in the middle', '33 points', '65'], ['A bird’s height below the middle', '104 points', '526'], ['Slightly lower than that', '116 points', '513'], ['Lower still', '59 points', '182']], 'Two hundred flights for each rule')}
<p>The reason is the size of a flap. One tap lifts the puffin about 61 units, and early gaps are about 200 units high. If you flap in the middle, you go up toward the top rock every time. If you wait until you are roughly one bird below the middle, the same flap carries you through the center.</p>
<h2>How the flight changes</h2>
<ul><li>The gap starts at 205 units and shrinks a little with each point. At 40 points it reaches 142 and stays there.</li><li>The speed rises for the first 39 points and then stays level too.</li><li>From 25 points on, about one gap in three moves slowly up and down.</li></ul>
<p>In other words, a flight of 40 points has shown you nearly everything. After that it is a matter of keeping the rhythm.</p>
<h3>One flap in numbers</h3>
<p>A flap takes about a third of a second to reach its top and as long again to come back. Two taps within that time do not add up to a double jump. Each tap simply starts a new lift from where you are, and that is how the puffin ends up at the top rock.</p>` },

  'dune-dasher': {
    shot: ['A fox high in the air above a thorn bush in an orange desert', 'A held jump over a thorn bush. There is plenty of room here, so a shorter press would have been enough.'],
    html: `<h2>Taps, holds and what they clear</h2>
<p>How long you press decides how high the fox goes. A rock needs a height of 35 and a bush needs 51, and you have to stay above that until the whole obstacle has gone past.</p>
${table(['You press for', 'Height', 'Time in the air', 'High enough for a rock', 'High enough for a bush'], [['The shortest touch', '23', '0.30 s', 'No', 'No'], ['0.05 seconds', '56', '0.43 s', 'For 0.28 s', 'For 0.13 s'], ['0.10 seconds', '86', '0.53 s', 'For 0.40 s', 'For 0.35 s'], ['0.15 seconds', '112', '0.63 s', 'For 0.50 s', 'For 0.47 s'], ['Until it stops rising', '148', '0.75 s', 'For 0.65 s', 'For 0.60 s']], 'Five jumps, measured')}
<p>At the start, a single rock takes about a quarter of a second to pass under you, so a quick but definite press is right. A flick that barely touches the screen will not do it. For a bush or a double rock, hold for a tenth of a second or a little more. The long jump is for figs and for emergencies.</p>
<h2>When things begin to appear</h2>
${table(['Distance', 'Time in the run', 'What is new'], [['0 m', 'Start', 'Rocks and thorn bushes'], ['120 m', '8 s', 'Tumbleweeds, which roll toward you faster than the ground moves'], ['250 m', '15 s', 'Birds, which you duck under'], ['350 m', '20 s', 'Double rocks'], ['1,000 m', '51 s', 'Two thirds faster than at the start'], ['1,591 m', '72 s', 'Top speed, a little over twice the start']], 'A run from start to top speed')}
<h3>Why the pressing time matters later on</h3>
<p>At top speed the ground rushes by, so a long jump covers about twice the distance it did at the beginning. You will often land close to the next obstacle. Use the down arrow, or swipe down, to come back to the sand early and be ready.</p>` },

  'cookie-crumble': {
    shot: ['A cloud of cookies with chocolate ones in the middle, a gumball and a rolling pin', 'Batch 3 with the chocolate core still whole. The ball is coming down on the right, and the rolling pin is already waiting there.'],
    html: `<h2>The eight batches</h2>
<p>Counting cookies is misleading, because a chocolate one has to be hit three times. This table counts the hits as well.</p>
${table(['Batch', 'Cookies', 'Hits needed', 'Metal trays'], [['1', '30', '36', 'None'], ['2', '20', '28', 'None'], ['3', '30', '52', 'None'], ['4', '30', '44', '2'], ['5', '28', '48', 'None'], ['6', '32', '52', '6'], ['7', '38', '72', 'None'], ['8', '31', '77', 'None'], ['9', '30', '66', 'Batch 1 again, one step tougher']], 'Cookies and hits')}
<p>Batch 2 is the gentlest and works well as a warm-up for angles, because its rows have gaps on both sides. Batch 7 opens with a whole row of chocolate at the top. Clear one side of the bottom row first. The rows above it have gaps at the sides, and a ball that slips through can work on the chocolate from above.</p>
<h2>Where the points come from</h2>
<p>The first cookie after a touch of the pin is worth 10, the next 12, then 14, up to 30. A ball that breaks eleven cookies on one trip has earned 220 points from them. The same eleven cookies one at a time bring in 110. That is why a ball trapped above the cookies is the best thing that can happen to you.</p>
<h2>What to expect from prizes</h2>
<p>About one broken cookie in six drops something, so a batch gives roughly five prizes. The longer pin lasts 14 seconds and the slow ball lasts 9. Hearts are rare: about one cookie in eighty. If you see one fall and only one ball is in play, it is worth a stretch.</p>
<h3>The ball gets faster too</h3>
<p>Each batch starts a little quicker than the last, until batch 13. During a batch, every touch of the pin adds a tiny bit more. If a batch drags on, you will feel it, and a slow ball prize becomes worth waiting for.</p>` },

  'petal-swap': {
    shot: ['A board of six kinds of flowers, two of them highlighted by a hint and several with stripes', 'Level 3 with a hint showing. The flowers with white tips are specials that clear a whole line when they burst.'],
    html: `<h2>Three ways to choose a swap</h2>
<p>We had the game played 200 times per level by programs that never planned ahead. One took any legal swap. One always took the lowest swap on the board. One took the longest match it could see, as the Hint button does.</p>
${table(['Level', 'Goal', 'Any swap', 'Lowest swap', 'Longest match'], [['1', '1,150', '100%', '100%', '100%'], ['4', '1,600', '61%', '76%', '61%'], ['8', '2,200', '16%', '36%', '21%'], ['12', '2,800', '6%', '18%', '10%'], ['15', '3,000', '6%', '13%', '12%']], 'Share of levels won')}
<p>We expected the longest match to win easily. It did not. On every level we tried after the first, simply playing low did at least as well, because everything above the match moves and may line up again. The best habit is to do both: scan the bottom three rows first, and take a match of four when you find one there.</p>
<h2>How many points does a move need to bring?</h2>
<p>You have 22 moves. On level 1 that means 52 points each, which is less than two plain matches. On level 8 it is 100, and from level 14 it is 136. A plain match of three gives only 30, so later levels cannot be won with those. They are won by chains and specials.</p>
<h3>Reading a chain</h3>
<p>Suppose a match of three makes two more matches of three as the flowers fall. The first wave pays 30, the second 60 and the third 90, so one move has earned 180 points. If a striped flower goes off in the third wave, its whole line is counted three times as well.</p>
<h3>What changes at level 3</h3>
<p>The sixth flower arrives, and it is the reason why levels 3 and 4 feel like a wall. With five kinds, many matches make themselves. With six, you have to set them up.</p>` },

  'bee-careful': {
    shot: ['A honeycomb with a large open patch, cells marked 1 and 2 along its edge and eight flowers on closed cells', 'A medium hive after the first tap. Every flower marks a bee that a single number already proves.'],
    html: `<h2>Two rules solve most hives</h2>
<p>We made 3,000 hives of each size and gave them to a program that knows only two rules:</p>
<ol><li>If a number has exactly as many closed neighbors as it still needs bees, they are all bees.</li><li>If a number already has all its bees marked, the rest of its neighbors are safe.</li></ol>
${table(['Hive', 'Cells', 'Bees', 'Open after the first tap', 'Solved with two rules', 'Solvable without a guess'], [['Small', '72', '10 (14%)', '42 cells', '80%', '79%'], ['Medium', '120', '22 (18%)', '41 cells', '40%', '37%'], ['Large', '168', '34 (20%)', '40 cells', '21%', '24%']], 'Test hives, with the first tap in the middle')}
<p>For the last column we took 400 more hives and checked every possible arrangement of bees along the edge, so nothing that can be proved was missed. The two columns are the same apart from luck. That surprised us. On a honeycomb, clever reasoning rescues very few hives that the two rules cannot finish.</p>
<h2>What that means for your game</h2>
<p>If you are stuck, first check that you have really used both rules everywhere. It is easy to overlook a number at the far side. If you have, you are probably not missing a trick. You are looking at a guess, and it is time to make a good one.</p>
<h3>Making a good guess</h3>
<ul><li>Work out the risk beside a number. A 1 with four closed neighbors means one chance in four for each of them.</li><li>Compare it with a cell far from any number. On the medium hive those start at about one in five.</li><li>If two guesses are equally risky, choose the one that touches more closed cells. It has a better chance of opening something useful.</li></ul>` },

  'pair-parade': {
    shot: ['Twenty-four cards with four pairs of animal masks found and a fox and a koala just turned over', 'Four pairs found in a 24-card game. The fox and the koala do not match, so now is the moment to remember both places.'],
    html: `<h2>What is a good number of turns?</h2>
<p>It depends on how much you remember, so we played 20,000 games of each size with three kinds of memory. In every game the player first turned an unknown card and then looked for its partner.</p>
${table(['Game', 'Remembers everything', 'Remembers the last six cards', 'Remembers nothing'], [['12 cards', '9 turns', '9 turns', '36 turns'], ['16 cards', '12 turns', '13 turns', '64 turns'], ['24 cards', '19 turns', '21 turns', '144 turns']], 'Average number of turns')}
<p>The middle column is good news. You do not need a perfect memory. Holding on to the last six cards you saw is almost as good, even in the largest game. Most of what you gain comes from not forgetting the cards of the last three turns.</p>
<h2>How to hold six cards in your head</h2>
<ul><li><b>Give them a corner.</b> Think of the table as four areas. “Owl, top left” is one thing to remember, not two.</li><li><b>Make them neighbors.</b> If the frog is beside the toucan, picture the frog sitting on its beak. Silly pictures last longer.</li><li><b>Let old ones go.</b> When a pair is found, both cards are finished. Drop them and keep the places free for new ones.</li></ul>
<h2>Rules for playing together</h2>
<p>The game counts turns, not players, so you can agree on your own rules. Two that work well with children: whoever finds a pair plays again, and a grown-up may look at each pair of cards for only one second. You can also play as a team against the table above. Twelve cards in nine turns is a real challenge for two people, because you have to tell each other what you saw.</p>` },

  'lily-leap': {
    shot: ['A frog in mid jump among green, orange and cracked brown lily pads on a waterfall', 'Orange pads drift from side to side, and the cracked brown ones will not hold you.'],
    html: `<h2>The climb, section by section</h2>
<p>Pads get smaller and further apart until you are 350 meters up. This is what the waterfall looks like on the way.</p>
${table(['Height', 'Gap to the next pad', 'Pad width', 'Drifting pads', 'Extra brown pads'], [['Start', '1.6 to 2.2 m', 'Full', 'None', 'None'], ['50 m', '1.8 to 2.5 m', '96%', '13%', '19%'], ['100 m', '2.1 to 2.8 m', '92%', '16%', '22%'], ['200 m', '2.6 to 3.4 m', '84%', '23%', '27%'], ['350 m and up', '3.3 to 4.3 m', '71%', '32%', '36%']], 'What to expect on the way up')}
<p>A normal jump reaches almost exactly 5 meters. At the start you can skip a pad and still land safely on the next one. High up, a gap can be 4.3 meters, so you have to take nearly every pad, and there is little time to change your mind.</p>
<h2>Flowers are worth a detour</h2>
<p>A pad with a flower throws you 13 meters, more than two and a half ordinary jumps. Flowers appear from about 12 meters on, on roughly one pad in fourteen. While you are flying, steer toward the middle. From there every pad is within reach when you come down.</p>
<h2>Fireflies or height?</h2>
<p>A firefly is worth 25 points, the same as 25 meters of climbing. That is at least five more jumps, and probably eight. If one hangs near your path, take it. The frog only has to come close, not touch it exactly.</p>
<h3>Steering by touch and by key</h3>
<p>With a finger or a mouse, the frog glides to the place you point at, and it cannot leave the picture. With the arrow keys it moves a little more slowly, but it can go out on one side and come back on the other. On a wide gap near the edge, that shortcut is a real advantage of the keyboard.</p>` },

  'totem-four': {
    shot: ['A wooden four in a row board with frogs and eagles, and a frog waiting above the middle column', 'The eagle has columns 4, 5 and 7 of the third row and waits for the gap in column 6. Whoever puts the second disc in that column gives the third place to the other side.'],
    html: `<h2>Which places are worth most</h2>
<p>There are 69 ways to make four in a row on this board. The number in each place tells you how many of them pass through it.</p>
${table(['Row', '1', '2', '3', '4', '5', '6', '7'], [['Top', '3', '4', '5', '7', '5', '4', '3'], ['5th', '4', '6', '8', '10', '8', '6', '4'], ['4th', '5', '8', '11', '13', '11', '8', '5'], ['3rd', '5', '8', '11', '13', '11', '8', '5'], ['2nd', '4', '6', '8', '10', '8', '6', '4'], ['Bottom', '3', '4', '5', '7', '5', '4', '3']], 'Lines of four through each place')}
<p>A disc in the middle of the board works in 13 lines, a disc in a corner in only 3. When you have no urgent move, play toward the center and toward the third and fourth rows.</p>
<h2>How strong is each eagle?</h2>
<p>We let the three levels play each other and changed who began. In 200 games, medium beat easy 156 times and lost 32. Hard beat medium 37 times in 40 games and lost only twice. An average game lasted a little over 30 discs, so most of the board is full before it is decided.</p>
<p>The easy eagle looks at its own move only and adds a good deal of chance. It will take a win when it sees one, but it often fails to stop yours. The medium one looks three moves ahead, and the hard one seven.</p>
<h2>Why the last rows decide</h2>
<p>When the easy places are gone, somebody is forced to play below a winning place. Keep an eye on that from the start. If you need a place that has an empty one under it, do not fill the lower one yourself, because the eagle will simply block on top. Wait until it runs out of other moves.</p>
<h3>A trap to know</h3>
<p>Three discs side by side on the bottom row with both ends free cannot be stopped. Two with space on both sides are already a warning. If the eagle has two in the middle of the bottom row, block one side at once.</p>` },

  'coral-coast-rally': {
    shot: ['A red race car behind six others on a dark road with bright blue edges', 'Neon Harbor just after the start. Everyone is in one of two lanes, so the free space is where they are not.'],
    html: `<h2>A race is won by avoiding bumpers</h2>
<p>We sent two drivers around each road five times. Neither of them ever pressed Boost. The first stayed in the middle of the road, whatever was in front. The second did one more thing: when it came close to a car, it moved to the other side.</p>
${table(['Road', 'Stays in the middle', 'Moves around cars', 'Result of the second driver'], [['Coral Bay', '69 seconds', '57 seconds', 'First, five times'], ['Pine Pass', '73 seconds', '60 seconds', 'First, five times'], ['Sunset Mesa', '57 seconds', '48 seconds', 'First, five times'], ['Neon Harbor', '65 seconds', '58 seconds', 'First, five times']], 'Typical time for three laps')}
<p>The first driver always came sixth, seventh or eighth. The cars are the same and the road is the same. All the difference came from running into others, because every bump takes away speed and gives some of it to the car you hit.</p>
<h2>Shells add up</h2>
<p>Both drivers picked up between 80 and 125 shells in a race without aiming for them. Ten shells make one boost, so that is eight boosts or more in three laps. Use them. A boost you still have at the finish was worth nothing.</p>
<p>The strips on the road are free and do not use up a boost. If one is within a car’s width of your line, take it, but do not swerve in a bend for it.</p>
<h3>Getting past the pack</h3>
<ol><li>At the start, all seven cars drive in two lanes, one on the left and one on the right. Choose a side at once and move when you get close.</li><li>Change over while there is still a gap of two or three cars. Moving late usually ends in a bump.</li><li>Once you lead, ease back to the middle. The cars behind you get a little faster when they fall back, so keep a clean line until the end.</li></ol>` },

  'egg-hill-express': {
    shot: ['A red truck with a crate of eggs rolling down a steep green hill', 'Downhill with a full crate. This is the time to let go of the gas and let the slope do the work.'],
    html: `<h2>Fuel: twenty seconds or fifty-five</h2>
<p>A full tank lasts 20 seconds if you hold the gas all the time. If you let the truck roll, the same tank lasts 55 seconds. A red can gives back 45 parts of 100, and a market stall gives back 60 and new eggs.</p>
<h2>Three drivers on two hundred roads</h2>
<p>We let three simple drivers make 200 trips each, on hills that were new every time.</p>
${table(['Driver', 'Middle trip', 'Longest trip', 'Ran out of fuel', 'Landed on the roof'], [['Full gas, no brake', '2,098 m', '9,261 m', '31', '169'], ['Eases off before crests', '2,462 m', '9,275 m', '32', '168'], ['Slow, brakes downhill', '2,122 m', '5,826 m', '92', '108']], 'Two hundred trips for each driver')}
<p>Letting go of the gas before each crest made the middle trip about 350 meters longer and cost nothing. Driving slowly everywhere did not help in the same way, because braking downhill throws away speed you have paid for with fuel. So be gentle at the top, roll freely on the way down, and use gas once the truck is level again. Not one of the 600 trips ended because all the eggs were gone.</p>
<h2>What each stop is worth</h2>
<p>A stall every 420 meters pays 25 coins for each egg that is still whole. Six eggs make 150 points, which is more than a third of what the whole stretch pays in meters. Losing one egg costs as much as 25 meters of driving.</p>
<h3>When the truck tips</h3>
<ul><li>Nose too high in the air: brake for a moment and the front comes down.</li><li>Nose too low: a touch of gas lifts it.</li><li>Both wheels on the ground and leaning back on a climb: let go of the gas, wait, then start again gently.</li></ul>
<p>Practice this on the first hills. They are always gentle, and the ground around every market stall is flat, so you have a safe place to get your balance back.</p>` },

  'starling-squadron': {
    shot: ['A yellow plane with a shield firing four rows of seeds at a crowned Queen Beetle', 'The Queen, with three quick shots on their way down. The blue ring is a shield, which will take the next hit.'],
    html: `<h2>Who comes in which wave</h2>
${table(['Wave', 'Beetles', 'What is new'], [['1', '9', 'Only red beetles'], ['2', '11', 'Purple divers, every fourth beetle'], ['3', '13', 'Gray gunners, every fifth beetle'], ['4', '15', 'The last quiet wave before the Queen'], ['5', 'The Queen', '130 hits to beat'], ['6', '19', 'Every beetle takes one more hit from now on'], ['10', 'The Queen again', '200 hits to beat'], ['15', 'The Queen again', '270 hits to beat']], 'The first fifteen waves')}
<p>From wave 8 on, every ordinary wave has 23 beetles. After that they do not get more numerous, but they fly faster and take one more hit after each Queen.</p>
<h2>Why the seed gifts matter most</h2>
<p>The plane shoots between six and seven times a second. With a single seed, the first Queen takes at least 20 seconds. With three seeds side by side it takes 7, and with five about 4. She turns angry at half her strength and then fires every second instead of every second and a half, so a wide shot also saves you from most of her second half.</p>
<p>A hit costs a heart and one step of your shot. That makes the first hit in a Queen fight worse than it looks: you will need longer from then on.</p>
<h2>Sitting still does not work</h2>
<p>For fun, we left the plane in its starting place for 60 games. It usually got as far as wave 3. A program that slipped aside from pellets reached wave 9 in half of its 60 flights, and the best one lasted until wave 30, with 10,050 points. It did nothing clever. It just never stopped moving out of the way, and it went back under the lowest beetle in between.</p>
<h3>Gifts, in order of value</h3>
<ol><li>Seeds, until you have five steps.</li><li>A shield, if the Queen comes next. It takes one hit and lasts nine seconds.</li><li>A heart, unless you already hold five.</li></ol>` },

  'croc-keeper': {
    shot: ['A tiger goalkeeper diving toward the top corner while the ball flies into the net', 'Round four, against the Tigers. The keeper guessed the right side, but the shot was too close to the corner.'],
    html: `<h2>Where to put the ball</h2>
<p>We took 1,000 penalties at each of these spots with the ring almost closed, against the first, the fourth and the last team in the cup.</p>
${table(['Target', 'Hippos, round 1', 'Tigers, round 4', 'Lions, final'], [['Straight down the middle', '55%', '44%', '29%'], ['Most of the way to the post', '91%', '49%', '33%'], ['Low, close to the post', '100%', '99%', '43%'], ['Top corner', '100%', '100%', '47%']], 'Goals with a small ring')}
<p>In the early rounds almost any corner will do. In the final even a good shot goes in less than half of the time, so you will have to save some as well.</p>
<h2>What a wide ring costs</h2>
<p>Now the same corners, but shot at the worst moment, with the ring fully open.</p>
${table(['Target', 'Round 1', 'Round 4', 'Final'], [['Low, close to the post', '82%', '61%', '23%'], ['Top corner', '61%', '52%', '23%']], 'Goals with a wide ring')}
<p>Nearly all of the extra misses hit the post or went wide. The ring closes about every second and a half in round 1 and about once a second in the final, so waiting for it never takes long.</p>
<h2>Saving with your own gloves</h2>
<p>A shot takes almost a full second in the first round and only about six tenths in the last. Your keeper needs around a third of a second to get from the middle to a post. So you have time to see the direction first, even late in the cup.</p>
<p>From the second round on, the ball first curves a little toward the middle and then comes back to where it was going. Move toward the place where it will arrive, not where it is. If you follow a curving ball exactly, you end up on the wrong side of it.</p>` },

  'dumpling-dojo': {
    shot: ['Two dumplings with headbands in a close fight on a wooden floor', 'Gyo lands a hit on Spicy Samosa. The orange bar under each health bar shows how much steam has built up.'],
    html: `<h2>The three attacks</h2>
${table(['Move', 'Damage', 'Starts after', 'Whole move', 'Reach'], [['Punch', '6', '0.07 s', '0.31 s', 'Short'], ['Kick', '10', '0.15 s', '0.50 s', 'About a third longer'], ['Steam blast', '18', '0.22 s', '0.57 s', 'Across the ring']], 'Speed and strength')}
<p>Three punches take about as long as two kicks and do a little less, 18 against 20. The punch wins on safety: if one is blocked, you are free again almost at once. After three clean hits in a row the target is thrown back and cannot be hit for a moment, so do not swing at the air behind it.</p>
<h2>Does pressing one button work?</h2>
<p>For a while. We played 100 matches against each rival in three styles.</p>
${table(['Rival', 'Only punches', 'Only kicks', 'Blocks, then punches'], [['Bao Bun', '100%', '100%', '100%'], ['Rice Roll', '96%', '100%', '100%'], ['Spicy Samosa', '64%', '90%', '100%'], ['Ravioli Rex', '21%', '59%', '100%'], ['Pierogi Pete', '2%', '25%', '100%'], ['Master Mochi', '0%', '7%', '100%']], 'Matches won')}
<p>The later rivals see an attack coming, block it and hit back while you recover. The third style does the same to them. It held block whenever the rival began a move nearby, stepped in when the move was over, and punched. A program does this without ever being late, so you will not win every match, but the plan is the right one from the fourth rival on.</p>
<h2>How the steam bar fills</h2>
<p>A punch that lands gives you 9 parts of 100 and a kick gives 15. Taking a hit fills your bar too, about half as fast, and a good block adds 5. What is left in the bar comes along to the next round. A blast also works from a distance, which makes it the safest way to finish a rival who has only a little health left.</p>` },

  'acorn-alley': {
    shot: ['A squirrel between thorn bushes under two high acorns on a violet night', 'Level 8 at night. The acorns hang above the thorns, so take them in one long double jump.'],
    html: `<h2>The first ten levels</h2>
<p>A level never changes, so you can plan for it. The last column shows how long the squirrel needs if it runs without stopping. You lose one bonus point for each second.</p>
${table(['Level', 'Acorns', 'Snails', 'Hedgehogs', 'Shortest time'], [['1', '27', '3', '1', '25 s'], ['2', '25', '6', '1', '28 s'], ['3', '36', '7', '2', '31 s'], ['4', '40', '5', '2', '34 s'], ['5', '42', '8', '2', '37 s'], ['6', '42', '9', '2', '40 s'], ['7', '56', '8', '3', '43 s'], ['8', '53', '7', '1', '46 s'], ['9', '51', '14', '3', '46 s'], ['10', '52', '8', '2', '46 s']], 'What is waiting in each level')}
<h2>Fast or thorough?</h2>
<p>Take level 5. Every acorn is worth 10 points, so all of them together make 420. Finding the last one adds another 100. A second saved is worth a single point. Being thorough wins by a long way, and there is no reason to hurry unless you are trying to beat your own time.</p>
<p>Snails are worth 25 each, as much as two and a half acorns. Level 9 has 14 of them, which makes it the best level for points among the first ten.</p>
<h2>Small things that help</h2>
<ul><li><b>You can still jump just after an edge.</b> For a tenth of a second after leaving the ground, the first jump still counts as a first jump. You keep the second one.</li><li><b>Early presses are remembered.</b> If you press jump a moment before landing, the squirrel jumps as soon as it touches the ground.</li><li><b>Walking off a ledge costs a jump.</b> If you wait longer than that tenth of a second, only the jump in the air is left.</li><li><b>You can jump up through branches.</b> Thin wooden branches stop you only from above.</li></ul>
<h3>After a hit</h3>
<p>A hit makes you safe for a second and a half. Use that time to walk through the thorns or past the hedgehog that got you, instead of jumping back.</p>` },

  'jelly-drift': {
    shot: ['A large yellow jellyfish among smaller ones, with a list of the biggest jellies in the corner', 'At size 150 you lead the list. The jelly on the right can be eaten, but it is also faster than you.'],
    html: `<h2>Big is slow</h2>
<p>Growing changes how you have to play. This is the same jelly at six sizes.</p>
${table(['Size', 'Width', 'Speed', 'Lost by drifting', 'Price of a dash'], [['12', '1', '100%', 'Nothing', 'Cannot dash yet'], ['50', '1.6 times', '92%', 'Nothing', '3'], ['100', '2 times', '86%', '0.2 a second', '6'], ['300', '3.2 times', '75%', '0.6 a second', '18'], ['600', '4.4 times', '66%', '1.3 a second', '36'], ['1,200', '6 times', '56%', '2.5 a second', '72']], 'One jelly, six sizes')}
<p>You begin at 12 and the dash needs 14, so eat a few bits of plankton before you count on it. A dash nearly doubles your speed for less than half a second.</p>
<h2>Twenty games by a careful program</h2>
<p>We wrote a player that flees from anything larger and otherwise takes the nearest good meal. In 20 games it reached 1,200 four times, and each of those took between four and six minutes.</p>
<p>The other 16 show where the danger is. Ten of them ended at size 120 or less. Only two were caught after they had once reached 300. Once you are among the largest, most of the sea swims away from you.</p>
<h2>So, three different games</h2>
<ol><li><b>Up to 60, eat plankton.</b> You are the fastest thing around and lose nothing by drifting. Stay near an urchin and keep an eye on the red dots.</li><li><b>From 60 to 300, choose your meals.</b> A jelly you eat passes on 72 percent of its size, so one of size 50 is worth 36 bits of plankton. Above 90 the urchins turn against you.</li><li><b>Above 300, let them come.</b> You will not catch a small jelly in open water. Wait near a wall or among plankton, where they have fewer ways to go, and use the dash for the last bit.</li></ol>` },

  'boba-boss': {
    shot: ['A smiling cup of bubble tea beside a list of helpers from Straw Kid to Tea Island', 'A shop with two stars. The golden pearl beside the cup is waiting to be tapped.'],
    html: `<h2>What to buy first</h2>
<p>Divide the price of a helper by what it makes, and you know how long it takes to pay for itself. That number tells you more than the price.</p>
${table(['Helper', 'First price', 'Cups a second', 'Pays for itself in'], [['Straw Kid', '15', '0.1', '2.5 minutes'], ['Tea Kettle', '100', '1', '1 minute 40'], ['Pearl Cooker', '1,100', '8', '2 minutes 20'], ['Fruit Cart', '12,000', '47', '4 minutes 15'], ['Milk Cow', '130,000', '260', '8 minutes 20'], ['Robot Shaker', '1.4 million', '1,400', '17 minutes'], ['Tea Island', '20 million', '7,800', '43 minutes'], ['Moon Lounge', '330 million', '44,000', '2 hours']], 'Helpers without stars or recipes')}
<p>The Tea Kettle is the best early buy, better than a second Straw Kid. As each helper you own makes the next one 15 percent dearer, the best choice keeps changing. A simple rule: buy whatever pays for itself soonest.</p>
<h2>A shop run by the rule</h2>
<p>We followed that rule in a simulation with two taps a second, without golden pearls and without opening a branch. The shop reached 1,000 cups after three minutes, 100,000 after 16 and a million after 25. With only one tap every two seconds, a million took 33 minutes. Tapping helps a lot in the first ten minutes and rather little after that.</p>
<h2>When to open a new branch</h2>
${table(['Stars', 'Cups in total', 'Bonus'], [['1', '1 million', '10%'], ['2', '32 million', '20%'], ['3', '243 million', '30%'], ['4', '1 billion', '40%'], ['5', '3.1 billion', '50%']], 'Stars and the cups they need')}
<p>In the same simulation, the second star came 16 minutes after the first and the third 12 minutes after that. Cups from earlier shops count toward the total, so nothing you have made is wasted. If you are playing anyway, wait for two or three stars. If you are leaving for the night, let the helpers work and decide in the morning.</p>` },

  'flapjack-ferry': {
    shot: ['A fox, a frog and a bear waiting for pancakes while three pans cook', 'The first pancake is ready to lift and the second to flip. The fox wants only one with syrup and is running out of patience.'],
    html: `<h2>How the days get busier</h2>
${table(['Day', 'Goal', 'Open for', 'A guest waits', 'New guest every'], [['1', '95 coins', '1:18', '33 s', '7.5 s'], ['2', '130', '1:21', '31 s', '7 s'], ['4', '200', '1:27', '28 s', '6 s'], ['6', '270', '1:33', '26 s', '5 s'], ['10', '410', '1:45', '20 s', '3.2 s'], ['13 and up', '35 more each day', '1:45', '17 s', '3.2 s']], 'Goals and guests')}
<p>A new guest needs a free seat. If all three are taken, nobody comes, so a guest you leave waiting also costs you the next order.</p>
<h2>The time a pancake needs</h2>
<p>On the first day, a side turns golden after 3.1 seconds and burns after 6.3. The pans get 3 percent hotter each day. By day 10 it is 2.5 and 5 seconds. A pancake has two sides, so count on six to seven seconds from pouring to plate at the beginning.</p>
<p>Three pans going all the time give you about one pancake every two seconds. You will rarely need more. When orders pile up, the cause is usually an empty pan ten seconds earlier.</p>
<h2>What an order is worth</h2>
<p>Two orders, both served with half of the patience left:</p>
<ul><li>One pancake with syrup: 10 for the order, 5 for the pancake, 5 for the topping and 5 for speed. That makes 25 coins.</li><li>Three pancakes with berries and cream: 10, 15, 10 and 5. That makes 40 coins.</li></ul>
<p>The tall stack takes three times the batter for only 15 coins more. On the first day, four or five orders reach the goal.</p>
<h3>Order of work for a full deck</h3>
<ol><li>Pour into every empty pan.</li><li>Look for the shortest patience bar and build that plate.</li><li>Flip or lift on the way back.</li><li>Serve, then look at the pans before you look at the guests.</li></ol>` },

  'ribbon-boutique': {
    shot: ['A cat in a purple gown and crown holding a star wand, dressed for magic school', 'Jun starts magic school and hopes for purple. Gown, crown, wand and slippers all count as magic, so this is worth five hearts.'],
    html: `<h2>Which pieces belong to which style</h2>
<p>Every piece belongs to one or two styles, and that is what a guest looks at. This is the full list.</p>
${table(['Style', 'Outfit', 'Hat', 'Face', 'Extra', 'Shoes'], [['Sunny', 'Tee and shorts, Dungarees', 'Sun hat, Cap', 'Sunglasses, Flower', '–', 'Trainers'], ['Sporty', 'Tee and shorts, Track suit', 'Cap', 'Sunglasses, Sweat band', 'Medal', 'Trainers'], ['Fancy', 'Party dress, Royal gown', 'Crown, Big bow', 'Star cheeks', 'Pearls', 'Bow slippers'], ['Cozy', 'Knit sweater', 'Woolly hat', 'Round glasses', 'Scarf', 'Fluffy boots'], ['Magic', 'Star cape suit, Royal gown', 'Crown, Witch hat', 'Star cheeks', 'Star wand', 'Bow slippers'], ['Rainy', 'Rain coat', 'Rain hat', '–', 'Umbrella', 'Rain boots'], ['Garden', 'Dungarees', 'Sun hat, Big bow', 'Round glasses, Flower', 'Flower basket', 'Rain boots']], 'Clothes by style')}
<h2>From one heart to five</h2>
<p>Follow Jun in the picture, who wants something magic and purple.</p>
<ol><li>The gown is magic, and so are the crown and the wand. Three matching pieces with the right outfit give three hearts.</li><li>The gown is purple. That is the fourth heart, and one purple piece is enough.</li><li>With the slippers she wears four pieces, so the look is complete. That is the fifth.</li></ol>
<p>Had the outfit been a rain coat, the same crown, wand and slippers would have earned one heart less. Color on a face piece does not count, so put the wanted color on something larger.</p>
<h3>If you want to play with taste as well</h3>
<p>Three pieces have to match and the fourth can be anything. That leaves you one free choice in every look. A medal over a party dress, a flower basket at the team final: it still scores five, and it makes the guest yours. In free play there are no hearts at all, only the four animals, six fur colors and the whole wardrobe.</p>` },

  'crayon-cove': {
    shot: ['A purple dinosaur picture almost finished, with a palette of crayons and eight small pictures', 'The happy dino, almost done. The last five crayons in the palette are white, three patterns and a rainbow.'],
    html: `<h2>Eight pictures, from easy to busy</h2>
<p>The number of areas gives you an idea of how long a picture will take. For a small child, start at the top of this list.</p>
${table(['Picture', 'Areas to fill', 'Something to try'], [['Reef fish', '16', 'Stripes on the body, plain fins'], ['Happy dino', '17', 'Dots on the legs'], ['Ice cream boat', '18', 'A different flavor for each scoop'], ['Hill cottage', '19', 'A yellow window for an evening scene'], ['Star rocket', '20', 'A dark sky makes the stars shine'], ['Sand castle', '20', 'Three shades of yellow and brown for the sand'], ['Big butterfly', '21', 'The same colors on both wings'], ['Garden cat', '22', 'Orange, gray or a rainbow cat']], 'The coloring book')}
<h2>Three small lessons in color</h2>
<ul><li><b>Neighbors matter.</b> Orange beside blue looks brighter than orange beside red. The butterfly is a good place to see this, because its two wings let you test one pair on each side.</li><li><b>Light comes from one side.</b> Use a pale yellow on one half of the rocket or the castle and a stronger one on the other. The picture looks round at once.</li><li><b>Leave some white.</b> White is a crayon too. An area counts as filled only when you tap it with white, so clouds and teeth can be finished as well.</li></ul>
<h2>Printing and sharing</h2>
<p>Save picture makes an image of 1,500 by 1,100 pixels. That is large enough for a sharp print on half a sheet of paper, or for a card if you fold the sheet once. The picture is made on your own device and is not sent to us.</p>
<h3>Games to play with one picture</h3>
<p>Let everyone name a color without looking, and use them in that order. Or color the garden cat twice, once as it might look in real life and once as it might look in a dream, and compare the two pictures.</p>` },

  'number-nest': {
    shot: ['A hen asking 1 times 10 above a nest with four numbered eggs, one of them tipped over', 'The first egg was wrong and has tipped over. One more try is left before the hen shows the answer.'],
    html: `<h2>What each level asks</h2>
${table(['Level', 'Adding', 'Subtracting', 'Multiplying and dividing'], [['1', 'Up to 5 + 5', 'From 6 or less', 'Up to 3 × 10'], ['2', 'Up to 10 + 10', 'From 10 or less', 'Up to 5 × 10'], ['3', 'Up to 15 + 15', 'From 18 or less', 'Up to 6 × 10'], ['4', 'Up to 20 + 20', 'From 25 or less', 'Up to 8 × 10'], ['5', 'Up to 40 + 40', 'From 50 or less', 'Up to 10 × 10'], ['6', 'Up to 70 + 70', 'From 90 or less', 'Up to 12 × 10'], ['7', 'Up to 100 + 100', 'From 120 or less', 'Up to 12 × 12'], ['8', 'Up to 300 + 300', 'From 400 or less', 'Up to 15 × 12']], 'Largest numbers by level')}
<p>Each kind of sum has its own level. A child can be at level 6 in adding and level 2 in dividing, and the mix uses the right level for each.</p>
<h2>Where the wrong answers come from</h2>
<p>The other three eggs are not random. They are picked from typical slips: one or two too many, ten too many or too few, and for multiplying, one row of the table too far. An egg that is off by exactly ten usually means a forgotten carry. An egg that is off by the first number means that the table was counted one step too short or too long.</p>
<p>So a wrong choice tells you something. If the same kind of slip comes back, that is the thing to practice, not the whole table.</p>
<h2>A ten minute plan for home</h2>
<ol><li>One round of the kind that already goes well, to warm up.</li><li>Two rounds of the kind that needs work. The sums that went wrong come back after two others, and that small distance is what helps them stick.</li><li>One round of the mix. Choosing the right method is a skill of its own.</li></ol>
<p>If someone is stuck, ask how they started and not what the answer is. “I took ten and then went back one” is worth more than a quick 47.</p>` },

  'penguin-puck': {
    shot: ['An air hockey table on ice with a blue penguin at the top, a red one at the bottom and the puck between them', 'The first puck lies on your side of the line. Take a second to line it up, because nobody can touch it but you.'],
    html: `<h2>Meet the three computer players</h2>
<p>The levels differ in how fast the blue penguin moves and how steady its hand is. To compare them, we left the red penguin alone in front of its goal and timed how long it took each level to score.</p>
${table(['Level', 'Speed of the blue penguin', 'Wobble', 'First goal against a still penguin'], [['Easy', '250', 'Large', '13 seconds'], ['Medium', '380', 'Small', '11 seconds'], ['Hard', '560', 'Almost none', '9 seconds']], 'Middle time from sixty tries')}
<p>If you steer with the keys, your penguin moves at 430. You are faster than the first two and slower than the third. With a mouse or a finger you can move much faster than any of them. Against the hard level, that is the way to play.</p>
<h2>How the puck behaves</h2>
<ul><li>It loses about a quarter of its speed every second on open ice, and 8 percent at each wall. A shot off one side arrives almost as fast as a straight one.</li><li>It has a top speed. Swinging harder than that adds nothing, but it does take you further out of position.</li><li>The goal is about a third as wide as the table. A shot from the side has much less of it to aim at, so bring the puck toward the middle first.</li></ul>
<h2>Two shots to practice</h2>
<p><b>The bank shot.</b> From the middle, send the puck to the side wall at about the level of the center line on the other half. It comes back toward the goal. Aim a little higher or lower until you have found the point that works.</p>
<p><b>The pause.</b> Stop the puck, wait for the blue penguin to settle, then hit it to the side it has just left. The computer always follows the puck, so it leans the way you lead it.</p>
<h3>Playing on one phone</h3>
<p>Put the phone flat between you, with the short sides toward the players. Each finger controls the penguin in the half where it first touched, so you can both move at once. Agree before you start whether own goals count. In our game they do.</p>` },

  'sleigh-bell-drop': {
    shot: ['A sleigh over snowy houses with a delivery of 20 points at a chimney behind it', 'A present has just gone down a chimney. It was dropped before the sleigh reached the roof.'],
    html: `<h2>How far ahead to let go</h2>
<p>A present keeps a little more than half of the sleigh’s speed while it falls. This table shows how far in front of you the chimney should be at the moment you drop, for a house of ordinary height.</p>
${table(['You fly', 'At the start', 'After about 30 seconds', 'At top speed'], [['High', 'Under half a sleigh', 'Four fifths of a sleigh', 'Over one sleigh'], ['In the middle', 'A quarter', 'Half', 'Four fifths'], ['Low', 'Right below you', 'A little ahead', 'Under a third']], 'Distance to the chimney, in sleigh lengths')}
<p>Down low, the distance hardly changes as the night goes on. That is why flying low is so useful late in the game: you can keep the same feeling for a drop, while high up you have to learn it again every half minute.</p>
<h2>One night, minute by minute</h2>
<ul><li><b>First 30 seconds.</b> The sleigh speeds up by half. Use the time to build a run on plain houses.</li><li><b>After one minute.</b> You are at top speed, twice as fast as at the start. It does not get faster than that.</li><li><b>All the while,</b> chimneys get narrower, houses taller and clouds and owls more frequent. Homes with a star go from about one in three to nearly half.</li></ul>
<h2>What a run is worth</h2>
<p>The bonus grows by 10 with every third delivery in a row. The fifteenth and every later one bring the full 50 on top. A plain home is then worth 70 points instead of 20, and a star home 90. A present that lands in the snow ends the run, even if it was meant for a plain home.</p>
<p>That changes what is sensible. With no run, try everything. With twelve in a row, let a doubtful plain chimney go by, because that costs nothing. Only homes with a star take a heart when you miss them.</p>
<h3>Hearts</h3>
<p>Stars in the sky are rare, about one in five of the things you meet up there, and they give 30 points as well. Go for one when you have lost a heart. When you have all four, a star on the far side of a storm cloud is not worth it.</p>` },

  'quiltberry-blocks': {
    shot: ['A quilt of patterned fabric pieces with two empty trays and an upright strip of four left to place', 'The end of a quilt. Only the upright strip of four is left, and although 24 squares are free, no column has four of them in a row.'],
    html: `<h2>Full does not mean full</h2>
<p>When does a quilt end? We finished 140 games by program and counted. A careless player had only 41 of the 64 squares covered at the end, and a tidy one 34. More than a third of the quilt was empty, but in the wrong shape.</p>
<p>That is the heart of this puzzle. You do not run out of space, you run out of <b>useful</b> space. Two empty corners of four squares each are worth less than one area of six.</p>
<h2>Tidy against careless</h2>
${table(['', 'Placed anywhere', 'Placed tidily'], [['Middle score', '82', '2,053'], ['Pieces placed', '17', '176'], ['Lines stitched', '2', '82'], ['Best game', '249', '14,456']], 'Two programs at the same quilt')}
<p>The tidy program followed two wishes for every piece: finish a line if you can, and leave as few edges as possible. An edge is any place where an empty square touches a filled one. Smooth outlines have few edges and ragged ones have many. You can judge that at a glance, without counting.</p>
<h2>How often does the big one come?</h2>
<p>The three by three square turns up about once in 39 pieces, or once in 13 trays. The single square is twice as rare. Pieces with four squares make up the largest group, and the average piece has just under four. Three pieces cover about 12 squares, so you want three lines from every two trays.</p>
<h3>A sum worth knowing</h3>
<p>You have a combo of two and can stitch one line now, for 10 times 3. Or you can wait one piece and stitch two lines together. Waiting breaks the combo, so the two lines pay 40. If you can take the one line now and the other with the next piece, you get 30 and then 40, which is 70. Small and steady beats big and late, as long as the chain holds.</p>` },

  'flamingo-hoops': {
    shot: ['A basketball above a hoop at sunset with a flamingo on each side', 'The ball at the top of its path. Every shot rises to the same height, so only the direction of your swipe decides.'],
    html: `<h2>How much can you be off?</h2>
<p>We shot 120 balls at each distance from the center of the rim. The rim reaches 50 units to each side.</p>
${table(['Off center by', 'Clean swish', 'In off the rim', 'Miss'], [['0 to 20', '100%', '–', '–'], ['25', '98%', '2%', '–'], ['30', '–', '100%', '–'], ['40', '–', '14%', '86%'], ['50', '–', '68%', '32%'], ['60 and more', '–', '–', '100%']], 'What happens to the ball')}
<p>The middle half of the hoop is a sure swish. Then comes a narrow band where the ball touches the rim and still drops. The line for 50 looks like a mistake, but it is not. A ball that comes straight down on the edge of the rim jumps up, and often it falls in on the second try. A ball that hits the inside of the rim at 40 is pushed out sideways.</p>
<h2>A minute has about 35 shots</h2>
<p>From one throw to the next takes 1.7 seconds, so a perfect minute has room for around 35 balls. Each swish gives a second back, though the clock never shows more than 60. That means a swish costs only seven tenths of a second in the end, and a player who never misses the middle could play for more than twice as long.</p>
<h2>Reading the moving hoop</h2>
<p>The hoop starts to slide after your fourth basket. With every basket it moves a little further, until it covers more than half of the picture after the twelfth. It also gets quicker. The ball needs 1.2 seconds to come down to the rim, so that is how far ahead you have to think.</p>
<ul><li>Near a turning point the hoop hardly moves for about half a second. That is when you want the ball to arrive.</li><li>After twelve baskets the hoop needs about 1.4 seconds from the middle to the side. So throw just after it has crossed the middle, and aim at the place where it will turn.</li><li>If your ball starts far on one side, wait for the hoop to come to you. A short shot is not more accurate, but it is easier to judge.</li></ul>
<h3>Streaks</h3>
<p>From the third basket in a row, a swish is worth four points, and from the fifteenth it is worth eight. One miss sends you back to three. With a long streak, it is fine to wait a whole second for the hoop.</p>` },

  'moo-beam': {
    shot: ['A flying saucer lifting a sheep and a golden cow in one beam above a farm at night', 'Two at once: a sheep and the golden cow in the same beam. The second one counts double, and the farmer is right below.'],
    html: `<h2>How long a lift takes</h2>
<p>We timed each animal from the lowest and the highest place the saucer can fly.</p>
${table(['Animal', 'From low down', 'From high up', 'Points'], [['Sheep', '0.8 s', '1.6 s', '6'], ['Pig', '0.9 s', '1.8 s', '8'], ['Cow', '1.0 s', '2.1 s', '10'], ['Golden cow', '1.1 s', '2.4 s', '40 and 4 seconds']], 'Seconds under the beam on the first night')}
<p>Flying low cuts every lift in half. The beam also gets slightly stronger each night, by 3 percent of its first strength, up to half as much again.</p>
<h2>The nights in numbers</h2>
${table(['Night', 'Animals', 'Seconds', 'Seconds for each', 'Farmers'], [['1', '10', '45', '4.5', '1'], ['2', '12', '44', '3.7', '1'], ['3', '14', '43', '3.1', '2'], ['5', '18', '41', '2.3', '3'], ['8', '24', '38', '1.6', '3'], ['12', '32', '34', '1.1', '3']], 'Time you have for one animal')}
<p>Around night 5 the sum stops working for single lifts, because you also need time to fly from one animal to the next. From there on you have to lift two or three at once. Golden cows help more than their points suggest, since four seconds is two animals’ worth of time.</p>
<h2>Making a chain</h2>
<p>An animal joins the chain if it arrives within 1.3 seconds of the last one. Three cows together bring 10, 20 and 30 points. Three cows one by one bring 30 in all. When two animals walk toward each other, hover over the place where they will meet and switch the beam on just before.</p>
<h3>The pumpkin</h3>
<p>A pumpkin takes just under a second to reach you, and it is thrown at the place where you will be if you go on as you are. If you hover, it comes straight at you. A small step to the side as soon as the farmer’s arm moves is enough, and the beam may stay on.</p>` },

  'sprinkle-street-cakes': {
    shot: ['A bakery counter with seven plates of cake slices and one more plate waiting below', 'Three flavors so far. The plate in the tray holds all three, so it shares something with every plate on the counter.'],
    html: `<h2>Think of plates as magnets</h2>
<p>Slices always move toward the plate where their flavor is already stronger. That one rule explains almost everything on the counter. A plate with three lemon slices will empty its neighbor of lemon. Two plates with one lemon slice each will settle it by looking at which of them holds fewer flavors.</p>
<h2>Does it pay to look around?</h2>
<p>Very much. One program put plates on any free place. In 100 games it sold between 5 and 34 cakes, usually about 21. The other looked at the neighbors first and preferred places beside the same flavor. In 60 games it never sold fewer than 68 cakes, and its middle game had 435. Some of its games were still going when we stopped them after 2,000 plates.</p>
<p>It did not plan ahead at all. Here is everything it thought about:</p>
<ul><li>A neighbor with the same flavor is good, and better still if the two together make six.</li><li>A neighbor without a common flavor is slightly bad.</li><li>An empty neighbor is slightly good, because it leaves room for later.</li></ul>
<h2>When new flavors arrive</h2>
${table(['Cakes sold', 'Flavors in the kitchen', 'Spatulas earned so far'], [['0', '3', '1 to begin with'], ['7', '4', '1'], ['8', '4', '2'], ['14', '5', '2'], ['16', '5', '3'], ['21 and more', '6', 'One more after every 8 cakes']], 'How the shop grows')}
<p>The hardest moment is around the twentieth cake. By then all six flavors are in play and the counter still holds plates from before. Try to have at least eight free places when you get there, and one spatula in reserve.</p>
<h3>Setting up a chain</h3>
<p>If a finished cake leaves its place, the plates around it do not move closer. A chain comes from plates that are nearly done and were only waiting for slices. Keep two plates with four or five slices of different flavors beside each other, then bring in a plate that holds both. The first cake pays 60 and the second 120.</p>` },

  'turnip-tanks': {
    shot: ['A mole and a bunny in small tanks on green hills with a turnip in the air between them', 'The bunny fires over the hill. The dots behind the turnip show its path, so you can compare it with your next shot.'],
    html: `<h2>A range table for gardeners</h2>
<p>The tanks stand between 400 and 500 units apart. This table shows how far a turnip flies over flat ground without wind.</p>
${table(['Power', '30 degrees', '45 degrees', '60 degrees', '75 degrees'], [['40', '217', '252', '218', '126'], ['50', '280', '323', '280', '161'], ['60', '349', '403', '349', '202'], ['70', '426', '492', '426', '246'], ['80', '511', '590', '512', '295'], ['100', '703', '813', '704', '407']], 'Distance of a shot')}
<p>At 45 degrees, a power between 60 and 70 reaches the other tank. For a high shot over a hill, take 60 degrees and about 70 to 80. If the other tank stands lower than you, use a little less.</p>
<h2>What the wind does</h2>
<p>The wind goes up to 8 in either direction. These numbers show how far it pushes a shot at full strength.</p>
${table(['Power', '30 degrees', '45 degrees', '60 degrees'], [['60', '38', '75', '112'], ['70', '46', '91', '136'], ['80', '54', '110', '163']], 'Drift with a wind of 8')}
<p>A steep shot at 60 degrees drifts three times as far as a flat one at 30. For a weaker wind, divide: a wind of 4 pushes half as far. If the arrow points toward your target, take off some power. About 9 points of power make up for a full wind at 45 degrees.</p>
<h2>Which vegetable when</h2>
<ul><li><b>Turnip.</b> Its blast reaches 34 units, so a near miss still hurts. You never run out.</li><li><b>Peas.</b> You have two helpings. Each fires five shots, slightly spread, with a small blast of 19 each. They are best against a tank out in the open.</li><li><b>Pumpkin.</b> You have only one. Its blast reaches 58 units and digs a deep hole. A tank that drops into it can lose more health from the fall.</li></ul>
<h3>Against the computer</h3>
<p>Its first shots are rough and it corrects itself after each one, on every level. That gives you two or three turns before it gets dangerous. Easy never uses peas or the pumpkin.</p>` },

  'owlwood-archery': {
    shot: ['An owl aiming a bow at a round target in a golden forest', 'No wind on the first target. The white dots show the first part of the path, and the red bar at the top shows the power.'],
    html: `<h2>How much an arrow drops</h2>
<p>The dots end long before the target, so it helps to know what happens after them. This is how far an arrow falls below a straight line by the time it gets there. The outer ring of the first target is 46 units from its center.</p>
${table(['Power', 'Near target', 'Middle distance', 'Far target'], [['40%', '45', '77', '119'], ['70%', '30', '51', '78'], ['100%', '21', '36', '55']], 'Drop of an arrow in units')}
<p>With a weak shot at a far target, the arrow drops by more than two and a half times the radius of the first target. At full power, that shrinks to a little over one. Wind follows the same pattern: at its strongest it moves a weak shot about 19 units and a full one about 9.</p>
<p>So pull back all the way, every time. Then there is only one thing left to learn, the angle. With full power, a target at the height of the bow needs almost no lift, and one near the top of the picture needs between 20 and 26 degrees.</p>
<h2>The order of targets</h2>
${table(['Target', 'Radius', 'What is new'], [['1', '46', 'Stands still'], ['4', '42', 'Begins to bob up and down'], ['5, 10, 15 and so on', '15', 'An apple, worth 25'], ['6', '40', 'Wind'], ['13, 16, 19 and so on', '30 and smaller', 'A swinging board in between'], ['19 and up', '23', 'As small as targets get']], 'What waits for you')}
<h2>Making eight arrows last</h2>
<p>A bullseye or an apple returns the arrow. If you hit the center half of the time, eight arrows are enough for about sixteen shots. Three in a row even leave you with one more than before. An outer ring gives points but costs an arrow, so a miss by one ring in the first round is not a small thing.</p>
<p>The apple is worth more than two bullseyes, and it is just a third as wide as the first target. Watch it go up and down once before you shoot. There is no clock, and patience is free.</p>` },

  'otter-canoe-canyon': {
    shot: ['An otter in a canoe on a blue river with a whirlpool ahead, a rock on the right and four fish', 'The whirlpool ahead begins to pull before you touch it. There is plenty of room on the left, and a fish as well.'],
    html: `<h2>The river gets faster, then stops</h2>
${table(['Time without a crash', 'Distance', 'Speed', 'What has changed'], [['15 s', '230 m', '17 m a second', 'Ducks can appear from 180 m'], ['30 s', '500 m', '20', 'First waterfall behind you, at 320 m'], ['45 s', '830 m', '24', 'Rows of four rocks from about 520 m'], ['60 s', '1,220 m', '28', 'The logs swing more quickly'], ['90 s', '2,200 m', '35', 'Top speed, and the canyon is as narrow as it gets']], 'Your trip in numbers')}
<p>The channel is about 300 units wide at first and a little over 200 at the end. If you can hold on until about 1,850 meters, you have met everything the river has. From then on your score grows by at least 35 points a second.</p>
<p>A crash slows you down by almost a third. That is not only bad. If the river has become too fast for you, the seconds after a crash are the calmest you will get, and nothing can hurt you in the first two.</p>
<h2>Fish pay better in schools</h2>
<p>The first four fish are worth 5 points each. The fifth starts a level of 10, the tenth 15, and from the fifteenth in a row every fish is worth 20. If one drifts past you, or you hit something, you are back at 5.</p>
<p>So a chain of 20 fish earns 265 points, while 20 single fish earn 100. Schools of five swim in a line and are the best way to build one. The three fish right behind a waterfall are nearly free, because they lie straight below the gap.</p>
<h2>How the current pulls</h2>
<ul><li><b>Whirlpools.</b> They pull from four times the distance at which they hurt you. You paddle more than twice as hard as the water pulls, even close to the middle, so steady steering always gets you out.</li><li><b>Logs.</b> They swing with the river, not with the clock, so they move faster when you do.</li><li><b>Waterfalls.</b> On the slide you fly over rocks, logs and whirlpools for three quarters of a second.</li></ul>
<h3>Banks count as rocks</h3>
<p>Touching the side of the river costs a heart, just like a rock. When you dodge, dodge toward the middle if there is room.</p>` },

  'beaver-ballpark': {
    shot: ['A beaver at bat with the ball on its way and two runners on base', 'Runners on first and third, and the ball is halfway. The white circle is the ring where bat and ball meet.'],
    html: `<h2>Timing decides everything</h2>
<p>We hit thousands of pitches with a known error, too early or too late. This is what came of them.</p>
${table(['You are off by', 'Result', 'Distance'], [['Up to 0.01 s', 'Always a home run', '123 to 154 m'], ['0.02 s', 'Home run or triple, about even', '109 to 125 m'], ['0.03 s', 'Triple or double', '96 to 112 m'], ['0.04 s', 'Double', '84 to 100 m'], ['0.05 s', 'Double or single', '73 to 89 m'], ['0.06 to 0.08 s', 'Single', '49 to 80 m'], ['0.10 s', 'Single, or foul one time in three', '39 to 55 m'], ['More than 0.12 s', 'Foul or a clean miss', '–']], 'From a perfect hit to a miss')}
<p>Early hits go to one side and late hits to the other, so the direction of the ball tells you what to change. If your balls keep flying to the same side, you are making the same mistake each time.</p>
<p>Anything shorter than 118 meters can still be an out. Under 62 meters that happens to about two balls in three, above that to a little less than half. A home run is the only hit that is always safe.</p>
<h2>How long you have</h2>
${table(['Pitch', 'Inning 1', 'Inning 3', 'Inning 5'], [['Fastball', '1.00 s', '0.85 s', '0.74 s'], ['Curveball', '–', '1.04 s', '0.91 s'], ['Slow ball', '1.51 s', '1.29 s', '1.13 s'], ['Floater', '–', '1.52 s', '1.33 s']], 'Seconds from the mound to the ring')}
<p>The first inning has two kinds of pitches, the second adds the curveball and the third the floater. In inning 5 a floater takes almost twice as long as a fastball. The usual mistake there is swinging far too early.</p>
<h2>When to press</h2>
<p>The bat meets the ball nine hundredths of a second after you press. That is why pressing at the perfect moment feels late. Watch the ball and press when it touches the edge of the ring, not when it sits in the middle.</p>
<h3>Take a walk now and then</h3>
<p>One pitch in five is too wide to hit. It is a ball if you leave it and a strike if you swing. You will not see four of them in every turn, but each one gives you a free look at the pitcher’s speed.</p>` }
};
