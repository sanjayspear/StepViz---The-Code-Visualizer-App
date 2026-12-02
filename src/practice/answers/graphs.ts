// Worked answers (P3) for graphs. The code of each language comes from ./code/graphs.ts (generated from
// the reference solutions); these are the explanations and the key-line comments. Each answer is checked
// against the question's tests in tests/practice-answers.spec.ts. Python, JavaScript, TypeScript and
// Java only (owner, 2026-12-02): C++ shows no worked answer for this topic.
import type { CodeLanguage } from '../../examples';
import type { WorkedAnswer } from './types';

const LANGUAGES: CodeLanguage[] = ['python', 'javascript', 'typescript', 'java'];

const ANSWERS: WorkedAnswer[] = [
  {
    id: 261,
    idea: 'An adjacency list keeps, for each node, the list of its neighbours. An adjacency matrix is an n × n table with a 1 wherever two nodes are joined. The edges go both ways, so each edge is written twice. Like a phone book of who knows whom, versus a big table with a tick wherever two people know each other.',
    steps: ['List: start with n empty lists.', 'For each edge [a, b], add b to a\'s list and a to b\'s list; then sort each list.', 'Matrix: start with n rows of n zeros.', 'For each edge [a, b], set m[a][b] and m[b][a] to 1.'],
    keyLines: [
      { match: 'adj\\[b\\].append\\(a\\)|adj\\[b\\].push\\(a\\)|adj.get\\(e\\[1\\]\\).add\\(e\\[0\\]\\)', say: 'the edge goes both ways' },
      { match: 'm\\[b\\]\\[a\\] = 1|m\\[e\\[1\\]\\]\\[e\\[0\\]\\] = 1', say: 'the table is the same seen from either node' },
    ],
    traps: ['Write each edge both ways.', 'A node with no edges still gets an empty list and a row of zeros.'],
    speed: 'O(n + e) for the list and O(n²) for the matrix, for n nodes and e edges (plus sorting the lists).',
  },
  {
    id: 262,
    idea: 'Visit the start, then everything one edge away, then everything two edges away, and so on. A queue keeps the nodes waiting in the order they were found, and a "seen" mark stops a node being added twice. Like ripples spreading out on a pond.',
    steps: ['Mark the start as seen and put it in the queue.', 'While the queue is not empty, take the front node and write it down.', 'Add each of its neighbours that is not seen yet to the back of the queue, marking it seen.'],
    keyLines: [
      { match: 'node = q.popleft\\(\\)|node = queue.shift\\(\\)|int node = q.poll\\(\\)', say: 'the node that has waited longest comes next' },
      { match: 'seen.add\\(nb\\)|seen\\[nb\\] = true', say: 'mark it when it joins the queue, so it is never added twice' },
    ],
    traps: ['Mark a node as seen when it joins the queue, not when it leaves it.', 'Neighbours are visited in the order they are listed.'],
    speed: 'O(n + e) time for n nodes and e edges.',
  },
  {
    id: 263,
    idea: 'From a node, go to its first neighbour not seen yet and carry on from there as far as you can; only when a node has no new neighbours, come back and try the next one. Recursion does the coming back. Like exploring a cave: follow one tunnel to its very end before coming back to try the next one.',
    steps: ['visit(node): mark it seen and write it down.', 'For each neighbour, in order: if it is not seen yet, visit it (calling yourself).', 'Start with visit(start).'],
    keyLines: [{ match: 'if nb not in seen:|if \\(!seen.has\\(nb\\)\\) visit|if \\(!seen\\[nb\\]\\) visit', say: 'go all the way down this neighbour before trying the next' }],
    traps: ['Mark a node before visiting its neighbours, or a loop never ends.', 'The order depends on the order of the neighbour lists.'],
    speed: 'O(n + e) time for n nodes and e edges.',
  },
  {
    id: 264,
    idea: 'Go through every cell. Each time you find land you have not visited, that is a new island: count it, then visit all of its land (up, down, left, right) so none of it is counted again. Like colouring in a map: each time you need a new colour, you have found a new island.',
    steps: ['Go through every cell, row by row.', 'At land not seen yet: add 1 to the count.', 'Visit the whole island from there (a stack or recursion), marking each land cell as seen.', 'Return the count.'],
    keyLines: [
      { match: 'count \\+= 1|count\\+\\+', say: 'new land not seen yet: a new island', langs: ['python', 'java'] },
      { match: 'sizes.push\\(size\\)', say: 'one more island, with its size', langs: ['javascript'] },
      { match: '\\(a \\+ 1, b\\), \\(a - 1, b\\)|\\[a \\+ 1, b\\], \\[a - 1, b\\]|return 1 \\+ fill', say: 'the four cells next to this one: down, up, right, left' },
    ],
    traps: ['Cells that only touch at a corner are not joined.', 'Check the edges of the grid before looking at a neighbour.'],
    speed: 'O(rows × cols) time: each cell is visited a few times at most.',
    notes: { javascript: 'islandSizes(grid) gives the size of every island; Q265 uses the same helper.', java: 'fill(...) marks a whole island and returns its size (0 for water or a cell already seen); Q265 uses the same helper.' },
  },
  {
    id: 265,
    idea: 'The same as counting islands, but the visit counts the cells it marks. Keep the biggest island size seen. Like measuring every field on a farm map by counting its squares.',
    steps: ['Go through every cell.', 'At land not seen yet, visit the whole island and count its cells.', 'Keep the biggest count.', 'Return it (0 when there is no land).'],
    keyLines: [
      { match: 'best = max\\(best, size\\)|best = Math.max\\(best, fill', say: 'keep the biggest island so far', langs: ['python', 'java'] },
      { match: 'Math.max\\(0, ...islandSizes', say: 'the biggest island, or 0 when there is none', langs: ['javascript'] },
    ],
    traps: ['A grid with no land gives 0.', 'Corner-touching cells are separate islands.'],
    speed: 'O(rows × cols) time.',
  },
  {
    id: 266,
    idea: 'Keep a map from each original node to its copy. The first time you meet a node, make its copy and put it in the map before copying its neighbours; next time, the map hands back the same copy. Like copying a friendship map: every person is drawn once, then every line between them.',
    steps: ['An empty graph gives nothing.', 'copy(n): if n already has a copy, return it.', 'Otherwise make a new node with n\'s value and store it in the map.', 'Fill its neighbours with copy(...) of each neighbour, and return it.'],
    keyLines: [
      { match: 'copies\\[n\\] = c|copies.set\\(n, c\\)|copies.put\\(n.val, c\\)', say: 'store the copy first, so a loop back to n finds it' },
    ],
    traps: ['Store the copy before copying the neighbours, or a loop makes copies forever.', 'The copy must use new nodes only.'],
    speed: 'O(n + e) time and O(n) extra space for the map.',
    notes: { java: 'The map is keyed by each node\'s value (the values are all different here), since StepViz can\'t run maps with node keys in Java yet.' },
  },
  {
    id: 267,
    idea: 'Union-find keeps nodes in groups that can reach each other. For each edge, find both ends\' groups: if they are already the same group, this edge closes a loop; otherwise join the two groups. Like building a road between two towns that can already reach each other: you have made a loop.',
    steps: ['Give every node its own group (parent = itself).', 'find(x) follows parents up to the group\'s leader.', 'For each edge: if both ends have the same leader, return true.', 'Otherwise join the groups by making one leader point to the other; at the end, return false.'],
    keyLines: [
      { match: 'if ra == rb:|if \\(ra === rb\\) return true|if \\(a == b\\) return true', say: 'already connected: this edge closes a loop' },
      { match: 'parent\\[x\\] = parent\\[parent\\[x\\]\\]', say: 'shortcut: point to the grandparent, so later searches are quicker' },
    ],
    traps: ['A graph with no edges has no cycle.', 'Undirected edges: [0, 1] alone is not a loop.'],
    speed: 'O(e) time for e edges, near enough: with the shortcut, find is almost O(1).',
  },
  {
    id: 268,
    idea: 'With one-way edges, reaching an already visited node is not always a loop: it might have been finished on another path. Give every node one of three states: not visited, on the current path, finished. Reaching a node that is on the current path means you went round in a circle. Like following one-way streets with chalk: if you meet your own chalk from this trip, you went round in a circle.',
    steps: ['Build each node\'s list of outgoing edges.', 'visit(u): mark u "on the path".', 'For each next node: on the path means a loop; not visited means visit it.', 'Mark u "finished"; try every node not visited yet as a start.'],
    keyLines: [
      { match: 'if state\\[v\\] == 1|if \\(state\\[v\\] === 1\\)|if \\(state\\[v\\] == 1\\)', say: 'v is on the path we are walking: a loop' },
      { match: 'state\\[u\\] = 2', say: 'everything after u is checked: no loop through u' },
    ],
    traps: ['Two paths into the same node are not a loop.', 'Start from every node: the graph can be in pieces.'],
    speed: 'O(n + e) time for n nodes and e edges.',
  },
  {
    id: 269,
    idea: 'Count, for each course, how many courses it still waits for. Courses that wait for none can be taken now. Taking one lowers the count of each course that needs it; any course whose count reaches 0 can be taken next. If you take every course this way, the answer is yes. Like getting dressed: socks before shoes, and you can only put on what nothing else is waiting for.',
    steps: ['For each [a, b]: course a waits for one more course, and b is needed by a.', 'Put every course that waits for none in a queue.', 'Take courses from the queue; each one lowers the count of the courses that need it, and those reaching 0 join the queue.', 'All courses can be finished when every one was taken.'],
    keyLines: [
      { match: 'if waits\\[d\\] == 0:|if \\(--waits\\[d\\] === 0\\)|if \\(waits\\[d\\] == 0\\) q.offer', say: 'd waits for nothing now: it can be taken' },
      { match: 'return taken == num_courses|length === numCourses;|size\\(\\) == numCourses', say: 'courses waiting for each other in a loop are never taken' },
    ],
    traps: ['[a, b] means b comes before a.', 'A course with no prerequisites can be taken at once.'],
    speed: 'O(n + p) time for n courses and p prerequisites.',
    notes: { javascript: 'courseOrder(...) gives the order the courses are taken in; Q270 uses the same helper.', java: 'order(...) gives the order the courses are taken in; Q270 uses the same helper.' },
  },
  {
    id: 270,
    idea: 'The same queue method as "can all courses be finished": the order the courses are taken in is the answer. If some courses are never taken, they wait for each other in a loop and no order exists. Like a recipe where you list the steps in an order that never uses something before it is ready.',
    steps: ['Count what each course waits for, and note who needs whom.', 'Start a queue with the courses that wait for none.', 'Take courses from the queue and write them down; release the courses waiting for them.', 'Return the list if it has every course, otherwise [].'],
    keyLines: [
      { match: 'order.append\\(c\\)|order.push\\(c\\)|out.add\\(c\\)', say: 'everything c needs is already in the list' },
      { match: 'return order if len|order.length === numCourses \\?|if \\(o.size\\(\\) != numCourses\\)', say: 'a course is missing: they wait for each other in a loop' },
    ],
    traps: ['Several orders can be right; the tests accept any of them.', 'A loop gives [].'],
    speed: 'O(n + p) time for n courses and p prerequisites.',
  },
  {
    id: 271,
    idea: 'All rotten oranges spread at the same time, so start a breadth-first search from all of them at once. Each round of the search is one minute: it rots the fresh oranges next to the rotten ones of the last round. At the end, a fresh orange that was never reached means -1. Like a rumour spreading from several people at once, one step further every minute.',
    steps: ['Collect every rotten orange and count the fresh ones.', 'While there are rotten oranges from the last round and fresh ones left: one minute passes.', 'Each rotten orange rots its fresh neighbours (up, down, left, right); they make the next round.', 'Return the minutes if no fresh orange is left, otherwise -1.'],
    keyLines: [
      { match: 'grid\\[x\\]\\[y\\] = 2', say: 'this fresh neighbour rots now and spreads next minute' },
      { match: 'minutes \\+= 1|minutes\\+\\+', say: 'one round of spreading is one minute' },
    ],
    traps: ['No fresh oranges at all: the answer is 0.', 'A fresh orange cut off by empty cells means -1.', 'Rot spreads only up, down, left and right.'],
    speed: 'O(rows × cols) time: each cell rots at most once.',
  },
  {
    id: 272,
    idea: 'A breadth-first search reaches cells in order of distance: all cells 1 step away, then 2 steps, and so on. So the first time it reaches the end, that distance is the shortest. Never step into a wall, off the grid, or onto a cell already reached. Like water flooding a maze from the entrance: it reaches each cell by the shortest way first.',
    steps: ['A start on a wall gives -1.', 'Put the start in a queue with distance 0 and mark it seen.', 'Take the front cell; if it is the end, return its distance.', 'Add its open neighbours not seen yet with distance + 1; if the queue runs out, return -1.'],
    keyLines: [
      { match: 'return d$|return d;$|return dist\\[a\\]\\[b\\]', say: 'the first time we reach the end is by the shortest way' },
    ],
    traps: ['The start can be the end: the answer is 0.', 'The end may be walled off: -1.', 'Mark a cell when it joins the queue, or it can be added many times.'],
    speed: 'O(rows × cols) time: each cell joins the queue at most once.',
    notes: { java: 'dist[x][y] holds each cell\'s distance, and -1 means "not reached yet", so it is also the seen mark.' },
  },
  {
    id: 273,
    idea: 'Start with every node in a group of its own (n groups). Each edge that joins two different groups merges them, leaving one group fewer. Whatever is left at the end is the number of separate pieces. Like counting the separate friend circles at a party.',
    steps: ['Give every node its own group, and set groups = n.', 'For each edge, find the leaders of both ends.', 'Different leaders: join the groups and take 1 off groups.', 'Return groups.'],
    keyLines: [{ match: 'groups -= 1|groups--', say: 'two groups became one' }],
    traps: ['A node with no edges is a piece on its own.', 'An edge inside a group changes nothing.'],
    speed: 'O(n + e) time for n nodes and e edges, near enough (find is almost O(1)).',
  },
  {
    id: 274,
    idea: 'Colour a node 0, then give each of its neighbours the other colour, and spread out from there. If two neighbours ever end up with the same colour, two colours are not enough. The graph can be in pieces, so start again from every node not coloured yet. Like seating guests at two tables so no two who argue sit at the same one.',
    steps: ['Go through every node; skip those already coloured.', 'Colour it 0 and spread out with a stack.', 'An uncoloured neighbour gets the other colour; a neighbour with the same colour means false.', 'If nothing clashes, return true.'],
    keyLines: [
      { match: 'colour\\[v\\] = 1 - colour\\[u\\]|colour.set\\(v, 1 - colour.get\\(u\\)!?\\)', say: 'a neighbour gets the other colour' },
      { match: 'elif colour\\[v\\] == colour\\[u\\]|else if \\(colour.get\\(v\\) === colour.get\\(u\\)\\)|else if \\(colour\\[v\\] == colour\\[u\\]\\)', say: 'two neighbours with the same colour: it can\'t be done' },
    ],
    traps: ['The graph can be in several pieces: check every one.', 'A loop with an odd number of nodes can\'t be coloured with two colours.'],
    speed: 'O(n + e) time for n nodes and e edges.',
  },
  {
    id: 275,
    idea: 'Work backwards from the edges: water flows downhill, so from the edge you climb to neighbours that are the same height or higher. Everything reached from the top and left edges can drain there; do the same from the bottom and right edges. The answer is the cells reached both times. Like finding which hillside farms can send rain to two different rivers.',
    steps: ['Search from every cell on the top and left edges, climbing only to cells at least as high.', 'Do the same from every cell on the bottom and right edges.', 'Keep the cells reached by both searches, row by row.'],
    keyLines: [{ match: 'heights\\[x\\]\\[y\\] >= heights\\[a\\]\\[b\\]|h\\[x\\]\\[y\\] >= h\\[r\\]\\[c\\]', say: 'going backwards, water could flow from this higher cell down to the one before' }],
    traps: ['Water can flow between cells of the same height.', 'A corner cell touches both kinds of edge.'],
    speed: 'O(rows × cols) time: each search visits each cell once.',
  },
  {
    id: 276,
    idea: 'An "O" region survives only if it touches the border. So start from every "O" on the border and mark its whole region as safe ("S"). Then every "O" still unmarked is surrounded: turn it into "X", and turn the "S"s back into "O". Like a flood that drains away only from the cells connected to the open sea.',
    steps: ['Find every "O" on the border.', 'Mark it and its whole region "S" (a stack or recursion).', 'Go through the board: "S" becomes "O" again, everything else becomes "X".'],
    keyLines: [
      { match: 'board\\[x\\]\\[y\\] = "S"|board\\[r\\]\\[c\\] = \'S\'', say: 'joined to the border: this region is safe' },
      { match: '"O" if board\\[r\\]\\[c\\] == "S" else "X"|row\\[c\\] === "S" \\? "O" : "X"|board\\[r\\]\\[c\\] == \'S\' \\? \'O\' : \'X\'', say: 'safe cells stay "O"; any other "O" is surrounded' },
    ],
    traps: ['An "O" region touching the border by one cell survives.', 'The board is changed in place.'],
    speed: 'O(rows × cols) time.',
  },
  {
    id: 277,
    idea: 'Repeatedly settle the closest node whose distance is not final yet: no shorter way to it can exist, because every other route would already be longer (all weights are 0 or more). Then let its edges offer shorter distances to its neighbours. Like planning a road trip by always settling the nearest town you have not finished yet.',
    steps: ['Every distance starts unknown; the source\'s is 0.', 'Pick the closest node that is not finished yet; its distance is now final.', 'For each edge from it, a shorter way to the neighbour replaces the old one.', 'Repeat until no node can be reached; unreached nodes give -1.'],
    keyLines: [
      { match: 'dist\\[u\\] = d$|done\\[u\\] = true', say: 'the closest unfinished node: its distance is final now' },
      { match: 'heappush\\(heap, \\(d \\+ w|dist\\[u\\] \\+ w < dist\\[v\\]|dist\\[u\\] \\+ e\\[2\\] < dist\\[b\\]', say: 'a shorter way to the neighbour through this node' },
    ],
    traps: ['A node that can\'t be reached gives -1.', 'The edges here go one way only.', 'It only works when no weight is negative.'],
    speed: 'O(e log e) with a heap, for e edges.',
    notes: { javascript: 'This answer finds the closest unfinished node with a simple loop instead of a heap: O(n²) time, fine for small graphs.', java: 'This answer finds the closest unfinished node with a simple loop instead of a heap: O(n²) time, fine for small graphs.' },
  },
  {
    id: 278,
    idea: 'Run Dijkstra\'s algorithm from k: it gives the time the signal first reaches each node. Every node has the signal once the slowest of them has it, so the answer is the biggest time, or -1 if some node is never reached. Like a phone tree: everyone has heard the news once the slowest branch has passed it on.',
    steps: ['Build each node\'s outgoing edges with their times.', 'Run Dijkstra from k to get the first arrival time at every node.', 'If a node was never reached, return -1.', 'Otherwise return the biggest arrival time.'],
    keyLines: [
      { match: 'max\\(done.values\\(\\)\\)|const worst = Math.max|worst = Math.max\\(worst, d\\)', say: 'everyone has the signal when the last one gets it' },
    ],
    traps: ['The nodes are numbered from 1, not 0.', 'Edges go one way only.', 'One node that can\'t be reached makes the answer -1.'],
    speed: 'O(e log e) with a heap, for e edges.',
    notes: { javascript: 'shortest(...) is the same simple-loop Dijkstra as in Q277 (O(n²)); the nodes are moved to 0..n-1 first.', java: 'shortest(...) is the same simple-loop Dijkstra as in Q277 (O(n²)); base = 1 moves the nodes to 0..n-1.' },
  },
  {
    id: 279,
    idea: 'Each word is a stop, and words one letter apart are joined. A breadth-first search from the first word finds the shortest chain: try changing each letter to every letter a-z, and queue each new word that is in the list and not seen yet. Like a word game where each move changes one letter, and you look at all one-move words before any two-move ones.',
    steps: ['Put the words in a set; if the end word is not in it, return 0.', 'Start the queue with the first word and chain length 1.', 'Take a word; if it is the end, return its length.', 'Queue every word one letter away that is in the set and not seen, with length + 1.'],
    keyLines: [
      { match: 'nxt = word\\[:i\\] \\+ ch|const next = word.slice|String next = word.substring', say: 'the word with one letter changed to ch' },
      { match: 'if word == end:|if \\(word === end\\)|if \\(word.equals\\(end\\)\\)', say: 'breadth-first: the first time we reach it is by the shortest chain' },
    ],
    traps: ['The length counts words, not changes: hit → hot is 2.', 'The end word must be in the list, or the answer is 0.'],
    speed: 'O(n · L · 26) time for n words of length L.',
    notes: { java: 'Each round of the outer loop handles one level of the queue, so length goes up once per level.' },
  },
  {
    id: 280,
    idea: 'Kruskal\'s way: sort the edges from cheapest to dearest and take each one that joins two parts not yet connected (union-find tells you). An edge between two already-connected nodes would only make a loop, so skip it. Like connecting villages with roads, always building the cheapest road that links two places not yet connected.',
    steps: ['Sort the edges by weight.', 'Give every node its own group.', 'For each edge: if its ends are in different groups, join them and add its weight.', 'Return the total.'],
    keyLines: [
      { match: 'sorted\\(edges, key|edges.slice\\(\\).sort|Arrays.sort\\(edges', say: 'cheapest edges first' },
      { match: 'total \\+= w|total \\+= e\\[2\\]', say: 'this edge links two parts not yet connected: keep it' },
    ],
    traps: ['An edge whose ends are already connected is skipped, even if it is cheap.', 'Equal weights can go in either order: the total is the same.'],
    speed: 'O(e log e) time for e edges, for the sorting.',
  },
];

export const GRAPHS_ANSWERS: WorkedAnswer[] = ANSWERS.map((a) => ({ ...a, languages: LANGUAGES }));
