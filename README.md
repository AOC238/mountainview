# Mountain View in 3D

An interactive 3D mock-up of the houses at Mountain View, Drumshanbo: the 4-bed detached house and the 2-bed terrace, placed on the site layout. Look at the outside, lift off the roof floor by floor, or walk through the furnished rooms.

It is a visual mock-up, not for setting out or pricing. Inside finishes, the detached house's outside materials, units 5 to 7 and the surroundings are assumptions. The About button in the page lists what came from the drawings and what was assumed.

## Run it

There is no build step. From this folder:

    python3 -m http.server 8000

Then open http://localhost:8000. It needs an internet connection, as three.js (r128) and the font load from public CDNs.

## Files

- `index.html`: the page, styles and About text
- `houses.js`: walls, openings, rooms, stairs and furniture, in metres. Change the layout here
- `build.js`: materials and colours (`MAT`), and the code that builds walls, roofs and furniture
- `app.js`: the site, cameras, walking and controls
- `tour.mp4`, `tour.jpg`: the video fly-through and its cover picture
- `site.jpg`: the picture of the whole site shown while the page loads
- `ground.png`: roads, paths and gardens, traced from the site layout
