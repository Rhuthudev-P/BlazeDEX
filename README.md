# BlazeDEX

BlazeDEX is a static Pokémon directory built with PokéAPI. It shows every Pokémon with full details including types, abilities, stats, and moves.

## Deploy to Cloudflare Pages

1. Add this folder to a Git repository.
2. Connect the repository to Cloudflare Pages.
3. Set the build command to none and the publish directory to `.` if using a static site.

### Files

- `index.html` — site structure
- `styles.css` — visual style
- `script.js` — PokéAPI fetch logic and interactivity

## Notes

- Uses the PokéAPI public endpoint at `https://pokeapi.co/api/v2`
- Searches by Pokémon name or ID
- Starts with the first Pokémon loaded from the API
