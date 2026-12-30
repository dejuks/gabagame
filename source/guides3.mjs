// Longer guides for games 52 and 53. All numbers come from test runs of the game code on 30 December 2026.
import { table } from './guides.mjs';

export const guides3 = {
  'floodlight-football': {
    shot: ['The goalkeeper in yellow dives in front of the goal with the ball just above the gloves', 'The goalkeeper is already in the air. The yellow ring marks the player you control, and the small map shows everyone else.'],
    html: `<h2>Where should you shoot from?</h2>
<p>We put one striker in front of the medium goalkeeper, with nobody else near, and let him shoot at half power from four distances: 300 times just beside the middle and 300 times at a corner.</p>
${table(['Distance', 'Just beside the middle', 'At a corner'], [['8 m', '16 of 100 go in', '90 of 100'], ['12 m', '7', '30'], ['16 m', '4', '6'], ['20 m', '5', '3']], 'Goals from 100 shots, rounded')}
<p>The lesson is simple: up close, a corner is worth far more than a kick down the middle, and going from 12 meters to 8 triples your chances. From 16 meters or more the goalkeeper has time to get there, so pass once more instead.</p>
<h2>How much power?</h2>
<p>From 14 meters we aimed at a corner and changed only the power.</p>
${table(['Power bar', 'Goals', 'Saved', 'Wide or over'], [['20%', '3', '92', '5'], ['40%', '6', '83', '11'], ['60%', '16', '66', '19'], ['80%', '34', '49', '17'], ['90%', '44', '40', '16'], ['Full', '33', '32', '35']], 'Results of 100 shots, rounded')}
<p>The best place to let go is near the end of the bar, but not at it. Past 80 percent the ball starts to climb, and at full power one shot in three misses the goal.</p>
<h2>Penalties</h2>
<p>The goalkeeper picks a side early, and half of the time he guesses wrong. At half power, 53 of 100 penalties went in when we aimed less than halfway to the post, and 68 when we aimed close to it. Aiming exactly at the post dropped that to 57. Leave a little room.</p>
<h2>What the players are doing</h2>
<p>Nothing here is a filmed clip. Each player is a figure with fourteen joints, and the knees, hips and ankles follow the curves of a real stride. A walk becomes a run as the speed goes up, the longest stride, which is two steps, covers about four meters, and players lean into a turn or a stop. That is useful to know in a match: a player at full speed needs a moment to turn, so change direction when one comes running at you.</p>`
  },
  'lamplight-pool': {
    shot: ['View along the cue at the white ball, with four balls close by and the others near the far cushion', 'The view along the cue after a break. The line points at the ball that the white will touch first.'],
    html: `<h2>How exact do you have to be?</h2>
<p>We placed a ball one meter from a corner pocket and the white 60 centimeters behind it. Then we turned the cue in steps of a fiftieth of a degree and noted where the ball stopped going in.</p>
${table(['Angle of the shot', 'Room for error'], [['Straight', '0.62 degrees'], ['15 degrees', '0.48 degrees'], ['30 degrees', '0.42 degrees'], ['45 degrees', '0.34 degrees'], ['60 degrees', '0.20 degrees'], ['70 degrees', 'did not go in']], 'How far you can turn the cue and still pot the ball')}
<p>Hold Shift with the left or right arrow for these small steps. From about 30 degrees on, aim a touch thinner than the line suggests. The two balls rub against each other, and that drags the object ball slightly forward. Players call this throw.</p>
<h2>Where does the white go?</h2>
<p>In this test the white hit another ball dead straight from 60 centimeters away. The numbers show how far it rolled on after the hit. A minus means that it came back.</p>
${table(['Power bar', 'Dot at the bottom', 'Center', 'Dot at the top'], [['33%', '10 cm', '40 cm', '91 cm'], ['47%', '−101 cm', '44 cm', 'to the cushion'], ['59%', 'back to the cushion', '22 cm', 'to the cushion']], 'Path of the white after a straight hit')}
<p>Look at the first row. A soft shot with low spin does not come back at all, because the cloth has used up the spin before the balls meet. If you want the white to return, you need some speed or a short distance.</p>
<h2>The break</h2>
<p>We broke 400 racks at each setting, with the white in its usual place.</p>
${table(['Power bar', 'Something goes down', 'White goes down'], [['60%', '1 in 100', 'never'], ['80%', '20 in 100', '1 in 100'], ['Full', '57 in 100', '10 in 100']], 'Results of 100 breaks, rounded')}
<p>So this is the one shot where all the power makes sense. A full break sends the white off at 10.5 meters per second.</p>
<h2>How good is the computer?</h2>
<p>In 24 test frames on each level, the easy player put a ball down with 40 of 100 shots, the medium one with 58 and the hard one with 77. On hard it also tries several speeds and spins, to leave itself a good next ball.</p>
<h2>What is under the cloth</h2>
<p>The values come from measurements of real tables. The balls are 57.15 millimeters wide and lose about five percent of their speed when they meet. Sliding friction on the cloth is 0.2 and rolling resistance is 0.01. With them, a rolling white that hits half a ball leaves at 34 degrees, which is what good players expect on a real table.</p>`
  }
};
