# Users: personas, scenarios, journey, test tasks

> **Draft for the report.** The assignment asks for the personas "in your own words". Rewrite
> these sections in your own words before they go into the PDF.

## Personas

### Raili, 72: sees poorly
Retired teacher from Kuopio who has loved art all her life. Reduced central vision; the phone is set
to the largest font, and she sometimes uses TalkBack. Uses an Android phone at home in the evening,
sitting down, with both hands.

- **Easy for her:** calm screens with few things on them; big words; taking her time.
- **Hard for her:** small buttons, icons without words, grey text on white, deep menus, text that is
  cut off at large font sizes, pictures that are too small to see details.
- **Features she brings:** Comfort view (picture full screen), High contrast, main task works at
  the largest font and with the screen reader.

### Mikko, 19: on a bumpy bus
First-year student who likes art and photography. Rides the bus between Siilinjärvi and Kuopio;
the connection drops along the road. Older Android phone, small data plan, holds the phone in one
hand while standing.

- **Easy for him:** fast apps; he is used to phones.
- **Hard for him:** endless spinners, apps that forget where he was, apps that use a lot of data,
  unclear error messages, targets at the top of the screen that his thumb cannot reach.
- **Features he brings:** Data saver (list pictures load only on tap), continuity (app opens at his
  last search), saved works that open without a network.

## Scenarios

**Raili.** On a Sunday evening Raili wants to see cat paintings, like the one she saw on a trip to
China. She opens Pocket Gallery, taps the search field and types "cat". The results appear as large
cards with the title in big letters. TalkBack reads "Cat and Butterfly, by Min Zhen". She opens it,
taps "View full screen", and the picture fills the screen. She closes it and taps the big "Save" button so
she can find it again tomorrow.

**Mikko.** On the bus, Mikko has Data saver on. He searches "bird". The list shows titles and artists
straight away, without pictures, and he taps "Tap to load picture" on two of them. The connection
drops. The app says it can't reach the museum and offers "Try again". He opens Saved works, which
still open, pictures included. The next morning he opens the app and his "bird" search is already
there.

## User journey (main task: find an artwork and save it)

```mermaid
journey
    title Find an artwork and save it
    section Find
      Open the app (Mikko: last search restored): 4: Raili, Mikko
      Type a search word: 3: Raili, Mikko
      Wait for results (Mikko: network may drop): 3: Raili, Mikko
      Scan the result list (Mikko: pictures off with Data saver): 4: Raili, Mikko
    section Look
      Open an artwork: 5: Raili, Mikko
      View the picture full screen (Raili: Comfort view): 5: Raili
    section Keep
      Save the artwork: 5: Raili, Mikko
      Open Saved works later, offline (Mikko): 5: Mikko
```

Where the personas differ: Raili relies on large text, the screen reader and Comfort view (steps 3–6);
Mikko relies on Data saver, continuity and offline saved works (steps 1, 3, 4 and 8).

## Test tasks

| # | Persona | Task | It works if… |
|---|---|---|---|
| T1 | Raili | With the largest font and High contrast on, find a painting of a cat and open it full screen. | She reaches Comfort view in at most 4 taps, no text is cut off, and TalkBack reads a label for every picture and button on the way. |
| T2 | Mikko | With Data saver on, search "bird", load one picture, and save the work. | No list picture loads until tapped, exactly one picture loads after the tap, and the work shows in Saved works. |
| T3 | Mikko | Turn on airplane mode, close the app, open it again and open a saved work. | The app opens at the last search with a clear "no connection" message (no crash, no raw error), and the saved work opens with its picture and facts. |

> Open question: the report grading slide says "the three personas" and step 2 says "three
> scenarios", but the brief describes only two personas. See PROJECT_STATUS.md.
