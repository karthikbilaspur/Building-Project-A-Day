# CurrenSee — Currency Converter

CurrenSee is a browser-based currency converter that retrieves exchange rates from the Frankfurter API. It provides a simple conversion workflow, popular currency shortcuts, recent conversion history, and multilingual interface text.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Frankfurter API](https://img.shields.io/badge/Exchange%20Rates-Frankfurter-2563EB?style=flat)

## Features

- Live exchange rates: Fetch conversion rates from the free Frankfurter API; no API key is required.
- Currency selection: Convert between the 30 currencies configured in the application.
- Swap currencies: Reverse the source and target currency selections.
- Popular conversions: Quickly select commonly used currency pairs.
- Copy result: Copy the displayed conversion result.
- Locale-aware formatting: Format values with the browser's `Intl.NumberFormat` support.
- Conversion history: View recent conversions with timestamps.
- Multilingual interface: Choose English, Hindi, Kannada, or Marathi.
- Persistent preferences: Save language choice and recent conversion history in browser storage.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- [Frankfurter API](https://www.frankfurter.app/) for exchange-rate data
- Browser `fetch`, `Intl.NumberFormat`, Clipboard API, and `localStorage`

No framework or build process is required. An internet connection is required to retrieve exchange rates.

## Getting Started

1. Open the `76-currency-converter` project directory.
2. Open `index.html` in a modern browser, or start a local development server:

```bash
python -m http.server 8000
```

3.Visit [http://localhost:8000](http://localhost:8000).
4.Enter an amount, choose the source and target currencies, and select Convert.
5.Use the swap control to reverse the currency pair.

## How It Works

1. The user enters an amount and selects two currencies.
2. The application requests the relevant exchange rate from Frankfurter.
3. The returned rate is used to calculate and format the converted amount.
4. The conversion is added to the recent-history list with a timestamp.
5. The selected interface language and history are retained locally by the browser.

## Project Structure

```text
76-currency-converter/
├── index.html
├── styles.css
├── script.js
├── README.md
└── output-images/
```

The project references shared navigation assets at `../../nav.css` and `../../nav.js` when run inside the complete parent repository.

## Notes

- Exchange rates depend on the availability and data coverage of the Frankfurter API.
- Conversion results are informational and may differ from rates offered by banks, card providers, or currency exchanges.
- The application does not process payments or execute currency transactions.
- Recent history and language preference are stored in the current browser; they are not uploaded by this project.

## License

MIT License. See the repository's license file for the full license text.

Project 76 of the *122 Days · 122 Websites Challenge*.

© 2026 V.Karthik.
