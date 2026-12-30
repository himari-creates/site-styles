const words = {
  write: 'Place a notice',
  mine: 'Late post',
  none: 'No word of that in this issue.',
  error: 'The compositor needs both a heading and some copy.',
};
const source = `
A seat for two|Would the lady who shared my end of Bench No. 4 on the last day of April kindly make herself known? I have news of our bench.|bench|Percy Grey
Lodgings wanted|Dry cornice sought by a quiet couple. No cats below, no church bells above. We have our own twigs.||M. & R. Quill
Found at dawn|One blue ribbon with a very small key attached. The key fits nothing in the square. We have tried.||The night watch
First flight|Mrs Plume announces the safe return of her youngest from the far side of the street. Cards unnecessary.||No. 8, High Gutter
A good home|For a perfectly serviceable nest, south facing. Reason for leaving, the statue has been sold.||The old admiral
Correction|Yesterday’s edition described Mr Beak as a solitary bird. He was merely first in the queue.||Edwin Sill
A handsome crust|This end of a cottage loaf, little used, to be sold by auction where it fell. Crumb samples by appointment.|ads|Crop & Sons
Wanted, one pea|Green preferred. Will exchange for a marble of much the same appearance.||Young Pip
Morning rounds|An early riser required to wake the baker. His alarm clock has joined the night shift.||Mrs Bun
Free delivery|Gentleman with two strong wings will carry letters to the next roof, weather and spelling permitting.||A. Dart
The proper heel|A demonstration of the correct approach to a buttered heel will take place behind the tea rooms at three.||Miss Crumb
Do not buy|A gentleman in a grey waistcoat has been selling the shadows of the buns in the bakery window.||Market clerk
Race postponed|The west wind has moved the finishing line. Entrants are asked to remain on their present chimney until further notice.|weather|The steward
On the wire|Two places left in the dawn chorus. Please bring the low notes. We are very well supplied with the high ones.||South Choir
Wind lessons|Learn to land facing the right way in three afternoons. A fourth afternoon is free in strong weather.||Capt. Keel
A clear view|Pair of spectacles recovered from the boating pond. From inside them the world appears slightly to the left.||W. Pool
Excursion|Sunday’s outing follows the tram to the last stop. Passengers must arrange their own return.||The flying club
Late arrival|A swallow from Lisbon requests directions to last year’s roof. The whole street has changed its hats.||Foreign desk
Notice to all cats|The court will hear no further claims of mistaken identity from persons found inside the dovecote wearing bells.|court|Belfry Sessions
Right of way|The third drainpipe belongs to nobody in particular. Kindly take turns.||Borough surveyor
Witness sought|Who saw the paper boy leave the square at six? We are anxious to know where he put this morning’s paper.||Circulation
No bathing|In the mayor’s hat while the mayor is wearing it. The earlier notice omitted the second condition.||Town clerk
Appeal dismissed|The wind has declined to attend a hearing on the grounds that it was never properly served.||Court reporter
One lost minute|The clock struck twelve twice. Anyone whose dinner was interrupted may apply for the return of one minute.||Time committee
A word from Sill|Our correspondence sack will remain open until the lamps come on. Letters over one ounce must arrive in instalments.|editor|The editor
Ink to spare|A saucer of printer’s black available to any bird wishing to make an impression on the town.||Press room
Private tuition|Lessons in reading upside down through the glass of a café table. Beginners start with the bill.||Ada Crop
A small apology|To the reader whose crossword arrived completed. The compositor was waiting for a train.||Puzzles desk
Poised for work|Experienced weather vane seeks a position with prospects in all four directions. References available from the steeple.||North by West
Good night|The last lamp on South Walk has gone out. A perfectly good moon has been put in its place.||Late edition`;
const sections = [
  'Personal & domestic',
  'The crumb market',
  'Sport & passage',
  'Public notices',
  'From the print room',
];
const art = (e) => (e.art ? '<img src="assets/' + e.art + '.webp" alt="">' : '');
const slug = (e) =>
  `<article data-entry id="e${e.id}"><a ${e.id === 0 ? 'data-kind="long-read"' : ''} href="${link(e)}">${art(e)}<h3>${safe(e.title)}</h3><p>${safe(e.text)}</p><em>${e.id === 0 ? 'Read the letter' : safe(e.mark)}</em></a></article>`;
const imprint = `<div class="edition imprint"><a data-home href="index.html">Front page</a><i>The Square Exchange</i><a href="?write">Place a notice</a></div>`;
function collection() {
  return `<header><div class="head"><a data-home href="index.html">Front page</a><i>Belfry Square · 16 May 1935</i><a href="?write" class="stamp">Place a notice</a></div><h1>The Square Exchange</h1><div class="edition finder"><b>Thirty words for a crumb</b>${search('Search this issue')}</div></header>
 ${additions.length ? '<section data-group><h2>Just in</h2><div class="locals">' + additions.map(slug).join('') + '</div></section>' : ''}
 ${sections
   .map(
     (title, i) =>
       `<section data-group class="part p${i}"><h2><span>№ ${i + 1}</span> ${title}</h2><div class="sheet">${entries
         .slice(i * 6, i * 6 + 6)
         .map(slug)
         .join('')}</div></section>`,
   )
   .join('')}
 <footer><a data-home href="index.html">Front page</a> Printed beneath the clock, Belfry Square · One crumb per copy <a href="?write">Send word to the editor</a></footer>`;
}
const letter =
  `Sir, I have had seventeen answers to the little notice you printed for me last week. Sixteen were from the same gentleman offering to sell me a seat on a bench of his own. The seventeenth was a feather in an envelope.

I knew the feather. On the last morning of April the lady had spent a good twenty minutes trying to persuade it to lie down in the wind. It stood up again every time she turned her head to speak to me.

We had met on the fourth bench from the fountain for nine springs running. There are four iron bolts at either end. She took the third bolt on the left, which catches the sun first. I took the fourth because it was next to the third.

Every morning a man came out of the station with a parcel in brown paper. We speculated a good deal about what he had in it. Once, when a corner came loose in the rain, we agreed we could see the end of a very small piano.

That last morning she said she would follow the man and settle the matter. I watched her make two tight circles over the square and disappear behind the station clock. Before I could go after her a cart backed up to the kerb.

Two men in green coats undid all eight bolts. One put the bolts in his pocket. The other put our bench on the cart. I rode on it as far as the public gardens, where a keeper told me there was a rule against passengers.

For a fortnight I went to the square and stood where the fourth bolt had been. The lady did not come. A sparrow showed me how to place a notice in your paper. He very kindly lent me the crumb.

This morning I followed the feather. It smelt of hot glue and the shavings you get when you sharpen a pencil. There is only one place in Belfry Square that smells like that. It is the little shop where they mend musical instruments.

In the window, in front of a very small piano, was the lady. She had found the man. He had been carrying his lunch. We sat on the sill until the shop closed and he came out to ask whether we were waiting for anyone.

He had a surprise for us in the yard. The new seat was made out of the soundboard of an old upright. At the left end, very carefully screwed into the wood, were two iron bolts. When you walk from one to the other it sounds a B flat.

Please withdraw my notice. We are at home to visitors any morning after nine. I enclose the crumb I owe the sparrow and would be grateful if you could see that he gets it.`.split(
    '\n\n',
  );
function story(e) {
  return (
    imprint +
    `<div class="story"><i>Correspondence from Belfry Square</i><h1>${safe(e.title)}</h1><figure>${art(e)}<figcaption>${safe(e.mark)} · The Square Exchange</figcaption></figure>
 <div class="copy"><p class="intro">${safe(e.text)}</p>${e.id === 0 ? letter.map((p, i) => (i === 4 ? '<blockquote>“I took the fourth because it was next to the third.”</blockquote>' : i === 7 ? '<aside><img src="assets/editor.webp" alt="Pigeon editor"><em>Mr Grey’s letter reached us folded round a single feather. — Ed.</em></aside>' : '') + '<p>' + p + '</p>').join('') : ''}<address>${safe(e.mark)}</address></div>
 <footer><a data-home href="index.html">Front page</a><a href="grown.html">The Exchange</a></footer></div>`
  );
}
const personalArt = () => '';
function compose() {
  return `<div class="imprint edition"><a data-home href="index.html">Front page</a><a href="grown.html">The Exchange</a><i>Copy desk</i></div><div class="desk"><form><h1>Stop press!</h1><div class="edition finder"><b>Private notices</b><i>Proof copy</i></div>
 <input name="title" required maxlength="44" aria-label="Headline" placeholder="Your headline">
 <textarea name="text" required maxlength="450" aria-label="Notice" placeholder="Set your notice here…"></textarea>
 <button class="stamp">Send to press</button></form>
 <aside><img src="assets/editor.webp" alt="Edwin Sill at his desk"><h2>Dear reader,</h2><p>Kindly check the spelling of your own name. We have enough trouble with ours.</p><em>E. Sill, Editor</em><p>Draft and edition are kept on this device.</p></aside></div>`;
}
function decorate() {}
