# OCP SignalMap

A browser-based tool for visualizing and analyzing mobile network coverage measurements.

## Features

- CSV import and validation
- Interactive coverage mapping
- Signal quality statistics and filters
- Report and image export

## Running the application

Open the published web application or serve `index.html` using a local HTTP server. CSV processing runs in the browser; do not upload confidential network measurements to a publicly hosted application without authorization and a data-handling review.

## Working with the map

Choose **Try a sample survey** for 72 simulated 4G observations around Khouribga. On mobile, use **Try simulated 4G survey**. Review the CSV validation dialog before importing. These values are illustrative and do not describe a real operator or tower. The map starts with satellite imagery and falls back to streets if imagery fails.

Use **Analysis** for the quality breakdown and metric histogram. The median uses all valid values for the selected technology and metric. **Network & 3D** contains the RF simulator. Its map overlay is opt-in so predictions stay separate from measurements.

The local Manrope font is distributed under the SIL Open Font License in `assets/Manrope-LICENSE.txt`.

## Technologies

JavaScript, Leaflet, Leaflet.heat, Papa Parse, html2canvas and jsPDF.

## Developer

Designed and developed by Adam Ghanem.

*Independent educational project. Not an official OCP service or publication.*
