# Pokedox

HTML Structure: It sets up the basic layout with a header, a main section for the Pokedex, and a container for displaying multiple Pokémon cards. The Pokedex itself has a screen for displaying detailed info (name, description, types, strengths, weaknesses, image), controls (Previous, Next, Random buttons), a type filter, and a search bar.
JavaScript Functionality:
It fetches Pokémon data from the pokeapi.co for the first 150 Pokémon and creates individual cards for each, displaying their name, ID, type, and image.
It defines a pokemonData array (though it only has two entries, Bulbasaur and Ivysaur, as an example) that stores detailed information for each Pokémon, including descriptions, types, strengths, and weaknesses.
There's a main display area that shows one Pokémon's detailed information at a time.
Buttons for "Previous," "Next," and "Random" allow navigation through the Pokémon data.
A type filter allows users to narrow down the displayed Pokémon by their type (e.g., Fire, Water, Grass).
A search bar enables searching for Pokémon by name.
It dynamically updates the displayed Pokémon's details and the list of Pokémon cards based on user interactions (navigation, filtering, searching).
CSS Styling: It provides basic styling to make the Pokedex visually appealing, including layout, colors, and responsive elements for the Pokémon cards and controls. It uses different background colors for Pokémon cards based on their primary type.
