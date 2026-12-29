// Longer guides for the first fifteen games, the other 36 are in guides2.mjs. The numbers come from the game code itself, or from test runs of it in December 2026.
// Each entry: shot [alt text, caption] for src/shots/<slug>.jpg, and html that goes under "How to play".
export const table = (head, rows, cap) => `<div class="scroll" tabindex="0" role="region" aria-label="${cap}"><table><caption>${cap}</caption><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([a, ...r]) => `<tr><th scope="row">${a}</th>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

export const guides = {
  'sudoku-sprout': {
    shot: ['A half-finished medium sudoku with small pencil notes and plants on the number keys', 'A medium puzzle most of the way through. Choosing a 7 lights up every other 7, and the small numbers are notes.'],
    html: `<h2>What easy, medium and hard really mean</h2>
<p>The difficulty names can be vague on sudoku sites, so we measured ours. We let the game make 60 puzzles at each level and solved them with two simple techniques only. The first is the <b>last candidate</b>: a square where eight of the nine numbers are already ruled out. The second is the <b>last place</b>: a number that has only one possible square left in a row, column or box.</p>
${table(['Level', 'Starting numbers', 'Solved with last candidate only', 'Solved with both'], [['Easy', '41 to 42', '59 of 60', '60 of 60'], ['Medium', '33 to 34', '40 of 60', '58 of 60'], ['Hard', '26 to 30', '6 of 60', '40 of 60']], 'Sixty puzzles from each level')}
<p>So an easy puzzle never asks for more than careful checking. On medium you will want to look for last places too. On hard, about one puzzle in three needs a further step, such as spotting a pair of squares that share the same two candidates. That is where Notes earns its place.</p>
<h3>A routine for hard puzzles</h3>
<ol><li>Go through the numbers 1 to 9 and look for last places in the boxes. Do this twice, because the first round changes the second.</li><li>Only then turn on Notes, and fill them in for the box with the fewest gaps.</li><li>Look for two squares in one group with the same two notes. Remove those two numbers from the rest of the group.</li><li>Turn Notes off again and return to the first step.</li></ol>
<h3>Why there is a Check button as well as underlines</h3>
<p>The wavy underline only tells you that two equal numbers clash, which you could see for yourself. Check compares your numbers with the solution, so it gives something away. We kept them apart so that you decide how much help you want.</p>` },

  'solitaire-meadow': {
    shot: ['A solitaire deal in progress with three empty columns and four suit piles started', 'A deal that is going well. Three columns are empty, but each needs a king before it is any use.'],
    html: `<h2>Draw one or Draw three: how big is the difference?</h2>
<p>To find out, we let a small program play 150 deals of each kind. It did nothing clever. It always followed the move that the Hint button suggests, and drew a card when there was none.</p>
${table(['Deal', 'Wins from 150', 'Moves in a win'], [['Draw one', '42 (28%)', '107 to 144'], ['Draw three', '8 (5%)', '98 to 124']], 'Following every hint without thinking')}
<p>Two things follow from that. Draw three is far harder than it looks, because two cards out of three are locked behind another. And the hint is only a nudge: it finds a legal move, not the best one. A thoughtful player can beat those figures, mostly by saying no to moves that gain nothing.</p>
<h2>Moves worth refusing</h2>
<ul><li><b>Moving a run just because it fits.</b> If it does not turn over a card or free a column, it may only block a better move later.</li><li><b>Filling an empty column with the first king you see.</b> If you have a red and a black king to choose from, look at which queens are ready to go on them.</li><li><b>Sending cards home evenly by habit.</b> The four piles do not have to grow together, but a pile that runs far ahead takes away places for cards of the other color.</li></ul>
<h3>When to give up on a deal</h3>
<p>Go through the whole stock once without finding a move, and turn it over. If a second trip changes nothing, the deal is stuck as it stands. Use Undo to go back to your last real choice, since it reaches back up to 200 moves, or deal again.</p>` },

  'block-burrow': {
    shot: ['The Block Burrow board with groups of colored blocks around the edges and an open middle', 'After clearing several lines. The blocks sit at the edges, which leaves the middle open for large pieces.'],
    html: `<h2>Which pieces to expect</h2>
<p>Every new piece is picked at random from a list of 36, and each entry has the same chance. More than half of the entries have four squares, and the average piece has exactly four. Three pieces therefore add about twelve squares to a board of 64, so you need to clear about three lines in every two rounds to stay level.</p>
${table(['Squares in the piece', 'Entries out of 36', 'Notes'], [['1', '1', 'The only piece that fills a single hole'], ['2', '2', 'One lying, one standing'], ['3', '6', 'Two bars and four corners'], ['4', '20', 'Bars, squares, L, S and T shapes'], ['5', '4', 'Two long bars and two large corners'], ['6', '2', '2 by 3, lying or standing'], ['9', '1', 'The 3 by 3 block']], 'The full set of pieces')}
<h2>How much does planning help?</h2>
<p>A lot. We let one program place pieces anywhere they fit. In the middle game of 100 it scored 54 points and lasted 11 pieces. A second program looked at the board after each possible move and avoided holes. It never looked further ahead than the piece in hand, and in the middle game of 30 it scored 573 points with 56 pieces.</p>
<p>That second program followed three rules you can use as well: prefer a move that clears a line, never close off a single square, and keep at least one empty 3 by 3 area.</p>
<h3>A streak in numbers</h3>
<p>Say you clear one line on each of three turns in a row. The rewards are 10, 20 and 30 points. Clear two lines on the third turn instead and that turn alone pays 120. One turn without a clear puts the streak back to nothing, so it can be right to hold an easy clear for the next piece.</p>` },

  'color-pour-lab': {
    shot: ['Eight test tubes with layers of colored liquid, each color marked with its own symbol', 'Level 8 after seven pours. The symbols match the colors, so the level can be played without telling red from green.'],
    html: `<h2>How the levels grow</h2>
<p>A new color arrives on level 2, on level 4 and then on every third level until there are ten. You always have two empty tubes to start with, so the space stays the same while the mess gets bigger.</p>
${table(['Levels', 'Colors', 'Tubes'], [['1', '3', '5'], ['2 and 3', '4', '6'], ['4 to 6', '5', '7'], ['7 to 9', '6', '8'], ['10 to 12', '7', '9'], ['13 to 15', '8', '10'], ['16 to 18', '9', '11'], ['19 and up', '10', '12']], 'Colors and tubes by level')}
<h2>Level 1, one pour at a time</h2>
<p>Level 1 is the same for everybody, so here is a full solution. It takes ten pours, and a search of every position shows that nobody can do it in fewer.</p>
<ol><li>All three full tubes have red on top. Pour tubes 1, 2 and 3 into tube 4, one after another.</li><li>Pour the yellow from tube 2 into tube 3, where it lands on yellow.</li><li>Pour the blue from tube 1 into tube 2, on top of the blue there.</li><li>Pour the yellow from tube 3 into tube 1. Three yellow layers are now together.</li><li>Pour the last red from tube 3 into tube 4 and it is corked.</li><li>Pour the blue from tube 2 into tube 3, then the yellow from tube 1 into tube 2, then the last blue from tube 1 into tube 3.</li></ol>
<p>Tube 5 stays empty the whole time. That is the habit to take with you: tidy up with the space you already opened before you touch the spare tube.</p>
<h3>What the hint does behind the scenes</h3>
<p>The hint looks for a complete way to the end from where you are now, and shows its first pour. Press it again later and it keeps to the same route, so it will not send you in circles. If it says “Stuck: undo”, go back a few pours and ask again.</p>` },

  'tile-harbor': {
    shot: ['A stack of picture tiles over the sea with three tiles waiting on the dock', 'Level 6 with three berths in use. Two free map tiles match the one on the dock, so the next two picks are easy.'],
    html: `<h2>From 18 tiles to 84</h2>
<p>Each level adds six tiles until level 12. The number of different pictures grows as well, and that is what makes the dock feel smaller.</p>
${table(['Level', 'Tiles', 'Pictures', 'Layers'], [['1', '18', '5', '3'], ['2', '24', '6', '3'], ['3', '30', '7', '4'], ['5', '42', '9', '5'], ['8', '60', '12', '5'], ['10', '72', '14', '5'], ['12 and up', '84', '14', '5']], 'What each level contains')}
<h2>Why guessing stops working at level 2</h2>
<p>We let a program pick free tiles at random, 200 times per level, without using Undo or Shuffle. It cleared level 1 in 59 percent of its tries, level 2 in 6 percent and level 3 almost never.</p>
<p>Then we gave it an order of priorities. It cleared levels 1, 2, 3, 5 and 8 every single time, and level 12 in about 60 percent of its tries. These are the priorities, most important first:</p>
<ol><li>If two of a picture are on the dock and the third is free, take it.</li><li>If all the tiles you still need for a set are free now and there is room for them, take that set.</li><li>Otherwise add to a picture that is already on the dock.</li><li>If several tiles are equal, take the one that covers the most others.</li></ol>
<h3>When to spend a shuffle</h3>
<p>A shuffle moves pictures around but keeps the shape of the stack. It helps most when you hold two pairs and neither third tile is free. It helps least near the end, when only a few tiles are left and there is not much to mix.</p>` },

  'parking-pickle': {
    shot: ['A parking lot seen from above with eighteen cars and trucks, each with an arrow', 'Level 7 after three cars have left. The green pickle truck points up and has to wait for the white car above it.'],
    html: `<h2>The lots, measured</h2>
<p>These are the numbers for some of the lots. The last column is the interesting one. It shows how many cars can leave before you have moved anything.</p>
${table(['Lot', 'Grid', 'Cars', 'Free at the start'], [['1', '6 by 6', '9', '2'], ['3', '7 by 7', '13', '4'], ['6', '8 by 8', '19', '6'], ['9', '9 by 9', '25', '9'], ['12', '10 by 10', '31', '14'], ['14', '10 by 10', '34', '19']], 'Size and freedom of some lots')}
<p>Later lots are bigger, yet they offer more first moves. What gets harder is seeing them. On a 10 by 10 grid a lane can be nine squares long, and the car that blocks it may be parked sideways right at the end.</p>
<h2>Clear it in rounds</h2>
<p>Do not chase one car at a time. Look over the lot, send off everyone who is free, then look again. Lot 1 takes eight of these rounds even though it is small, because the cars there wait for each other in a long chain. Lot 14 has almost four times as many cars and takes only nine.</p>
<h3>Reading a jam</h3>
<ul><li>Two cars nose to nose on the same line would block each other for good. The game never builds that, so if you think you see it, check the arrows again.</li><li>Trucks fill three squares. They shut more lanes than cars do, so free a truck early when you can.</li><li>A bump costs you a heart but moves nothing. The lot after a bump is exactly the lot before it.</li></ul>` },

  'thistle-chess': {
    shot: ['A chess opening with a white knight selected and its legal squares marked', 'The knight on f3 is selected. Dots mark free squares and the red ring marks a pawn it can capture.'],
    html: `<h2>Know your opponent</h2>
<p>The three levels are the same program with a different amount of time and care.</p>
${table(['Level', 'Looks ahead', 'Thinking time', 'Carelessness'], [['Easy', '1 move, then captures', 'Up to 0.2 seconds', 'Can misjudge by more than a pawn'], ['Medium', '2 moves, then captures', 'Up to 0.4 seconds', 'Small'], ['Hard', 'Up to 6 moves, then captures', 'Up to 0.7 seconds', 'Almost none']], 'How the computer thinks. A move here is one turn by one side')}
<p>The steps between them are large. When we let the levels play each other, medium won all 20 of its games against easy, and hard won all 8 of its games against medium. If you win at one level most of the time, expect to lose at first on the next.</p>
<h2>What the computer wants</h2>
<p>It counts a pawn as 100, a knight as 320, a bishop as 330, a rook as 500 and a queen as 900. On top of that it gives small bonuses: for knights and bishops near the center, for a rook on the row where your pawns began, for pawns that move up, and for a king that has castled. It has no list of memorized openings, so it works out even its first move.</p>
<h2>How to beat the hard level</h2>
<ul><li><b>Do not try to out-calculate it in a messy position.</b> Short tactics are what it does best.</li><li><b>Make plans that need more than three moves of your own.</b> It cannot see that far. Slowly building up against one weak pawn works better than a quick attack.</li><li><b>Trade pieces when you are ahead.</b> With fewer pieces, an extra pawn is worth more, and turning it into a queen is a long plan.</li></ul>` },

  'garden-garrison': {
    shot: ['A garden path with peas, a frost flower, cacti and a melon shooting at beetles', 'Wave 7 on the green lawn. The plants stand between two stretches of path, so most of them can reach both.'],
    html: `<h2>The four plants side by side</h2>
${table(['Plant', 'Cost', 'Damage per hit', 'Seconds between shots', 'Damage per second'], [['Pea', '50', '10', '0.62', '16'], ['Frost', '70', '5', '1.1', '5, and slows'], ['Cactus', '110', '48', '1.7', '28'], ['Melon', '140', '26', '1.9', '14 to each beetle close by']], 'Plants at level one')}
<p>For its price, the pea does the most damage. The cactus comes close and has almost twice the reach, and it aims at the healthiest beetle instead of the first one. The melon only pays off when beetles walk close together, so it goes well with frost.</p>
<h2>Know the beetles</h2>
${table(['Beetle', 'First seen', 'Health', 'Speed', 'Pays'], [['Red', 'Wave 1', 'Normal', 'Normal', '6'], ['Yellow', 'Wave 3', 'Two thirds', 'Almost double', '7'], ['Purple', 'Wave 6', 'Almost three times', 'Slow', '14'], ['King', 'Every fifth wave', 'Thirteen times', 'Slowest', '90']], 'Compared with a red beetle in the same wave')}
<p>Health grows by 18.5 percent each wave. On the green lawn a red beetle has 24 points in wave 1, about 111 in wave 10 and about 604 in wave 20. The other two gardens add 12 and 24 percent to that. Your garden has to grow at the same pace, so coins that sit unused are coins wasted.</p>
<h2>The best squares</h2>
<p>We measured how much of the path a pea can reach from every free square. A typical square covers about three squares of path. The best ones cover more than seven, which makes the same plant worth more than twice as much. Count columns from the left and rows from the top:</p>
<ul><li><b>Green lawn:</b> column 8, row 4 for a pea, and column 6, row 4 for a cactus.</li><li><b>Dry terrace:</b> column 6, row 3 for a pea, and column 4, row 4 for a cactus.</li><li><b>Moon garden:</b> column 7, row 4 for a pea, and column 5, row 4 for a cactus.</li></ul>
<h3>New plant or bigger plant?</h3>
<p>Growing a pea once costs 80 and doubles its damage. A second pea costs 50 and does the same. So while good squares are free, buy new plants. Once they are taken, grow what stands on them, which also adds a tenth to the reach each time.</p>` },

  'bus-stop-shuffle': {
    shot: ['A purple bus at the stop, two red animals on the bench and a crowd on the square', 'Level 9 with two seats taken. A red bus is next, so the two on the bench will not wait long.'],
    html: `<h2>What changes from level to level</h2>
${table(['Level', 'Animals', 'Buses', 'Colors', 'Flower boxes'], [['1', '12', '4', '3', '0'], ['3', '18', '6', '3', '2'], ['5', '18', '6', '4', '2'], ['8', '27', '9', '5', '3'], ['12', '27', '9', '6', '3'], ['16', '30', '10', '7', '6']], 'The crowd on some levels')}
<p>Every level is the same for every player, so you can compare notes. Each one is made together with a solution, and on the levels we checked that solution never needs more than four of the five seats.</p>
<h2>Why “match the bus” is not enough</h2>
<p>The obvious plan is to tap an animal that matches the bus, and if there is none, one that matches the next bus. We tested that rule 100 times on several levels, picking at random when more than one animal qualified.</p>
<ul><li>On level 3 it worked 88 times.</li><li>On level 14 it worked 9 times, and on level 20 it worked 25 times.</li><li>On level 8 it did not work once.</li></ul>
<p>The rule fails because it never asks who is standing <em>behind</em> the animal you tap. Two animals of the right color are not equal if one of them opens the way to three more.</p>
<h2>A better order of questions</h2>
<ol><li>Which three animals will fill this bus, and can I reach all of them?</li><li>If not, who is in the way, and do they belong on one of the next three buses?</li><li>When two animals match, which one uncovers a color I need soon?</li><li>After this tap, how many seats are free? If the answer is one, look for another way first.</li></ol>` },

  'clover-checkers': {
    shot: ['A checkers board in the opening with green pieces below and plum pieces above', 'The opening against the medium level. Both sides still have most of their back row at home.'],
    html: `<h2>Three opponents</h2>
<p>All three play by the same rules and count pieces the same way. A king is worth about one and two thirds of an ordinary piece, and there is a small bonus for the center and for pieces that stay on the back row.</p>
<ul><li><b>Easy</b> looks at its own move and the captures that follow. It also adds a random amount to its judgment that can be nearly as large as a piece, so it overlooks things.</li><li><b>Medium</b> looks three turns ahead: its move, your answer and its reply.</li><li><b>Hard</b> looks seven turns ahead and always plays the captures through to the end.</li></ul>
<p>When the levels played each other, medium won 19 of 20 games against easy and drew one. Hard won 9 of 10 against medium and drew one. Those games lasted about fifty moves by each side.</p>
<h2>The trade that wins games</h2>
<p>Swapping one piece for one looks even, but it favors whoever is ahead. With 12 against 11 you have one piece more. With 3 against 2 you also have one more, and now it is enough to win. The computer knows this too: its score for a lead grows as the board empties. So swap when you are ahead and avoid swaps when you are behind.</p>
<h3>Using the forced capture</h3>
<p>Because a capture must be taken, you can decide where a plum piece will stand after its next turn. Look for a square that you could jump from two sides, then offer a piece so that plum has to land on it. Before you do, count every jump that follows, including the ones plum gets if your piece moves away from home.</p>
<h3>Finishing with kings</h3>
<p>Two kings against one is not automatically a win. The single king is safest in a double corner, the pair of squares at g1 and h2 or at a7 and b8, where it can step back and forth. Use the spare king to take away one of those squares, and remember that the game is drawn after forty quiet moves by each side.</p>` },

  'foghorn-fleet': {
    shot: ['A sea of fog squares with three flames in a row and a smaller map of your own ships below', 'Three hits in a row at the bottom. The list on the right shows that all five ships are still afloat.'],
    html: `<h2>How many shots should a win take?</h2>
<p>The five ships cover 17 of the 100 squares. We played 2,000 one-sided games with each of three ways of searching, to see how many shots it takes to find everything.</p>
${table(['Way of searching', 'Lucky game', 'Middle game', 'Unlucky game'], [['Shoot anywhere', '79', '87', '94'], ['Shoot anywhere, but finish every hit', '37', '50', '64'], ['The same on every second square', '36', '45', '52']], 'Shots needed. One game in ten was better than “lucky” and one in ten was worse than “unlucky”')}
<p>Finishing what you hit is by far the biggest step. The chess board pattern saves about five more shots, and it mainly protects you from very long games. The horn was not used in these tests, so you have one advantage left.</p>
<h2>How the other captain thinks</h2>
<ul><li><b>Easy</b> shoots at random. Even after a hit, it wanders off more than half of the time.</li><li><b>Medium</b> searches at random but always finishes a ship that it has found.</li><li><b>Hard</b> counts, for every square, how many ways the ships that are left could still lie across it. Then it picks the square with the most.</li></ul>
<p>The hard level therefore starts near the middle, where more positions overlap. If you play against it, press Move my ships until your small ones lie along the edges.</p>
<h3>Making the most of one horn</h3>
<p>An echo of zero clears nine squares for free. An echo of one or two is less clear, because it may be the end of a ship that lies mostly outside the block. Sound the horn late, when only the two-square dinghy is missing, and you can rule out a large area in one go.</p>` },

  'moonbeam-bowling': {
    shot: ['A bowling ball rolling up the lane toward the pins under a large moon', 'The ball rolls just to the right of the middle arrow. The score sheet is at the top.'],
    html: `<h2>Where to put the ball</h2>
<p>The five arrows on the lane are not just decoration. We rolled 150 straight balls from each of several starting places and counted the strikes.</p>
${table(['Where the ball starts', 'Average pins', 'Strikes'], [['On the middle arrow', '6.3', '0%'], ['A tenth of the way to the next arrow', '8.1', '9%'], ['A fifth of the way', '9.9', '96%'], ['A little more than a third', '9.5', '46%'], ['Halfway', '10', '97 to 100%'], ['Two thirds of the way', '7.8', '0%']], 'Straight balls, no curve')}
<p>There are two good spots, and both exist on the left and on the right. The one halfway between two arrows is the easier one to see, but it is only about an eighth of a ball wide. Between the good spots the ball often leaves a pin or two standing. So the whole game comes down to finding the same place ten times in a row.</p>
<h3>How to hit it every time</h3>
<p>Drag the ball until its center is midway between the middle arrow and the one beside it. Then swipe straight up. The swipe direction counts too, so a slanted swipe spoils a good position. If your swipes lean to one side, tap instead and stop the swinging arrow when it points straight ahead.</p>
<h2>Curve is for spares</h2>
<p>Curve looks good, but the best of the twelve curved balls we tried made a strike only a little more than half of the time. Its real use is a pin that hides behind another, or one near the gutter that you do not dare to aim at directly.</p>
<h3>Counting a strike</h3>
<p>Suppose you roll a strike, then 7 and 2. The strike is worth 10 plus 7 plus 2, which makes 19. The next frame adds 9, for a total of 28. Three strikes in a row make the first one worth 30, the most any frame can score.</p>` },

  'catnip-pinball': {
    shot: ['A purple pinball table with three cat bumpers, two pink flippers and the letters C A T', 'The whole table. The letters are at the top, the three fish on the right wall and the nap hole on the left.'],
    html: `<h2>What each target is worth</h2>
<p>The multiplier matters more than any single target. Compare the same shots on the first and the last step:</p>
${table(['Target', 'At x1', 'At x3', 'At x5'], [['Cat bumper', '50', '150', '250'], ['Every tenth cat bump', '500', '1,500', '2,500'], ['Nap hole', '500', '1,500', '2,500'], ['All three fish, with the bonus', '1,300', '3,900', '6,500']], 'Points at different multipliers')}
<p>One full set of fish at x5 takes you more than halfway to the extra ball at 10,000 points. The same set at x1 hardly moves the counter. So go for the letters first and the fish second.</p>
<h2>A plan for three balls</h2>
<ol><li><b>First ball: letters.</b> They light up as the ball rolls over them, in any order, and they stay lit when you lose a ball. Each full set adds one step.</li><li><b>Then the right wall.</b> The three fish hang just below the height of the lowest cat, and the left flipper is the one that sends the ball that way.</li><li><b>Keep the ball alive.</b> Losing it costs one step of the multiplier as well. At x5, a steady catch is worth more than a risky shot.</li></ol>
<h3>Small rules worth knowing</h3>
<ul><li>The launcher is at full power after a little more than one second.</li><li>The nap hole lets the ball roll over it for eight seconds after a nap, so you cannot score there again at once.</li><li>The tenth-bump bonus counts bumps on one ball. It starts again when that ball is lost.</li><li>A fourth nudge within four seconds locks both flippers for three seconds, and it switches off ball save too.</li></ul>` },

  'cactus-moto-trials': {
    shot: ['A gecko in a yellow helmet rides a red motorbike up a desert hill', 'The start of Lizard Leap. The bar at the top shows how much of the track is behind you.'],
    html: `<h2>The eight tracks</h2>
<p>Gold is the time for the best result. Within a quarter more than that, you still get “Great ride”. The pace column compares the gold time with the top speed of the bike, so a higher number means less room for mistakes.</p>
${table(['Track', 'Gaps to jump', 'Flags', 'Gold', 'Pace'], [['First Prickle', '0', '2', '26 s', '49%'], ['Rattle Road', '3', '2', '30 s', '48%'], ['Lizard Leap', '5', '2', '32 s', '54%'], ['Dusty Dip', '5', '2', '36 s', '46%'], ['Mesa Madness', '6', '3', '46 s', '42%'], ['Tumbleweed Run', '6', '3', '48 s', '44%'], ['Canyon Kicks', '11', '3', '46 s', '60%'], ['The Big Thorn', '13', '3', '62 s', '45%']], 'All tracks in order')}
<p>The hardest gold is not on the last track. Canyon Kicks asks for the fastest average ride of all, while The Big Thorn simply asks you to survive thirteen gaps. If you are short of time on Canyon Kicks, look for flips.</p>
<h2>Is a flip worth it?</h2>
<p>A flip takes one second off and a fall adds two. So a flip only helps if you land it at least two times out of three. At one in two you are losing time. Practice on First Prickle, where there are three flat-topped ramps and no gap to fall into.</p>
<h2>Three kinds of ground</h2>
<ul><li><b>Washboard.</b> Three small bumps close together. Lean back a little so that the front wheel skips over them.</li><li><b>Flat-topped ramp.</b> Behind the flat top there is a slope down. Tilt the nose down to match it and you keep your speed.</li><li><b>Gap.</b> The ramp gets steeper toward the end and throws the nose up. Lean forward in the air to bring it down again.</li></ul>
<p>The wide gaps are the ones with the taller ramp. They need speed from the ground before them, so keep the gas down after the previous landing.</p>` },

  'ember-caves': {
    shot: ['A mouse with a lantern in a dark cave, with a slime, a bat and a glowing ember close by', 'The second cave. The bar at the top left is the oil, and the ember to the right glows through the dark.'],
    html: `<h2>What waits in each cave</h2>
<p>The passages are new every time, but the size and the contents follow a pattern.</p>
${table(['Cave', 'Size in squares', 'Embers', 'Oil jars', 'Creatures', 'Light from a full lantern'], [['1', '15 by 15', '3', '3', '4', '62 seconds'], ['2', '17 by 17', '4', '4', '5', '57 seconds'], ['3', '19 by 19', '5', '5', '7', '54 seconds'], ['4', '21 by 21', '6', '6', '8', '51 seconds'], ['5', '23 by 23', '6', '7', '10', '48 seconds'], ['7 and up', '27 by 27', '6', '9 or more', 'About 13 or more', '43 seconds or less']], 'How the caves grow')}
<p>From cave 4 on you never need more than six embers, and from cave 7 on the cave stops growing. What keeps rising is the number of creatures and how fast the oil burns.</p>
<h2>Planning your oil</h2>
<ul><li>A jar fills 45 percent of the lantern and never more than the top. Picking one up at 80 percent wastes more than half of it.</li><li>A spark costs 4 percent. In the first cave that is about two and a half seconds of light, so stopping a slime with two sparks costs five.</li><li>With less than 6 percent left you cannot throw sparks at all.</li><li>An empty lantern is not the end. You lose one heart for every twelve seconds in the dark, which is often enough to reach the next jar.</li></ul>
<h2>Fight or run?</h2>
<p>You are faster than everything in the early caves. In cave 1 a slime chases at about half of your speed and a bat at a little more than half. Slimes notice you when you are about four squares away and follow the passages. Bats notice you slightly later but fly straight through walls.</p>
<p>That suggests a simple rule. Walk away from slimes, because corners slow them down. Spend your sparks on bats, because one spark is enough and walls will not help you. Each creature also pays 40 points, which makes sparks a fair trade when your lantern is full.</p>` },
};
